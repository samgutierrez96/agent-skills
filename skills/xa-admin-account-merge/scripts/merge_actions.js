// Staged Admin UI execution. Never selects people, authorizes a merge or retries a write.
(() => {
  const copy = value => JSON.parse(JSON.stringify(value));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const pairKeys = ['keepingAdminId', 'keepingUuid', 'duplicateUuid'];
  const pairMatches = (pair, p) => pairKeys.every(key => String(p?.snapshot?.[key]) === String(pair?.[key]));
  const identityMatches = (a, b) => a?.identities?.keeping && a?.identities?.removing
    && same(a.identities, b?.identities);
  // Before warning review only, Admin can finish rendering the labelled
  // status and insert another display of a contact already on this same card.
  // Preserve every original value in order and keep the full final snapshot.
  const phone = value => {
    if (typeof value !== 'string' || !/^(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}$/.test(value)) return null;
    const digits = value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    return digits.length === 10 ? digits : null;
  };
  function settledCard(old, fresh) {
    if (same(old, fresh)) return true;
    if (!old?.uuid || old.uuid !== fresh?.uuid || old.agentStatus !== fresh.agentStatus || !Array.isArray(old.values)
        || !Array.isArray(fresh.values)) return false;
    const values = fresh.values.slice();
    const index = fresh.homeAccessIndex;
    if (Number.isInteger(index) && old.values[index] === ''
        && /^(deny|allow|restricted|unrestricted)$/i.test(values[index])
        && (old.homeAccessIndex == null || old.homeAccessIndex === index)) {
      values[index] = '';
    } else if (index !== old.homeAccessIndex) return false;
    if (values.length === old.values.length + 1) {
      const extra = values.findIndex((value, i) => value !== old.values[i]);
      const number = phone(values[extra]);
      const repeatedPhone = number && old.values.some(value => phone(value) === number);
      const repeatedEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values[extra])
        && old.values.includes(values[extra]);
      if (!repeatedPhone && !repeatedEmail) return false;
      values.splice(extra, 1);
    }
    return same(old.values, values);
  }
  const settledPair = (a, b) => ['keeping', 'removing'].every(role =>
    a?.identities?.[role]?.uuid === a.snapshot[role === 'keeping' ? 'keepingUuid' : 'duplicateUuid']
      && settledCard(a.identities[role], b?.identities?.[role]));
  const blocked = reason => ({state: 'blocked', reason, writeAttempted: false});
  const protectedReason = 'protected-opendoor-login';
  const protectedStop = {reason:protectedReason, nextStep:'retain-selected-keeper',
    retryMerge:false};
  const loginWarning = text => /\blogins?\b|soft deleted|\bsign[ -]?ins?\b|\bregistration\b/i.test(text);
  const protectedEmail = email => /@opendoor\.com$/i.test(email);
  const protectedWarning = warning => /@opendoor\.com\s+will be (?:soft deleted|(?:permanently )?disabled)\b/i.test(warning);
  // Only this exact Admin notice is eligible for a disclosed, conditional group
  // decision. Text wrapping sometimes joins adjacent words in the DOM.
  function standardLogin(warning) {
    const match = /^Are you really sure\? This cannot be undone\. I'm sure\. Merge them\. Both of these customers have logins \(humans\)\. The keeping \(left\) customer's login will be kept\. ([^\s@]+@[^\s@]+) will be soft deleted, blocking any future logins ?or attempts to register with that email address\. If you wish to keep \1 for logging in please initiate ?merge from the other customer\.(?: This qualification data will be (?:kept|deleted)[.!]?)*$/
      .exec(warning.trim().replace(/\s+/g, ' '));
    return match?.[1];
  }
  // The disclosed scope is frozen before the first write. Each operation has
  // its own UUID and login; never treat a single-pair answer as a wildcard.
  function groupMatches({loginGroupApproval: group, requestId, operationId, pair, reviewed, keepingEmail}) {
    if (!group || group.approved !== true || group.samePersonConfirmed !== true
        || typeof requestId !== 'string' || !requestId.trim() || group.requestId !== requestId
        || group.keepingUuid !== pair.keepingUuid || group.keepingEmail !== keepingEmail
        || !Array.isArray(group.removals) || group.removals.length < 2) return false;
    const ids = new Set([pair.keepingUuid]), ops = new Set(), emails = new Set();
    const valid = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!valid(keepingEmail)) return false;
    emails.add(keepingEmail.toLowerCase());
    for (const row of group.removals) {
      if (!valid(row?.email) || protectedEmail(row.email) || emails.has(row.email.toLowerCase())
          || !row.duplicateUuid || ids.has(row.duplicateUuid)
          || !row.operationId || ops.has(row.operationId)) return false;
      ids.add(row.duplicateUuid); ops.add(row.operationId); emails.add(row.email.toLowerCase());
    }
    const login = standardLogin(reviewed.before.warningText);
    const {keeping, removing} = reviewed.before.identities || {};
    return !!login && keeping?.uuid === pair.keepingUuid && removing?.uuid === pair.duplicateUuid
      && keeping.values?.find(valid) === keepingEmail && removing.values?.find(valid) === login
      && group.removals.some(row => row.operationId === operationId
        && row.duplicateUuid === pair.duplicateUuid && row.email === login);
  }

  // Classification only. A pre-submit warning, missing response, generic
  // failure or stale toast cannot establish a refusal for the retained pair.
  function protectedRejection(result, pair, before) {
    return !!pair?.keepingUuid && !!pair.duplicateUuid && pair.keepingUuid !== pair.duplicateUuid
      && /^\d+$/.test(String(pair.keepingAdminId))
      && before?.state === 'confirmation-ready' && pairMatches(pair,before)
      && before.snapshot.ready === true && before.snapshot.removingPresent === true
      && before.snapshot.confirmationPresent === true && before.errors?.length === 0
      && pairMatches(pair, result) && result.state === 'unverified'
      && result.snapshot.removingPresent === true && result.snapshot.confirmationPresent === true
      && result.snapshot.successVisible === false && result.errors?.length === 1 && typeof result.errors[0] === 'string'
      && /^Could not merge customers\s+Cannot delete human with opendoor\.com email\. Try keeping the other customer\.$/
        .test(result.errors[0].trim());
  }
  function isRejected(row) {
    return row?.state === 'rejected' || (row?.state === 'unconfirmed'
      && row.outcome?.adminRejected === true && row.outcome.reason === protectedReason
      && row.outcome.writeAttempted === true && row.operationId === row.outcome.operationId
      && same(row.pair, row.outcome.pair));
  }
  function pendingReason(journal) {
    if (journal.some(row => row?.state !== 'verified' && !isRejected(row)))
      return 'prior-submission-reconcile-only';
    return journal.some(isRejected) ? 'prior-merge-rejected' : null;
  }
  // Rebuild missing in-memory evidence from the original call's completed
  // events only. No browser calls and no interpretation of message text.
  function recoverJournal({events,threadId,keepingUuid,submittedUuids,excludedUuid} = {}) {
    const no = () => blocked('incomplete-merge-history');
    if (!threadId || !keepingUuid || !excludedUuid || !Array.isArray(events)
        || !Array.isArray(submittedUuids) || !submittedUuids.includes(excludedUuid)
        || submittedUuids.includes(keepingUuid) || new Set(submittedUuids).size !== submittedUuids.length)
      return no();
    function decode(item) {
      const content=item.result?.content;
      if (item.type !== 'McpToolCall' || item.server !== 'browser-mcp'
          || item.status !== 'completed' || item.error || item.result?.isError
          || content?.length !== 1 || content[0].type !== 'text') throw Error();
      return JSON.parse(content[0].text);
    }
    const journal=[];
    let after;
    try {
      for (const [i,event] of events.entries()) {
        if (event.type !== 'item_completed' || event.thread_id !== threadId || !event.item) return no();
        if (event.item.tool !== 'browser_click') continue;
        const seq=events.slice(i-1,i+2);
        if (!event.turn_id || seq.length !== 3 || seq.some(e=>e.turn_id !== event.turn_id)
            || seq[0].item.tool !== 'browser_execute_script'
            || seq[2].item.tool !== 'browser_execute_script') return no();
        const [a,b,c]=seq.map(e=>decode(e.item));
        const before=a.result, result=c.result, snap=before.snapshot;
        const pair={keepingAdminId:snap.keepingAdminId,keepingUuid,duplicateUuid:snap.duplicateUuid};
        const operationId=event.item.id;
        if (!operationId || journal.some(row=>row.operationId===operationId)
            || !/^\d+$/.test(String(snap.keepingAdminId)) || !pairMatches(pair,before)
            || pair.duplicateUuid !== submittedUuids[journal.length] || !pair.duplicateUuid
            || before.identities?.keeping?.uuid !== keepingUuid
            || before.identities?.removing?.uuid !== pair.duplicateUuid
            || before.state !== 'confirmation-ready' || snap.ready !== true
            || snap.removingPresent !== true || snap.confirmationPresent !== true
            || snap.successVisible !== false || before.errors?.length !== 0 || !before.warningText
            || !before.controls?.submit || !same(event.item.arguments,{selector:before.controls.submit})
            || b.ok !== true || b.error || a.error || c.error) return no();
        const excluded=pair.duplicateUuid===excludedUuid;
        if (excluded) {
          if (!protectedRejection(result,pair,before)) return no();
          after=result;
        } else if (result.state !== 'verified' || result.evidence !== 'merge-success-toast'
            || result.snapshot?.successVisible !== true || result.snapshot.ready !== true
            || result.snapshot.keepingUuid !== keepingUuid || result.errors?.length !== 0
            || result.snapshot.keepingAdminId !== pair.keepingAdminId
            || (result.snapshot.removingPresent && result.snapshot.duplicateUuid !== pair.duplicateUuid))
          return no();
        const state=excluded?'rejected':'verified';
        journal.push({operationId,pair,state,before,outcome:{operationId,pair,state,writeAttempted:true,
          ...(excluded?{...protectedStop,adminRejected:true}:{evidence:result.evidence})}});
      }
    } catch { return no(); }
    if (!after || journal.length!==submittedUuids.length) return no();
    return {state:'recovered',writeAttempted:false,journal:copy(journal),after:copy(after)};
  }

  // A directory miss can only narrow work. It never authorizes a merge,
  // deletion, contact change, or inference about who owns a login.
  async function directoryExclusion({requestId,operationId,keeper,candidate,keepingEmail,
      keeperVerified,duplicateVerified,mergeAuthorized,lookup,priorWriteUncertain,journal,
      callerPhone,after} = {}) {
    const raw=candidate?.primaryEmail?.address?.value;
    if (typeof raw!=='string' || !protectedEmail(raw.trim())) return {state:'not-applicable',writeAttempted:false};
    const email=raw.trim().toLowerCase();
    if (!requestId || !operationId || !keeper?.uuid || !candidate?.uuid || keeper.uuid===candidate.uuid
        || keeperVerified!==true || duplicateVerified!==true || mergeAuthorized!==true
        || priorWriteUncertain!==false || !Array.isArray(journal) || typeof keepingEmail!=='string' || !keepingEmail
        || keeper.primaryEmail?.address?.value!==keepingEmail
        || keepingEmail.trim().toLowerCase()===email || !/^[a-z0-9._%+'-]+@opendoor\.com$/.test(email)
        || journal.some(e=>e?.pair?.keepingUuid!==keeper.uuid || (e.operationId!==operationId
          && (e.state!=='verified' || e.pair.duplicateUuid===candidate.uuid))))
      return blocked('unresolved-directory-scope');
    const exclusion={action:'exclude-protected-profile',source:'employee-directory-no-match',
      requestId,operationId,keepingUuid:keeper.uuid,keepingEmail,duplicateUuid:candidate.uuid,excludedEmail:raw};
    // Existing submissions need independent proof of refusal, never a
    // directory result in place of a missing action receipt.
    const previous=journal.some(e=>e.operationId===operationId)
      ? excludeProtected({requestId,decision:exclusion,keeper,excluded:candidate,callerPhone,
          keepingEmail,journal,after}) : null;
    if (previous && previous.state!=='scoped') return previous;
    const original=copy(journal);
    let result;
    try { result=await lookup(email); }
    catch { return blocked('employee-directory-unavailable'); }
    const blocks=result?.content;
    if (result?.isError || result?.error || result?.errors || result?.truncated || result?.nextCursor
        || result?.partial || result?.hasMore || result?.ok===false || result?.sessionExpired
        || (result?.status && !['success','completed','ok'].includes(result.status))
        || result?.structuredContent != null || blocks?.length!==1 || blocks[0]?.type!=='text'
        || typeof blocks[0].text!=='string') return blocked('employee-directory-unavailable');
    if (!/^No results were returned by Employee Search\.(?: Try a Glean Search to search more broadly\.)?$/
        .test(blocks[0].text.trim())) return blocked('employee-directory-match-or-unresolved');
    if (candidate.uuid!==exclusion.duplicateUuid || candidate.primaryEmail?.address?.value!==raw
        || keeper.uuid!==exclusion.keepingUuid || keeper.primaryEmail?.address?.value!==keepingEmail
        || !same(journal,original))
      return blocked('changed-directory-scope');
    return previous || {state:'excluded',writeAttempted:false,exclusion};
  }

  // Project only a known rejected pair out of this request's worklist.
  // Keep the original journal intact. Never manufacture a success receipt.
  function excludeProtected({requestId, decision, keeper, excluded, callerPhone, keepingEmail,
      journal, after} = {}) {
    const no = () => blocked('protected-exclusion-not-verified');
    const number = phone(callerPhone);
    const current = (customer, uuid, email) => !!uuid && customer?.uuid === uuid
      && typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      && customer.primaryEmail?.address?.value === email
      && phone(customer.primaryPhoneNumber?.number?.value) === number;
    if (!requestId || decision?.requestId !== requestId || decision.action !== 'exclude-protected-profile'
        || !decision.operationId || !number || decision.keepingUuid === decision.duplicateUuid
        || !current(keeper,decision.keepingUuid,keepingEmail) || keepingEmail !== decision.keepingEmail
        || !current(excluded,decision.duplicateUuid,decision.excludedEmail)
        || !protectedEmail(decision.excludedEmail) || protectedEmail(keepingEmail)
        || !Array.isArray(journal)) return no();
    const matches = journal.filter(e => e?.operationId === decision.operationId);
    if (matches.length !== 1) return no();
    const [entry] = matches;
    const pair = entry?.pair, before = entry?.before, receipt = entry?.outcome;
    if (pair?.keepingUuid !== keeper.uuid || pair.duplicateUuid !== excluded.uuid
        || !/^\d+$/.test(String(pair.keepingAdminId))
        || !same(receipt?.pair,pair) || receipt.operationId !== entry.operationId
        || receipt.writeAttempted !== true || receipt.state !== entry.state
        || !['unconfirmed','rejected'].includes(entry.state)
        || before?.state !== 'confirmation-ready' || !pairMatches(pair,before)
        || before.snapshot.ready !== true || before.errors?.length !== 0
        || before.identities?.keeping?.uuid !== keeper.uuid
        || before.identities?.removing?.uuid !== excluded.uuid
        || !before.identities.keeping.values?.includes(keepingEmail)
        || !before.identities.removing.values?.includes(decision.excludedEmail)
        || typeof before.warningText !== 'string' || standardLogin(before.warningText) !== decision.excludedEmail)
      return no();
    const explicit = receipt.adminRejected === true && receipt.reason === protectedReason;
    if (!explicit && !(entry.state === 'unconfirmed' && receipt.reason === 'admin-reported-error'
        && protectedRejection(after,pair,before))) return no();
    const active = journal.filter(row => row !== entry);
    const ids = new Set([keeper.uuid,excluded.uuid]), operations = new Set([entry.operationId]);
    for (const row of active) {
      if (row?.state !== 'verified' || row.outcome?.state !== 'verified'
          || row.outcome.writeAttempted !== true || !row.operationId || operations.has(row.operationId)
          || row.outcome.operationId !== row.operationId || !same(row.pair,row.outcome.pair)
          || row.pair?.keepingUuid !== keeper.uuid || !row.pair.duplicateUuid || ids.has(row.pair.duplicateUuid)
          || String(row.pair.keepingAdminId) !== String(pair.keepingAdminId)) return no();
      ids.add(row.pair.duplicateUuid); operations.add(row.operationId);
    }
    return {state:'scoped', writeAttempted:false, exclusion:copy(decision),
      excludedEntry:copy(entry), journal:copy(active)};
  }

  function scopeMatches({requestId, exclusion, exclusions = [], pair, operationId, keepingEmail}) {
    if (!Array.isArray(exclusions)) return false;
    const omitted=exclusion===undefined ? exclusions : [...exclusions,exclusion];
    return omitted.every(e=>e?.action === 'exclude-protected-profile'
      && !!requestId && requestId === e.requestId && pair.keepingUuid === e.keepingUuid
      && !!keepingEmail && keepingEmail === e.keepingEmail && !!e.duplicateUuid
      && pair.duplicateUuid !== e.duplicateUuid && operationId !== e.operationId);
  }
  const agentBlocked = snapshot => ({...blocked('agent-details-not-ready'),
    ...(snapshot.agentIssues ? {agentIssues:snapshot.agentIssues} : {})});

  // One read-only browser call waits for actual DOM changes, returning immediately when ready.
  function observe(probe, options, states, timeoutMs) {
    const observation = {};
    let awaitingAgent = false;
    const backgroundLost = () => !options.submitted && (window !== window.top || document.hasFocus() !== false);
    const focusBlock = {state:'blocked',reason:'admin-page-not-in-background'};
    const read = () => {
      if (backgroundLost()) return focusBlock;
      let p;
      try { p = probe(options, observation); }
      catch (error) {
        // The heading can render before its fields after candidate selection.
        // Observe that one known loading state, not another tool/model recovery.
        if (error?.message === 'Incomplete merge panel') {
          delete observation.blank;
          return null;
        }
        throw error;
      }
      const s = p.snapshot;
      awaitingAgent = s.agentDetailsPending === true;
      if (p.errors?.length || (s.keepingUuid && s.keepingUuid !== options.keepingUuid)
          || (s.duplicateUuid && s.duplicateUuid !== options.duplicateUuid)) return p;
      return states.includes(p.state) ? p : null;
    };
    const current = read();
    if (current || timeoutMs === 0) return current || probe(options);
    return new Promise((resolve, reject) => {
      let done = false, timer, fieldCheck;
      const finish = (value, error) => {
        if (done) return;
        done = true; observer.disconnect(); clearTimeout(timer); clearTimeout(fieldCheck);
        error ? reject(error) : resolve(value);
      };
      const check = () => {
        try {
          const value = read();
          if (value) return finish(value);
          // A framework setting input.value need not fire a DOM mutation.
          if (awaitingAgent && !fieldCheck) fieldCheck = setTimeout(() => {
            fieldCheck = null; check();
          }, 100);
        }
        catch (error) { finish(null, error); }
      };
      const observer = new MutationObserver(check);
      observer.observe(document.documentElement,
        {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => {
        try { finish(backgroundLost() ? focusBlock : probe(options, observation)); } catch (error) { finish(null, error); }
      }, timeoutMs);
      check();
    });
  }

  // The first button only reveals the warning. Never accept the irreversible
  // button here: that is a separate, journaled browser_click after review.
  function revealWarning(selector, id, allowScroll) {
    if (window !== window.top || document.hasFocus() !== false) return 'admin-page-not-in-background';
    if (location.origin !== 'https://admin.opendoor.com'
        || location.pathname.replace(/\/$/,'') !== '/admin/customers/' + id + '/merge')
      return 'keeping-customer-route-changed';
    const buttons = document.querySelectorAll(selector);
    const el = buttons[0];
    const rendered = action => [...document.querySelectorAll('button[ng-click="' + action + '"]')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    if (buttons.length !== 1 || !el.matches('button[ng-click="customer_merge.warned = true"]')
        || rendered('customer_merge.warned = true').length !== 1
        || el.form || el.matches(':disabled') || el.closest('[inert],[disabled],[aria-disabled=true]')
        || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})
        || el.innerText.trim() !== 'Merge'
        || [...document.querySelectorAll('button[ng-click="customer_merge.merge()"]')].some(b => b.getClientRects().length))
      return 'warning-control-unavailable';
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
    const hit = document.elementFromPoint(x, y);
    if (!hit || !el.contains(hit) || hit.closest('button,a,input,select,[role=button]') !== el) {
      // Layout visibility does not imply the center is inside the viewport or
      // a nested scroll pane. Never move an in-view button around an overlay.
      let clipped = x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight;
      for (let node = el.parentElement; node && !clipped; node = node.parentElement) {
        const style = getComputedStyle(node);
        const box = node.getBoundingClientRect();
        const left = box.left + node.clientLeft, top = box.top + node.clientTop;
        clipped = (/^(auto|scroll)$/.test(style.overflowY) && (y < top || y >= top + node.clientHeight))
          || (/^(auto|scroll)$/.test(style.overflowX) && (x < left || x >= left + node.clientWidth));
      }
      if (!clipped) return 'warning-control-covered';
      if (!allowScroll) return 'warning-control-out-of-view';
      el.scrollIntoView({block:'center', inline:'center', behavior:'instant'});
      return 'scrolled'; // No click until the caller rechecks both profiles.
    }
    el.click();
    return true;
  }

  function agent360({tools, guard, probeSource, timeoutMs = 10000, knownAgentUuids = [], nonAgentPhone} = {}) {
    if (!tools || !guard || !probeSource || !Number.isFinite(timeoutMs)
        || timeoutMs < 0 || timeoutMs > 10000) throw Error('invalid-merge-adapter');
    return {
      async read({waitFor = ['selection-ready', 'confirmation-ready'], ...options}) {
        const code = '(' + observe.toString() + ')((' + probeSource + '),'
          + JSON.stringify({...options, knownAgentUuids, nonAgentPhone}) + ',' + JSON.stringify(waitFor) + ',' + timeoutMs + ')';
        return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
      },
      async reveal(selector, id, allowScroll = false) {
        const code = '(' + revealWarning.toString() + ')(...' + JSON.stringify([selector, id, allowScroll]) + ')';
        return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
      },
      async click(selector) {
        return guard.read(await tools.mcp__browser_mcp__browser_click({selector}));
      },
    };
  }

  const authorized = o => o?.identityVerified === true && o?.mergeAuthorized === true
    && typeof o.operationId === 'string' && o.operationId
    && o.pair?.keepingUuid && o.pair?.duplicateUuid
    && o.pair.keepingUuid !== o.pair.duplicateUuid && /^\d+$/.test(String(o.pair.keepingAdminId));

  async function review(options = {}) {
    const {operationId, pair, selected, io} = options;
    if (!authorized(options)) return blocked('retained-identity-and-authority-required');
    if (!scopeMatches(options)) return blocked('outside-remaining-merge-scope');
    if (selected?.reason === 'admin-page-not-in-background') return blocked(selected.reason);
    if (selected?.snapshot?.agentDetailsPending) return agentBlocked(selected.snapshot);
    if (!pairMatches(pair, selected) || !selected?.snapshot?.ready
        || !identityMatches(selected, selected)
        || !['selection-ready', 'confirmation-ready'].includes(selected.state)) {
      return blocked('inspected-qualified-pair-required');
    }
    try {
      let p = await io.read({...pair, includeIdentity: true});
      if (p?.reason === 'admin-page-not-in-background') return blocked(p.reason);
      if (p?.errors?.length) return blocked('admin-reported-error');
      if (p?.snapshot?.agentDetailsPending) return agentBlocked(p.snapshot);
      if (!pairMatches(pair, p) || !settledPair(selected, p) || !p.snapshot.ready) {
        return blocked('selected-pair-changed');
      }
      const inspected = p;
      if (p.state === 'selection-ready' && p.controls?.warning) {
        try {
          const selector = p.controls.warning;
          let result = await io.reveal(selector, pair.keepingAdminId, true);
          if (result === 'scrolled') {
            let fresh;
            try { fresh = await io.read({...pair, includeIdentity:true}); }
            catch { return blocked('post-scroll-pair-read-failed'); }
            if (fresh?.reason === 'admin-page-not-in-background') return blocked(fresh.reason);
            if (fresh?.errors?.length) return blocked('admin-reported-error');
            if (fresh?.snapshot?.agentDetailsPending) return agentBlocked(fresh.snapshot);
            if (!pairMatches(pair, fresh) || !identityMatches(inspected, fresh)
                || !same(inspected.profileWarnings, fresh.profileWarnings))
              return blocked('selected-pair-changed');
            if (!fresh.snapshot.ready || fresh.state !== 'selection-ready'
                || fresh.controls?.warning !== selector || fresh.controls.submit)
              return blocked('warning-control-changed');
            result = await io.reveal(selector, pair.keepingAdminId, false);
          }
          if (result !== true) return blocked(['admin-page-not-in-background','keeping-customer-route-changed',
            'warning-control-unavailable','warning-control-covered','warning-control-out-of-view']
            .includes(result) ? result : 'warning-control-not-verified');
        } catch { /* Observe; never click again. */ }
        p = await io.read({...pair, includeIdentity: true, waitFor: ['confirmation-ready']});
        if (p?.reason === 'admin-page-not-in-background') return blocked(p.reason);
        if (p?.errors?.length) return blocked('admin-reported-error');
      }
      if (p?.snapshot?.agentDetailsPending) return agentBlocked(p.snapshot);
      if (p.state !== 'confirmation-ready' || !p.snapshot.ready || !pairMatches(pair, p)
          || !settledPair(inspected, p) || !p.controls?.submit || !p.warningText) {
        return blocked('final-warning-not-established');
      }
      if (protectedWarning(p.warningText)) return {...blocked(protectedReason), ...protectedStop};
      // Expose the reviewed UI category at the decision boundary, not just
      // the alert text. This is not consent or an instruction to click here.
      const nextStep = p.standardQualificationNotice === true
        ? 'review-standard-notice-then-submit-once'
        : 'review-warning';
      return {state: 'confirmation-ready', operationId, pair: copy(pair), before: p,
        nextStep, writeAttempted: false};
    } catch { return blocked('merge-warning-read-failed'); }
  }

  async function submit(options = {}) {
    const {operationId, pair, reviewed, io, journal, checkpoint} = options;
    if (!authorized(options) || options.warningReviewed !== true) {
      return blocked('reviewed-warning-and-original-authority-required');
    }
    if (!scopeMatches(options)) return blocked('outside-remaining-merge-scope');
    if (!Array.isArray(journal) || typeof checkpoint !== 'function') return blocked('retained-journal-required');
    if (reviewed?.operationId !== operationId || !same(pair, reviewed.pair)
        || reviewed.state !== 'confirmation-ready' || !pairMatches(pair, reviewed.before)
        || !reviewed.before?.snapshot?.ready || !reviewed.before.warningText) {
      return blocked('bound-warning-review-required');
    }
    const existing = journal.find(e => e.operationId === operationId || same(e.pair, pair));
    if (existing && (existing.operationId !== operationId || !same(existing.pair, pair))) {
      return blocked('operation-or-pair-already-bound');
    }
    if (existing?.state === 'verified') return copy(existing.outcome);
    if (isRejected(existing)) {
      if (existing.outcome?.reason !== protectedReason || existing.outcome.adminRejected !== true
          || existing.outcome.operationId !== operationId || !same(existing.outcome.pair,pair)
          || existing.outcome.writeAttempted !== true) return blocked('invalid-rejection-receipt');
      return {...copy(existing.outcome), ...protectedStop, state:'rejected'};
    }
    if (existing?.outcome?.reason === protectedReason)
      return {...copy(existing.outcome), ...protectedStop};
    let entry = existing;
    if (!entry) {
      const pending = pendingReason(journal);
      if (pending) return blocked(pending);
      const warning = reviewed.before.warningText;
      if (protectedWarning(warning)) return {...blocked(protectedReason), ...protectedStop};
      if (options.loginGroupApproval !== undefined && !loginWarning(warning)
          && !reviewed.before.standardQualificationNotice
          && !/^Are you really sure\? This cannot be undone\.\s*I'm sure\. Merge them\.$/.test(warning))
        return blocked('unrecognized-group-warning');
      if (loginWarning(warning)) {
        const approval = options.loginLossApproval;
        const approved = options.loginGroupApproval !== undefined ? groupMatches(options)
          : approval?.approved === true && approval.keepingUuid === pair.keepingUuid
            && approval.duplicateUuid === pair.duplicateUuid && approval.warningText === warning
            && approval.operationId === operationId;
        if (!approved) return blocked('separate-login-decision-required');
      }
      let current;
      try { current = await io.read({...pair, includeIdentity: true, waitFor: ['confirmation-ready']}); }
      catch { return blocked('pre-submit-read-failed'); }
      if (current?.reason === 'admin-page-not-in-background') return blocked(current.reason);
      if (current?.state !== 'confirmation-ready' || !pairMatches(pair, current)
          || current.errors?.length || reviewed.before.errors?.length
          || current.standardQualificationNotice !== reviewed.before.standardQualificationNotice
          || !current.snapshot.ready || !identityMatches(reviewed.before, current)
          || current.warningText !== reviewed.before.warningText || !current.controls?.submit) {
        return blocked('reviewed-target-or-warning-changed');
      }
      // Another invocation may have reserved the same pair while this read was in flight.
      if (journal.some(e => e.operationId === operationId || same(e.pair, pair))) return submit(options);
      const changed = pendingReason(journal);
      if (changed) return blocked(changed);
      entry = {operationId, pair: copy(pair), state: 'submitted', before: copy(current)};
      journal.push(entry);
      // Save intent BEFORE calling the tool. Interrupted/lost replies can only be reconciled.
      try { await checkpoint(journal); } catch { return blocked('submission-checkpoint-failed'); }
      try { await io.click(current.controls.submit); } catch { /* Read outcome; never replay. */ }
    }
    let result;
    try { result = await io.read({...pair, before: entry.before, submitted: true, waitFor: ['verified']}); }
    catch { /* Receipt remains uncertain, never a reason for another click. */ }
    const verified = result?.state === 'verified'
      && result.snapshot?.keepingUuid === pair.keepingUuid;
    // A refusal is not a successful merge or a change of keeper.
    const rejected = protectedRejection(result, pair, entry.before);
    const outcome = {state: verified ? 'verified' : rejected ? 'rejected' : 'unconfirmed', writeAttempted: true,
      operationId, pair: copy(pair), ...(verified ? {evidence: result.evidence}
        : rejected ? {...protectedStop, adminRejected:true}
        : {reason: result?.errors?.length ? 'admin-reported-error' : 'submitted-result-unverified'})};
    entry.state = outcome.state; entry.outcome = outcome;
    try { await checkpoint(journal); }
    catch { return {...outcome, state: 'unconfirmed', reason: 'receipt-checkpoint-failed'}; }
    return copy(outcome);
  }
  // Only for a retained, explicit Merge and post note choice. Review the
  // exact standard consequence in this call, then use the same journaled
  // submit path. No other warning is accepted by this method.
  async function reviewAndContinue(options = {}) {
    const {operationId, pair, choice, journal, checkpoint} = options;
    if (!authorized(options) || choice?.action !== 'merge-and-post'
        || choice.operationId !== operationId || !same(choice.pair, pair)
        || choice.callerUuid !== pair.keepingUuid || options.priorOutcomeReconciled !== true)
      return blocked('retained-merge-choice-required');
    if (!Array.isArray(journal) || typeof checkpoint !== 'function')
      return blocked('retained-journal-required');
    if (journal.some(entry => entry.operationId === operationId || same(entry.pair, pair)))
      return blocked('prior-submission-reconcile-only');
    const reviewed = await review(options);
    if (reviewed.state !== 'confirmation-ready'
        || reviewed.nextStep !== 'review-standard-notice-then-submit-once') return reviewed;
    return submit({...options, reviewed, warningReviewed: true, loginLossApproval: undefined});
  }
  return Object.freeze({agent360, review, reviewAndContinue, submit, protectedRejection,
    directoryExclusion, excludeProtected, recoverJournal});
})()
