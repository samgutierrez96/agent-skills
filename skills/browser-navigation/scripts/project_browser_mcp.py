"""Project-scoped, opt-in browser reads over MCP stdio.

No network, model, browser or production state is initialized on import,
initialize, or tools/list. The registered project retains the workflow.
"""
import json
import re
from pathlib import Path
import sys
from urllib.parse import urlsplit


KINDS = ['zendesk_ticket', 'home_access', 'scoped_read']
OPS = 'https://opshub.apps.opendoor.com'
TICKETS = 'https://opendoor.zendesk.com'
LISTINGS = {'https://investments.apps.opendoor.com':'mls', 'https://www.opendoor.com':'public_listing'}
TOOLS = [
    {'name':'read_browser', 'description':
     'Gumloop trial only. Execute one missing read-only browser task for the selected Zendesk ticket. '
     'Use sufficient APIs/MCPs first. Starts a credit-consuming isolated worker, never sends, posts or edits records. '
     'Requires the current operator selection or approved Router inbox assignment. Never repeat a paid start. '
     'For qualified_flips or transaction omit timeout_ms for the built-in same-session wait. '
     'If wait_consumed is true, do not wait or submit again.',
     'inputSchema':{'type':'object','additionalProperties':False,
        'required':['trial_selected','job'], 'properties':{
        'trial_selected':{'type':'boolean','const':True},
        'job':{'type':'object','additionalProperties':False,
            'required':['ticketId','jobId','kind','startUrl'], 'properties':{
            'ticketId':{'type':'integer','minimum':1},
            'jobId':{'type':'string','minLength':1,'maxLength':120},
            'kind':{'type':'string','enum':KINDS},
            'startUrl':{'type':'string','description':'Exact verified HTTPS record URL, no auth query strings.'},
            'targetBinding':{'type':'object','description':'Same-ticket verified customer/property IDs or URLs. Never another open record.'},
            'requiredEvidence':{'type':'array','minItems':1,'maxItems':6,'items':{'type':'string','maxLength':1000},'description':'For scoped_read, only facts still missing under the owning skill.'},
            'readerOptions':{'type':'object','description':'For scoped_read: surface (qualified_flips, transaction, assessments, participants, activity, mls, public_listing), expectedAddress or expectedName for activity, verified listingId for mls. Use field:builder for original builder reads on listings. No code.'}}},
        'reuse':{'type':'object','description':'Only under a still-valid owning-skill receipt: allowReuse, scopeId, evidenceKey, sourceRevision, recordRevision, checkedAt, validUntil.'},
        'timeout_ms':{'type':'integer','minimum':1,'maximum':60000}}},
     'annotations':{'readOnlyHint':True,'destructiveHint':False,'openWorldHint':True}},
    {'name':'wait_browser', 'description':
     'Reconcile the original Gumloop interaction after a wait timeout. No new job, continuation, approval or browser navigation is submitted.',
     'inputSchema':{'type':'object','additionalProperties':False,
        'required':['trial_selected','session_id'], 'properties':{
        'trial_selected':{'type':'boolean','const':True},
        'session_id':{'type':'string','minLength':1},
        'timeout_ms':{'type':'integer','minimum':1,'maximum':60000}}},
     'annotations':{'readOnlyHint':True,'destructiveHint':False,'openWorldHint':True}},
    {'name':'pilot_status', 'description':
     'Read local project-pilot configuration and source revision. No remote health probe, paid job, browser or model call. Not proof of SSO or browser readiness.',
     'inputSchema':{'type':'object','properties':{},'additionalProperties':False},
     'annotations':{'readOnlyHint':True,'destructiveHint':False,'openWorldHint':False}},
]


class ProjectError(Exception):
    pass


def private_json(path):
    path = Path(path).expanduser()
    if path.is_symlink() or not path.is_file() or path.stat().st_mode & 0o077:
        raise ProjectError('The project browser profile is missing or is not private (mode 600).')
    value = json.loads(path.read_text(encoding='utf-8'))
    if not isinstance(value, dict):
        raise ProjectError('The project browser profile must be an object.')
    return value


