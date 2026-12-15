import {validateJobMode} from './gumloop_recovery.mjs';
import {buildZendeskTicketRead,buildHomeAccessRead} from './browser_readers.mjs';
import {bindReadTarget,normalizeContract,validateReadContract,VerifiedReadCache,fingerprint} from './gumloop_jobs.mjs';

// No transport, account configuration or persistence here. The host injects
// the configured MCP connection and keeps one instance warm across tickets.
export function buildReadJob({kind,jobId,ownerSkill,targetBinding,startUrl,readerOptions={},requiredEvidence=[]}, workerContract=null) {
  const url=new URL(startUrl);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Read target must be an exact HTTPS URL');
  const contract=workerContract?normalizeContract(workerContract):null;
  targetBinding=bindReadTarget(targetBinding,startUrl,contract);
  let reader;
  if(kind==='zendesk_ticket'){
    const id=String(targetBinding?.ticket_id||'');
    if(url.pathname!==`/agent/tickets/${id}`)throw Error('Ticket URL and original binding differ');
    reader=buildZendeskTicketRead({...readerOptions,ticketId:id,expectedOrigin:url.origin});
  }else if(kind==='home_access')reader=buildHomeAccessRead({...readerOptions,expectedPath:url.pathname,expectedOrigin:url.origin});
  else if(kind==='scoped_read'){
    if(!Array.isArray(requiredEvidence)||!requiredEvidence.length||requiredEvidence.length>6||requiredEvidence.some(item=>typeof item!=='string'||!item.trim()||item.length>1000))throw Error('Bounded missing evidence required');
  }
  else throw Error('Unsupported read surface');
  const browserCode=reader?`import json\nawait page.goto(${JSON.stringify(url.href)})\nobservation = await page.evaluate(${JSON.stringify(reader)}, timeout_s=12)\nprint("BROWSER_EVIDENCE:" + json.dumps(observation))`:null;
  const job={mode:'start',job_id:jobId,owner_skill:ownerSkill,target_binding:targetBinding,kind,read_only:true,allowed_origins:[url.origin],start_url:url.href,checkpoint:{stage:'not_started'},allowed_actions:['navigate exact target once','read','condition-wait'],browser_code:browserCode,task:'Execute the supplied trusted browser_code unchanged in ONE native browser call. It navigates once and condition-waits for the rendered target. Do not invent selectors, use page.find, wait for role=log, expand envelopes or collect optional metadata. Return immediately after its actual BROWSER_EVIDENCE result, including a blocker or partial coverage. No clicks, typing, extra navigation, screenshots, credential access or app mutations. No second browser call unless the first evaluation itself failed transiently; never repeat navigation. The calling skill owns the business decision.',completion_check:'Return the bound read result with its actual coverage. A literal Self-tourable badge is positive evidence; no separate Yes string is required. Partial or conflicting evidence remains unresolved.'};
  if(kind==='scoped_read'){
    delete job.browser_code;
    job.required_evidence=[...requiredEvidence];
    job.task='Navigate the exact start_url once and read ONLY required_evidence. Use bounded condition waits and fresh read-only DOM observations. Do not inspect unrelated panels or another record. No typing, screenshots, downloads, credential handling, hidden APIs, writes or extra origins. Return compact literal evidence and its source URL, or the concrete blocker. The calling skill owns all business decisions.';
    job.completion_check='Stop as soon as the required missing facts are observed or their concrete access/evidence gap is established. Model conclusions alone are not verification. Do not redo facts the calling skill already verified.';
  }
  const valid=validateJobMode(job);if(!valid.valid)throw Error(valid.reason);
  validateReadContract(job,contract);
  return job;
}

export function unpackMcp(result){
  if(result?.isError)throw Error('MCP read failed');
  if(!Array.isArray(result?.content))return result;
  const blocks=result.content.filter(part=>part.type==='text');
  if(blocks.length!==1)throw Error('Ambiguous MCP response');
  return JSON.parse(blocks[0].text);
}

export function sanitize(value){
  if(typeof value==='string')return value.replace(/https?:\/\/[^\s"<>]+/g,match=>{try{const url=new URL(match);return url.origin+url.pathname;}catch{return '[URL omitted]';}});
  if(Array.isArray(value))return value.map(sanitize);
  if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,/^(?:password|cookies?|csrf_token|authorization|access_token|refresh_token|id_token|samlrequest|samlresponse)$/i.test(key)?'[redacted]':sanitize(item)]));
  return value;
}

