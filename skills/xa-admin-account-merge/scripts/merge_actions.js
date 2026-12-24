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
  function revealWarning(selector, id) {
    if (window !== window.top || document.hasFocus() !== false
        || location.origin !== 'https://admin.opendoor.com'
        || location.pathname.replace(/\/$/,'') !== '/admin/customers/' + id + '/merge') return false;
    const buttons = document.querySelectorAll(selector);
    const el = buttons[0];
    if (buttons.length !== 1 || !el.matches('button[ng-click="customer_merge.warned = true"]')
        || el.form || el.closest('[inert],[disabled],[aria-disabled=true]')
        || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})
        || el.innerText.trim() !== 'Merge'
        || [...document.querySelectorAll('button[ng-click="customer_merge.merge()"]')].some(b => b.getClientRects().length))
      return false;
    const rect = el.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width/2,rect.top + rect.height/2);
    if (!hit || !el.contains(hit) || hit.closest('button,a,input,select') !== el) return false;
    el.click();
    return true;
  }

  function agent360({tools, guard, probeSource, timeoutMs = 10000, knownAgentUuids = []} = {}) {
    if (!tools || !guard || !probeSource || !Number.isFinite(timeoutMs)
        || timeoutMs < 0 || timeoutMs > 10000) throw Error('invalid-merge-adapter');
    return {
      async read({waitFor = ['selection-ready', 'confirmation-ready'], ...options}) {
        const code = '(' + observe.toString() + ')((' + probeSource + '),'
          + JSON.stringify({...options, knownAgentUuids}) + ',' + JSON.stringify(waitFor) + ',' + timeoutMs + ')';
        return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
      },
      async reveal(selector, id) {
        const code = '(' + revealWarning.toString() + ')(' + JSON.stringify(selector) + ',' + JSON.stringify(id) + ')';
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
          if (await io.reveal(p.controls.warning,pair.keepingAdminId) !== true)
            return blocked('warning-control-not-verified');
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
    let entry = existing;
    if (!entry) {
      // A login loss is not implied by choosing a primary contact. Require
      // the operator's separate decision for this exact pair and warning.
      // A journaled submission above still takes read-only recovery.
      const warning = reviewed.before.warningText;
      if (/both of these customers have logins|soft deleted|blocking any future logins/i.test(warning)) {
        const approval = options.loginLossApproval;
        if (approval?.approved !== true || approval.keepingUuid !== pair.keepingUuid
            || approval.duplicateUuid !== pair.duplicateUuid || approval.warningText !== warning
            || approval.operationId !== operationId) return blocked('separate-login-decision-required');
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
    const outcome = {state: verified ? 'verified' : 'unconfirmed', writeAttempted: true,
      operationId, pair: copy(pair), ...(verified ? {evidence: result.evidence}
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
  return Object.freeze({agent360, review, reviewAndContinue, submit});
})()