class ConfiguredBackend:
    """Reuse the existing transport library, not Router's workflow dispatcher."""
    def __init__(self, profile, root, owner):
        router = Path(profile['routerRoot']).expanduser().resolve()
        sys.path.insert(0, str(router))
        import app_server
        from browser_pilot import RouterBrowserPilot
        from source_catalog import SourceCatalog
        registry = json.loads((router / 'registry.json').read_text())['skills']
        selected = [row for row in registry if row['id'] == owner]
        if len(selected) != 1 or root not in Path(selected[0]['source']).expanduser().resolve().parents:
            raise ProjectError('The registered workflow does not match this project. No browser job was submitted.')
        deployment = private_json(profile['deploymentFile'])
        self.app_server, self.client = app_server, None
        self.root, self.model, self.deployment = root, profile['routerModel'], deployment
        catalog = SourceCatalog(Path(profile['repository']).expanduser(), Path.home(), registry)
        self.pilot = RouterBrowserPilot(client=None, thread_id='local-preparation-only',
            catalog=catalog, deployment=deployment, journal_path=profile['journalFile'], owner_route=owner)

    def status(self):
        return {'backend':'gumloop','read_only':True,'configuration_verified':True,
                'remote_readiness_verified':False,'runtime_started':self.client is not None,
                'router_model':self.model,'worker_model':self.deployment['modelName'],
                'source_revision':self.pilot._revision,
                'allowed_origins':self.deployment['workerContract']['allowedOrigins']}

    def _connect(self):
        if self.client is not None:
            return
        import shutil
        client = self.app_server.AppServer(shutil.which('codex') or 'codex', self.root,
            isolated_mcp_endpoints={'gumloop':'https://mcp.gumloop.com/gumloop/mcp'})
        try:
            thread = client.start_isolated_tools_thread(self.model)
            if client.wait_for_mcp(thread, 'gumloop', timeout=20) != 'ready':
                raise ProjectError('The configured Gumloop connection is unavailable. No browser job was submitted.')
            self.pilot.client, self.pilot.thread_id = client, thread
            self.client = client
        except BaseException:
            client.close()
            raise

    def read(self, request, *, reuse=None, timeout_ms=30000):
        # Local target/contract validation happens before opening any connection.
        self.pilot.prepare(request)
        self.pilot._validate_timeout(timeout_ms)
        if reuse and reuse.get('sourceRevision') != self.pilot._revision:
            raise ProjectError('The supplied evidence receipt has a different source revision.')
        cached = self.pilot._command('lookup', input=request,
            options={'reuse':reuse,'sourceRevision':self.pilot._revision})
        if cached is not None:
            return cached
        self._connect()
        result = self.pilot.read(request, reuse=reuse, timeout_ms=timeout_ms)
        return {**result,'source_revision':self.pilot._revision}

    def wait(self, session_id, *, timeout_ms=30000):
        if self.client is None:
            raise ProjectError('No interaction is retained in this project tool process. Reconcile its private journal; do not submit a replacement.')
        return {**self.pilot.wait(session_id, timeout_ms=timeout_ms),'source_revision':self.pilot._revision}

    def close(self):
        self.pilot.close()
        if self.client is not None:
            self.client.close()