export function compactSession(payload,{afterMessageId=null}={}){
  const outer=unpackMcp(payload),session=outer.session||outer;
  const evidence=[];
  const messages=session.messages||[];
  const index=afterMessageId?messages.findIndex(message=>message.id===afterMessageId):-1;
  const phaseSeen=!afterMessageId||index>=0&&messages.slice(index+1).some(message=>message.role==='assistant');
  const phaseMessages=afterMessageId?(index>=0?messages.slice(index+1):[]):messages;
  const calls=phaseMessages.flatMap(message=>(message.parts||[]).filter(part=>part.type==='tool_invocation'&&part.toolName==='browser'));
  for(const call of calls)for(const line of (call.result?.result?.stdout||'').split('\n')){
    if(!line.startsWith('BROWSER_EVIDENCE:'))continue;
    try{evidence.push(JSON.parse(line.slice('BROWSER_EVIDENCE:'.length).trim()));}catch{}
  }
  let response=phaseSeen?session.response:null;
  if(typeof response==='string'){try{response=JSON.parse(response.replace(/^```(?:json)?\s*|\s*```$/g,''));}catch{}}
  const compact={id:session.id||session.interaction_id,state:String(session.state||'unknown').toLowerCase(),phase_seen:phaseSeen,response,usage:session.usage,native_evidence:evidence.at(-1)||null,pending_approvals:(session.pending_approvals||outer.pending_approvals||[]).map(item=>({action_request_id:item.action_request_id,title:item.title,reason:item.reason})),browser_calls:calls.length,browser_error_count:calls.filter(call=>Boolean(call.result?.result?.error)).length};
  const safe=sanitize(compact);return {...safe,redactions_applied:JSON.stringify(safe)!==JSON.stringify(compact)};
}

