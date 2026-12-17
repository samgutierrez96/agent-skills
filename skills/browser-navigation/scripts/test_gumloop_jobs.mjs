import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReadJob,GumloopReadCoordinator} from './gumloop_coordinator.mjs';
import {VerifiedReadCache,normalizeContract,validateReadContract} from './gumloop_jobs.mjs';

test('Zendesk listing origins permit only bound read-only details even via the direct pilot',()=>{
  const ticketOrigin='https://opendoor.zendesk.com', mls='https://investments.apps.opendoor.com', web='https://www.opendoor.com';
  const deployment={ticketOrigin,allowedOrigins:[ticketOrigin,mls,web]};
  for(const [surface,startUrl] of [['mls',mls+'/properties/fixture'],['public_listing',web+'/properties/aid_fixture'],
      ['public_listing',web+'/properties/synthetic-address/aid_fixture']]){
    const input={kind:'scoped_read',jobId:'unit-test',ownerSkill:'zendesk-record-retrieval',startUrl,
      requiredEvidence:['Year built'],targetBinding:{ticket_id:42,address_id:'fixture'},
      readerOptions:{surface,expectedAddress:'100 Test Way',...(surface==='mls'?{listingId:'MLS42'}:{})}};
    const job=buildReadJob(input,deployment);
    assert.doesNotThrow(()=>validateReadContract(job,deployment));
    assert.throws(()=>buildReadJob({...input,readerOptions:{}},deployment),/listing detail/);
    for(const changes of [{allowed_origins:[web,mls]},{read_only:false},{owner_skill:'another'},
        {start_url:mls+'/properties'},{start_url:web+'/account'},{start_url:startUrl+'/edit'},
        {target_binding:{...job.target_binding,address_id:'other'}},{expected_identity:''},
        ...(surface==='mls'?[{listing_id:''}]:[])]){
      assert.throws(()=>validateReadContract({...job,...changes},deployment));
    }
  }
});

const contract={allowedOrigins:['https://tickets.example.test','https://ops.example.test'],ticketOrigin:'https://tickets.example.test',requiredBindingFields:['ticket_id','ticket_url'],allowedKinds:['zendesk_ticket','home_access','scoped_read']};
const input=()=>({kind:'zendesk_ticket',jobId:'fixture-job-1',ownerSkill:'fixture-owner',targetBinding:{ticket_id:42},startUrl:'https://tickets.example.test/agent/tickets/42'});
const prepared=()=>buildReadJob(input(),contract);
const now=Date.parse('2026-01-01T12:00:00Z');
const reuse=()=>({allowReuse:true,scopeId:'fixture-case-1',sourceRevision:'source-v1',recordRevision:'record-v1',evidenceKey:'latest-intent',checkedAt:new Date(now-1000).toISOString(),validUntil:new Date(now+30000).toISOString()});
const result=()=>({id:'session-1',state:'completed',browser_error_count:0,pending_approvals:[],native_evidence:{ready:true,status:'complete',ticket_id:'42',path:'/agent/tickets/42',coverage:{complete:true}}});

