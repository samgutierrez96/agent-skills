import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {buildReadJob,compactSession,GumloopReadCoordinator} from './gumloop_coordinator.mjs';
const job=()=>buildReadJob({kind:'zendesk_ticket',jobId:'synthetic-read-1',ownerSkill:'synthetic-skill',targetBinding:{ticket_id:42},startUrl:'https://zendesk.example.test/agent/tickets/42'});

const origin='https://investments.apps.opendoor.com';
const fixture={kind:'scoped_read',jobId:'fixture',ownerSkill:'zendesk-record-retrieval',
  startUrl:origin+'/properties/test',targetBinding:{ticket_id:42,address_id:'test',listing_id:'MLS42'},
  requiredEvidence:['Builder'],readerOptions:{surface:'mls',listingId:'MLS42',expectedAddress:'1 Test St'}};
const observation={ready:true,status:'complete',surface:'mls',origin,path:'/properties/test',
  identity:'1 Test St',section:'MLS42',text:'Builder: Unknown',coverage:{complete:true}};
function simulated(state,evidence){
  return {state,id:'s',response:'Not evidence',messages:[{parts:[{type:'tool_invocation',toolName:'browser',
    result:{result:{stdout:'BROWSER_EVIDENCE:'+JSON.stringify(evidence)}}}]}]};
}
test('focused handoff accepts an exact literal field and withholds stale or failed model output',async()=>{
  for(const [state,changes,ok] of [['completed',{},true],['completed',{identity:'Another'},false],
      ['completed',{section:'MLS420'},false],['completed',{origin:'https://other.example.test'},false],
      ['completed',{path:'/properties/other'},false],['failed',{},false],['paused',{},false],['processing',{},false]]){
    let time=0,delivered=0;
    const client=new GumloopReadCoordinator({now:()=>time,sleep:async ms=>{time+=ms;},
      call:async name=>name==='start_agent'?{interaction_id:'s'}:simulated(state,{...observation,...changes})});
    const result=await client.execute('agent',buildReadJob(fixture),{timeoutMs:20,onEvidence:()=>delivered++});
    assert.equal(result.response,null);assert.equal(delivered,Number(ok));
    assert.equal(result.native_evidence?.text,ok?'Builder: Unknown':undefined);
  }
});
test('only a bound qualification read may land on the same home overview',async()=>{
  const site='https://opshub.apps.opendoor.com',base='/property/test',overview=base+'/flip/abc';
  const input={...fixture,startUrl:site+base+'/flips',targetBinding:{ticket_id:42,address_id:'test'},
    requiredEvidence:['Qualified rows'],readerOptions:{surface:'qualified_flips',expectedAddress:'1 Test St'}};
  const e={...observation,origin:site,path:overview,section:'Qualified flips',surface:'qualified_flips',text:'Row abc'};
  for(const [changes,ok] of [[{},true],[{path:base},true],[{path:overview+'/resale'},false],
      [{path:'/property/other/flip/abc'},false],[{path:overview+'?x'},false],[{identity:'1 Test St Unit B'},false],
      [{section:'Overview'},false],[{text:'Unqualified flips: abc'},false],[{origin:origin},false]]){
    const client=new GumloopReadCoordinator({call:async name=>name==='start_agent'?{interaction_id:'s'}:simulated('completed',{...e,...changes})});
    const result=await client.execute('agent',buildReadJob(input));
    assert.equal(Boolean(result.native_evidence),ok,JSON.stringify(changes));
  }
  for(const [url,options,evidence] of [[site+base,input.readerOptions,e],
      [site+overview+'/acquisition',{...input.readerOptions,surface:'transaction'},{...e,surface:'transaction',section:'Acquisition',text:'In Contract',path:base+'/flip/other/acquisition'}]]){
    const client=new GumloopReadCoordinator({call:async name=>name==='start_agent'?{interaction_id:'s'}:simulated('completed',evidence)});
    const result=await client.execute('agent',buildReadJob({...input,startUrl:url,readerOptions:options,
      targetBinding:{...input.targetBinding,flip_token:url.endsWith('/acquisition')?'abc':'other'}}));
    assert.equal(result.native_evidence,null);
  }
});
test('the modal needs consecutive evidence from the same document, path and full address',async()=>{
  const site='https://opshub.apps.opendoor.com',path='/property/test/flip/abc';
  const input={...fixture,startUrl:site+'/property/test/flips',targetBinding:{ticket_id:42,address_id:'test'},
    requiredEvidence:['Qualified rows'],readerOptions:{surface:'qualified_flips',expectedAddress:'1 Test St'}};
  const before={origin:site,path,surface:'qualified_flips',identity:'1 Test St',document_time:123,
    status:'checkpointed',reason:'switch_flip_required',ready:false};
  const label='abc | Yes | Sold | Jan 1';
  const after={...before,identity:null,reason:'prior_identity_required',section:'Switch flip',
    columns:['flip token','qualified','status','created'],text:label,links:[{flip_token:'abc',label}],
    coverage:{complete:true,visible_only:true}};
  for(const [pre,post,ok] of [[before,after,true],[null,after,false],[{...before,document_time:44},after,false],
      [{...before,identity:'1 Test St Unit 2'},after,false],[{...before,path:'/property/test'},after,false],
      [before,{...after,links:[{flip_token:'different',label}]},false],
      [before,{...after,coverage:{complete:false}},false],[before,{...after,text:'abc | No | Sold | Jan 1'},false]]){
    const payload=simulated('completed',post);
    if(pre)payload.messages.unshift(simulated('completed',pre).messages[0]);
    const client=new GumloopReadCoordinator({call:async name=>name==='start_agent'?{interaction_id:'s'}:payload});
    const result=await client.execute('agent',buildReadJob(input));
    assert.equal(Boolean(result.native_evidence),ok);
    if(!ok)assert.equal(result.state,'needs_review');
  }
});