export class GumloopReadCoordinator{
  constructor({call,now=()=>performance.now(),sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),workerContract=null,wallNow=()=>Date.now()}){if(typeof call!=='function')throw Error('Configured MCP call required');this.call=call;this.now=now;this.sleep=sleep;this.contract=workerContract?normalizeContract(workerContract):null;this.cache=new VerifiedReadCache({now:wallNow});this.jobs=new Map();this.sessions=new Map();}
  async execute(agentId,job,{reuse=null,...waitOptions}={}){
    validatePolling(waitOptions);
    validateReadContract(job,this.contract);
    const previous=this.jobs.get(job.job_id);
    if(previous&&fingerprint(previous.job)!==fingerprint(job))throw Error('Existing job binding or task changed');
    const reuseRevision=fingerprint(reuse);
    if(previous&&previous.reuseRevision!==reuseRevision)throw Error('Original job freshness context changed; do not relabel an old read');
    const cached=this.cache.get(job,reuse);
    if(cached)return {...cached,reused:true};
    if(previous&&!previous.sessionId)throw Error('Submission outcome uncertain; reconcile original request, never resubmit');
    if(previous&&['completed','failed','stopped','cancelled','canceled','error'].includes(previous.state))throw Error('Finished job cannot become a fresh read; the owning skill must authorize a new job');
    const started=previous?{sessionId:previous.sessionId}:await this.start(agentId,job).finally(()=>{
      const retained=this.jobs.get(job.job_id);if(retained)retained.reuseRevision=reuseRevision;
    });
    const result=await this.wait(started.sessionId,waitOptions);
    this.cache.put(job,reuse,result);
    return {...result,reused:false};
  }
  async start(agentId,job){
    if(typeof agentId!=='string'||!agentId.trim())throw Error('Configured worker ID required');
    if(!job?.read_only||!['zendesk_ticket','home_access','scoped_read'].includes(job.kind)||(!job.browser_code&&!(job.kind==='scoped_read'&&job.required_evidence?.length)))throw Error('Prepared read-only job required');
    const check=validateJobMode(job);if(!check.valid)throw Error(check.reason);
    validateReadContract(job,this.contract);
    if(this.jobs.has(job.job_id))throw Error('Job already submitted or uncertain; reconcile, never start again');
    this.jobs.set(job.job_id,{job,state:'submission_uncertain'});
    const receipt=unpackMcp(await this.call('start_agent',{gummie_id:agentId,message:JSON.stringify(job)}));
    if(!receipt.interaction_id)throw Error('Start outcome uncertain; do not repeat submission');
    const retained={job,state:'submitted',sessionId:receipt.interaction_id};this.jobs.set(job.job_id,retained);this.sessions.set(receipt.interaction_id,retained);
    return {sessionId:receipt.interaction_id};
  }
  async resume(sessionId,job,{idempotencyKey}={}){
    const retained=this.sessions.get(sessionId);if(!retained)throw Error('Original session binding required');
    if(/approval|paused|awaiting.*input|waiting.*input/.test(retained.state))throw Error('Existing checkpoint requires its supported resolution; no bypass continuation');
    if(!job?.read_only||(!job.browser_code&&!(job.kind==='scoped_read'&&job.required_evidence?.length)))throw Error('Prepared read-only continuation required');
    validateReadContract(job,this.contract);
    const check=validateJobMode(job,retained.job);if(!check.valid)throw Error(check.reason);
    if(typeof idempotencyKey!=='string'||!idempotencyKey)throw Error('Stable continuation key required');
    retained.followups??=new Map();
    if(retained.followups.has(idempotencyKey))throw Error('Continuation already submitted or uncertain; reconcile existing session');
    retained.followups.set(idempotencyKey,{state:'submission_uncertain'});
    const receipt=unpackMcp(await this.call('send_session_message',{session_id:sessionId,message:JSON.stringify(job),delivery:'queued',idempotency_key:idempotencyKey}));
    if(!receipt.message_id)throw Error('Continuation outcome uncertain; do not repeat');
    retained.followups.set(idempotencyKey,receipt);retained.afterMessageId=receipt.message_id;
    return {sessionId,messageId:receipt.message_id,status:'accepted'};
  }
  async wait(sessionId,{timeoutMs=60000,pollMs=1500,onEvidence=null}={}){
    if(!this.sessions.has(sessionId))throw Error('Session is not bound to this coordinator');
    validatePolling({timeoutMs,pollMs,onEvidence});
    const began=this.now();let last=null,emitted=false,polls=0;
    while(this.now()-began<timeoutMs){
      const readBudget=Math.min(15000,timeoutMs-(this.now()-began));let timer;
      const timeoutToken=Symbol('status read timed out');let payload;
      try{payload=await Promise.race([this.call('get_session',{session_id:sessionId}),new Promise(resolve=>{timer=setTimeout(()=>resolve(timeoutToken),readBudget);})]);}finally{clearTimeout(timer);}
      if(payload===timeoutToken)return {...last,id:sessionId,outcome:'status_read_timeout',polls,coordinator_wait_ms:Math.round(this.now()-began)};
      last=compactSession(payload,{afterMessageId:this.sessions.get(sessionId).afterMessageId});polls++;
      if(last.id!==sessionId)throw Error('Returned session binding mismatch');
      if(last.native_evidence&&!emitted){emitted=true;if(onEvidence)await onEvidence(last.native_evidence);}
      this.sessions.get(sessionId).state=last.state;
      if(last.phase_seen&&(['completed','failed','stopped','cancelled','canceled','error'].includes(last.state)||last.pending_approvals.length||/approval|input_required|awaiting.*input|waiting.*input|needs_input|paused/.test(last.state)))return {...last,polls,coordinator_wait_ms:Math.round(this.now()-began)};
      const remaining=timeoutMs-(this.now()-began);if(remaining>0)await this.sleep(Math.min(pollMs,remaining));
    }
    return {...last,id:sessionId,outcome:'still_processing',polls,coordinator_wait_ms:Math.round(this.now()-began)};
  }
}

function validatePolling({timeoutMs=60000,pollMs=1500,onEvidence=null}={}){
  if(!Number.isInteger(timeoutMs)||timeoutMs<1||timeoutMs>120000||!Number.isInteger(pollMs)||pollMs<1||pollMs>5000
      ||(onEvidence!==null&&typeof onEvidence!=='function'))throw Error('Invalid bounded polling interval');
}
