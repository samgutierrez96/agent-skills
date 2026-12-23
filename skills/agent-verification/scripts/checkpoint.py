"""Owner-side readback evidence, not assistant claims or click acknowledgements.

No I/O: Router supplies reconciled probe sources and persists returned metadata.
Unknown UI shapes or an unbound Alfred identity cannot produce completion.
"""
import hashlib
import json
import re
from urllib.parse import urlsplit


def url(value, host, pattern):
    if not isinstance(value, str) or len(value) > 500:
        return None
    parsed = urlsplit(value)
    if parsed.scheme != 'https' or parsed.netloc != host or parsed.query or parsed.fragment:
        return None
    return value.rstrip('/') if re.fullmatch(pattern, parsed.path) else None


def read_result(result):
    if not isinstance(result, dict) or result.get('isError'):
        return None
    blocks = result.get('content')
    if not isinstance(blocks, list) or len(blocks) != 1 or blocks[0].get('type') != 'text':
        return None
    try:
        data = json.loads(blocks[0]['text'])
    except (ValueError, KeyError, TypeError):
        return None
    if (not isinstance(data, dict) or any(data.get(k) for k in ('error', 'maybe_landed'))
            or any(data.get(k) is False for k in ('ok', 'found', 'landed'))):
        return None
    value = data.get('result')
    return value if isinstance(value, dict) else None


def payload(result):
    value = read_result(result)
    if not value or value.get('protocol') != 'agent-verification-observation-v1':
        return None
    if any(not isinstance(value.get(key), str) for key in
           ('url', 'page', 'email', 'license_number', 'home_access', 'agent_status')):
        return None
    if value['page'] == 'case' and (not isinstance(value.get('closed'), bool)
                                  or not isinstance(value.get('customer_urls'), list)):
        return None
    return value


def phone(value):
    digits = re.sub(r'\D', '', str(value or ''))
    return digits[-10:] if re.fullmatch(r'1?\d{10}', digits) else None


def binding(customer_url, email, number):
    # Keep only an opaque match key in the private request, not the contact list.
    return hashlib.sha256(json.dumps([customer_url, email, number]).encode()).hexdigest()


def survivor_choice(turns):
    """The two independent, explicit answers must follow a retained duplicate lookup."""
    if len(turns) < 2:
        return None
    evidence = turns[0]['checkpoint'].get('evidence') or {}
    candidates = evidence.get('candidate_bindings')
    if not isinstance(candidates, dict) or len(candidates) != 2:
        return None
    same, emails = False, set()
    for turn in turns[1:]:
        prior = turn['checkpoint']
        if prior.get('state') in {'blocked', 'complete'} or (prior.get('evidence') or {}).get('case_url'):
            return None
        for line in turn['query'].splitlines():
            answer = re.fullmatch(r'Regarding [“"]([^”"]+)[”"]:\s*(.+)', line.strip(), re.I)
            if not answer:
                return None
            question, choice = answer.groups()
            if re.search(r'\bsame person\b|\bbelong to (?:this|the) caller\b', question, re.I):
                if not re.fullmatch(r'yes[\s,–—-]+same person[.!]?', choice, re.I):
                    return None
                same = True
            elif re.search(r'\bprimary email\b', question, re.I):
                matches = re.findall(r'[\w.+-]+@[\w.-]+\.[A-Za-z]+', choice)
                if len(matches) != 1:
                    return None
                emails.add(matches[0].casefold())
            else:
                return None
    return (candidates, emails.pop()) if same and len(emails) == 1 else None


def merge_reader(dependency):
    """Recognize only the inventoried runner's bound, read-only result expression."""
    scripts = {row['record']['destination'].split('/')[-1]:row['text']
               for row in dependency('xa-admin-account-merge').values()}
    runner = scripts['merge_actions.js']
    start = runner.index('function observe(')
    end = runner.index('\n  }', start) + 4
    return '(' + runner[start:end] + ')((' + scripts['merge_result_probe.js'] + '),'


def verified_pair(code, prefix, result, candidates):
    # Parse the runner's JSON arguments as data, never execute supplied code.
    try:
        options, end = json.JSONDecoder().raw_decode(code, len(prefix))
    except ValueError:
        return None
    if (not isinstance(options, dict) or options.get('submitted') is not True
            or not re.fullmatch(r',\["verified"\],\d{1,5}\)', code[end:])):
        return None
    keep = options.get('keepingUuid')
    remove = options.get('duplicateUuid')
    if not isinstance(keep, str) or not isinstance(remove, str) or {keep, remove} != set(candidates):
        return None
    observed = read_result(result) or {}
    snapshot = observed.get('snapshot')
    if (observed.get('state') == 'verified' and observed.get('errors') == []
            and observed.get('evidence') in {'merge-success-toast', 'submitted-pair-panel-cleared'}
            and isinstance(snapshot, dict) and snapshot.get('ready') is True
            and snapshot.get('keepingUuid') == keep
            and snapshot.get('keepingAdminId') == str(options.get('keepingAdminId'))):
        return keep
    return None


