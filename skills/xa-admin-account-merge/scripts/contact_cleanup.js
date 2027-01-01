// Trusted orchestration, not a customer selector or authorization source.
// Inject documented connector/UI tools. Never retries a mutation or posts a note.
(() => {
  const attempts = new Map();
  const copy = value => JSON.parse(JSON.stringify(value));
  const stopped = (reason, writeAttempted = false) => ({
    state: writeAttempted ? 'unconfirmed' : 'blocked', reason, writeAttempted,
  });

  // Hosted results are MCP envelopes, not compact search hits or editor rows.
  const canonical = value => JSON.stringify(value, (_, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  const same = (a, b) => canonical(a) === canonical(b);
  function production(result, tool, preview = false) {
    const failed = x => !x || typeof x !== 'object' || x.isError || x.error
      || (x.errors && (!Array.isArray(x.errors) || x.errors.length))
      || x.truncated || x.sessionExpired || x.gate || x.ok === false || x._error
      || x.dry_run || x._dry_run || x.preview || (x.nothingChanged && !preview)
      || ['failed', 'rejected', 'error', 'needs_input', 'denied', 'preview'].includes(x.status)
      || (x.status === 'preview_only' && !preview);
    const blocks = result?.content;
    if (failed(result) || blocks?.length !== 1 || blocks[0]?.type !== 'text') return null;
    let outer;
    try { outer = JSON.parse(blocks[0].text); } catch { return null; }
    if (failed(outer) || outer.tool !== tool || outer.environment !== 'production'
        || (result.structuredContent != null && !same(result.structuredContent, outer))
        || failed(outer.data)) return null;
    return outer.data;
  }

  function hostedSnapshot(customerUuid, profile, contact, prefs) {
    const read = result => production(result, 'opshub_execute_action');
    const c = read(profile)?.customerService?.get?.customer;
    const role = read(contact)?.odProtosCustardV1ServicesContact?.get?.contact;
    // GetCommPreferenceQuery uses getCommPreference, not the customer/contact
    // queries' get field. Explicit null is distinct from a missing response.
    const settings = read(prefs)?.customerCommPreferences?.getCommPreference;
    const fail = code => { throw Object.assign(Error(code), {cleanupCode: code}); };
    if (!customerUuid || c?.uuid !== customerUuid || role?.id !== customerUuid)
      fail('unverified-contact-target');
    if (!Object.hasOwn(role, 'vendor')) fail('missing-vendor-evidence');
    const pref = settings?.commPreference;
    const flags = ['callOptedOut','emailOptedOut','marketingSmsOptedOut','smsOptedOut','transactionalSmsOptedOut'];
    if (pref !== null && (!pref || !flags.every(key => typeof pref[key] === 'boolean')
        || !Array.isArray(pref.subscriptions) || pref.subscriptions.some(s => !s || !s.medium || !s.status
          || !s.feed || !Object.hasOwn(s.feed,'name') || !Object.hasOwn(s.feed,'type')
          || !Object.hasOwn(s.feed,'description'))))
      fail('missing-communication-preferences');
    if (!Array.isArray(c.otherEmails) || !Array.isArray(c.otherPhoneNumbers)
        || c.primaryEmail === undefined || c.primaryPhoneNumber === undefined
        || c.otherEmails.some(e => !e) || c.otherPhoneNumbers.some(p => !p)
        || (c.primaryEmail === null && c.otherEmails.length)
        || (c.primaryPhoneNumber === null && c.otherPhoneNumbers.length)
        || [c.primaryEmail, ...c.otherEmails].some(e => e !== null && !e?.address?.value)
        || [c.primaryPhoneNumber, ...c.otherPhoneNumbers].some(p => p !== null && (!p?.number?.value || !p.type)))
      fail('incomplete-saved-contacts');
    return copy({customer: c, contactsComplete: true, persisted: true,
      preferences: {vendor: role.vendor, commPreference: settings.commPreference}});
  }

  // The operator's post-preview decision comes from the owning workflow.
  // Match the reviewed state and request again BEFORE attempting an update.
  function matchingPreview(response, customerUuid, request) {
    const preview = production(response, 'opshub_execute_mutation', true);
    const action = preview?.action;
    // OpsHub abbreviates long strings in its preview. Match the full retained
    // variables separately; never submit the displayed abbreviation.
    const summary = JSON.parse(JSON.stringify(request.variables, (_, v) =>
      typeof v === 'string' && v.length > 80 ? v.slice(0, 80) + '…' : v));
    return preview?.status === 'preview_only' && preview.nothingChanged === true
      && action?.actionId === 'update-customer' && action.kind === 'mutation'
      && action.operationName === 'UpdateCustomer' && request.operation_name === action.operationName
      && request.variables.input.uuid === customerUuid && same(action.variables, summary);
  }

  function approved(options, before, request) {
    const {review, operationId, operatorId, customerUuid} = options;
    return review?.approved === true && operatorId && review.operatorId === operatorId
      && review.operationId === operationId && review.customerUuid === customerUuid
      && same(review.before, before) && same(review.variables, request.variables)
      && matchingPreview(review.preview,customerUuid,request);
  }

  // Runs inside the verified, freshly opened, unchanged Customer Info editor.
  // DOM inspection only; form values are never edited or submitted here.
  function snapshot(probe, expectedUrl, inspected) {
    const p = inspected || probe(expectedUrl);
    if (p.state !== 'editor-open' || p.editor.save.state === 'saving') throw Error('saved-editor-unavailable');
    const visible = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden';
    const first = p.editor.fields.find(f => f.name === 'firstName');
    const last = p.editor.fields.find(f => f.name === 'lastName');
    if (!first || !last) throw Error('name-preservation-evidence-missing');
    const form = document.querySelector(p.editor.form_selector);
    // Radix switches also render transparent, aria-hidden native inputs for
    // form submission. Those inputs have dimensions, but are not a second
    // Agent/preference control. Read the labelled public control exactly once.
    const roles = [...form.querySelectorAll('[role="switch"],[role="checkbox"],input[type="checkbox"]')]
      .filter(e => visible(e) && !e.closest('[aria-hidden="true"],[hidden],[inert]')
        && getComputedStyle(e).opacity !== '0').map(e => {
        const labels = [...(e.labels || [])].filter(label => form.contains(label) && visible(label));
        const labelled = (e.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
          .map(id => document.getElementById(id)).filter(label => label && form.contains(label) && visible(label));
        const text = e.getAttribute('aria-label')?.trim()
          || (labelled.length ? labelled : labels).map(label => label.innerText.trim()).join(' ')
          || e.parentElement.innerText.trim();
        const checked = e.getAttribute('aria-checked')
          ?? (e.matches('input[type="checkbox"]') ? String(e.checked) : '');
        if (!text || !['true', 'false'].includes(checked)) throw Error('preference-state-unavailable');
        return {name: e.name || e.id || '', text, checked};
      });
    const agents = roles.filter(r => r.text === 'Agent');
    if (agents.length !== 1 || !['true', 'false'].includes(agents[0].checked)) throw Error('agent-role-ambiguous');
    function contacts(prefix) {
      const fields = p.editor.fields.filter(f => f.name.startsWith(prefix + '.'));
      const rows = fields.map((f, index) => {
        const match = f.name.match(new RegExp('^' + prefix + '\\.(\\d+)\\.(?:email|number)$'));
        if (!match || Number(match[1]) !== index || !f.value.trim()) throw Error('contact-list-incomplete');
        const input = document.querySelector(f.selector);
        const row = input.parentElement;
        const primary = [...row.querySelectorAll('button[aria-pressed]')].filter(visible);
        if (primary.length !== 1 || !['true', 'false'].includes(primary[0].getAttribute('aria-pressed'))) {
          throw Error('primary-state-ambiguous');
        }
        const value = {primary: primary[0].getAttribute('aria-pressed') === 'true'};
        if (prefix === 'emails') value.address = {value: f.value};
        else {
          const types = [...row.querySelectorAll('button[role="combobox"]')].filter(visible);
          const type = types.length === 1 ? types[0].innerText.trim().toUpperCase() : '';
          if (!['HOME', 'MOBILE', 'OTHER', 'WORK'].includes(type)) throw Error('phone-type-unavailable');
          value.number = {value: f.value}; value.type = type;
        }
        return value;
      });
      if (rows.length && rows.filter(r => r.primary).length !== 1) throw Error('primary-state-ambiguous');
      return rows;
    }
    const emails = contacts('emails'), phones = contacts('phones');
    return {contactsComplete: true, persisted: true, preferences: roles,
      customer: {uuid: new URL(expectedUrl).pathname.split('/').filter(Boolean).at(-1),
        firstName: first.value, lastName: last.value, isAgent: agents[0].checked === 'true',
        primaryEmail: emails.find(e => e.primary) || null, otherEmails: emails.filter(e => !e.primary),
        primaryPhoneNumber: phones.find(e => e.primary) || null, otherPhoneNumbers: phones.filter(e => !e.primary)}};
  }

  // Browser-only, read-only condition wait. No host URL/timer/DOM dependencies.
  // One observation returns both readiness and complete saved editor evidence.
  function inspect(probe, snapshot, expectedUrl, allowedStates, timeoutMs) {
    const known = new Set(['saved-editor-unavailable', 'name-preservation-evidence-missing',
      'agent-role-ambiguous', 'preference-state-unavailable', 'contact-list-incomplete',
      'primary-state-ambiguous', 'phone-type-unavailable']);
    const probeErrors = {
      'Customer page mismatch; no editor target resolved': 'customer-page-mismatch',
      'Ambiguous contact editor; inspect current state': 'ambiguous-contact-editor',
      'Ambiguous customer Details control': 'ambiguous-customer-details',
      'Ambiguous or disabled Customer Info Edit': 'ambiguous-or-disabled-customer-edit',
      'Customer Info Edit not scoped; inspect collapsed customer card': 'customer-edit-not-scoped',
      'Missing or ambiguous Customer Info Edit': 'ambiguous-customer-edit',
      'Editor target changed; inspect again': 'editor-target-changed',
    };
    function read() {
      try {
        const p = probe(expectedUrl);
        if (!allowedStates.includes(p.state)) return null;
        return p.state === 'editor-open'
          ? {state: p.state, saved: snapshot(probe, expectedUrl, p)} : p;
      } catch (error) {
        if (error.code === 'contact-editor-not-ready') return null;
        return {state: 'blocked', reason: known.has(error.message) ? error.message
          : probeErrors[error.message] || 'saved-contact-read-failed'};
      }
    }
    const current = read();
    if (current) return current;
    // Observe only actual page changes; no sleeps, hidden-heading timeout or polling.
    return new Promise(resolve => {
      let finished = false, timer;
      const finish = result => {
        if (finished) return;
        finished = true; observer.disconnect(); clearTimeout(timer); resolve(result);
      };
      const check = () => {const result = read(); if (result) finish(result);};
      const observer = new MutationObserver(check);
      observer.observe(document.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => finish({state: 'blocked', reason: 'contact-editor-readiness-timeout'}), timeoutMs);
      check();
    });
  }

  function agent360Reader({tools, guard, probeSource, expectedUrl, pristineTaskWindow} = {}) {
    // functions.exec is a V8 isolate, not Node or a browser: URL is not a host global.
    const match = typeof expectedUrl === 'string'
      && /^https:\/\/opshub\.apps\.opendoor\.com\/customers\/([a-zA-Z0-9_-]+)\/?$/.exec(expectedUrl);
    if (pristineTaskWindow !== true || !match || !probeSource) {
      throw Error('fresh-owned-task-window-required');
    }
    let reads = 0;
    return async ({phase, customerUuid}) => {
      if (phase === 'before' ? reads !== 0 : phase !== 'after' || reads !== 1) throw Error('unexpected-contact-read');
      if (customerUuid !== match[1]) throw Error('contact-read-customer-mismatch');
      reads++;
      // Caller has just opened the exact customer in its own unfocused window.
      // After the single connector save, revisit once for persisted verification.
      if (phase === 'after') guard.read(await tools.mcp__browser_mcp__browser_navigate({url: expectedUrl}));
      const deadline = Date.now() + 10000;
      const read = async (states = ['details-ready', 'edit-ready', 'editor-open']) => {
        const code = `(${inspect.toString()})((${probeSource}),(${snapshot.toString()}),${JSON.stringify(expectedUrl)},${JSON.stringify(states)},${Math.max(0, deadline - Date.now())})`;
        const p = guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
        if (!p || p.state === 'blocked') {
          const error = Error('saved-contact-read-failed');
          error.cleanupCode = p?.reason || 'saved-contact-read-failed';
          throw error;
        }
        return p;
      };
      let p = await read();
      if (p.state === 'details-ready') {
        const selector = p.selector;
        await guard.step(() => tools.mcp__browser_mcp__browser_click({selector}), async () => {
          p = await read(['edit-ready', 'editor-open']);
          return ['edit-ready', 'editor-open'].includes(p.state);
        });
      }
      if (p.state === 'edit-ready') {
        const selector = p.selector;
        await guard.step(() => tools.mcp__browser_mcp__browser_click({selector}), async () => {
          p = await read(['editor-open']);
          return p.state === 'editor-open';
        });
      } else if (p.state !== 'editor-open') throw Error('saved-editor-unavailable');
      if (!p.saved) throw Error('saved-contacts-incomplete');
      return p.saved;
    };
  }

  function planFor(planner, mode, args) {
    if (mode === 'misassigned-phone') return planner.planMisassignedPhone(args);
    if (mode === 'repeated-phone') return planner.planRepeatedPhone(args);
    return planner.plan(args);
  }

  function run(options = {}) {
    const {operationId, mode, customerUuid, primaryEmail, callerPhone, identityVerified,
      cleanupAuthorized, accountConflict, detectionComplete, nameCorrectionPending = false,
      nameCorrection, nameCorrectionConfirmed = false,
      priorWriteUncertain = false, repeatedPhoneCleanupRequested = false,
      planner, readSavedContacts, updateCustomer} = options;
    if (!operationId || typeof operationId !== 'string' || !customerUuid
        || !['repeated-phone', 'consolidate','misassigned-phone'].includes(mode)
        || (mode === 'misassigned-phone' && (options.hosted !== true || options.misassignmentConfirmed !== true)))
      return Promise.resolve(stopped('missing-bound-operation'));
    // Decisions come from the owning skill and retained original request.
    // The helper never infers identity, a keeping contact or permission to edit.
    const hasName = nameCorrection !== undefined;
    const confirmedName = hasName && mode === 'consolidate'
      && planner?.confirmedNameCorrection?.(nameCorrection, nameCorrectionConfirmed) === true;
    if (identityVerified !== true || cleanupAuthorized !== true || accountConflict !== false
        || priorWriteUncertain !== false || (hasName && !confirmedName)
        || (nameCorrectionPending !== false && !(nameCorrectionPending === true && confirmedName))
        || (mode === 'consolidate' && detectionComplete !== true)) {
      return Promise.resolve(stopped('unresolved-identity-authority-detection-or-prior-write'));
    }
    const signature = JSON.stringify([mode, customerUuid, primaryEmail, callerPhone, repeatedPhoneCleanupRequested,
      options.hosted === true ? [options.operatorId, canonical(options.review?.variables),
        options.keeperUuid, options.replacementPhone] : null,
      hasName ? [nameCorrection.firstName, nameCorrection.lastName] : null]);
    const previous = attempts.get(operationId);
    if (previous) return previous.signature === signature ? previous.promise : Promise.resolve(stopped('operation-scope-mismatch'));
    // A routine post's cleanup authority is not a request for cosmetic phone
    // deduplication. Stop before the reader can open a browser or fetch types.
    if (mode === 'repeated-phone' && repeatedPhoneCleanupRequested !== true) {
      return Promise.resolve({state: 'not-needed', reason: 'repeated-phone-cleanup-not-requested', writeAttempted: false});
    }
    if (mode === 'consolidate') {
      const emailFormatReview = planner?.reviewEmailFormat?.(primaryEmail);
      if (emailFormatReview) return Promise.resolve({
        ...stopped('email-format-confirmation-required'), emailFormatReview,
      });
    }
    if (typeof readSavedContacts !== 'function' || typeof updateCustomer !== 'function'
        || typeof planner?.verify !== 'function') return Promise.resolve(stopped('executor-unavailable'));
    const promise = (async () => {
      let attempted = false, plan, receipt, stage = 'before';
      try {
        const before = copy(await readSavedContacts({phase: 'before', customerUuid}));
        if (before.persisted !== true || before.contactsComplete !== true) return stopped('saved-contacts-incomplete');
        const args = {customer: before.customer, customerUuid, primaryEmail, callerPhone,
          identityVerified, cleanupAuthorized, accountConflict, contactsComplete: true,
          nameCorrectionPending, nameCorrection, nameCorrectionConfirmed};
        stage = 'plan';
        plan = planFor(planner,mode,{...args,keeperUuid:options.keeperUuid,
          misassignmentConfirmed:options.misassignmentConfirmed,replacementPhone:options.replacementPhone});
        if (!['ready', 'noop'].includes(plan.state)) return {
          ...stopped(plan.reason || 'unsafe-contact-plan'),
          ...(plan.emailFormatReview ? {emailFormatReview: plan.emailFormatReview} : {}),
        };
        if (options.hosted === true && !same(options.review?.before, before))
          return stopped('contact-state-changed');
        if (plan.state === 'noop') {
          return planner.verify(plan, before.customer, true)
            ? {state: 'not-needed', reason: 'already-correct', customerUuid, writeAttempted: false, plan}
            : stopped('noop-verification-failed');
        }
        if (options.hosted === true && !approved(options, before, plan.request))
          return stopped('missing-or-stale-contact-preview');
        attempted = true; // Even a lost response might have applied the edit.
        stage = 'update';
        try {receipt = await updateCustomer(copy(plan.request));} catch { /* Inspect only; never retry. */ }
        if (options.hosted === true) {
          const saved = production(receipt, 'opshub_execute_mutation')?.customerService?.update?.updatedCustomer;
          if (saved?.uuid !== customerUuid) return stopped('unverified-update-receipt', true);
        }
        stage = 'after';
        const after = copy(await readSavedContacts({phase: 'after', customerUuid}));
        if (after.persisted !== true || after.contactsComplete !== true
            || !planner.verify(plan, after.customer, true)
            || !same(before.preferences, after.preferences)) {
          return {...stopped('persisted-contact-verification-failed', true), plan, receipt};
        }
        return {state: 'verified', customerUuid, writeAttempted: true, plan, receipt};
      } catch (error) {
        return {...stopped(attempted ? 'save-outcome-unverified' : 'saved-contact-read-failed', attempted),
          failure: {stage, code: /^[a-z][a-z-]{1,64}$/.test(error?.cleanupCode || '')
            ? error.cleanupCode : 'executor-failed'}, plan, receipt};
      }
    })();
    attempts.set(operationId, {signature, promise});
    return promise;
  }
  async function readHosted(query, customerUuid, currentProfile) {
    if (!customerUuid || typeof query !== 'function') throw Error('missing-hosted-reader');
    const [profile, contact, prefs] = await Promise.all([
      currentProfile ?? query({id: 'get-customer', variables: {uuid: customerUuid}}),
      query({id: 'get-contact', variables: {id: customerUuid}}),
      query({id: 'get-comm-preference', variables: {customerUuid}}),
    ]);
    return hostedSnapshot(customerUuid, profile, contact, prefs);
  }

  // One pre-approval phase for an already authorized, verified survivor.
  // Never passes confirmed, never reads the editor, never submits a note.
  async function prepareHosted(options = {}) {
    const {operationId, operatorId, customerUuid, query, describe, mutate, planner,
      currentProfile, currentDescription, mode} = options;
    if (!operationId || !operatorId || !customerUuid || options.identityVerified !== true
        || options.cleanupAuthorized !== true || options.accountConflict !== false
        || options.priorWriteUncertain !== false || !['consolidate','misassigned-phone'].includes(mode)
        || options.detectionComplete !== true)
      return stopped('unresolved-identity-authority-detection-or-prior-write');
    if (typeof query !== 'function' || typeof planner?.plan !== 'function' || typeof planner.verify !== 'function')
      return stopped('executor-unavailable');
    let stage = 'profile';
    try {
      const raw = currentProfile ?? await query({id:'get-customer',variables:{uuid:customerUuid}});
      const customer = production(raw,'opshub_execute_action')?.customerService?.get?.customer;
      if (customer?.uuid !== customerUuid) return stopped('unverified-contact-target');
      const plan = planFor(planner,mode,{...options,customer,contactsComplete:true});
      if (plan.state === 'noop') return planner.verify(plan,customer,true)
        ? {state:'not-needed',reason:'already-correct',customerUuid,writeAttempted:false}
        : stopped('noop-verification-failed');
      if (plan.state !== 'ready') return stopped(plan.reason || 'unsafe-contact-plan');
      stage = 'preservation';
      const [before, description] = await Promise.all([
        readHosted(query,customerUuid,raw),
        currentDescription ?? describe({id:'update-customer'}),
      ]);
      const action = production(description,'opshub_describe_action');
      if (action?.id !== 'update-customer' || action.operationName !== 'UpdateCustomer'
          || action.kind !== 'mutation' || action.confirmedRequired !== true || action.execBlocked !== null
          || !action.variables?.some(v=>v.name === 'input' && v.required === true))
        return stopped('contact-update-unavailable');
      stage = 'preview';
      const variables = copy(plan.request.variables);
      const preview = await mutate({id:'update-customer',variables:copy(variables)});
      if (!matchingPreview(preview,customerUuid,plan.request)) return stopped('contact-preview-unverified');
      return {state:'approval-required',writeAttempted:false,
        review:{operationId,operatorId,customerUuid,before,preview,variables,approved:false}};
    } catch (error) {
      return {...stopped('contact-preparation-failed'),failure:{stage,
        code:/^[a-z][a-z-]{1,64}$/.test(error?.cleanupCode || '') ? error.cleanupCode : 'executor-failed'}};
    }
  }

  function runHosted(options) {
    const {query, mutate, review} = options;
    if (review?.approved !== true || !options.operatorId
        || review.operatorId !== options.operatorId || review.operationId !== options.operationId
        || review.customerUuid !== options.customerUuid)
      return Promise.resolve(stopped('missing-or-stale-contact-preview'));
    if (typeof query !== 'function' || typeof mutate !== 'function')
      return Promise.resolve(stopped('executor-unavailable'));
    return run({...options, hosted: true,
      readSavedContacts: ({customerUuid}) => readHosted(query, customerUuid),
      updateCustomer: request => mutate({
        id: 'update-customer', variables: request.variables, confirmed: true}),
    });
  }
  // One operator decision binds the complete displayed set. It does not
  // grant authority to select customers or add a target on continuation.
  function batchScope(o) {
    const {requestId, operatorId, batchId, keeperUuid, callerPhone, targets, excludedUuids} = o;
    if (![requestId,operatorId,batchId,keeperUuid,callerPhone].every(v=>typeof v==='string' && v.trim())
        || !Array.isArray(targets) || !targets.length || !Array.isArray(excludedUuids)
        || o.priorWriteUncertain !== false || o.detectionComplete !== true
        || o.cleanupAuthorized !== true || o.identityVerified !== true || o.accountConflict !== false
        || o.requiredMergesVerified !== true || excludedUuids.includes(keeperUuid)) return null;
    if (targets[0]?.customerUuid !== keeperUuid && o.keeperAlreadyVerified !== true) return null;
    const ids = new Set(excludedUuids), ops = new Set();
    const specs = [];
    for (const t of targets) {
      if (!t?.customerUuid || ids.has(t.customerUuid) || !t.operationId || ops.has(t.operationId)
          || t.identityVerified !== true || t.cleanupAuthorized !== true) return null;
      const isKeeper = t.customerUuid === keeperUuid;
      if (isKeeper ? (specs.length || t.mode !== 'consolidate' || !t.primaryEmail)
          : (t.mode !== 'misassigned-phone' || t.misassignmentConfirmed !== true || t.nameCorrection != null))
        return null;
      ids.add(t.customerUuid); ops.add(t.operationId);
      const {operationId,customerUuid,mode,primaryEmail,nameCorrection,nameCorrectionConfirmed,
        nameCorrectionPending,misassignmentConfirmed,replacementPhone} = t;
      specs.push({operationId,customerUuid,mode,primaryEmail,nameCorrection,nameCorrectionConfirmed,
        nameCorrectionPending,misassignmentConfirmed,replacementPhone});
    }
    return copy({requestId,operatorId,batchId,keeperUuid,callerPhone,excludedUuids,specs});
  }

  async function prepareBatch(o) {
    const scope = batchScope(o);
    if (!scope) return stopped('invalid-cleanup-scope');
    let description = o.currentDescription;
    const describe = args => description ??= o.describe(args);
    const prepared = await Promise.all(scope.specs.map((spec,i)=>prepareHosted({
      ...o,...spec,currentProfile:o.targets[i].currentProfile,describe,currentDescription:undefined})));
    const failed = prepared.findIndex(p=>!['approval-required','not-needed'].includes(p.state));
    if (failed !== -1) return {...prepared[failed],customerUuid:scope.specs[failed].customerUuid};
    const reviews = prepared.map(p=>p.review || null);
    if (!reviews.some(Boolean)) return {state:'not-needed',writeAttempted:false};
    return {state:'approval-required',writeAttempted:false,batch:{scope,reviews:copy(reviews)}};
  }

  const batchAttempts = new Set();
  async function runBatch(o) {
    const scope = batchScope(o);
    const {batch,decision,query,planner,mutate,checkpoint} = o;
    if (!scope || !same(scope,batch?.scope) || decision?.approved !== true
        || !same(decision.batch,batch) || !Array.isArray(batch.reviews)
        || batch.reviews.length !== scope.specs.length || !batch.reviews.some(Boolean)
        || typeof checkpoint !== 'function' || typeof mutate !== 'function')
      return stopped('missing-or-stale-batch-approval');
    const saved = copy(batch);
    const key = canonical([scope.requestId,scope.batchId]);
    if (batchAttempts.has(key)) return stopped('batch-already-started-check-receipts');
    batchAttempts.add(key);
    const results = [];
    const stop = reason => ({...stopped(reason),results,
      writeAttempted:results.some(r=>r.writeAttempted)});
    // Replan the whole set before writing anything. A changed contact,
    // earlier no-op or different operator invalidates the displayed set.
    let fresh;
    try {
      fresh = await Promise.all(scope.specs.map(t=>readHosted(query,t.customerUuid)));
      for (const [i,spec] of scope.specs.entries()) {
        const before=fresh[i], review=saved.reviews[i];
        const opts={...o,...spec,review,customer:before.customer,contactsComplete:true};
        const plan=planFor(planner,spec.mode,opts);
        if (review === null ? (plan.state!=='noop' || !planner.verify(plan,before.customer,true))
          : (plan.state!=='ready' || review.approved !== false || !approved({...opts,
            review:{...review,approved:true}},before,plan.request) || attempts.has(spec.operationId)))
          return stop('changed-cleanup-preview');
      }
    } catch { return stop('batch-read-unavailable'); }
    for (const [i,spec] of scope.specs.entries()) {
      if (!saved.reviews[i]) continue;
      const current = () => same(batchScope(o),scope) && same(saved,decision.batch)
        && same(saved,batch) && decision.approved === true;
      if (!current())
        return stop('changed-cleanup-scope');
      const review={...saved.reviews[i],approved:true};
      const result=await run({...o,...spec,review,hosted:true,
        readSavedContacts:({phase})=>phase==='before' && !results.length
          ? fresh[i] : readHosted(query,spec.customerUuid),
        updateCustomer:async request=>{
          await checkpoint({batchId:scope.batchId,operationId:spec.operationId,
            customerUuid:spec.customerUuid,state:'submitting'});
          if (!current()) throw Error('changed-cleanup-scope');
          return mutate({id:'update-customer',variables:request.variables,confirmed:true});
        }});
      results.push({...result,customerUuid:spec.customerUuid,operationId:spec.operationId});
      try { await checkpoint(copy(results.at(-1))); }
      catch { return {...stop('batch-checkpoint-failed'),state:'unconfirmed'}; }
      if (result.state!=='verified') return {...stop(result.reason),state:result.state};
    }
    return {state:'verified',writeAttempted:true,results};
  }
  return {run, readHosted, prepareHosted, runHosted, prepareBatch, runBatch, agent360Reader, snapshot};
})()
