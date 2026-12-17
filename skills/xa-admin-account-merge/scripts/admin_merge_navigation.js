// Read-only observations + documented UI navigation. Never reviews or submits a merge.
(() => {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const blocked = reason => ({state: 'blocked', reason, writeAttempted: false});
  const email = value => typeof value === 'string' ? value.trim().toLowerCase() : '';

  function probe({pair, keepingEmail}, mergeProbe) {
    const stop = reason => ({state: 'blocked', reason});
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
    try { selected = mergeProbe({...pair, includeIdentity: true}); }
    catch (error) {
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

  function observe(read, options, accept, timeoutMs) {
    const matches = value => value.state === 'blocked' || (accept
      ? (accept.section ? value.section === accept.section && value.state !== 'pending'
        : accept.target ? value.state === 'navigate' && value.target === accept.target
          : value.state === accept.state)
      : value.state !== 'pending');
    const current = read(options);
    if (matches(current) || timeoutMs === 0) return current;
    return new Promise((resolve, reject) => {
      let done = false, timer;
      const finish = (value, error) => {
        if (done) return;
        done = true; observer.disconnect(); clearTimeout(timer);
        error ? reject(error) : resolve(value);
      };
      const check = () => {
        try { const value = read(options); if (matches(value)) finish(value); }
        catch (error) { finish(null, error); }
      };
      const observer = new MutationObserver(check);
      observer.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => {
        try { finish(read(options)); } catch (error) { finish(null, error); }
      }, timeoutMs);
      check();
    });
  }

  function agent360({tools, guard, mergeProbeSource, timeoutMs = 10000} = {}) {
    if (!tools || !guard || !mergeProbeSource || !Number.isFinite(timeoutMs)
        || timeoutMs < 0 || timeoutMs > 10000) throw Error('invalid-merge-navigation-adapter');
    const counts = {reads: 0, clicks: 0};
    const read = async ({pair, keepingEmail, accept = null, remainingMs = timeoutMs}) => {
      counts.reads++;
      const code = '(' + observe.toString() + ')'
        + '((options)=>(' + probe.toString() + ')(options,(' + mergeProbeSource + ')),'
        + JSON.stringify({pair, keepingEmail}) + ',' + JSON.stringify(accept) + ','
        + Math.max(0, Math.min(timeoutMs, remainingMs)) + ')';
      return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
    };
    return {
      timeoutMs, counts, read,
      async advance({selector, accept, ...options}) {
        let current;
        try {
          await guard.step(async () => {
            counts.clicks++;
            return tools.mcp__browser_mcp__browser_click({selector});
          }, async () => {
            current = await read({...options, accept});
            return current?.state !== 'blocked' && (accept.section
              ? current?.section === accept.section && current.state !== 'pending'
              : accept.target ? current?.state === 'navigate' && current.target === accept.target
                : current?.state === accept.state);
          });
        } catch {
          // Preserve a concrete read-only target/access blocker without exposing raw page/tool text.
          return blocked(current?.reason || (current ? 'navigation-postcondition-unverified' : 'navigation-click-unverified'));
        }
        return current;
      },
    };
  }

  // Pass the host's tools object at the call site. Capture the two methods
  // before constructing adapters: a late lookup through a locally shadowed
  // "tools" proxy can recurse before the first observation ever reaches Admin.
  function bindAgent360(host, {guard, runner, mergeProbeSource, timeoutMs} = {}) {
    const inspect = host?.mcp__browser_mcp__browser_execute_script;
    const click = host?.mcp__browser_mcp__browser_click;
    if (typeof inspect !== 'function' || typeof click !== 'function') throw Error('browser-tools-unavailable');
    const counts = {calls: 0};
    const direct = {
      mcp__browser_mcp__browser_execute_script(args) { counts.calls++; return inspect.call(host, args); },
      mcp__browser_mcp__browser_click(args) { counts.calls++; return click.call(host, args); },
    };
    return {
      counts,
      navigation: agent360({tools: direct, guard, mergeProbeSource, timeoutMs}),
      actions: runner.agent360({tools: direct, guard, probeSource: mergeProbeSource, timeoutMs}),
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
    if (journal.some(entry => ['submitted', 'unconfirmed'].includes(entry.state))) {
      return blocked('reconcile-submitted-merge-before-navigation');
    }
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
          return blocked(current?.reason || 'customer-navigation-not-ready');
        }
        const action = current.state + ':' + current.target;
        if (clicked.has(action)) return blocked('navigation-did-not-advance');
        clicked.add(action);
        current = await io.advance({...args(), selector: current.selector,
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
      if (current?.state !== 'merge-ready') return blocked(current?.reason || 'merge-page-not-ready');
      const matches = current.candidates.filter(value => value.label === candidate.label && value.href === candidate.href);
      if (matches.length !== 1) return blocked('candidate-changed-or-ambiguous');
      const selected = await io.advance({...args(), selector: matches[0].selector, accept: {state: 'candidate-selected'}});
      return {...selected, writeAttempted: false};
    } catch { return blocked('candidate-selection-unverified'); }
  }
  return Object.freeze({agent360, bindAgent360, open, select});
})()
