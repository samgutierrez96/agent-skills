import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {buildReadJob,compactSession,GumloopReadCoordinator} from './gumloop_coordinator.mjs';
const job=()=>buildReadJob({kind:'zendesk_ticket',jobId:'synthetic-read-1',ownerSkill:'synthetic-skill',targetBinding:{ticket_id:42},startUrl:'https://zendesk.example.test/agent/tickets/42'});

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
