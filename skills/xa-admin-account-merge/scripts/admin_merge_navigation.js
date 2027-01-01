// Agent 360 navigation only. Never reviews or submits a merge.
(() => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const blocked = (reason, agentIssues) => ({state: 'blocked', reason, writeAttempted: false,
    ...(reason === 'agent-details-not-ready' && agentIssues ? {agentIssues} : {})});
  const email = value => typeof value === 'string' ? value.trim().toLowerCase() : '';

  function probe({pair, keepingEmail, knownAgentUuids, nonAgentPhone}, mergeProbe, observation) {
    const stop = reason => ({state: 'blocked', reason});
    if (window !== window.top || document.hasFocus() !== false) return stop('admin-page-not-in-background');
    const route = location.pathname.match(/^\/admin\/customers\/(\d+)(?:\/(data|viewing-appointments|links|merge))?\/?$/);
    if (location.origin !== 'https://admin.opendoor.com' || route?.[1] !== String(pair.keepingAdminId)) {
      return stop('keeping-customer-route-changed');
    }
    const visible = element => element.getClientRects().length > 0
      && getComputedStyle(element).visibility !== 'hidden'
      && getComputedStyle(element).display !== 'none';
    const selector = element => {
      const parts = [];
      for (let e = element; e?.nodeType === 1; e = e.parentElement) {
        parts.unshift(e.tagName.toLowerCase() + (e.parentElement
          ? ':nth-child(' + ([...e.parentElement.children].indexOf(e) + 1) + ')' : ''));
      }
      return parts.join(' > ');
    };
    const section = route[2] || 'data';
    if (section !== 'merge') {
      const target = section === 'links' ? 'merge' : 'links';
      const links = [...document.querySelectorAll('a[href]')].filter(e => visible(e)
        && e.getAttribute('aria-disabled') !== 'true' && e.origin === location.origin
        && e.pathname === '/admin/customers/' + pair.keepingAdminId + '/' + target);
      if (links.length > 1) return stop('ambiguous-visible-navigation');
      if (links.length === 1) return {state: 'navigate', section, target, selector: selector(links[0])};
      const menu = [...document.querySelectorAll('button[uib-tooltip="Switch tabs"]')]
        .filter(e => visible(e) && !e.disabled);
      if (menu.length > 1) return stop('ambiguous-tab-menu');
      return menu.length === 1 ? {state: 'open-menu', section, target, selector: selector(menu[0])}
        : {state: 'pending', section, reason: 'customer-navigation-controls-unavailable'};
    }
    let selected;
    try { selected = mergeProbe({...pair, knownAgentUuids, nonAgentPhone, includeIdentity: true}, observation); }
    catch (error) {
      delete observation.blank;
      // Angular briefly renders headings before their identity fields. Wait only for this known transition.
      if (error?.message === 'Incomplete merge panel') return {state: 'pending', section};
      return stop('merge-identity-read-failed');
    }
    const snapshot = selected.snapshot;
    if ((snapshot.keepingUuid && snapshot.keepingUuid !== pair.keepingUuid)
        || (snapshot.duplicateUuid && snapshot.duplicateUuid !== pair.duplicateUuid)) {
      return stop('merge-pair-changed');
    }
    if (selected.errors?.length) return stop('admin-reported-error');
    if (snapshot.agentDetailsPending) return {state: 'pending', section, reason: 'agent-details-not-ready',
      agentIssues: snapshot.agentIssues};
    if (!snapshot.ready) return {state: 'pending', section};
    if (!selected.identities?.keeping?.values?.some(value => typeof value === 'string'
        && value.trim().toLowerCase() === keepingEmail.trim().toLowerCase())) {
      return stop('keeping-email-changed');
    }
    if (snapshot.removingPresent) return {state: 'candidate-selected', section, selected};
    const search = [...document.querySelectorAll('input[ng-model="customer_merge.query"]')].filter(visible);
    if (search.length > 1) return stop('candidate-pane-ambiguous');
    if (!search.length || search[0].disabled) return {state: 'pending', section, reason: 'candidate-pane-loading'};
    // Anchor on Admin's actual search control, not presentation copy. The
    // nearest candidate/heading container must stay outside either identity
    // form. Headings help bound an empty list; their wording is not identity.
    let pane;
    for (let parent = search[0].parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (/Keeping this customer|Removing\/merging this customer/.test(parent.innerText)) {
        return parent === search[0].parentElement ? stop('candidate-pane-ambiguous')
          : {state: 'pending', section, reason: 'candidate-pane-loading'};
      }
      const rows = [...parent.querySelectorAll('a.media')].filter(visible);
      const headings = [...parent.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(visible);
      if (rows.length || headings.length) { pane = parent; break; }
    }
    if (!pane) return stop('candidate-pane-ambiguous');
    const candidates = [...pane.querySelectorAll('a.media')].filter(e => visible(e)
      && e.getAttribute('aria-disabled') !== 'true').map(e => ({selector: selector(e),
      label: e.innerText.trim().replace(/\s+/g, ' '), href: e.getAttribute('href')}));
    return {state: 'merge-ready', section, candidates};
  }

  function observe(sample, options, accept, timeoutMs) {
    // Give a delayed populated status the full initial readiness window.
    const observation = {deferBlank:true};
    const read = options => sample(options, observation);
    const matches = value => value.state === 'blocked' || (accept
      ? (accept.section ? value.section === accept.section && value.state !== 'pending'
        : accept.target ? value.state === 'navigate' && value.target === accept.target
          : value.state === accept.state)
      : value.state !== 'pending');
    const current = read(options);
    if (matches(current) || timeoutMs === 0) return current;
    return new Promise((resolve, reject) => {
      let done = false, timer, fieldCheck;
      const finish = (value, error) => {
        if (done) return;
        done = true; observer.disconnect(); clearTimeout(timer); clearTimeout(fieldCheck);
        error ? reject(error) : resolve(value);
      };
      const check = () => {
        try {
          const value = read(options);
          if (matches(value)) return finish(value);
          // Property-only updates do not notify a MutationObserver.
          if (value.reason === 'agent-details-not-ready' && !fieldCheck) fieldCheck = setTimeout(() => {
            fieldCheck = null; check();
          }, 100);
        }
        catch (error) { finish(null, error); }
      };
      const observer = new MutationObserver(check);
      observer.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => {
        observation.deferBlank = false;
        try { finish(read(options)); } catch (error) { finish(null, error); }
      }, timeoutMs);
      check();
    });
  }

  // Avoid background mouse fallback only on these non-submitting controls.
  // Recheck the observed route and exact visible target within the same task.
  function activateNavigation({selector,accept,section,id,candidate}) {
    const stop = reason => ({ok:false,reason});
    const root = '/admin/customers/' + id;
    const path = location.pathname.replace(/\/$/, '');
    if (location.origin !== 'https://admin.opendoor.com' || window !== window.top
        || (path !== root + '/' + section && !(section === 'data' && path === root)))
      return stop('keeping-customer-route-changed');
    if (document.hasFocus() !== false) return stop('admin-page-not-in-background');
    const matches = document.querySelectorAll(selector);
    const el = matches[0];
    if (matches.length !== 1 || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})
        || el.closest('[inert],[disabled],[aria-disabled=true],[download]') || el.form
        || (el.target && el.target !== '_self') || document.querySelector('base[target]'))
      return stop('navigation-control-unavailable');
    if (accept.target) {
      if (!el.matches('button[uib-tooltip="Switch tabs"]') || el.hasAttribute('ng-click'))
        return stop('navigation-menu-changed');
    } else if (accept.section) {
      if (!['links','merge'].includes(accept.section) || !el.matches('a[href]') || el.origin !== location.origin
          || el.pathname !== root + '/' + accept.section || el.hasAttribute('ng-click'))
        return stop('navigation-link-changed');
    } else if (section !== 'merge' || !candidate || !el.matches('a.media')
        || el.getAttribute('ng-click') !== 'customer_merge.setMergeCandidate(customer)'
        || el.getAttribute('href') !== candidate.href || !['#','',null].includes(candidate.href)
        || el.innerText.trim().replace(/\s+/g,' ') !== candidate.label) return stop('candidate-changed-or-ambiguous');
    const rect = el.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
    if (!hit || !el.contains(hit) || hit.closest('a,button,select,input,[role=button]') !== el)
      return stop('navigation-control-covered');
    el.click();
    return {ok:true};
  }

  function agent360({tools, guard, mergeProbeSource, timeoutMs = 10000, knownAgentUuids = [], nonAgentPhone} = {}) {
    if (!tools || !guard || !mergeProbeSource || !Number.isFinite(timeoutMs)
        || timeoutMs < 0 || timeoutMs > 10000) throw Error('invalid-merge-navigation-adapter');
    const counts = {reads: 0, clicks: 0};
    const read = async ({pair, keepingEmail, accept = null, remainingMs = timeoutMs}) => {
      counts.reads++;
      const code = '(' + observe.toString() + ')'
        + '((options,observation)=>(' + probe.toString() + ')(options,(' + mergeProbeSource + '),observation),'
        + JSON.stringify({pair, keepingEmail, knownAgentUuids, nonAgentPhone}) + ',' + JSON.stringify(accept) + ','
        + Math.max(0, Math.min(timeoutMs, remainingMs)) + ')';
      return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
    };
    return {
      timeoutMs, counts, read,
      async advance({selector, accept, section, candidate, ...options}) {
        const args = {selector,accept,section,id:options.pair.keepingAdminId,candidate};
        const code = '(' + activateNavigation.toString() + ')(' + JSON.stringify(args) + ')';
        try {
          counts.clicks++;
          let reply;
          try { reply = await tools.mcp__browser_mcp__browser_execute_script({code}); }
          catch { /* Unknown delivery: observe the destination once below. */ }
          const result = reply === undefined ? {maybe_landed:true} : guard.read(reply).result;
          if (result?.ok !== true && result?.maybe_landed !== true)
            return blocked(result?.reason || 'navigation-click-unverified');
        } catch { return blocked('navigation-click-unverified'); }
        try {
          const current = await read({...options,accept});
          const reached = current?.state !== 'blocked' && (accept.section
            ? current?.section === accept.section && current.state !== 'pending'
            : accept.target ? current?.state === 'navigate' && current.target === accept.target
              : current?.state === accept.state);
          return reached ? current : blocked(current?.reason || 'navigation-postcondition-unverified',current?.agentIssues);
        } catch { return blocked('navigation-postcondition-unverified'); }
      },
    };
  }

  // Pass the host's tools object at the call site. Capture the two methods
  // before constructing adapters: a late lookup through a locally shadowed
  // "tools" proxy can recurse before the first observation ever reaches Admin.
  function bindAgent360(host, {guard, runner, mergeProbeSource, timeoutMs, knownAgentUuids = [],
      phoneOnlyDuplicate, nonAgentDuplicate} = {}) {
    const inspect = host?.mcp__browser_mcp__browser_execute_script;
    const click = host?.mcp__browser_mcp__browser_click;
    if (typeof inspect !== 'function' || typeof click !== 'function') throw Error('browser-tools-unavailable');
    const counts = {calls: 0};
    const direct = {
      mcp__browser_mcp__browser_execute_script(args) { counts.calls++; return inspect.call(host, args); },
      mcp__browser_mcp__browser_click(args) { counts.calls++; return click.call(host, args); },
    };
    // Reduce the retained get-customer snapshot locally. Unknown role or
    // omitted fields are not proof that the duplicate has no Agent form.
    const blank = v => v === null || (typeof v === 'string' && !v.trim());
    const phone = row => {
      const value = row?.number?.value;
      return typeof value === 'string' && /^(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}$/.test(value)
        ? value.replace(/\D/g,'').slice(-10) : null;
    };
    // Keep the older phone-only option narrow. Never combine two snapshots.
    const duplicate = nonAgentDuplicate && phoneOnlyDuplicate ? null : nonAgentDuplicate ?? phoneOnlyDuplicate;
    const number = phone(duplicate?.primaryPhoneNumber);
    const address = email(duplicate?.primaryEmail?.address?.value);
    const named = nonAgentDuplicate && [duplicate?.firstName,duplicate?.lastName].every(
      v => typeof v === 'string' && v.trim()) && /^[^\s@]+@[^\s@]+$/.test(address);
    const phoneOnly = duplicate && blank(duplicate.firstName) && blank(duplicate.lastName)
      && duplicate.primaryEmail === null;
    const nonAgentPhone = duplicate?.isAgent === false && duplicate.uuid && number
      && (phoneOnly || named)
      && Array.isArray(duplicate.otherEmails) && !duplicate.otherEmails.length
      && Array.isArray(duplicate.otherPhoneNumbers) && duplicate.otherPhoneNumbers.every(row => phone(row) === number)
      ? {uuid:duplicate.uuid, number, ...(named ? {email:address} : {})} : undefined;
    return {
      counts,
      navigation: agent360({tools: direct, guard, mergeProbeSource, timeoutMs, knownAgentUuids, nonAgentPhone}),
      actions: runner.agent360({tools: direct, guard, probeSource: mergeProbeSource, timeoutMs, knownAgentUuids, nonAgentPhone}),
    };
  }

  function gate(options) {
    const {operationId, pair, journal} = options;
    if (!operationId || typeof operationId !== 'string' || !/^\d+$/.test(String(pair?.keepingAdminId))
        || !pair.keepingUuid || !pair.duplicateUuid || pair.keepingUuid === pair.duplicateUuid
        || !email(options.keepingEmail) || options.identityVerified !== true || options.mergeAuthorized !== true
        || options.pristineTaskTab !== true || options.priorWriteUncertain !== false || !Array.isArray(journal)) {
      return blocked('retained-task-identity-and-authority-required');
    }
    const excluded = options.exclusions === undefined ? [] : options.exclusions;
    if (!Array.isArray(excluded) || [...excluded,...(options.exclusion===undefined?[]:[options.exclusion])]
        .some(e=>e?.action!=='exclude-protected-profile' || !options.requestId
          || e.requestId!==options.requestId || e.keepingUuid!==pair.keepingUuid
          || e.keepingEmail!==options.keepingEmail || !e.duplicateUuid
          || e.duplicateUuid===pair.duplicateUuid || e.operationId===operationId))
      return blocked('outside-remaining-merge-scope');
    if (journal.some(entry => !['verified', 'rejected'].includes(entry?.state))) {
      return blocked('reconcile-submitted-merge-before-navigation');
    }
    if (journal.some(entry => entry.state === 'rejected')) return blocked('prior-merge-rejected');
    const completed = journal.find(entry => same(entry.pair, pair) && entry.state === 'verified');
    return completed ? {state: 'already-verified', writeAttempted: false, receipt: completed.outcome} : null;
  }

  async function open(options = {}) {
    const stopped = gate(options);
    if (stopped) return stopped;
    const {io, pair, keepingEmail, operationId} = options;
    const deadline = Date.now() + Math.min(10000, io?.timeoutMs ?? 10000);
    const args = () => ({pair, keepingEmail, remainingMs: Math.max(0, deadline - Date.now())});
    const clicked = new Set();
    let current;
    try { current = await io.read(args()); }
    catch { return blocked('navigation-initial-read-failed'); }
    try {
      for (let transitions = 0; transitions < 6; transitions++) {
        if (['merge-ready', 'candidate-selected'].includes(current?.state)) {
          return {...current, operationId, pair, keepingEmail, writeAttempted: false};
        }
        if (!['open-menu', 'navigate'].includes(current?.state)) {
          return blocked(current?.reason || 'customer-navigation-not-ready',current?.agentIssues);
        }
        const action = current.state + ':' + current.target;
        if (clicked.has(action)) return blocked('navigation-did-not-advance');
        clicked.add(action);
        current = await io.advance({...args(), selector: current.selector, section:current.section,
          accept: current.state === 'open-menu' ? {target: current.target} : {section: current.target}});
      }
      return blocked('navigation-transition-limit');
    } catch { return blocked('navigation-action-unverified'); }
  }

  async function select(options = {}) {
    const stopped = gate(options);
    if (stopped) return stopped;
    const {io, pair, keepingEmail, operationId, prepared, candidate} = options;
    if (prepared?.operationId !== operationId || !same(prepared.pair, pair)
        || email(prepared.keepingEmail) !== email(keepingEmail)
        || prepared.state !== 'merge-ready' || !prepared.candidates?.some(value => same(value, candidate))) {
      return blocked('reviewed-candidate-and-original-target-required');
    }
    try {
      const deadline = Date.now() + Math.min(10000, io?.timeoutMs ?? 10000);
      const args = () => ({pair, keepingEmail, remainingMs: Math.max(0, deadline - Date.now())});
      const current = await io.read(args());
      if (current?.state === 'candidate-selected') return {...current, writeAttempted: false};
      if (current?.state !== 'merge-ready') return blocked(current?.reason || 'merge-page-not-ready',current?.agentIssues);
      const matches = current.candidates.filter(value => value.label === candidate.label && value.href === candidate.href);
      if (matches.length !== 1) return blocked('candidate-changed-or-ambiguous');
      const selected = await io.advance({...args(), selector: matches[0].selector, candidate:matches[0],
        section:current.section, accept: {state: 'candidate-selected'}});
      return {...selected, writeAttempted: false};
    } catch { return blocked('candidate-selection-unverified'); }
  }
  // A just-saved address may lag in the Admin email index. One alternate
  // Customers search can locate the existing record; it never selects a
  // survivor or submits a merge. Caller supplies only documented UI reads.
  async function recoverUpdatedKeeper(options = {}) {
    const {operationId, saved, keepingUuid, keepingEmail, callerPhone, journal, recovery,
      searchPhone, readRecord} = options;
    const digits = v => String(v || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    const phone = digits(callerPhone);
    const matches = record => record?.uuid === keepingUuid && email(record.email) === email(keepingEmail)
      && digits(record.phone) === phone;
    if (!operationId || !keepingUuid || !email(keepingEmail) || !/^\d{10}$/.test(phone)
        || options.identityVerified !== true || options.mergeAuthorized !== true
        || options.pristineTaskTab !== true || options.priorWriteUncertain !== false
        || options.emailSearch !== 'settled-no-match' || saved?.freshlyVerified !== true || !matches(saved)
        || !Array.isArray(journal) || journal.length || recovery?.operationId !== operationId
        || recovery.attempted !== false || typeof searchPhone !== 'function' || typeof readRecord !== 'function') {
      return blocked('updated-keeper-recovery-not-qualified');
    }
    recovery.attempted = true;
    try {
      const result = await searchPhone(callerPhone);
      if (result?.settled !== true || digits(result.query) !== phone || !Array.isArray(result.rows)) {
        return blocked('phone-search-not-settled');
      }
      const rows = result.rows.filter(row => digits(row.phone) === phone);
      if (rows.length !== 1) return blocked('phone-result-missing-or-ambiguous');
      const row = rows[0];
      const id = /^(?:https:\/\/admin\.opendoor\.com)?\/admin\/customers\/(\d+)(?:\/(?:data|links|viewing-appointments))?\/?$/.exec(row.href)?.[1];
      if (!id || (row.uuid && row.uuid !== keepingUuid) ||
          (row.email && email(row.email) !== email(keepingEmail))) return blocked('phone-result-conflict');
      const record = await readRecord(row);
      if (String(record?.adminId) !== id || !matches(record)) return blocked('updated-keeper-not-verified');
      return {state:'keeper-verified', keepingAdminId:id, keepingUuid, writeAttempted:false};
    } catch { return blocked('updated-keeper-read-failed'); }
  }
  return Object.freeze({agent360, bindAgent360, open, select, recoverUpdatedKeeper});
})()