class ProjectBrowserService:
    def __init__(self, project_root, owner='zendesk', profile_path=None, backend_factory=ConfiguredBackend):
        self.root, self.owner = Path(project_root).resolve(), owner
        self.profile_path = profile_path or Path.home()/'.codex/browser-projects'/f'{owner}.json'
        self.factory, self.backend = backend_factory, None

    def _backend(self):
        if self.backend is None:
            profile = private_json(self.profile_path)
            if (profile.get('enabled') is not True or profile.get('backend') != 'gumloop'
                    or profile.get('ownerRoute') != self.owner
                    or not isinstance(profile.get('projectRoot'),str) or not profile['projectRoot']
                    or Path(profile.get('projectRoot','')).expanduser().resolve() != self.root):
                raise ProjectError('This Gumloop profile is not enabled for this exact project.')
            self.backend = self.factory(profile, self.root, self.owner)
        return self.backend

    def call(self, name, arguments):
        if not isinstance(arguments, dict):
            raise ProjectError('Browser tool arguments must be an object.')
        if name == 'pilot_status':
            if arguments:
                raise ProjectError('Status does not take record or task arguments.')
            return self._backend().status()
        if name not in {'read_browser','wait_browser'}:
            raise ProjectError('Unsupported browser operation. This tool cannot write records or submit prompts.')
        if arguments.get('trial_selected') is not True:
            raise ProjectError('The operator must explicitly select the Gumloop trial in this Zendesk chat.')
        timeout = arguments.get('timeout_ms',30000)
        if isinstance(timeout,bool) or not isinstance(timeout,int) or not 1 <= timeout <= 60000:
            raise ProjectError('Invalid bounded browser wait.')
        if name == 'wait_browser':
            session = arguments.get('session_id')
            if not isinstance(session,str) or not session:
                raise ProjectError('The original interaction ID is required.')
            return self._backend().wait(session,timeout_ms=timeout)
        raw = arguments.get('job')
        allowed = {'ticketId','jobId','kind','startUrl','targetBinding','requiredEvidence','readerOptions'}
        if not isinstance(raw,dict) or set(raw)-allowed:
            raise ProjectError('Use a bounded browser read, not code or a workflow prompt.')
        ticket = raw.get('ticketId')
        if isinstance(ticket,bool) or not isinstance(ticket,int) or ticket < 1:
            raise ProjectError('The exact operator-selected ticket ID is required.')
        if (not isinstance(raw.get('jobId'),str) or not 1 <= len(raw['jobId']) <= 120
                or raw.get('kind') not in KINDS or not isinstance(raw.get('startUrl'),str)):
            raise ProjectError('The read job ID, surface and exact target URL are required.')
        binding = raw.get('targetBinding') or {}
        if not isinstance(binding,dict) or (binding.get('ticket_id',ticket) != ticket):
            raise ProjectError('The ticket and original target binding differ.')
        parts = urlsplit(raw['startUrl'])
        origin = 'https://' + parts.netloc
        path = parts.path[1:].split('/')
        options = raw.get('readerOptions', {})
        if (not isinstance(options,dict) or parts.scheme != 'https' or
                raw['startUrl'] != origin + parts.path or not parts.path.startswith('/') or
                any(not re.fullmatch(r'[A-Za-z0-9_-]{1,240}', segment) for segment in path)):
            raise ProjectError('Use an exact, unmodified HTTPS record path without query or fragment.')
        surface = options.get('surface')
        if surface and raw['kind'] != 'scoped_read':
            raise ProjectError('Focused record readers require scoped_read.')
        if raw['kind']=='zendesk_ticket' and origin!=TICKETS:
            raise ProjectError('Ticket reader requires the exact original ticket.')
        if path[:2] == ['agent','tickets']:
            if origin != TICKETS or len(path) != 3 or path[2] != str(ticket) or surface:
                raise ProjectError('The live ticket URL does not match the original ticket.')
        elif path[:1] == ['customers']:
            if origin != OPS or len(path) != 2 or binding.get('customer_id') != path[1] or surface not in (None,'activity'):
                raise ProjectError('The exact verified requester customer_id is required for this customer page.')
        elif path[:1] == ['property']:
            index = len(path)==2 or path[2:]==['flips']
            detail = (len(path) in (4,5) and path[2]=='flip' and binding.get('flip_token')==path[3]
                      and (len(path)==4 or path[4] in ('acquisition','resale')))
            if (origin!=OPS or not (index or detail) or binding.get('address_id') != path[1]
                    or (index and surface not in (None,'qualified_flips'))
                    or (detail and surface not in (None,'transaction','participants','assessments'))):
                raise ProjectError('The exact verified address_id and applicable flip_token must match this property URL.')
        elif path[:1] == ['properties'] and origin in LISTINGS:
            address = binding.get('address_id')
            if (not isinstance(address,str) or not re.fullmatch(r'[A-Za-z0-9_-]{1,100}',address)
                    or raw['kind']!='scoped_read' or surface!=LISTINGS[origin]
                    or (surface=='mls' and path!=['properties',address])
                    or (surface=='public_listing' and (len(path) not in (2,3) or path[-1]!='aid_'+address))):
                raise ProjectError('A verified, address-matched listing detail URL is required.')
        else:
            raise ProjectError('This project pilot supports only its exact ticket, customer and property record pages.')
        if raw['kind'] == 'home_access' and (path[:1] != ['property'] or options.get('additionalPaths')):
            raise ProjectError('Home Access reads require the exact verified property page.')
        request = {key:value for key,value in raw.items() if key != 'ticketId'}
        request.update(ownerSkill='zendesk-record-retrieval',targetBinding={**binding,'ticket_id':ticket})
        backend = self._backend()
        if isinstance(backend, ConfiguredBackend) and origin not in backend.deployment['workerContract']['allowedOrigins']:
            raise ProjectError('This origin is not enabled on the deployed worker. No job submitted. Use sufficient direct evidence or report the specific gap.')
        result = backend.read(request,reuse=arguments.get('reuse'),timeout_ms=timeout)
        # Reconcile one slow read in the existing transport. No extra planner
        # turn, second paid start, retry of an uncertain start or page reload.
        if (surface not in ('qualified_flips','transaction') or 'timeout_ms' in arguments
                or not isinstance(result,dict) or result.get('outcome')!='still_processing'
                or result.get('state') not in ('processing','running','queued','in_progress')
                or result.get('pending_approvals') or result.get('blocker') or result.get('reused')
                or not isinstance(result.get('session_id'),str) or not result['session_id']
                or result.get('id')!=result['session_id']):
            return result
        session = result['session_id']
        final = backend.wait(session,timeout_ms=25000)
        if (not isinstance(final,dict) or final.get('session_id')!=session
                or final.get('id')!=session or final.get('source_revision')!=result.get('source_revision')):
            raise ProjectError('The original browser receipt changed. Stop for review; do not resubmit.')
        merged = {**final,'wait_consumed':True}
        for field in ('polls','coordinator_wait_ms','status_retries'):
            if type(result.get(field)) is int and type(final.get(field)) is int:
                merged[field] += result[field]
        if merged.get('outcome') in ('still_processing','status_read_timeout'):
            merged.update(state='needs_review',blocker='original_read_still_pending',native_evidence=None,response=None)
        return merged

    def close(self):
        if self.backend is not None:
            self.backend.close()


