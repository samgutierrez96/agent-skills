// Provider-free orchestration regression. Reserved synthetic contacts only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read = name => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const planner = vm.runInNewContext(read('contact_update_plan.js'));
const fresh = () => vm.runInNewContext(read('contact_cleanup.js'));
const clone = x => JSON.parse(JSON.stringify(x));
const phone = (number, type) => ({number: {value: number}, type});
const email = value => ({address: {value}});
const customer = {uuid: 'synthetic-caller', firstName: 'Alex', lastName: '', isAgent: false,
  primaryEmail: email('alex@example.invalid'), otherEmails: [email('other@example.invalid')],
  primaryPhoneNumber: phone('+12025550123', 'MOBILE'),
  otherPhoneNumbers: [phone('2025550123', 'OTHER'), phone('+12025550124', 'WORK')]};
const cleaned = clone(customer); cleaned.otherPhoneNumbers.shift();
const envelope = c => ({customer: clone(c), persisted: true, contactsComplete: true,
  preferences: [{name: 'sms', checked: 'false'}]});
function fixture(overrides = {}) {
  const calls = []; let saved = clone(customer);
  const options = {operationId: 'synthetic-request', mode: 'repeated-phone',
    customerUuid: customer.uuid, callerPhone: '+12025550123', identityVerified: true,
    cleanupAuthorized: true, accountConflict: false, repeatedPhoneCleanupRequested: true, planner,
    readSavedContacts: async ({phase, customerUuid}) => {
      calls.push(['read', phase, customerUuid]); return envelope(saved);
    },
    updateCustomer: async request => {
      calls.push(['update', clone(request)]); saved = clone(cleaned); return {accepted: true};
    }, ...overrides};
  return {calls, options, setSaved: value => {saved = clone(value);}};
}

{
  const cleanup = fresh();
  const expectedUrl = 'https://opshub.apps.opendoor.com/customers/synthetic-caller';
  assert.equal(typeof cleanup.agent360Reader({expectedUrl, pristineTaskWindow: true,
    tools: {}, guard: {}, probeSource: 'url => ({state: "editor-open"})'}), 'function',
    'the real worker has no URL global; constructing its reader must not require one');
  for (const bad of ['http://opshub.apps.opendoor.com/customers/synthetic-caller',
    expectedUrl + '?other=1', expectedUrl + '/elsewhere', expectedUrl + '#unsaved',
    'https://opshub.apps.opendoor.com.example.invalid/customers/synthetic-caller',
    'https://user@opshub.apps.opendoor.com/customers/synthetic-caller']) {
    assert.throws(() => cleanup.agent360Reader({expectedUrl: bad, pristineTaskWindow: true,
      tools: {}, guard: {}, probeSource: 'url => ({})'}), /fresh-owned-task-window/);
  }
}