test('focused OpsHub packets carry only their own reader within a compact representative budget',()=>{
  for(const surface of ['qualified_flips','transaction']){
    const id='a'.repeat(36), token='b'.repeat(13);
    const spec={...fixture,startUrl:'https://opshub.apps.opendoor.com/property/'+id+
      (surface==='qualified_flips'?'/flips':'/flip/'+token+'/acquisition'),
      targetBinding:{ticket_id:42,address_id:id,flip_token:token,ticket_url:'https://opendoor.zendesk.com/agent/tickets/42'},
      readerOptions:{surface,expectedAddress:'100 Fixture Way, Test City, CA 90000'},requiredEvidence:['Read the exact assigned panel only.']};
    const job=buildReadJob(spec);
    assert.ok(Buffer.byteLength(JSON.stringify(job))<10000);
    assert.doesNotMatch(job.observation_js,/Builder name|home facts|public_listing/);
  }
});

test('year alone cannot satisfy a builder read; literal Unknown can',async()=>{
  for(const [text,ready] of [['Year built: 2016',false],['Builder:\nYear built: 2016',false],['Builder: Unknown',true],['Builder name\nExample Homes',true]]){
    const client=new GumloopReadCoordinator({call:async name=>name==='start_agent'?{interaction_id:'s'}:
      simulated('completed',{...observation,text})});
    const result=await client.execute('agent',buildReadJob({...fixture,readerOptions:{...fixture.readerOptions,field:'builder'}}));
    assert.equal(result.native_evidence.ready,ready);
    assert.equal(result.native_evidence.coverage.complete,ready);
  }
});
test('mismatched listing ID, unsupported deployment and unverified token fail in preparation',()=>{
  assert.throws(()=>buildReadJob({...fixture,targetBinding:{...fixture.targetBinding,listing_id:'MLS99'}}));
  assert.throws(()=>buildReadJob(fixture,{allowedOrigins:['https://opshub.apps.opendoor.com']}),/origin/);
  assert.throws(()=>buildReadJob({...fixture,startUrl:'https://opshub.apps.opendoor.com/property/test/flip/other/resale',
    readerOptions:{surface:'transaction',expectedAddress:'1 Test St'}}));
});
test('poll failures retain the receipt, retry only confirmed read timeouts, never resubmit',async()=>{
  for(const [code,expected] of [['STATUS_TIMEOUT',3],['UNKNOWN',1]]){
    const calls=[];
    const client=new GumloopReadCoordinator({call:async name=>{
      calls.push(name);if(name==='start_agent')return {interaction_id:'s'};
      throw Object.assign(Error('simulated'),{code});
    }});
    const r=await client.execute('agent',job());
    assert.equal(r.session_id,'s');assert.equal(r.status_retries,expected-1);
    assert.deepEqual(calls,['start_agent',...Array(expected).fill('get_session')]);
  }
});