def serve(service, source=sys.stdin, destination=sys.stdout):
    for line in source:
        if not line.strip():
            continue
        try:
            request = json.loads(line)
            if not isinstance(request,dict):
                raise ValueError()
        except ValueError:
            destination.write(json.dumps({'jsonrpc':'2.0','id':None,'error':{'code':-32700,'message':'Invalid JSON-RPC request'}})+'\n')
            destination.flush()
            continue
        if 'id' not in request:
            continue
        result = None
        try:
            method, params = request.get('method'), request.get('params') or {}
            if not isinstance(params,dict):
                raise ProjectError('Invalid method parameters')
            if method == 'initialize':
                result = {'protocolVersion':params.get('protocolVersion','2024-11-05'),
                    'capabilities':{'tools':{}},'serverInfo':{'name':'zendesk-gumloop-project','version':'1.0.0'},
                    'instructions':'Use only when the operator explicitly selects the Gumloop trial in this Zendesk chat and the owning skill still needs a browser-only fact. APIs/MCPs first. This tool is a read-only executor, not another workflow planner. Bind the original ticket and exact verified target. No sends, posts, record edits, approvals or action retries. After a timeout retain the same job/interaction and reconcile it. Ordinary chats keep their existing browser default.'}
            elif method == 'ping':
                result = {}
            elif method == 'tools/list':
                result = {'tools':TOOLS}
            elif method == 'tools/call':
                try:
                    value = service.call(params.get('name'),params.get('arguments',{}))
                    # One evidence packet, not duplicate text/structured copies.
                    result = {'content':[{'type':'text','text':json.dumps(value)}],'isError':False}
                except Exception as error:
                    # Known validation/transport errors contain no browser payload.
                    safe = str(error) if isinstance(error,ProjectError) or type(error).__name__ in {'PilotError','RpcError'} else 'The isolated browser read failed. Retain the original job and journal; do not resubmit automatically.'
                    result = {'content':[{'type':'text','text':safe}],'isError':True}
            else:
                raise ProjectError('Unsupported JSON-RPC method')
            response = {'jsonrpc':'2.0','id':request['id'],'result':result}
        except ProjectError:
            response = {'jsonrpc':'2.0','id':request['id'],'error':{'code':-32601,'message':'Method not found'}}
        destination.write(json.dumps(response)+'\n')
        destination.flush()


def main():
    import signal
    def stop(signum,frame):
        raise SystemExit(0)
    signal.signal(signal.SIGTERM,stop)
    service = ProjectBrowserService(globals().get('PROJECT_ROOT',Path.cwd()),globals().get('OWNER_ROUTE','zendesk'))
    try:
        serve(service)
    finally:
        service.close()


if __name__ == '__main__':
    main()