{
  const cleanup = fresh(), f = fixture();
  const [a, b] = await Promise.all([cleanup.run(f.options), cleanup.run(f.options)]);
  assert.equal(a.state, 'verified'); assert.equal(a, b);
  assert.deepEqual(f.calls.map(c => c[0]), ['read', 'update', 'read']);
  assert.deepEqual(f.calls[1][1], {operation_name: 'UpdateCustomer', variables: {input: {
    uuid: customer.uuid, params: {phones: [{old: {number: '2025550123', type: 'OTHER'}}]}}}});
  assert.equal((await cleanup.run(f.options)).state, 'verified');
  assert.equal(f.calls.length, 3, 'repeated operation returns its receipt, not another save');
  assert.equal((await cleanup.run({...f.options, customerUuid: 'different'})).state, 'blocked');
  assert.equal(f.calls.length, 3, 'same request cannot target a different customer');
}
for (const changes of [{identityVerified: false}, {cleanupAuthorized: false}, {accountConflict: true},
  {priorWriteUncertain: true}, {nameCorrectionPending: true},
  {mode: 'consolidate', primaryEmail: 'alex@example.invalid'}]) {
  const f = fixture(changes);
  assert.equal((await fresh().run(f.options)).state, 'blocked');
  assert.equal(f.calls.length, 0, 'unmet gates stop before any tool');
}
for (const [key, value] of [['persisted', false], ['contactsComplete', false]]) {
  const f = fixture({readSavedContacts: async () => ({...envelope(customer), [key]: value})});
  assert.equal((await fresh().run(f.options)).state, 'blocked');
  assert.equal(f.calls.length, 0, 'incomplete or unsaved evidence cannot authorize a write');
}
{
  const f = fixture(); f.setSaved(cleaned);
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'not-needed'); assert.equal(result.reason, 'already-correct');
  assert.equal(result.writeAttempted, false);
  assert.deepEqual(f.calls.map(c => c[0]), ['read'], 'already clean skips update and second verification');
}
// The same normalized number is not an automatic cleanup job in any containing
// workflow, even with typed saved rows and generic post/cleanup authority.
for (const workflow of ['xa-notes', 'xa-quick-slack', 'xa-admin-account-merge', 'agent-verification']) {
  for (const requested of [undefined, false, 'true']) {
    const f = fixture({operationId: workflow + ':synthetic-routine-post',
      repeatedPhoneCleanupRequested: requested});
    const result = await fresh().run(f.options);
    assert.equal(result.state, 'not-needed');
    assert.equal(result.reason, 'repeated-phone-cleanup-not-requested');
    assert.equal(result.writeAttempted, false);
    assert.equal(f.calls.length, 0, 'no read, browser reader, update or after-read without an explicit request');
  }
}
{
  const f = fixture({repeatedPhoneCleanupRequested: false, priorWriteUncertain: true});
  assert.equal((await fresh().run(f.options)).state, 'blocked',
    'a non-issue does not clear an uncertain previous write');
  assert.equal(f.calls.length, 0);
}
{
  const sole = clone(cleaned); sole.otherEmails = []; sole.otherPhoneNumbers = [];
  const f = fixture({mode: 'consolidate', detectionComplete: true,
    repeatedPhoneCleanupRequested: false, primaryEmail: 'alex@example.invalid'});
  f.setSaved(sole);
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'not-needed'); assert.equal(result.reason, 'already-correct');
  assert.deepEqual(f.calls.map(c => c[0]), ['read'], 'already-correct survivor needs no edit or second read');
}
{
  const f = fixture({readSavedContacts: async () => envelope({...customer, uuid: 'wrong'})});
  assert.equal((await fresh().run(f.options)).state, 'blocked');
  assert.equal(f.calls.length, 0, 'UUID mismatch never reaches update');
}
{
  const f = fixture({updateCustomer: async () => {f.calls.push(['update']); f.setSaved(cleaned); throw Error('lost response');}});
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'verified', 'fresh exact persisted state reconciles a lost acknowledgement');
  assert.equal(f.calls.filter(c => c[0] === 'update').length, 1);
}
{
  const f = fixture({updateCustomer: async () => {f.calls.push(['update']); throw Error('unknown');}});
  const cleanup = fresh();
  assert.equal((await cleanup.run(f.options)).state, 'unconfirmed');
  assert.equal((await cleanup.run(f.options)).state, 'unconfirmed');
  assert.equal(f.calls.filter(c => c[0] === 'update').length, 1, 'uncertain save never retries');
}
for (const change of [c => {c.lastName = 'Unexpected';}, c => {c.otherEmails = [];},
  c => {c.primaryPhoneNumber.type = 'WORK';}, c => {c.isAgent = true;}]) {
  const wrong = clone(cleaned); change(wrong);
  const f = fixture({updateCustomer: async () => {f.setSaved(wrong);}});
  assert.equal((await fresh().run(f.options)).state, 'unconfirmed', 'unrelated fields must survive');
}
{
  let n = 0;
  const f = fixture({readSavedContacts: async () => {
    n++; return {...envelope(n === 1 ? customer : cleaned), preferences: [{name: 'sms', checked: String(n > 1)}]};
  }});
  assert.equal((await fresh().run(f.options)).state, 'unconfirmed', 'preference changes fail verification');
}
{
  const f = fixture({readSavedContacts: async ({phase}) => {
    if (phase === 'after') throw Error('read unavailable'); return envelope(customer);
  }});
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'unconfirmed'); assert.equal(result.writeAttempted, true);
}
for (const phase of ['before', 'after']) {
  const f = fixture({readSavedContacts: async ({phase: current}) => {
    if (current === phase) throw Object.assign(Error('not customer data'), {cleanupCode: 'phone-type-unavailable'});
    return envelope(customer);
  }});
  const result = await fresh().run(f.options);
  assert.equal(result.state, phase === 'before' ? 'blocked' : 'unconfirmed');
  assert.deepEqual(clone(result.failure), {stage: phase, code: 'phone-type-unavailable'},
    'preserve a concrete safe blocker without another diagnostic/model round');
  assert.equal(f.calls.filter(c => c[0] === 'update').length, phase === 'before' ? 0 : 1);
}
for (const error of [null, 'unknown', Object.assign(Error('private data'), {cleanupCode: 'not safe: private data'})]) {
  const f = fixture({readSavedContacts: async () => {throw error;}});
  const result = await fresh().run(f.options);
  assert.deepEqual(clone(result.failure), {stage: 'before', code: 'executor-failed'},
    'unknown exceptions cannot leak raw profile data or escape the bounded result');
}
{
  const sole = clone(cleaned); sole.otherEmails = []; sole.otherPhoneNumbers = [];
  const f = fixture({mode: 'consolidate', detectionComplete: true, primaryEmail: 'alex@example.invalid',
    updateCustomer: async request => {f.calls.push(['update', clone(request)]); f.setSaved(sole);}});
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'verified');
  assert.equal(f.calls[1][1].variables.input.params.emails.length, 1);
  assert.equal(f.calls[1][1].variables.input.params.phones.length, 2);
}
console.log('Contact cleanup: qualified one-pass edit/verify, preservation, dedup, no-op and uncertain-write gates passed.');