class Observer:
    def __init__(self, sources, context):
        self.probes = {sources[name]:page for name, page in (
            ('read_customer.js', 'customer'), ('read_case.js', 'case'), ('final_customer.js', 'final-customer'))}
        self.customer = None
        self.case = None
        self.closed = None
        self.seen = set()
        self.invalidated = False
        turns = context.get('turns') or []
        query = turns[0]['query'] if turns else context.get('query', '')
        self.choice = survivor_choice(turns)
        self.merge_prefix = merge_reader(context['dependency']) if self.choice and context.get('dependency') else None
        self.merged_uuid = None
        self.first_turn = len(turns) <= 1
        self.emails = {x.casefold() for x in re.findall(r'[\w.+-]+@[\w.-]+\.[A-Za-z]+', query)}
        self.phones = {re.sub(r'\D', '', x)[-10:] for x in re.findall(r'(?<!\w)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}(?!\w)', query)}
        self.resolved = {}

    def observe(self, event):
        if self.invalidated:
            return None
        item = event.get('item', {})
        if (event.get('type') != 'item.completed' or item.get('type') not in {'mcp_tool_call', 'mcpToolCall'}
                or item.get('status') != 'completed' or item.get('error')):
            return None
        if (item.get('server') == 'opendoor-opshub' and item.get('tool') == 'opshub_execute_action'
                and (item.get('arguments') or {}).get('id') in ('search-customers','get-customer')):
            return self.resolve(item)
        if item.get('server') == 'opshub' and item.get('tool') == 'list_customers':
            return self.resolve(item)
        if item.get('server') != 'browser-mcp' or item.get('tool') != 'browser_execute_script':
            return None
        arguments = item.get('arguments')
        if not isinstance(arguments, dict):
            return None
        code = arguments.get('code')
        if not isinstance(code, str):
            return None
        if self.merge_prefix and code.startswith(self.merge_prefix):
            self.merged_uuid = verified_pair(code, self.merge_prefix, item.get('result'), self.choice[0])
            if self.merged_uuid:
                self.seen.clear()  # Same fields before the merge are not post-merge evidence.
            return None
        page = self.probes.get(code)
        data = payload(item.get('result')) if page else None
        if not data or data.get('page') != page:
            return None
        signature = hashlib.sha256(json.dumps(data, sort_keys=True).encode()).hexdigest()
        if signature in self.seen:
            return None
        self.seen.add(signature)
        if page == 'customer':
            customer_url = url(data.get('url'), 'opshub.apps.opendoor.com', r'/customers/[A-Za-z0-9-]+/?')
            if not customer_url:
                return None
            if self.choice:
                keys, email = self.choice
                number = phone(data.get('phone'))
                if (not number or self.phones != {number} or data['email'].casefold() != email
                        or keys.get(customer_url.split('/')[-1]) != binding(customer_url, email, number)):
                    return self.blocked('The surviving account does not match the retained phone, email and customer.')
                self.resolved[customer_url] = email
            candidate = self.resolved.get(customer_url)
            if customer_url not in self.resolved or str(data['email']).casefold() != candidate:
                return self.blocked('Customer readback is not bound to an exact input identifier from the OpsHub lookup.')
            if self.customer and self.customer['url'].rstrip('/') != customer_url:
                return self.blocked('Customer changed during verification; completion is not confirmed.')
            self.customer = {**data, 'url':customer_url}
            if self.merged_uuid and not self.case:
                if customer_url.split('/')[-1] != self.merged_uuid:
                    return self.blocked('Observed merge survivor differs from the selected customer.')
                if data['home_access'] == 'Allow' and data['agent_status'] == 'Verified':
                    self.invalidated = True  # Terminal. No second lookup, final probe or case.
                    return {'version':1, 'state':'complete', 'outcome':'already_verified_after_merge',
                            'summary':'Fixed: already fully verified after merge. No further agent verification needed.',
                            'evidence':{'customer_url':customer_url, 'home_access':'Allow',
                                        'agent_status':'Verified'}}
            return self.partial('Customer identity read; case closure and final saved statuses are not yet verified.')
        if page == 'case':
            case_url = url(data.get('url'), 'alfred.ops.opendoor.com', r'/user-reviews/[A-Za-z0-9-]+/?')
            if not self.customer or not case_url:
                return None
            # An actual customer link is strongest. Otherwise require BOTH exact
            # account email and license, never name-only or license-only matching.
            linked = {x.rstrip('/') for x in data.get('customer_urls', []) if isinstance(x, str)} == {self.customer['url']}
            identity = (bool(self.customer['email']) and bool(self.customer['license_number'])
                        and str(data.get('email', '')).casefold() == self.customer['email'].casefold()
                        and data.get('license_number') == self.customer['license_number'])
            if not (linked or identity):
                return self.blocked('Alfred case identity could not be bound to the resolved customer; completion is not confirmed.')
            if self.case and self.case != case_url:
                return self.blocked('Alfred case changed during verification; completion is not confirmed.')
            self.case = case_url
            if data.get('closed') is True and data.get('home_access') in {'Allow', 'Deny'} and data.get('agent_status') in {'Verified', 'Denied', 'Unverified', 'Pending'}:
                self.closed = data
                return self.partial('Alfred case closure verified. Final OpsHub saved statuses are not yet verified.')
            return self.partial('Matching Alfred case retained; closure is not yet verified.')
        if page == 'final-customer':
            if not self.customer or not self.closed:
                return self.blocked('Completion checkpoint is missing bound Alfred closure evidence.')
            if (url(data.get('url'), 'opshub.apps.opendoor.com', r'/customers/[A-Za-z0-9-]+/?') != self.customer['url']
                    or data.get('email', '').casefold() != self.customer['email'].casefold()
                    or data.get('license_number') != self.customer['license_number']):
                return self.blocked('Final customer identity does not match the retained verification.')
            if (data.get('home_access') != self.closed['home_access']
                    or data.get('agent_status') != self.closed['agent_status']):
                return self.partial('Alfred case closure verified; OpsHub statuses have not yet matched the saved case outcome.')
            return {'version':1, 'state':'complete',
                'summary':f"Case: closed | Outcome: {data['home_access']} | Agent: {data['agent_status']}",
                'evidence':{'customer_url':self.customer['url'], 'case_url':self.case,
                    'case_closed':True, 'home_access':data['home_access'], 'agent_status':data['agent_status']}}
        return None

    def resolve(self, item):
        result = item.get('result')
        if not isinstance(result, dict) or result.get('isError'):
            return
        blocks = result.get('content') or []
        if len(blocks) != 1 or blocks[0].get('type') != 'text':
            return
        try:
            data = json.loads(blocks[0]['text'])
            if item.get('server') == 'opendoor-opshub':
                if (data.get('environment')!='production' or data.get('tool')!='opshub_execute_action'
                        or result.get('structuredContent') not in (None,data)
                        or any(data.get(k) for k in ('errors','error','truncated','preview'))):
                    return
                data = data['data']
                if any(data.get(k) for k in ('errors','error','truncated','preview')):
                    return
                if item['arguments']['id']=='get-customer':
                    person = data['customerService']['get']['customer']
                    if person['uuid']!=item['arguments']['variables']['uuid']:
                        return
                    data = {'web':{'searchCustomers':[{'uuid':person['uuid'],
                        'email':((person.get('primaryEmail') or {}).get('address') or {}).get('value'),
                        'phone_numbers':[((phone or {}).get('number') or {}).get('value') or ''
                            for phone in [person.get('primaryPhoneNumber'),*(person.get('otherPhoneNumbers') or [])]]}]}}
            candidates = data['web']['searchCustomers']
        except (ValueError, TypeError, KeyError, AttributeError):
            return
        if not isinstance(candidates, list) or not (self.emails or self.phones):
            return
        matches = {}
        for row in candidates[:100]:
            if not isinstance(row, dict):
                continue
            email = str(row.get('email') or '').casefold()
            raw = row.get('phone_numbers') or ''
            phones = {phone(x) for x in (raw if isinstance(raw, list) else str(raw).split('/'))}
            customer_id = row.get('uuid')
            if (not isinstance(customer_id, str) or not re.fullmatch(r'[A-Za-z0-9-]{1,200}', customer_id)
                    or (self.emails and email not in self.emails)
                    or (self.phones and not self.phones.intersection(phones))):
                continue
            matches['https://opshub.apps.opendoor.com/customers/' + customer_id] = email
        if len(matches) == 1:
            self.resolved.update(matches)
        elif (self.first_turn and len(matches) == 2 and len(self.phones) == 1 and not self.emails
              and len(candidates) <= 100 and len(set(matches.values())) == 2
              and not self.customer and not self.resolved):
            number = next(iter(self.phones))
            value = self.partial('Two matching profiles found. Confirm identity and the keeping account.')
            value['evidence']['candidate_bindings'] = {
                link.split('/')[-1]:binding(link, email, number) for link, email in matches.items()}
            return value

    def partial(self, summary):
        return {'version':1, 'state':'partial', 'summary':summary,
            'evidence':{'customer_url':self.customer['url'] if self.customer else None,
                        'case_url':self.case, 'case_closed':self.closed is not None}}

    def blocked(self, summary):
        self.invalidated = True
        value = self.partial(summary)
        value['state'] = 'blocked'
        return value
