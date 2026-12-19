// Read-only DOM expressions for known browser surfaces. No browser connection,
// navigation, business-policy decision, credentials or external writes.
function origin(value) {
  const parsed = new URL(value);
  if (parsed.protocol !== 'https:' || parsed.origin !== value || parsed.username || parsed.password) throw Error('Use an exact HTTPS origin');
  return value;
}
function timeout(value) {
  if (!Number.isInteger(value) || value < 1 || value > 10000) throw Error('Invalid read timeout');
  return value;
}
function path(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || /[?#]/.test(value)) throw Error('Use an exact path without query or fragment');
  return value;
}
function expression(config) { return `(${readSurface.toString()})(${JSON.stringify(config)})`; }

export function buildZendeskTicketRead({ticketId, expectedOrigin = 'https://opendoor.zendesk.com', expectedText = '', includeStatus = false, maxComments = 8, maxCommentChars = 6000, timeoutMs = 8000}) {
  const id = String(ticketId);
  if (!/^[1-9][0-9]{0,15}$/.test(id)) throw Error('Invalid exact ticket ID');
  if (typeof expectedText !== 'string' || expectedText.length > 500) throw Error('Invalid expected conversation excerpt');
  if (!Number.isInteger(maxComments) || maxComments < 1 || maxComments > 30 || !Number.isInteger(maxCommentChars) || maxCommentChars < 100 || maxCommentChars > 12000) throw Error('Invalid bounded conversation size');
  return expression({kind:'zendesk',origin:origin(expectedOrigin),paths:[`/agent/tickets/${id}`],ticketId:id,expectedText,includeStatus:Boolean(includeStatus),maxComments,maxCommentChars,timeoutMs:timeout(timeoutMs)});
}

export function buildHomeAccessRead({expectedPath, expectedAddress, additionalPaths = [], expectedOrigin = 'https://opshub.apps.opendoor.com', timeoutMs = 5000}) {
  if (typeof expectedAddress !== 'string' || !expectedAddress.trim() || expectedAddress.length > 300) throw Error('Expected property address required');
  if (!Array.isArray(additionalPaths) || additionalPaths.length > 3) throw Error('Invalid additional exact paths');
  return expression({kind:'home_access',origin:origin(expectedOrigin),paths:[path(expectedPath),...additionalPaths.map(path)],address:expectedAddress,timeoutMs:timeout(timeoutMs)});
}

// Shared by the in-page observation and the host. An address-level lookup
// can land on Overview. That permits reading the qualification list only;
// the landing token itself is not evidence of qualification or stage.
export function matchesRecordPath(surface,start,actual,address,token){
  if(actual===start)return true;
  if(surface!=='qualified_flips'||typeof actual!=='string'||typeof address!=='string'||
      !/^[a-z0-9_-]{1,100}$/i.test(address))return false;
  const base='/property/'+address;
  if(start!==base&&start!==base+'/flips')return false;
  if(actual===base||actual===base+'/flips')return true;
  if(!actual.startsWith(base+'/flip/'))return false;
  const landing=actual.slice((base+'/flip/').length);
  return /^[a-z0-9_-]{1,100}$/i.test(landing)&&(token===undefined||token===landing);
}

// Exact record, one bounded section. Text is evidence, never a business decision.
export function buildRecordRead({url,binding,options}) {
  const {surface,expectedName,expectedAddress,listingId,timeoutMs=3500}=options;
  const identity=surface==='activity'?expectedName:expectedAddress;
  if(typeof identity!=='string'||!identity.trim()||identity.length>300||/[\x00-\x1f]/.test(identity))
    throw Error('A verified displayed record identity is required');
  const id=binding.address_id, token=binding.flip_token, segments=url.pathname.split('/').slice(1);
  const valid=value=>typeof value==='string'&&/^[a-z0-9_-]{1,100}$/i.test(value);
  const property=valid(id)&&segments[0]==='property'&&segments[1]===id;
  const detail=property&&valid(token)&&segments[2]==='flip'&&segments[3]===token&&
    (segments.length===4||(segments.length===5&&['acquisition','resale'].includes(segments[4])));
  const ops=url.origin==='https://opshub.apps.opendoor.com';
  const matches={
    activity:ops&&valid(binding.customer_id)&&url.pathname==='/customers/'+binding.customer_id,
    qualified_flips:ops&&property&&(segments.length===2||(segments.length===3&&segments[2]==='flips')),
    transaction:ops&&detail,assessments:ops&&detail,participants:ops&&detail,
    mls:valid(id)&&valid(listingId)&&(!binding.listing_id||binding.listing_id===listingId)&&
      url.origin==='https://investments.apps.opendoor.com'&&url.pathname==='/properties/'+id,
    public_listing:valid(id)&&url.origin==='https://www.opendoor.com'&&segments[0]==='properties'&&
      [2,3].includes(segments.length)&&segments.at(-1)==='aid_'+id
  };
  if(matches[surface]!==true)throw Error('Reader, record path, or verified listing ID mismatch');
  const config={surface,identity,origin:origin(url.origin),path:path(url.pathname),timeoutMs:timeout(timeoutMs),
    ...(surface==='mls'?{listingId}:{}),...(surface==='qualified_flips'?{address:id,token}:{})};
  if(surface==='qualified_flips'||surface==='transaction'){
    const read=surface==='qualified_flips'?qualification:transaction;
    return '('+sourceOf(propertyRead)+')('+JSON.stringify(config)+','+sourceOf(matchesRecordPath)+','+sourceOf(read)+')';
  }
  return '('+observeRecord.toString()+')('+JSON.stringify(config)+','+matchesRecordPath.toString()+')';
}

// Serialize only the requested OpsHub reader. Keep customer values out of code.
function sourceOf(fn) {
  return fn.toString().split('\n').map(line=>line.trim()).filter(line=>!line.startsWith('//')).join('\n');
}

async function propertyRead(c,pathOK,extract) {
  const {surface,origin,identity}=c, start=performance.now();
  const norm=s=>s.replace(/,/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[aria-hidden=true],[inert]');
  const all=(sel,r=document)=>Array.from(r.querySelectorAll(sel)).filter(visible);
  const text=e=>e.innerText.trim();
  const fail=reason=>({surface,ready:false,status:reason==='sign_in_required'?'needs_input':
    /^(mixed_|multiple_|qualification_)/.test(reason)?'needs_review':'blocked',reason});
  let last='',reason='identity_not_visible';
  for(;;){
    const path=location.pathname;
    if(location.origin==='https://opendoor.okta.com')return fail('sign_in_required');
    if(location.origin!==origin||location.search||location.hash||!pathOK(surface,c.path,path,c.address,c.token))return fail('target_mismatch');
    const base={surface,origin,path,document_time:performance.timeOrigin};
    const controls=all('button,[role=button]').filter(e=>/^switch flip$/i.test(text(e)||e.getAttribute('aria-label')||''));
    const dialogs=all('[role=dialog],dialog[open],[role=menu]');
    if(dialogs.length>1||controls.length>1)return fail('multiple_matching_sections');
    const dialog=dialogs[0];
    let header=null, found=null;
    const selector='h1,h2,h3,h4,a,span,strong,div,p,address,[role=heading],[data-testid=property-address]';
    const match=e=>!e.closest('aside,article,[role=dialog],[role=menu],dialog')&&norm(text(e))===norm(identity);
    const labels=all('[data-testid=property-address]').filter(e=>!e.closest('aside,article,[role=dialog],[role=menu],dialog'));
    if(labels.length>1)return fail('multiple_matching_sections');
    if(!dialog||surface==='qualified_flips'){
      let el=controls[0]?.parentElement;
      for(;el&&!el.matches('main,body,html,[role=main]');el=el.parentElement){
        if(el.querySelector('main,article,[role=main]')||el.innerText.length>1300)break;
        found=all(selector,el).find(match);
        if(found){ header=el;break; }
      }
      if(!found){
        const headers=all('header,[role=banner],[role=toolbar]').filter(e=>!e.closest('aside,article')&&e.innerText.length<1300);
        for(const h of headers){
          found=all(selector,h).find(match);
          if(found){header=h;break;}
        }
      }
      if(!found)found=labels[0]||all('h1').find(match);
      if(!found||!match(found))found=null;
      if(labels.some(e=>!match(e)))return fail('target_mismatch');
    }
    if(dialog&&surface==='qualified_flips'){
      const local=all('[data-testid=property-address],address',dialog);
      if(local.some(e=>norm(text(e))!==norm(identity)))return fail('target_mismatch');
      found=found||local[0]||all('h1,h2,h3',dialog).find(e=>norm(text(e))===norm(identity));
    }
    let next=null;
    if(found||dialog&&surface==='qualified_flips'){
      const proof={...base,identity:found?text(found):null};
      const data=extract({c,header,all,text,visible,dialog,fail});
      if(data?.reason)return data;
      if(data?.text){
        const partial=data.text.length>2400||data.links.length>8;
        next={...proof,...data,text:data.text.slice(0,2400),links:data.links.slice(0,8),ready:!partial,
          status:partial?'checkpointed':'complete',coverage:{complete:!partial,visible_only:true}};
        if(!found){
          next.ready=false;next.status='checkpointed';next.reason='prior_identity_required';
        }
      }else if(found&&!dialog&&surface==='qualified_flips'&&controls.length===1&&header?.contains(controls[0])&&controls[0].getAttribute('aria-expanded')!=='true'){
        next={...proof,ready:false,status:'checkpointed',reason:'switch_flip_required'};
      }
      reason='section_not_ready';
    }else reason='identity_not_visible';
    if(next&&JSON.stringify(next)===last)return next;
    last=next?JSON.stringify(next):'';
    if(performance.now()-start>=c.timeoutMs)return fail(reason);
    await new Promise(resolve=>setTimeout(resolve,80));
  }
}

function qualification({c,all,text,dialog,fail}) {
  const root=dialog||document;
  const flip=a=>{
    const u=new URL(a.href),p=u.pathname.split('/');
    return u.origin===c.origin&&!u.search&&!u.hash&&!u.username&&!u.password&&
      p[1]==='property'&&p[2]===c.address&&p[3]==='flip'&&/^[\w-]{1,100}$/.test(p[4]||'')&&
      (p.length===5||p.length===6&&/^(acquisition|resale)$/.test(p[5]))?p[4]:null;
  };
  const markers=all('h2,h3,h4,h5,[role=heading],legend,summary,:is([role=group],[role=menu],[role=dialog],section) :is(div,span,strong)',root)
    .filter(e=>/^qualified flips(?:\s*\(\d+\))?$/i.test(text(e)));
  const hits=markers.filter(e=>!markers.some(o=>e!==o&&e.contains(o)));
  const tables=dialog?all('table,[role=table],[role=grid]',dialog):[];
  if(hits.length+tables.length>1)return fail('multiple_matching_sections');
  if(tables.length){
    const t=tables[0];
    if(!/^switch flip$/im.test(text(dialog))&&!/^switch flip$/i.test(dialog.getAttribute('aria-label')||''))return;
    if(all('[aria-busy=true]',dialog).length||dialog.matches('[aria-busy=true]')||
        all('tr,[role=row]',t).length!==t.querySelectorAll('tr,[role=row]').length)return;
    const [head,...rows]=all('tr,[role=row]',t);
    if(!head||!rows.length)return;
    const cols=all('th,[role=columnheader]',head).map(e=>text(e).toLowerCase());
    if(cols.join('|')!=='flip token|qualified|status|created')return fail('qualification_columns_unknown');
    const links=[],seen=new Set();
    for(const row of rows){
      const cells=all('td,[role=cell],[role=gridcell]',row);
      if(cells.length!==4||cells.some(e=>e.colSpan>1||e.rowSpan>1))return;
      const [token,q,status,created]=cells.map(text);
      const hrefs=all('a[href]',row);
      if(!token||!q||!status||!created)return;
      if(/^no$/i.test(q)&&!hrefs.length){if(seen.has(token))return fail('qualification_row_mismatch');seen.add(token);continue;}
      if(!hrefs.length)return fail('qualification_row_mismatch');
      if(!/^(yes|no)$/i.test(q)||seen.has(token)||hrefs.some(a=>flip(a)!==token))return fail('qualification_row_mismatch');
      seen.add(token);
      if(/^yes$/i.test(q))links.push({flip_token:token,label:[token,'Yes',status,created].join(' | ')});
    }
    if(!links.length)return fail('no_verified_qualified_rows');
    return {section:'Switch flip',columns:cols,links,text:links.map(l=>l.label).join('\n')};
  }
  if(!hits.length)return;
  const m=hits[0],panel=m.closest('section,article,fieldset,[role=region],[role=group],details')||m.parentElement;
  if(!panel||panel.matches('body,html,main')||panel.closest('[aria-busy=true]')||panel.querySelector('[aria-busy=true]'))return;
  const lines=text(panel).split(/\n/).map(s=>s.trim()).filter(s=>s&&s!==text(m));
  if(lines.some(l=>/^unqualified flips\b/i.test(l)))return fail('mixed_qualification_sections');
  if(!lines.length||/^(loading|please wait)\b/i.test(lines[0]))return;
  const links=all('a[href]',panel).map(a=>({label:text(a).slice(0,160),flip_token:flip(a)}));
  if(links.some(l=>!l.flip_token))return fail('qualification_row_mismatch');
  return {section:text(m),text:lines.join('\n'),links};
}

function transaction({c,header,all,text,visible,fail}) {
  const matches=e=>/^(acquisition|resale)$/i.test(text(e))&&
    (!/\/(resale|acquisition)$/.test(c.path)||c.path.endsWith('/'+text(e).toLowerCase()));
  const selectors='h2,h3,h4,h5,[role=heading],legend,summary,[role=tab][aria-selected=true]';
  const found=header?all(selectors+',span,div,strong,p',header).filter(matches):[];
  const hits=found.length?found.filter(e=>!found.some(x=>x!==e&&e.contains(x))):all(selectors).filter(matches);
  if(hits.length>1)return fail('multiple_matching_sections');
  const marker=hits[0];
  if(!marker||marker.closest('aside,nav,[aria-busy=true]'))return;
  const section=text(marker),controls=marker.getAttribute('aria-controls');
  if(!header?.contains(marker)||controls){
    const p=controls?document.getElementById(controls):marker.closest('section,article,fieldset,[role=region],[role=tabpanel],[role=group],details');
    if(!p||!visible(p)||p.closest('[aria-busy=true]')||p.querySelector('[aria-busy=true]'))return;
    const value=text(p).split('\n').filter(l=>l.trim()!==section).join('\n').trim();
    if(value&&!/^(loading|please wait|selected:|seller listing\b)/i.test(value))return {section,text:value,links:[]};
    return;
  }
  const badges=[];
  let anchor=marker;
  while(!anchor.nextElementSibling&&anchor.parentElement!==header&&text(anchor.parentElement)===section)anchor=anchor.parentElement;
  for(let s=anchor.nextElementSibling;s;s=s.nextElementSibling){
    if(!visible(s))continue;
    if(s.matches('button,a,nav,time,[role=button]')||s.querySelector('button,a,nav,time,[role=button]'))break;
    if(s.matches('[aria-busy=true],[data-loading=true]')||s.querySelector('[aria-busy=true],[data-loading=true]'))return;
    const value=text(s);
    if(!value||/^(loading|please wait)\b/i.test(value))return;
    if(value.length>100||badges.length>=3||/^(?:selected\s*:|switch flip\b|seller listing\b|sell direct\b|seller experience\s*:)/im.test(value))break;
    badges.push(value);
  }
  if(badges.length)return {section,text:badges.join('\n'),links:[]};
}

async function observeRecord(config,matchesPath){
  const began=performance.now(), {surface}=config;
  const normalize=s=>s.replace(/,/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[aria-hidden="true"]');
  const elements=(selector,root=document)=>Array.from(root.querySelectorAll(selector)).filter(visible);
  const result=(status,reason,more={})=>({surface,status,reason,ready:status==='complete',...more});
  const labels={
    participants:/^(?:transaction )?participants$/i,assessments:/^assessments (?:&|and) inspections$/i,
    activity:/^(?:recent )?(?:activity|activities|notes)$/i,
    public_listing:/^(?:home details|property details|home facts|property facts)$/i
  };
  let previous='',reason='identity_not_visible';
  for(;;){
    if(location.origin!==config.origin||location.search||location.hash||
        !matchesPath(surface,config.path,location.pathname,config.address,config.token))
      return result('blocked','target_mismatch');
    const headings=elements('h1,[data-testid="property-address"],[data-testid="customer-name"]');
    const identity=headings.find(h=>normalize(h.innerText)===normalize(config.identity));
    if(identity){
      const match=e=>{
        const label=e.innerText.trim();
        if(surface==='mls')return label.split(/\s+/).includes(config.listingId);
        return labels[surface].test(label);
      };
      const markers=elements('h2,h3,h4,h5,[role="heading"],legend,summary,[role="tab"][aria-selected="true"]').filter(match);
      if(markers.length>1)return result('needs_review','multiple_matching_sections');
      const marker=markers[0];
      const controls=marker?.getAttribute('aria-controls');
      const panel=controls?document.getElementById(controls):
        marker?.closest('section,article,fieldset,[role="region"],[role="tabpanel"],header,[role="banner"],[role="group"],details')||marker?.parentElement;
      reason='section_not_ready';
      let next='';
      if(panel&&visible(panel)&&!panel.matches('main,body,html')&&!panel.querySelector('[aria-busy="true"]')&&
          panel.getAttribute('aria-busy')!=='true'){
        const lines=panel.innerText.split(/\n/).map(x=>x.trim()).filter(Boolean);
        if(surface==='mls'&&(
            elements('h1,h2,h3,h4,h5,h6,[role="heading"],legend,summary,[role="tab"]',panel).some(h=>h!==marker)||
            lines.some(s=>/\b\w*mls(?:\s*(?:#|id|number|:))?\s*[\w-]*\d/i.test(s)&&!s.split(/\s+/).includes(config.listingId))))
          return result('needs_review','mixed_listing_sections');
        const evidence=lines.filter(s=>s!==marker.innerText.trim()).join('\n');
        const links=[];
        if(evidence&&!/^(?:loading|please wait)\b/i.test(evidence)){
          const partial=evidence.length>2400||links.length>8||surface==='activity';
          next=JSON.stringify({origin:location.origin,path:location.pathname,identity:identity.innerText.trim(),
            section:marker.innerText.trim(),text:evidence.slice(0,2400),links:links.slice(0,8),
            coverage:{complete:!partial,visible_only:true}});
          if(previous===next)return result(partial?'checkpointed':'complete',partial?'limited_visible_section':null,JSON.parse(next));
        }
      }
      previous=next;
    }else previous='';
    if(performance.now()-began>=config.timeoutMs)return result('blocked',reason);
    await new Promise(resolve=>setTimeout(resolve,100));
  }
}

// Self-contained because the generated expression executes in the page, not Node.
async function readSurface(config) {
  const began = performance.now();
  const normalize = value => String(value || '').replace(/\s+/g,' ').trim();
  const visible = element => Boolean(element && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && getComputedStyle(element).display !== 'none');
  const all = selector => Array.from(document.querySelectorAll(selector));
  const text = element => normalize(element?.innerText || element?.textContent);
  const result = value => ({...value,waited_ms:Math.round(performance.now()-began)});
  let previous = null;
  while (true) {
    // No authentication URLs, query strings, login fields or credentials read.
    const atTarget = location.origin === config.origin && config.paths.includes(location.pathname);
    if (location.origin === 'https://opendoor.okta.com' || (!atTarget && /\b(sign in|log in)\b/i.test(document.title || ''))) return result({ready:false,status:'needs_input',reason:'sign_in_required',origin:location.origin,title:document.title});
    if (!atTarget) return result({ready:false,status:'blocked',reason:'target_mismatch',origin:location.origin,path:location.pathname});
    let observation;
    if (config.kind === 'zendesk') {
      const marker = new RegExp(`^(?:(New|Open|Pending|Hold|Solved|Closed)\\s+)?(?:Ticket\\s*)?#${config.ticketId}$`,'i');
      const markers = all('a,h1,h2,h3,[data-test-id="ticket-header"]').filter(visible).map(text).filter(value=>marker.test(value));
      const elements = all('[data-test-id="omni-log-comment-item"]').filter(visible);
      let textTruncated = false;
      const comments = elements.slice(-config.maxComments).map(element=>{
        const body = element.querySelector('[data-test-id="omni-log-omni-to-ag-comment"]');
        const full = normalize(body?.innerText || element.innerText);
        const truncated = full.length > config.maxCommentChars;
        textTruncated ||= truncated;
        return {text:full.slice(0,config.maxCommentChars),truncated,has_attachments:Boolean(element.querySelector('img,[data-test-id*="attachment"]'))};
      });
      const excerpt = normalize(config.expectedText);
      const expectedPresent = !excerpt || comments.some(comment=>comment.text.includes(excerpt));
      if (markers.length && comments.length && expectedPresent) {
        const partial = elements.length > comments.length || textTruncated;
        observation = {ready:true,status:partial?'checkpointed':'complete',path:location.pathname,ticket_id:config.ticketId,comments,coverage:{rendered_comments:elements.length,returned_comments:comments.length,complete:!partial}};
        if (config.includeStatus) observation.ticket_status = markers.map(value=>value.match(marker)?.[1]).find(Boolean) || null;
      }
    } else {
      const identity = value => normalize(value).replace(/,/g,'').toLowerCase();
      const headings = all('h1').filter(visible).map(text);
      if (headings.length && !headings.some(value=>identity(value)===identity(config.address))) return result({ready:false,status:'blocked',reason:'property_identity_mismatch',path:location.pathname});
      if (headings.some(value=>identity(value)===identity(config.address))) {
        // A literal positive badge is a positive value, not merely a field label.
        // Never infer a value from color, generic tour buttons or absent labels.
        const badges = all('[data-slot="badge"]').filter(visible).map(text);
        const values = [];
        for (const label of badges) {
          if (/^self[- ]tourable$/i.test(label)) values.push({value:true,label,source:'semantic_badge'});
          if (/^(?:not self[- ]tourable|non[- ]self[- ]tourable)$/i.test(label)) values.push({value:false,label,source:'semantic_badge'});
        }
        for (const element of all('[data-field="self-tourable"],[data-test-id="self-tourable"]')) {
          if (!visible(element)) continue;
          const label = text(element);
          const match = label.match(/^self[- ]tourable\s*:?\s*(yes|no)$/i);
          if (match) values.push({value:match[1].toLowerCase()==='yes',label,source:'explicit_field'});
        }
        const unique = [...new Set(values.map(value=>value.value))];
        if (unique.length > 1) return result({ready:false,status:'needs_review',reason:'conflicting_self_tourability',path:location.pathname,evidence:values});
        if (unique.length === 1) observation = {ready:true,status:'complete',path:location.pathname,address:headings.find(value=>identity(value)===identity(config.address)),self_tourable:unique[0],evidence:values};
      }
    }
    if (observation) {
      // Two stable focused observations prevent a staged route render from
      // returning a new header with an old conversation. No extra tool call.
      const signature = JSON.stringify(observation);
      if (previous === signature) return result(observation);
      previous = signature;
    } else previous = null;
    const remaining = config.timeoutMs - (performance.now()-began);
    if (remaining <= 0) return result({ready:false,status:'blocked',reason:config.kind==='zendesk'?'conversation_not_ready':'self_tourability_not_readable',path:location.pathname,timed_out:true});
    await new Promise(resolve=>setTimeout(resolve,Math.min(100,remaining)));
  }
}