for (const outcome of ['saved', 'lost-response', 'unchanged', 'wrong-name', 'wrong-email', 'changed-preference']) {
  const original = clone(customer); original.lastName = 'Morgan (Example Appraisals)';
  original.primaryEmail = email('alex.morgan@example.invalid');
  const expected = clone(original); expected.lastName = 'Morgan'; expected.otherEmails = []; expected.otherPhoneNumbers = [];
  let saved = clone(original), writes = 0, reads = 0;
  const cleanup = fresh();
  const options = {operationId: 'synthetic-name-request', mode: 'consolidate',
    customerUuid: customer.uuid, primaryEmail: 'alex.morgan@example.invalid', callerPhone: '+12025550123',
    identityVerified: true, cleanupAuthorized: true, accountConflict: false, detectionComplete: true,
    nameCorrectionPending: true, nameCorrection: {firstName: 'Alex', lastName: 'Morgan'},
    nameCorrectionConfirmed: true, planner,
    readSavedContacts: async () => {
      reads++;
      const result = envelope(saved);
      if (writes && outcome === 'changed-preference') result.preferences[0].checked = 'true';
      return result;
    },
    updateCustomer: async request => {
      writes++;
      assert.deepEqual(clone(request.variables.input.params), {
        firstName: 'Alex', lastName: 'Morgan',
        emails: [{old: {address: 'other@example.invalid'}}],
        phones: [{old: {number: '2025550123', type: 'OTHER'}}, {old: {number: '+12025550124', type: 'WORK'}}],
      });
      if (outcome !== 'unchanged') saved = clone(expected);
      if (outcome === 'wrong-name') saved.lastName = original.lastName;
      if (outcome === 'wrong-email') saved.primaryEmail.address.value = 'alex@example.invalid';
      if (outcome === 'lost-response') throw Error('lost acknowledgement');
      return {accepted: true};
    }};
  const result = await cleanup.run(options);
  assert.equal(result.state, ['saved', 'lost-response'].includes(outcome) ? 'verified' : 'unconfirmed', outcome);
  assert.equal(writes, 1); assert.equal(reads, 2);
  assert.equal(await cleanup.run(options), result); assert.equal(writes, 1); assert.equal(reads, 2);
  assert.equal((await cleanup.run({...options, nameCorrection: {firstName: 'Alex', lastName: 'Different'}})).reason,
    'operation-scope-mismatch', 'a prior result cannot settle a different selected name');
}
for (const changes of [{nameCorrectionConfirmed: false}, {nameCorrection: {firstName: 'Alex'}},
  {mode: 'repeated-phone'}, {priorWriteUncertain: true}, {cleanupAuthorized: false}]) {
  const f = fixture({mode: 'consolidate', detectionComplete: true, primaryEmail: 'alex@example.invalid',
    nameCorrectionPending: true, nameCorrection: {firstName: 'Alex', lastName: 'Morgan'},
    nameCorrectionConfirmed: true, ...changes});
  assert.equal((await fresh().run(f.options)).state, 'blocked');
  assert.equal(f.calls.length, 0, 'unresolved name, authority or prior write stops before any tool');
}
console.log('PASS: confirmed name/contact single-save orchestration, unchanged primary email, receipt scope, no replay and full saved verification.');