test('prepared read inherits exact binding and does not accept a different ticket URL',()=>{
  const value=job();assert.equal(value.target_binding.ticket_id,42);assert.equal(value.read_only,true);assert.equal(value.allowed_actions.includes('read'),true);
  assert.throws(()=>buildReadJob({kind:'zendesk_ticket',jobId:'x',ownerSkill:'x',targetBinding:{ticket_id:42},startUrl:'https://zendesk.example.test/agent/tickets/43'}));
});
test('prepared native browser code is valid Python without executing a browser',()=>{
  const result=spawnSync('python3',['-c','import ast,sys; compile(sys.stdin.read(), "synthetic", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)'],{input:job().browser_code,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
test('one start and bounded read polling reuse the exact returned interaction',async()=>{
  let time=0;const calls=[];
  const client=new GumloopReadCoordinator({now:()=>time,sleep:async ms=>{time+=ms;},call:async(name,args)=>{calls.push({name,args});if(name==='start_agent')return {interaction_id:'session-1'};return {session:{id:'session-1',state:calls.length<4?'processing':'completed',response:'{"status":"complete"}'}};}});
  const started=await client.start('fixture-agent',job());const result=await client.wait(started.sessionId,{timeoutMs:100,pollMs:10});
  assert.equal(result.state,'completed');assert.equal(calls.filter(call=>call.name==='start_agent').length,1);assert.ok(calls.slice(1).every(call=>call.args.session_id==='session-1'));
  await assert.rejects(()=>client.start('fixture-agent',job()),/already submitted/);
});
test('uncertain start is never automatically retried',async()=>{
  let calls=0;const client=new GumloopReadCoordinator({call:async()=>{calls++;throw Error('transport interrupted');}});
  await assert.rejects(()=>client.start('fixture-agent',job()),/transport interrupted/);await assert.rejects(()=>client.start('fixture-agent',job()),/already submitted/);assert.equal(calls,1);
});
test('a step-limit checkpoint returns without approving, resuming or cancelling',async()=>{
  const calls=[];const client=new GumloopReadCoordinator({call:async(name)=>{calls.push(name);return name==='start_agent'?{interaction_id:'session-1'}:{id:'session-1',state:'approval_required',pending_approvals:[{action_request_id:'ask-1',title:'Step limit reached',reason:'Keep going?'}]};}});
  await client.start('fixture-agent',job());const result=await client.wait('session-1');assert.equal(result.pending_approvals.length,1);assert.deepEqual(calls,['start_agent','get_session']);
  await assert.rejects(()=>client.resume('session-1',{...job(),mode:'resume'},{idempotencyKey:'no-bypass'}),/supported resolution/);assert.deepEqual(calls,['start_agent','get_session']);
});
test('timeout keeps the original interaction instead of starting another paid run',async()=>{
  let time=0;const calls=[];const client=new GumloopReadCoordinator({now:()=>time,sleep:async ms=>{time+=ms;},call:async(name)=>{calls.push(name);return name==='start_agent'?{interaction_id:'session-1'}:{id:'session-1',state:'processing'};}});
  await client.start('fixture-agent',job());const result=await client.wait('session-1',{timeoutMs:25,pollMs:10});assert.equal(result.outcome,'still_processing');assert.equal(result.id,'session-1');assert.equal(calls.filter(name=>name==='start_agent').length,1);
});
test('compact session exposes actual reader evidence, not full transcript, code or authentication data',()=>{
  const result=compactSession({session:{id:'s',state:'completed',response:{password:'secret',url:'https://example.test/auth?opaque=secret',flip_token:'FIXTURE'},messages:[{parts:[{type:'text',text:'Unrelated transcript'},{type:'tool_invocation',toolName:'browser',result:{args:{code:'private code'},result:{stdout:'BROWSER_EVIDENCE:{"ready":true,"self_tourable":true}\n'}}}]}]}});
  assert.equal(result.native_evidence.self_tourable,true);const text=JSON.stringify(result);assert.equal(text.includes('private code'),false);assert.equal(text.includes('Unrelated transcript'),false);assert.equal(text.includes('opaque='),false);assert.equal(text.includes('"password":"secret"'),false);assert.equal(result.response.flip_token,'FIXTURE');
  assert.equal(result.redactions_applied,true);
});
test('read-only wait never resolves an unrelated session',async()=>{
  const client=new GumloopReadCoordinator({call:async name=>name==='start_agent'?{interaction_id:'s'}:{id:'other',state:'completed'}});await client.start('fixture-agent',job());await assert.rejects(()=>client.wait('s'),/binding mismatch/);
});
test('queued continuation waits for its own assistant turn and never repeats a send',async()=>{
  let time=0,polls=0;const calls=[];
  const client=new GumloopReadCoordinator({now:()=>time,sleep:async ms=>{time+=ms;},call:async(name,args)=>{calls.push({name,args});if(name==='start_agent')return {interaction_id:'s'};if(name==='send_session_message')return {message_id:'new-user',status:'accepted'};polls++;return {id:'s',state:'completed',response:polls===1?'old answer':'new answer',messages:[{id:'old-user',role:'user'},{id:'old-assistant',role:'assistant'},{id:'new-user',role:'user'},...(polls===1?[]:[{id:'new-assistant',role:'assistant'}])]};}});
  const original=job();await client.start('fixture-agent',original);
  const continuation={...original,mode:'resume',checkpoint:{stage:'original_read_verified'}};
  await client.resume('s',continuation,{idempotencyKey:'same-followup'});
  const result=await client.wait('s',{timeoutMs:100,pollMs:10});assert.equal(result.response,'new answer');assert.equal(polls,2);
  await assert.rejects(()=>client.resume('s',continuation,{idempotencyKey:'same-followup'}),/already submitted/);assert.equal(calls.filter(call=>call.name==='send_session_message').length,1);
});
test('a continuation for another ticket is rejected before any send',async()=>{
  let calls=0;const client=new GumloopReadCoordinator({call:async()=>{calls++;return {interaction_id:'s'};}});await client.start('fixture-agent',job());await assert.rejects(()=>client.resume('s',{...job(),mode:'resume',target_binding:{ticket_id:43}},{idempotencyKey:'different'}),/target_binding_mismatch/);assert.equal(calls,1);
});
test('a stuck status read respects its deadline without starting or cancelling anything',async()=>{
  const calls=[];const client=new GumloopReadCoordinator({call:async name=>{calls.push(name);if(name==='start_agent')return {interaction_id:'s'};return new Promise(()=>{});}});await client.start('fixture-agent',job());const result=await client.wait('s',{timeoutMs:20,pollMs:5});assert.equal(result.outcome,'status_read_timeout');assert.deepEqual(calls,['start_agent','get_session']);
});
