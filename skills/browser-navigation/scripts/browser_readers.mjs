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
  return '('+observeRecord.toString()+')('+JSON.stringify(config)+','+matchesRecordPath.toString()+')';
}

async function observeRecord(config,matchesPath){
  const began=performance.now(), {surface}=config;
  const normalize=s=>s.replace(/,/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden],[aria-hidden="true"]');
  const elements=(selector,root=document)=>Array.from(root.querySelectorAll(selector)).filter(visible);
  const result=(status,reason,more={})=>({surface,status,reason,ready:status==='complete',...more});
  const labels={
    qualified_flips:/^qualified flips(?:\s*\(\d+\))?$/i,transaction:/^(acquisition|resale)$/i,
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
    const propertyHeader=surface==='qualified_flips'||surface==='transaction';
    // Some property layouts use a plain toolbar instead of a semantic header.
    // Locate it from the unique Switch flip control, never a body-wide text hit.
    let toolbar=null;
    if(propertyHeader){
      const switches=elements('button,[role="button"]').filter(e=>/^switch flip$/i.test(e.innerText.trim()));
      if(switches.length===1){
        for(let el=switches[0].parentElement;el&&!el.matches('main,body,html,[role="main"]');el=el.parentElement){
          if(el.querySelector('main,aside,nav,article,[role="main"]')||el.innerText.length>900)break;
          if(elements('a,span,div,strong,p,h1',el).some(h=>normalize(h.innerText)===normalize(config.identity))){
            toolbar=el;break;
          }
        }
      }
      if(!headings.length){
        if(toolbar)headings.push(...elements('a,span,div,strong,p',toolbar));
        else headings.push(...elements(':is(header,[role="banner"]) :is(span,div,a,strong,p)'));
      }
    }
    const identity=headings.find(h=>normalize(h.innerText)===normalize(config.identity));
    if(identity){
      const match=e=>{
        const label=e.innerText.trim();
        if(surface==='mls')return label.split(/\s+/).includes(config.listingId);
        if(surface==='transaction'&&/\/(resale|acquisition)$/.test(config.path)&&!config.path.endsWith('/'+label.toLowerCase()))return false;
        return labels[surface].test(label);
      };
      const markers=elements('h2,h3,h4,h5,[role="heading"],legend,summary,[role="tab"][aria-selected="true"]').filter(match);
      const banner=identity.closest('header,[role="banner"]')||(toolbar?.contains(identity)?toolbar:null);
      if(surface==='transaction'&&banner){
        const candidates=elements('h2,h3,h4,h5,span,div,strong,p,[role="heading"]',banner).filter(match);
        const sides=candidates.filter(el=>!candidates.some(other=>other!==el&&el.contains(other)));
        if(sides.length)markers.splice(0,markers.length,...sides);
      }
      if(surface==='qualified_flips'&&!markers.length){
        const groups=elements(':is([role="group"],[role="menu"],[role="dialog"],section) :is(div,span,strong)').filter(match);
        markers.push(...groups.filter(el=>!groups.some(other=>other!==el&&el.contains(other))));
      }
      if(markers.length>1)return result('needs_review','multiple_matching_sections');
      const marker=markers[0];
      const controls=marker?.getAttribute('aria-controls');
      const inHeader=surface==='transaction'&&marker&&banner?.contains(marker)&&!controls;
      const panel=controls?document.getElementById(controls):inHeader?banner:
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
        if(surface==='qualified_flips'&&lines.some(s=>/^unqualified flips\b/i.test(s)))
          return result('needs_review','mixed_qualification_sections');
        const body=lines.filter(s=>s!==marker.innerText.trim());
        let evidence=body.join('\n');
        if(inHeader){
          // The address, product selection and the rest of the toolbar can
          // render before the status. Only collect visible adjacent badges.
          const badges=[];
          let anchor=marker;
          while(!anchor.nextElementSibling&&anchor.parentElement!==banner&&anchor.parentElement.innerText.trim()===marker.innerText.trim())
            anchor=anchor.parentElement;
          for(let sibling=anchor.nextElementSibling;sibling;sibling=sibling.nextElementSibling){
            if(!visible(sibling))continue;
            const value=sibling.innerText.trim();
            if(sibling.matches('button,a,nav,time,[role="button"]')||
                /^(?:selected\s*:|switch flip\b|seller listing\b|sell direct\b|seller experience\s*:)/i.test(value))break;
            if(!value||sibling.matches('[aria-busy="true"],[data-loading="true"]')||
                /^(?:loading|please wait)\b/i.test(value))break;
            if(value.length>100||badges.length>=3)break;
            badges.push(value);
          }
          evidence=badges.join('\n');
        }
        const links=surface==='qualified_flips'?elements('a[href]',panel).flatMap(a=>{
          const dest=new URL(a.href),parts=dest.pathname.split('/');
          return dest.origin===config.origin&&parts[1]==='property'&&parts[2]===config.address&&parts[3]==='flip'&&
            /^[a-z0-9_-]+$/i.test(parts[4]||'')?[{label:a.innerText.trim().slice(0,160),flip_token:parts[4]}]:[];
        }):[];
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