for (const malformed of ['alex.@example.invalid', 'alex @example.invalid', 'alex@example..invalid']) {
  const f = fixture({mode: 'consolidate', detectionComplete: true, primaryEmail: malformed});
  const result = await fresh().run(f.options);
  assert.equal(result.state, 'blocked'); assert.equal(result.writeAttempted, false);
  assert.equal(result.reason, 'email-format-confirmation-required');
  assert.equal(result.emailFormatReview.originalEmail, malformed);
  assert.equal(f.calls.length, 0, 'retained format evidence asks for a choice without new lookups or saves');
}
// Repeated-phone-only cleanup does not audit or change an unrelated email.
const narrowLegacy = fixture(); const withLegacy = clone(customer);
withLegacy.primaryEmail = email('alex.@example.invalid');
narrowLegacy.options.readSavedContacts = async ({phase}) => envelope(phase === 'before' ? withLegacy : {...withLegacy, otherPhoneNumbers: cleaned.otherPhoneNumbers});
assert.equal((await fresh().run(narrowLegacy.options)).state, 'verified');
console.log('PASS: format correction requests stop before tools, preserve the retained case and do not broaden phone-only cleanup.');

// Official hosted transport only. Synthetic envelopes, no browser or network.
const mcp = (data, tool = 'opshub_execute_action') => ({content: [{type: 'text',
  text: JSON.stringify({tool, environment: 'production', data})}]});
const mutation = data => mcp(data, 'opshub_execute_mutation');
const profile = c => mcp({customerService: {get: {customer: c}}});
const settings = (changes = {}) => ({callOptedOut:false,emailOptedOut:false,
  marketingSmsOptedOut:false,smsOptedOut:false,transactionalSmsOptedOut:false,
  subscriptions:[{medium:'SMS',status:'ACTIVE',feed:{name:'Example',type:'SERVICE',description:null}}],
  ...changes});
const prefs = commPreference => mcp({customerCommPreferences:{getCommPreference:{commPreference}}});
const described = mcp({id:'update-customer',operationName:'UpdateCustomer',kind:'mutation',
  confirmedRequired:true,execBlocked:null,variables:[{name:'input',required:true}]},'opshub_describe_action');
