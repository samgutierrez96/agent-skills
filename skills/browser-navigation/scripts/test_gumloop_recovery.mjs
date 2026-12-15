import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {buildReadinessCheck, recoveryDecision, validateJobMode} from './gumloop_recovery.mjs';

const location = {origin:'https://example.test',pathname:'/fixture',href:'https://example.test/fixture'};
const options = {expectedOrigin:location.origin,expectedPath:location.pathname,frameSelectors:['#outer','#inner'],selector:'#record',timeoutMs:600};
const run = (expression, document, extra = {}) => vm.runInNewContext(expression,{location,document,performance,setTimeout,...extra});
const doc = entries => ({readyState:'complete',querySelector:s=>entries[s] ?? null});

test('explicit start mode is fresh even when task kind is continuation',()=>{
  const job={mode:'start',kind:'continuation',job_id:'synthetic-1',owner_skill:'fixture',target_binding:{id:'fixture-1'},checkpoint:{stage:'not_started'}};
  assert.equal(validateJobMode(job).valid,true);
  assert.equal(validateJobMode({...job,mode:undefined}).valid,false);
  assert.equal(validateJobMode(job,job).reason,'start_requires_fresh_interaction');
});

test('resume requires the retained original job, owner and target',()=>{
  const retained={job_id:'synthetic-1',owner_skill:'fixture',target_binding:{id:'fixture-1',origin:'https://example.test'}};
  const job={...retained,mode:'resume',target_binding:{origin:'https://example.test',id:'fixture-1'}};
  assert.equal(validateJobMode(job,retained).valid,true);
  assert.equal(validateJobMode(job).valid,false);
  assert.equal(validateJobMode({...job,job_id:'synthetic-2'},retained).valid,false);
  assert.equal(validateJobMode({...job,owner_skill:'other'},retained).valid,false);
  assert.equal(validateJobMode({...job,target_binding:{id:'fixture-2'}},retained).reason,'target_binding_mismatch');
});

test('readiness waits for delayed nested content and rebinds fresh frames',async()=>{
  const entries = {};
  let queries=0;
  const root = {querySelector:s=>{queries++;return entries[s]??null;}};
  const before=JSON.stringify(entries);
  const pending=run(buildReadinessCheck(options),root);
  setTimeout(()=>{entries['#outer']={contentDocument:doc({'#inner':{contentDocument:doc({'#record':{textContent:'fixture'}})}})};},20);
  const result=await pending;
  assert.equal(before,'{}');
  assert.equal(result.ready,true);
  assert.equal(result.depth,2);
  assert.ok(queries>=2);
});

test('missing content times out as a read result, not a false success',async()=>{
  const r=await run(buildReadinessCheck({...options,timeoutMs:20}),doc({}));
  assert.equal(r.ready,false);assert.equal(r.timed_out,true);assert.equal(r.reason,'frame_not_ready');
});

test('wrong origin or exact record path stops before touching DOM',async()=>{
  let reads=0;const root={querySelector:()=>{reads++;}};
  for(const l of [{...location,origin:'https://wrong.test'},{...location,pathname:'/fixture-other'}]){
    const r=await run(buildReadinessCheck(options),root,{location:l});assert.equal(r.reason,'target_mismatch');
  }
  assert.equal(reads,0);
});

test('cross-origin frame access requests a bound API, never bypasses it',async()=>{
  const frame={contentDocument:null,contentWindow:{get location(){const e=Error('denied');e.name='SecurityError';throw e;}}};
  const r=await run(buildReadinessCheck(options),doc({'#outer':frame}));
  assert.equal(r.reason,'frame_requires_bound_api');assert.equal(r.terminal,true);
});

test('hidden controls cannot pass a visible readiness requirement',async()=>{
  const r=await run(buildReadinessCheck({...options,frameSelectors:[],visible:true,timeoutMs:20}),doc({'#record':{getClientRects:()=>[]}}));
  assert.equal(r.reason,'element_not_visible');assert.equal(r.ready,false);
});

test('selectors are serialized as data, not executed code',async()=>{
  const odd='#x"; globalThis.changed=true; //';let seen;
  const r=await run(buildReadinessCheck({...options,frameSelectors:[],selector:odd}),{querySelector:s=>{seen=s;return {};}});
  assert.equal(seen,odd);assert.equal(r.ready,true);
  assert.throws(()=>buildReadinessCheck({...options,timeoutMs:10001}));
  assert.throws(()=>buildReadinessCheck({...options,expectedOrigin:'https://example.test/path'}));
});

test('verified completion only advances, it does not authorize a replay',()=>{
  for(const actionKind of ['read','ui_write','submit']){
    assert.deepEqual(recoveryDecision({sameBinding:true,actionKind,outcome:'verified_complete',lastVerifiedStep:'saved'}),{decision:'advance_only',reason:'already_completed',lastVerifiedStep:'saved'});
  }
});

test('unknown and verified-not-done writes return to the owner',()=>{
  for(const actionKind of ['ui_write','submit'])for(const outcome of ['unknown','verified_not_done']){
    assert.equal(recoveryDecision({sameBinding:true,actionKind,outcome,recoverable:true}).decision,'needs_review');
  }
});

test('target mismatch, login and access restrictions are not retried',()=>{
  assert.equal(recoveryDecision({sameBinding:false,recoverable:true}).decision,'blocked');
  assert.equal(recoveryDecision({sameBinding:true,loginRequired:true,recoverable:true}).decision,'needs_input');
  assert.equal(recoveryDecision({sameBinding:true,accessRestricted:true,recoverable:true}).decision,'needs_input');
});

test('only bounded read recovery is automatic and checkpoints are preserved',()=>{
  for(const recoveriesUsed of [0,1])assert.equal(recoveryDecision({sameBinding:true,recoverable:true,recoveriesUsed,lastVerifiedStep:'loaded'}).decision,'reobserve');
  const exhausted=recoveryDecision({sameBinding:true,recoverable:true,recoveriesUsed:2,lastVerifiedStep:'loaded'});
  assert.equal(exhausted.decision,'blocked');assert.equal(exhausted.lastVerifiedStep,'loaded');
});