test('deployed worker ticket URL is derived before submission without changing caller input',()=>{
  const request=input(),job=buildReadJob(request,contract);
  assert.equal(job.target_binding.ticket_url,'https://tickets.example.test/agent/tickets/42');
  assert.equal(request.targetBinding.ticket_url,undefined);
  const withProperty=buildReadJob({...request,targetBinding:{ticket_id:42,property_url:'https://ops.example.test/property/fixture-address'}},contract);
  assert.equal(withProperty.target_binding.property_url,'https://ops.example.test/property/fixture-address');
});
test('conflicting ticket URL, property path and unsupported origin fail locally',()=>{
  assert.throws(()=>buildReadJob({...input(),targetBinding:{ticket_id:42,ticket_url:'https://tickets.example.test/agent/tickets/43'}},contract),/binding differ/);
  assert.throws(()=>buildReadJob({...input(),startUrl:'https://outside.example.test/agent/tickets/42'},contract),/origin/);
  assert.throws(()=>buildReadJob({...input(),kind:'scoped_read',startUrl:'https://tickets.example.test/agent/tickets/43',requiredEvidence:['Current ticket header']},contract),/original ticket differ/);
  assert.throws(()=>buildReadJob({...input(),kind:'scoped_read',startUrl:'https://ops.example.test/property/other',targetBinding:{ticket_id:42,address_id:'fixture-address'},requiredEvidence:['Current header']},contract),/Property URL/);
});
test('missing deployed binding, excluded read kind and path-bearing origins fail before paid calls',async()=>{
  assert.throws(()=>buildReadJob(input(),{...contract,requiredBindingFields:['customer_id']}),/Missing worker binding/);
  assert.throws(()=>buildReadJob(input(),{...contract,allowedKinds:['home_access']}),/read surface/);
  assert.throws(()=>normalizeContract({...contract,allowedOrigins:['https://ops.example.test/path']}),/origin/);
  let calls=0;const client=new GumloopReadCoordinator({workerContract:contract,call:async()=>{calls++;}});
  await assert.rejects(()=>client.start('fixture-agent',buildReadJob(input())),/Missing worker binding|not prepared/);
  assert.equal(calls,0);
});
test('bounded missing-fact jobs keep only their exact read target and evidence request',()=>{
  const job=buildReadJob({...input(),kind:'scoped_read',startUrl:'https://ops.example.test/property/fixture-address/flip/FIXTURE',targetBinding:{ticket_id:42,address_id:'fixture-address'},requiredEvidence:['Current property header and qualified-record membership only']},contract);
  assert.equal(job.target_binding.property_url,job.start_url);
  assert.equal(job.required_evidence.length,1);assert.equal(job.browser_code,undefined);
  assert.deepEqual(job.allowed_origins,['https://ops.example.test']);
  assert.throws(()=>buildReadJob({...input(),kind:'scoped_read'},contract),/missing evidence/);
});
test('verified cache retains actual original check time and requires exact scope, revisions and task',()=>{
  const cache=new VerifiedReadCache({now:()=>now}),job=prepared(),context=reuse();
  assert.equal(cache.put(job,context,result()),true);
  assert.equal(cache.get(job,context).checked_at,context.checkedAt);
  for(const field of ['scopeId','sourceRevision','recordRevision','evidenceKey'])assert.equal(cache.get(job,{...context,[field]:'changed'}),null);
  assert.equal(cache.get({...job,owner_skill:'another-owner'},context),null);
  assert.equal(cache.get({...job,target_binding:{...job.target_binding,ticket_id:43}},context),null);
  assert.equal(cache.get({...job,browser_code:job.browser_code+'\n# changed reader'},context),null);
  const first=cache.get(job,context);first.native_evidence.ready=false;assert.equal(cache.get(job,context).native_evidence.ready,true);
});
test('no implicit reuse, expiry extension, future check, partial coverage or model-only verification',()=>{
  let time=now;const cache=new VerifiedReadCache({now:()=>time}),job=prepared();
  for(const value of [null,{...reuse(),allowReuse:false},{...reuse(),recordRevision:''}])assert.equal(cache.put(job,value,result()),false);
  for(const value of [{...result(),native_evidence:null},{...result(),state:'processing'},{...result(),redactions_applied:true},{...result(),native_evidence:{ready:true,status:'checkpointed',coverage:{complete:false}}},{...result(),browser_error_count:1}])assert.equal(cache.put(job,reuse(),value),false);
  assert.equal(cache.put({...job,kind:'scoped_read'},reuse(),result()),false);
  assert.equal(cache.put(job,{...reuse(),checkedAt:new Date(now+1).toISOString()},result()),false);
  cache.put(job,reuse(),result());time=now+30000;assert.equal(cache.get(job,{...reuse(),validUntil:new Date(now+60000).toISOString()}),null);
});
test('same-case sufficient evidence skips all further MCP calls including polling',async()=>{
  const calls=[];const client=new GumloopReadCoordinator({workerContract:contract,wallNow:()=>now,call:async(name,args)=>{calls.push({name,args});return name==='start_agent'?{interaction_id:'session-1'}:{...result(),messages:[{parts:[{type:'tool_invocation',toolName:'browser',result:{result:{stdout:'BROWSER_EVIDENCE:'+JSON.stringify(result().native_evidence)}}}]}]};}});
  const first=await client.execute('fixture-agent',prepared(),{reuse:reuse()});
  assert.equal(first.reused,false);assert.equal(calls.length,2);
  const second=await client.execute('fixture-agent',{...prepared(),job_id:'fixture-job-2'},{reuse:reuse()});
  assert.equal(second.reused,true);assert.equal(second.checked_at,reuse().checkedAt);assert.equal(calls.length,2);
});
test('a source or record change cannot relabel the old session as a fresh check',async()=>{
  const client=new GumloopReadCoordinator({workerContract:contract,wallNow:()=>now,call:async name=>name==='start_agent'?{interaction_id:'session-1'}:result()});
  await client.execute('fixture-agent',prepared(),{reuse:reuse()});
  await assert.rejects(()=>client.execute('fixture-agent',prepared(),{reuse:{...reuse(),recordRevision:'changed'}}),/freshness context changed/);
  await assert.rejects(()=>client.execute('fixture-agent',prepared(),{reuse:reuse()}),/Finished job/);
});
test('an uncertain submission remains quarantined across execute calls',async()=>{
  let calls=0;const client=new GumloopReadCoordinator({workerContract:contract,call:async()=>{calls++;throw Error('transport timeout');}});
  await assert.rejects(()=>client.execute('fixture-agent',prepared()),/transport timeout/);
  await assert.rejects(()=>client.execute('fixture-agent',prepared()),/Submission outcome uncertain/);
  assert.equal(calls,1);
});
test('invalid wait bounds fail before any paid submission',async()=>{
  let calls=0;const client=new GumloopReadCoordinator({workerContract:contract,call:async()=>{calls++;}});
  await assert.rejects(()=>client.execute('fixture-agent',prepared(),{timeoutMs:0}),/polling interval/);
  await assert.rejects(()=>client.execute('fixture-agent',prepared(),{onEvidence:'not-a-function'}),/polling interval/);
  assert.equal(calls,0);
});
test('an unfinished read resumes polling the same interaction, without a second start',async()=>{
  let clock=0;const calls=[];const client=new GumloopReadCoordinator({workerContract:contract,now:()=>clock,sleep:async ms=>{clock+=ms;},call:async(name,args)=>{calls.push({name,args});return name==='start_agent'?{interaction_id:'session-1'}:{id:'session-1',state:'processing'};}});
  await client.execute('fixture-agent',prepared(),{timeoutMs:10,pollMs:5});
  await client.execute('fixture-agent',prepared(),{timeoutMs:10,pollMs:5});
  assert.equal(calls.filter(value=>value.name==='start_agent').length,1);
  assert.ok(calls.filter(value=>value.name==='get_session').every(value=>value.args.session_id==='session-1'));
});