const contact = id => mcp({odProtosCustardV1ServicesContact:{get:{contact:{id,vendor:null}}}});
for (const scenario of ['approve','no-approval','no-change','wrong-uuid','old-wrong-path','missing-field',
    'missing-flag','truncated','missing-list','malformed-subscription','changed-subscription','wrong-preview',
    'invalid-description','changed-before','uncertain-write','null-preferences','wrong-after','wrong-receipt']) {
  const cleanup = fresh(), uid = customer.uuid, calls = [];
  const done = {...customer,otherEmails:[],otherPhoneNumbers:[]};
  let saved = clone(scenario === 'no-change' ? done : customer), previews = 0, writes = 0;
  const query = async ({id,variables})=>{
    calls.push(id);
    assert.equal(variables.uuid || variables.customerUuid || variables.id,uid);
    if (id === 'get-customer') return profile(saved);
    if (id === 'get-contact') return contact(scenario === 'wrong-uuid' ? 'wrong' : uid);
    assert.equal(id,'get-comm-preference');
    if (scenario === 'old-wrong-path') return mcp({customerCommPreferences:{get:{commPreference:settings()}}});
    if (scenario === 'missing-field') return mcp({customerCommPreferences:{getCommPreference:{}}});
    if (scenario === 'truncated') return mcp({truncated:true});
    if (scenario === 'null-preferences') return prefs(null);
    const preference = settings();
    if (scenario === 'missing-flag') delete preference.emailOptedOut;
    if (scenario === 'missing-list') delete preference.subscriptions;
    if (scenario === 'malformed-subscription') preference.subscriptions = [{}];
    if (scenario === 'changed-subscription' && writes) preference.subscriptions[0].status = 'REMOVED';
    return prefs(preference);
  };
  let shown;
  const mutate = async args=>{
    assert.equal(args.id,'update-customer');
    if (!Object.hasOwn(args,'confirmed')) {
      previews++;
      shown=clone(args.variables);
      return mutation({status:'preview_only',nothingChanged:true,action:{
        actionId:'update-customer',kind:'mutation',operationName:'UpdateCustomer',
        variables:scenario === 'wrong-preview' ? {} : shown}});
    }
    writes++;
    assert.equal(args.confirmed,true);
    assert.deepEqual(clone(args.variables),shown);
    if (scenario !== 'wrong-after') saved = clone(done);
    return mutation({customerService:{update:{updatedCustomer:{uuid:scenario==='wrong-receipt'?'wrong':uid}}}});
  };
  const options = {...fixture().options,operatorId:'synthetic-xa',customerUuid:uid,mode:'consolidate',
    priorWriteUncertain:scenario === 'uncertain-write',primaryEmail:customer.primaryEmail.address.value,
    detectionComplete:true,currentProfile:profile(saved),query,mutate,
    describe:async ({id})=>{calls.push(id); return scenario==='invalid-description'?mcp({}):described;}};
  const prepared = await cleanup.prepareHosted(options);
  assert.equal(writes,0);
  assert.equal(prepared.writeAttempted,false);
  if (['no-change','uncertain-write'].includes(scenario)) {
    assert.equal(prepared.state,scenario === 'no-change' ? 'not-needed' : 'blocked');
    assert.deepEqual(calls,[]);assert.equal(previews,0);continue;
  }
  assert.deepEqual(calls,['get-contact','get-comm-preference','update-customer']);
  if (!['approve','null-preferences','no-approval','changed-before','changed-subscription','wrong-after','wrong-receipt'].includes(scenario)) {
    assert.equal(prepared.state,'blocked',scenario);
    assert.equal(previews,Number(scenario==='wrong-preview'),scenario);continue;
  }
  assert.equal(prepared.state,'approval-required',scenario);
  assert.equal(previews,1);
  const review = prepared.review;
  assert.equal((await cleanup.runHosted({...options,review})).state,'blocked');
  assert.equal(writes,0);
  if (scenario==='no-approval') continue;
  if (scenario==='changed-before') saved.firstName='Changed';
  review.approved=true;
  const outcome = await cleanup.runHosted({...options,review});
  assert.equal(outcome.state,scenario==='changed-before'?'blocked':
    ['approve','null-preferences'].includes(scenario)?'verified':'unconfirmed',scenario);
  await cleanup.runHosted({...options,review});
  assert.equal(writes,Number(scenario!=='changed-before'));
  assert.equal(calls.filter(id=>id==='get-customer').length,
    ['changed-before','wrong-receipt'].includes(scenario)?1:2);
}
console.log('PASS: hosted preview, explicit approval, verified update, preference preservation and no replay.');
for (const scenario of ['consolidate', 'repeated-phone', 'no-approval', 'changed-contact',
    'changed-operator', 'changed-request', 'changed-preview', 'changed-variables',
    'missing-types', 'missing-emails', 'wrong-id', 'truncated', 'denied', 'lost',
    'wrong-receipt', 'preview-instead', 'wrong-after', 'preference-change', 'noop']) {
  const cleanup = fresh(), f = fixture();
  const uid = customer.uuid, operatorId = 'synthetic-operator';
  const repeated = scenario === 'repeated-phone';
  const expected = clone(repeated ? cleaned : {...customer, otherEmails: [], otherPhoneNumbers: []});
  let saved = clone(customer), writes = 0;
  const calls = [];
  const query = async ({id, variables}) => {
    calls.push(id);
    if (id === 'get-customer') {
      assert.equal(variables.uuid, uid);
      if (scenario === 'truncated') return mcp({truncated: true, customerService: {get: {customer: saved}}});
      return profile(saved);
    }
    if (id === 'get-contact') {
      assert.equal(variables.id, uid);
      return mcp({odProtosCustardV1ServicesContact: {get: {contact: {id: uid, vendor: null}}}});
    }
    assert.equal(id, 'get-comm-preference');
    assert.equal(variables.customerUuid, uid);
    return prefs(settings({callOptedOut: writes > 0 && scenario === 'preference-change'}));
  };
  if (scenario === 'noop') saved = clone(expected);
  const before = await cleanup.readHosted(query, uid, profile(saved));
  assert.deepEqual(calls, ['get-contact', 'get-comm-preference']);
  const options = {...f.options, mode: repeated ? 'repeated-phone' : 'consolidate',
    detectionComplete: true, primaryEmail: customer.primaryEmail.address.value,
    operatorId, query, repeatedPhoneCleanupRequested: repeated};
  const plan = (repeated ? planner.planRepeatedPhone : planner.plan)({...options, ...before});
  if (scenario === 'noop') {
    assert.equal(plan.state, 'noop');
    assert.equal(planner.verify(plan, before.customer, true), true);
    assert.equal(writes, 0);
    continue;
  }
  const variables = clone(plan.request.variables);
  const action = {actionId: 'update-customer', kind: 'mutation', operationName: 'UpdateCustomer',
    variables: clone(variables)};
  if (scenario === 'changed-preview') action.variables.input.uuid = 'someone-else';
  const preview = mutation({status: 'preview_only', nothingChanged: true, action});
  options.review = {before, preview, variables: clone(variables), operatorId,
    operationId: options.operationId, customerUuid: uid, approved: scenario !== 'no-approval'};
  if (scenario === 'changed-variables') options.review.variables.input.params = {};
  if (scenario === 'changed-operator') options.operatorId = 'different';
  if (scenario === 'changed-request') options.operationId = 'different';
  if (scenario === 'missing-types') delete saved.otherPhoneNumbers[0].type;
  if (scenario === 'missing-emails') delete saved.otherEmails;
  if (scenario === 'changed-contact') saved.lastName = 'Changed';
  if (scenario === 'wrong-id') saved.uuid = 'different';
  options.mutate = async args => {
    writes++;
    assert.deepEqual(clone(args), {id: 'update-customer', variables, confirmed: true});
    if (scenario === 'denied') return {isError: true};
    if (scenario === 'lost') throw Error('uncertain');
    if (scenario === 'preview-instead') return preview;
    if (scenario !== 'wrong-after') saved = clone(expected);
    return mutation({customerService: {update: {updatedCustomer: {
      uuid: scenario === 'wrong-receipt' ? 'different' : uid}}}});
  };
  const outcome = await cleanup.runHosted(options);
  const ok = ['consolidate', 'repeated-phone'].includes(scenario);
  const uncertain = ['denied', 'lost', 'wrong-receipt', 'preview-instead', 'wrong-after', 'preference-change'].includes(scenario);
  assert.equal(outcome.state, ok ? 'verified' : uncertain ? 'unconfirmed' : 'blocked', scenario);
  assert.equal(calls.filter(id => id === 'get-customer').length,
    ['no-approval', 'changed-operator', 'changed-request'].includes(scenario) ? 0 :
      ok || ['wrong-after', 'preference-change'].includes(scenario) ? 2 : 1, scenario);
  await cleanup.runHosted(options);
  assert.equal(writes, Number(ok || uncertain), scenario);
  assert.deepEqual(f.calls, [], 'no alternate reader or update');
}
console.log('PASS: hosted cleanup cases, approved deltas, exact receipts, fresh verification and no replay.');

