// Read-only, pair-bound Admin observation. No clicks, network, focus or retries.
// Keep the returned pre-submit snapshot; pass it back only after invoking the
// final reviewed merge, on the same page without another candidate selection.
(({keepingAdminId, keepingUuid, duplicateUuid, before = null, submitted = false, includeIdentity = false,
    knownAgentUuids = [], nonAgentPhone}, observation) => {
  const visible = e => e.getClientRects().length > 0
    && getComputedStyle(e).visibility !== 'hidden';
  const uuid = text => text.match(/UUID:\s*([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})/i)?.[1] || null;
  const route = location.pathname.match(/^\/admin\/customers\/(\d+)\/merge\/?$/)?.[1];
  if (location.origin !== 'https://admin.opendoor.com' || route !== String(keepingAdminId)
      || !keepingUuid || !duplicateUuid || keepingUuid === duplicateUuid) {
    throw Error('Merge target/route mismatch; no completion established');
  }
  const card = label => {
    const headings = [...document.querySelectorAll('div,span,h1,h2,h3,h4,h5,h6')]
      .filter(e => visible(e) && e.textContent.trim().replace(/^[✔✓←]\s*/, '') === label)
      .filter(e => ![...e.children].some(c => c.textContent.trim().includes(label)));
    if (headings.length > 1) throw Error('Ambiguous merge panel');
    if (!headings.length) return null;
    for (let e = headings[0].parentElement; e && e !== document.body; e = e.parentElement) {
      // The heading may precede its form as a sibling. Never let an ascent
      // include an earlier profile just because the shared parent has inputs.
      const range = document.createRange();
      range.setStartBefore(headings[0]);
      range.setEnd(e, e.childNodes.length);
      const inside = node => range.intersectsNode(node) && !node.contains(headings[0]);
      const inputs = [...e.querySelectorAll('input')].filter(inside);
      const text = range.toString();
      const ids = new Set([...text.matchAll(/UUID:\s*([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})/ig)]
        .map(match => match[1].toLowerCase()));
      if (inputs.length && uuid(text)) {
        if (ids.size !== 1) throw Error('Ambiguous merge panel identities');
        return {innerText: text, contains: inside,
          querySelectorAll: selector => [...e.querySelectorAll(selector)].filter(inside)};
      }
    }
    throw Error('Incomplete merge panel');
  };
  const keeping = card('Keeping this customer');
  const removing = card('Removing/merging this customer');
  const warningButtons = [...document.querySelectorAll('button[ng-click="customer_merge.warned = true"]')].filter(visible);
  const finalButtons = [...document.querySelectorAll('button[ng-click="customer_merge.merge()"]')].filter(visible);
  const searchReady = [...document.querySelectorAll('input[ng-model="customer_merge.query"]')]
    .some(e => visible(e) && !e.disabled);
  const busy = [...document.querySelectorAll('[aria-busy="true"],.fa-spinner,.glyphicon-refresh.glyphicon-spin,.loading-spinner')]
    .some(visible) || finalButtons.some(e => e.disabled || /merging/i.test(e.innerText)
      || !e.innerText.trim());
  const qualification = /^This qualification data will be (deleted|kept)[.!]?$/;
  const irreversible = /^Are you really sure\? This cannot be undone\.(?:\s*I'm sure\. Merge them\.)?$/;
  const normalNotice = text => qualification.test(text)
    || irreversible.test(text)
    || /^Both of these customers have logins \(humans\)\./.test(text);
  const alerts = [...document.querySelectorAll('[role="alert"],.alert-danger,.toast-error')].filter(visible);
  // Embedded agent-form validation is not a merge submission response. Retain
  // it as evidence; never suppress page/toast errors or a new post-submit error.
  const profileWarnings = [];
  const profileWarning = element => {
    if (element.closest('.toast-error,.toast,.toast-message,.md-toast-content')) return false;
    const text = element.innerText.trim()
      .replace(/^"([^"]+)"$/, '$1').replace(/^“([^”]+)”$/, '$1');
    if (text !== 'Could not find an MLS agent with that MLS ID.') return false;
    const panel = [keeping, removing].find(value => value?.contains(element));
    if (!panel) return false;
    const warning = {customerUuid: uuid(panel.innerText), message: text};
    if (submitted && !before?.profileWarnings?.some(value =>
      value.customerUuid === warning.customerUuid && value.message === warning.message)) return false;
    if (!profileWarnings.some(value => value.customerUuid === warning.customerUuid
      && value.message === warning.message)) profileWarnings.push(warning);
    return true;
  };
  const errors = alerts
    .filter(e => e.matches('.toast-error') || !normalNotice(e.innerText.trim()))
    .filter(e => !profileWarning(e))
    .map(e => e.innerText.trim()).filter(Boolean);
  // Do not classify a deletion on the keeping customer as routine just
  // because the text matches the expected removing-card notice.
  const notices = alerts.filter(e => qualification.test(e.innerText.trim()));
  const scopedNotice = element => {
    const effect = qualification.exec(element.innerText.trim())[1];
    const onKeeper = Boolean(keeping?.contains(element));
    const onOther = Boolean(removing?.contains(element));
    return onKeeper !== onOther && (effect === 'deleted' ? onOther : onKeeper)
      && !element.closest('.toast,.toast-error,.toast-message,.md-toast-content');
  };
  if (!submitted && notices.some(e => qualification.exec(e.innerText.trim())[1] === 'deleted' && !scopedNotice(e)))
    errors.push('unbound-qualification-deletion');
  const success = [...document.querySelectorAll('[role="status"],.toast,.toast-message,.md-toast-content')]
    .some(e => visible(e) && /^Merged customers[.!]?$/i.test(e.innerText.trim()));
  const snapshot = {keepingAdminId: route, keepingUuid: keeping ? uuid(keeping.innerText) : null,
    duplicateUuid: removing ? uuid(removing.innerText) : null,
    removingPresent: Boolean(removing), confirmationPresent: finalButtons.length > 0,
    successVisible: success, ready: Boolean(keeping && searchReady && !busy && !errors.length
      && finalButtons.length <= 1 && warningButtons.length <= 1)};
  const selector = element => {
    if (!element || element.disabled) return null;
    const parts = [];
    for (let e = element; e && e.nodeType === 1; e = e.parentElement) {
      parts.unshift(e.tagName.toLowerCase() + (e.parentElement
        ? ':nth-child(' + ([...e.parentElement.children].indexOf(e) + 1) + ')' : ''));
    }
    return parts.join(' > ');
  };
  const controls = {
    warning: warningButtons.length === 1 ? selector(warningButtons[0]) : null,
    submit: finalButtons.length === 1 ? selector(finalButtons[0]) : null,
  };
  const blankControls = new Map(), agentIssues = new Map();
  const identity = panel => {
    if (!panel) return null;
    const fields = panel.querySelectorAll('input').filter(e => visible(e)
      && !['checkbox', 'radio', 'hidden', 'submit', 'button'].includes(e.type));
    // Only the single, locally labelled display field, never a page alert or
    // an unrelated input whose value happens to be "deny".
    const access = fields.filter(e => {
      const group = e.parentElement;
      if (group.querySelectorAll('input').length !== 1) return false;
      const label = group.innerText.trim().replace(/\s+/g, ' ').toLowerCase();
      return label === 'home access status' || label === e.value.toLowerCase() + ' home access status';
    });
    // Admin paints the customer UUID and Merge button before its Agent form.
    // Only read visible, locally labelled controls on this exact card. A
    // different status on the other card is not a change to this identity.
    let status, materialValue, emptySelect;
    const isStatus = label => /^Agent Verification Status$/i.test((label || '').trim().replace(/\s+/g, ' '));
    // Admin's Material TextField has a sibling label, a visible combobox
    // and an aria-hidden input. Resolve them only within this card and
    // control, never by a page-wide ID, input position or status value.
    const materialFields = new Set();
    for (const group of panel.querySelectorAll('.MuiFormControl-root').filter(visible)) {
      const local = selector => [...group.querySelectorAll(selector)].filter(el =>
        panel.contains(el) && el.closest('.MuiFormControl-root') === group);
      const backing = local('input.MuiSelect-nativeInput');
      const boxes = local('[role="combobox"]').filter(visible);
      if (!backing.length && !boxes.length) continue;
      for (const el of [...backing, ...boxes]) materialFields.add(el);
      // Admin also renders InputLabel as a div. Accept that variant only
      // through the visible combobox's own label reference in this control.
      const labels = local('label, .MuiInputLabel-root').filter(visible);
      if (!labels.some(el => isStatus(el.innerText))) continue;
      if (status || labels.length !== 1 || boxes.length > 1 || backing.length > 1)
        throw Error('Ambiguous agent field');
      // Reserve this field even during a partial render. Both representations
      // must settle before review; a blank Material select contains a zero-width space.
      status = group;
      materialValue = '';
      const box = boxes[0], input = backing[0];
      if (!box || !input || box.parentElement !== input.parentElement) continue;
      const refs = box.getAttribute('aria-labelledby')?.trim().split(/\s+/);
      const label = labels[0];
      if (refs && (!label.id || !refs.includes(label.id))) continue;
      if (label.tagName !== 'LABEL' && (!refs || local('[id]').filter(el => el.id === label.id).length !== 1)) continue;
      // CustomerBasicInformation disables the form while validating, not
      // when the saved value is empty. Don't accept even a stale filled value.
      if (input.matches(':disabled') || box.getAttribute('aria-disabled') === 'true'
          || group.querySelector('.Mui-disabled')) {
        agentIssues.set(panel,'status-control-disabled');
        continue;
      }
      if (group.querySelector('[aria-invalid="true"],.Mui-error')) {
        agentIssues.set(panel,'status-control-invalid');
        continue;
      }
      const value = box.innerText.replace(/\u200b/g, '').trim();
      if (value && value === input.value.trim()) materialValue = value;
      else if (!value && input.value === '') emptySelect = box;
      else agentIssues.set(panel,'status-display-mismatch');
    }
    const selections = panel.querySelectorAll('select,md-select,[role="combobox"]:not(input)').filter(visible);
    for (const field of [...fields, ...selections]) {
      if (materialFields.has(field)) continue;
      const parent = field.parentElement;
      const labels = [...(field.labels || [])].filter(e => visible(e) && panel.contains(e)).map(e => e.innerText);
      if (parent.querySelectorAll('input,select,md-select,[role="combobox"]').length === 1) {
        labels.push(parent.innerText, ...[...parent.querySelectorAll('label')].filter(visible).map(e => e.innerText));
      }
      labels.push(field.getAttribute('aria-label'), field.placeholder);
      if (!labels.some(isStatus)) continue;
      if (status && status !== field) throw Error('Ambiguous agent field');
      status = field;
    }
    // Range.toString() joins adjacent blocks ("AgentEmail...") without
    // spaces. Keep an explicit Agent marker even before its select appears.
    const agentCard = !!status || knownAgentUuids.includes(uuid(panel.innerText))
      || /Status:\s*Agent\b|Agent Verification Status/i.test(panel.innerText)
      || panel.querySelectorAll('p,div,span').some(el =>
        visible(el) && /^Status:\s*Agent$/i.test(el.innerText.trim()));
    const displayed = materialValue ?? (status?.tagName === 'SELECT' ? status.selectedOptions[0]?.text
      : status?.innerText || status?.value);
    // Only an intact, explicitly empty display control can represent no
    // recorded status. Never infer it from a timeout or a missing label.
    if (emptySelect) {
      const labelled = pattern => fields.filter(field => {
        if (materialFields.has(field)) return false;
        const group = field.closest('.MuiFormControl-root') || field.parentElement;
        const labels = group.querySelectorAll('input').length === 1
          ? [...group.querySelectorAll('label,.MuiInputLabel-root')].filter(el => visible(el) && panel.contains(el)) : [];
        return [field.placeholder, field.getAttribute('aria-label'), ...labels.map(el => el.innerText)]
          .some(label => pattern.test((label || '').trim().replace(/\s+/g, ' ')));
      });
      const ids = labelled(/^(?:agent )?MLS (?:agent )?ID$/i);
      const licenses = labelled(/^(?:agent |real estate |state )?license (?:number|#)$/i);
      if (ids.length !== 1 || licenses.length !== 1 || ids[0] === licenses[0]) {
        agentIssues.set(panel,'credential-controls-incomplete');
      } else if ([ids[0], licenses[0]].some(field =>
          field.matches(':disabled,[aria-disabled="true"],[aria-invalid="true"]') ||
          field.closest('.Mui-disabled,.Mui-error'))) {
        agentIssues.set(panel,'credential-controls-not-ready');
      } else if (ids[0].value !== '' || licenses[0].value !== '') {
        agentIssues.set(panel,'blank-status-with-credentials');
      } else {
        blankControls.set(panel, emptySelect);
        agentIssues.set(panel,'blank-status-not-settled');
      }
    }
    return {uuid: uuid(panel.innerText), values: fields.map(e => e.value),
      ...(agentCard ? {agentStatus: displayed?.trim() || null} : {}),
      ...(access.length === 1 ? {homeAccessIndex: fields.indexOf(access[0])} : {})};
  };
  const identities = includeIdentity ? {keeping: identity(keeping), removing: identity(removing)} : null;
  // Use this observation's existing property-change checks, never a page
  // cache. Every warning and final read must independently re-establish it.
  if (observation && !submitted) {
    const prev = observation.blank;
    delete observation.blank;
    if (snapshot.ready && identities && snapshot.keepingUuid === keepingUuid
        && snapshot.duplicateUuid === duplicateUuid && blankControls.size === 1
        && (controls.warning || controls.submit)) {
      const keeperBlank = blankControls.has(keeping);
      const control = blankControls.get(keeperBlank ? keeping : removing);
      const peer = keeperBlank ? identities.removing : identities.keeping;
      // A known non-agent has no status to populate. Never
      // substitute a missing or unresolved Agent field for that evidence.
      const phone = value => /^(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}$/.test(value)
        ? value.replace(/\D/g,'').slice(-10) : null;
      const expected = phone(nonAgentPhone?.number);
      const emails = peer?.values.filter(v => v.includes('@')).map(v => v.trim().toLowerCase());
      const nonAgentPeer = keeperBlank && expected && nonAgentPhone.uuid === duplicateUuid
        && knownAgentUuids.includes(keepingUuid) && peer && !('agentStatus' in peer)
        && identities.keeping.values.some(v => phone(v) === expected)
        && peer.values.some(v => phone(v) === expected)
        && !peer.values.some(v => phone(v) && phone(v) !== expected)
        && (nonAgentPhone.email ? emails.length > 0 && emails.every(v => v === nonAgentPhone.email)
          : emails.length === 0);
      if (nonAgentPeer || (peer?.agentStatus && !/^(loading|select)(?:\b|…)/i.test(peer.agentStatus))) {
        const key = JSON.stringify([identities, controls, profileWarnings]);
        const now = performance.now();
        observation.blank = prev?.control === control && prev.key === key ? prev : {control, key, since: now};
        if (!observation.deferBlank && now - observation.blank.since >= 400) {
          (keeperBlank ? identities.keeping : identities.removing).agentStatus = '';
        }
      }
    }
  }
  if (!submitted && removing && identities) {
    for (const [role, panel] of Object.entries({keeping, removing})) {
      const value = identities[role]?.agentStatus;
      // A populated Agent form must not override a retained non-agent role.
      const roleConflict = role === 'removing' && nonAgentPhone?.uuid === duplicateUuid
        && identities.removing?.uuid === duplicateUuid && value !== undefined;
      if (!roleConflict && value !== null && !/^(loading|select)(?:\b|…)/i.test(value || '')) continue;
      snapshot.ready = false;
      snapshot.agentDetailsPending = true;
      (snapshot.agentIssues ||= {})[role] = roleConflict ? 'agent-role-conflict'
        : agentIssues.get(panel) || 'status-control-not-ready';
    }
  }
  const result = (state, evidence = null) => ({state, evidence, snapshot, errors, profileWarnings, controls,
    ...(state === 'confirmation-ready' && !submitted && includeIdentity && controls.submit
      && notices.length && notices.every(scopedNotice) && !errors.length
      && irreversible.test(finalButtons[0].closest('.alert-danger,.alert,[role="alert"]')?.innerText.trim() || '')
      && alerts.every(e => notices.includes(e) || irreversible.test(e.innerText.trim()))
      ? {standardQualificationNotice:true} : {}),
    ...(includeIdentity ? {identities,
      warningText: finalButtons.length ? [...new Set([
        finalButtons[0].closest('.alert-danger,.alert,[role="alert"]')?.innerText.trim() || '',
        ...alerts.filter(e => !e.matches('.toast-error') && normalNotice(e.innerText.trim()))
          .map(e => e.innerText.trim()),
      ].filter(Boolean))].join('\n') : ''} : {}),
    // A probe never authorizes a merge, including on an ambiguous submitted run.
    retryMerge: false});
  if (snapshot.keepingUuid !== keepingUuid || busy || errors.length || !snapshot.ready) {
    return result('unverified');
  }
  const bound = submitted === true && before?.state === 'confirmation-ready'
    && before.snapshot?.keepingAdminId === route && before.snapshot.keepingUuid === keepingUuid
    && before.snapshot.duplicateUuid === duplicateUuid && before.snapshot.removingPresent === true
    && before.snapshot.confirmationPresent === true && before.snapshot.ready === true;
  if (bound && success && before.snapshot.successVisible === false
      && (!snapshot.removingPresent || snapshot.duplicateUuid === duplicateUuid)) {
    return result('verified', 'merge-success-toast');
  }
  if (bound && !snapshot.removingPresent && !snapshot.confirmationPresent) {
    return result('verified', 'submitted-pair-panel-cleared');
  }
  if (submitted) return result('unverified');
  return result(snapshot.duplicateUuid === duplicateUuid
    ? snapshot.confirmationPresent ? 'confirmation-ready'
      : controls.warning ? 'selection-ready' : 'unverified'
    : 'unverified');
})
