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