// One approval for the survivor's email and two different wrong-phone edits.
// Every operation below uses in-memory connector envelopes.
for (const scenario of ['approve','decline','operator','request','removed','changed-preview',
    'stale-last','lost-second','stale-after-first','sole-phone','shared','duplicate','excluded',
    'noop','keeper-noop','unresolved','ambiguous','checkpoint']) {
  const c=fresh(), ids=['keeper','secondary','primary'], calls=[], writes=[], previews=[], checkpoints=[];
  const wrong=phone('+12025550123','OTHER'), a=phone('+12025550141','MOBILE'), b=phone('+12025550142','WORK');
  const saved=ids.map((uuid,i)=>({...clone(customer),uuid,primaryPhoneNumber:[customer.primaryPhoneNumber,a,wrong][i],
    otherPhoneNumbers:[[],[wrong],[b]][i]}));
  const clean=clone(saved);
  clean[0].otherEmails=[];clean[1].otherPhoneNumbers=[];clean[2].primaryPhoneNumber=b;clean[2].otherPhoneNumbers=[];
  if(scenario==='sole-phone') saved[2].otherPhoneNumbers=[];
  if(scenario==='ambiguous') saved[2].otherPhoneNumbers.push(a);
  if(scenario==='noop') saved.splice(0,3,...clone(clean));
  if(scenario==='keeper-noop') saved[0]=clone(clean[0]);
  const targets=ids.map((customerUuid,i)=>({customerUuid,operationId:'fixture-'+i,
    identityVerified:true,cleanupAuthorized:true,...(i===0?{mode:'consolidate',primaryEmail:'alex@example.invalid'}
      :{mode:'misassigned-phone',misassignmentConfirmed:scenario!=='shared'})}));
  if(scenario==='duplicate')targets.push(targets[2]);
  const options={requestId:'one-call',operatorId:'operator',batchId:'batch-v1',keeperUuid:ids[0],
    callerPhone:'+12025550123',targets,excludedUuids:[scenario==='excluded'?ids[2]:'skipped'],
    requiredMergesVerified:scenario!=='unresolved',identityVerified:true,cleanupAuthorized:true,
    accountConflict:false,detectionComplete:true,priorWriteUncertain:false,planner,
    describe:async()=>{calls.push('describe');return described;},
    query:async({id,variables})=>{
      const uid=variables.uuid||variables.id||variables.customerUuid;
      calls.push(uid);
      return id==='get-customer'?profile(saved[ids.indexOf(uid)]):id==='get-contact'?contact(uid):prefs(settings());
    },
    checkpoint:async row=>{checkpoints.push(row);if(scenario==='checkpoint')throw Error('offline');},
    mutate:async({variables,confirmed})=>{
      const i=ids.indexOf(variables.input.uuid);
      if(confirmed===undefined){
        previews.push(clone(variables));
        return mutation({status:'preview_only',nothingChanged:true,action:{actionId:'update-customer',
          kind:'mutation',operationName:'UpdateCustomer',variables}});
      }
      assert.equal(confirmed,true);
      assert.deepEqual(clone(variables),previews.find(p=>p.input.uuid===ids[i]));
      writes.push(ids[i]);
      if(scenario==='lost-second'&&i===1)throw Error('lost response');
      saved[i]=clone(clean[i]);
      if(scenario==='stale-after-first'&&i===0)saved[1].firstName='Changed';
      return mutation({customerService:{update:{updatedCustomer:{uuid:ids[i]}}}});
    }};
  const prepared=await c.prepareBatch(options);
  assert.equal(writes.length,0);
  assert.ok(!calls.includes('skipped'));
  if(['duplicate','excluded','shared','unresolved','sole-phone','ambiguous'].includes(scenario)){
    assert.equal(prepared.state,'blocked',scenario);
    if(!['sole-phone','ambiguous'].includes(scenario))assert.equal(calls.length,0);
    continue;
  }
  if(scenario==='noop'){assert.equal(prepared.state,'not-needed');assert.equal(previews.length,0);continue;}
  assert.equal(prepared.state,'approval-required',scenario);
  assert.equal(calls.filter(id=>id==='describe').length,1);
  assert.equal(previews.length,scenario==='keeper-noop'?2:3);
  assert.deepEqual(previews.find(p=>p.input.uuid===ids[1]).input.params,
    {phones:[{old:{number:wrong.number.value,type:wrong.type}}]});
  const promoted={number:b.number.value,type:b.type};
  assert.deepEqual(previews.find(p=>p.input.uuid===ids[2]).input.params,{phones:[
    {old:{number:wrong.number.value,type:wrong.type}},{old:promoted,new:{...promoted,makePrimary:true}}]});
  const batch=clone(prepared.batch),decision={approved:scenario!=='decline',batch:clone(batch)};
  if(scenario==='operator')options.operatorId='different';
  if(scenario==='request')options.requestId='new-call';
  if(scenario==='removed')options.targets.pop();
  if(scenario==='changed-preview')batch.reviews[1].variables.input.params.phones=[];
  if(scenario==='stale-last')saved[2].lastName='Changed';
  const result=await c.runBatch({...options,batch,decision});
  if(['approve','keeper-noop'].includes(scenario)){
    assert.equal(result.state,'verified',JSON.stringify(result));
    assert.deepEqual(writes,scenario==='approve'?ids:ids.slice(1));
    assert.deepEqual(saved,clean);
    assert.equal(checkpoints.filter(r=>r.state==='verified').length,writes.length);
  }else if(scenario==='lost-second'){
    assert.equal(result.state,'unconfirmed');assert.deepEqual(writes,ids.slice(0,2));
    assert.equal(result.results[0].state,'verified');
  }else if(scenario==='stale-after-first'){
    assert.equal(result.state,'blocked');assert.deepEqual(writes,[ids[0]]);
  }else{assert.notEqual(result.state,'verified',scenario);assert.equal(writes.length,0,scenario);}
  const count=writes.length;
  await c.runBatch({...options,batch,decision});
  assert.equal(writes.length,count,'no repeated writes');
}
console.log('PASS: one scoped mixed cleanup review, no-op, exclusions, stale targets, partial failures and no replay.');
