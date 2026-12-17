// The host supplies the deployed worker's contract and the owning skill's
// freshness decision. Neither this module nor a browser worker chooses policy.
import {createHash} from 'node:crypto';

export function stable(value) {
  return Array.isArray(value) ? value.map(stable) : value && typeof value === 'object'
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value;
}
export const fingerprint = value => createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');

function exactUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) throw Error('Exact HTTPS target required');
  return url;
}

export function normalizeContract(value) {
  if (!value || !Array.isArray(value.allowedOrigins) || !value.allowedOrigins.length) throw Error('Explicit worker origins required');
  const allowedOrigins = [...new Set(value.allowedOrigins.map(item => {
    const url = exactUrl(item);
    if (url.origin !== item) throw Error('Worker origin must not contain a path');
    return item;
  }))];
  const requiredBindingFields = value.requiredBindingFields || [];
  if (!Array.isArray(requiredBindingFields) || requiredBindingFields.some(field => !/^[a-z][a-z0-9_]{0,63}$/.test(field))) throw Error('Invalid worker binding contract');
  const allowedKinds = value.allowedKinds || ['zendesk_ticket', 'home_access', 'scoped_read'];
  if (!Array.isArray(allowedKinds) || !allowedKinds.length || allowedKinds.some(kind => !['zendesk_ticket', 'home_access', 'scoped_read'].includes(kind))) throw Error('Invalid worker read surfaces');
  const ticketOrigin = value.ticketOrigin || null;
  if (ticketOrigin && (!allowedOrigins.includes(ticketOrigin) || exactUrl(ticketOrigin).origin !== ticketOrigin)) throw Error('Ticket origin is outside worker contract');
  return {allowedOrigins, requiredBindingFields:[...requiredBindingFields], allowedKinds:[...allowedKinds], ticketOrigin};
}

export function bindReadTarget(targetBinding, startUrl, contract) {
  const binding = structuredClone(targetBinding || {}), url = exactUrl(startUrl);
  if (contract?.ticketOrigin && binding.ticket_id != null) {
    if (!/^[1-9][0-9]{0,15}$/.test(String(binding.ticket_id))) throw Error('Invalid ticket binding');
    const ticketUrl = `${contract.ticketOrigin}/agent/tickets/${binding.ticket_id}`;
    if (binding.ticket_url && binding.ticket_url !== ticketUrl) throw Error('Ticket URL and original binding differ');
    if (url.origin === contract.ticketOrigin && url.pathname.startsWith('/agent/tickets/') && url.href !== ticketUrl) throw Error('Read target and original ticket differ');
    binding.ticket_url = ticketUrl;
  }
  if (binding.property_url && /\/property\//.test(url.pathname) && exactUrl(binding.property_url).href !== url.href) throw Error('Property URL and read target differ');
  if (binding.address_id && /\/property\//.test(url.pathname)) {
    const segments = url.pathname.split('/');
    if (segments[segments.indexOf('property') + 1] !== binding.address_id) throw Error('Property URL and original binding differ');
    binding.property_url = url.href;
  }
  return binding;
}

export function validateReadContract(job, value) {
  if (!value) return; // Legacy explicit callers retain their existing preparation contract.
  const contract = normalizeContract(value), url = exactUrl(job.start_url);
  if (!contract.allowedKinds.includes(job.kind)) throw Error('Worker does not support this read surface');
  if (!contract.allowedOrigins.includes(url.origin) || !Array.isArray(job.allowed_origins)
      || job.allowed_origins.some(origin => !contract.allowedOrigins.includes(origin))) throw Error('Read origin is outside worker contract');
  // Direct pilot callers must meet the same listing boundary as the project MCP.
  const investments = url.origin === 'https://investments.apps.opendoor.com';
  if (investments || url.origin === 'https://www.opendoor.com') {
    const binding = job.target_binding || {};
    const validId = value => typeof value === 'string' && /^[a-z0-9_-]{1,100}$/i.test(value);
    const pathMatches = investments
      ? job.surface === 'mls' && url.pathname === '/properties/' + binding.address_id &&
        validId(job.listing_id) && (binding.listing_id == null || binding.listing_id === job.listing_id)
      : job.surface === 'public_listing' &&
        /^\/properties\/(?:[a-z0-9_-]{1,240}\/)?aid_[a-z0-9_-]{1,100}$/.test(url.pathname.toLowerCase()) &&
        url.pathname.endsWith('/aid_' + binding.address_id);
    if (job.owner_skill !== 'zendesk-record-retrieval' || job.kind !== 'scoped_read' ||
        job.read_only !== true || job.allowed_origins.length !== 1 || job.allowed_origins[0] !== url.origin ||
        contract.ticketOrigin !== 'https://opendoor.zendesk.com' || !binding.ticket_id ||
        binding.ticket_url !== contract.ticketOrigin + '/agent/tickets/' + binding.ticket_id ||
        !validId(binding.address_id) || !pathMatches || !job.observation_js || job.browser_code ||
        typeof job.expected_identity !== 'string' || !job.expected_identity.trim())
      throw Error('Only exact, read-only Zendesk listing detail jobs are permitted');
  }
  for (const field of contract.requiredBindingFields) {
    if (!['string', 'number'].includes(typeof job.target_binding?.[field]) || String(job.target_binding[field]).trim() === '') throw Error(`Missing worker binding: ${field}`);
  }
  const rebound = bindReadTarget(job.target_binding, job.start_url, contract);
  if (fingerprint(rebound) !== fingerprint(job.target_binding)) throw Error('Read binding was not prepared for this worker');
}

// Memory-only, exact-scope reuse. A caller must provide its actual source and
// record revisions and explicitly authorize reuse under its own recipe.
export class VerifiedReadCache {
  constructor({now = () => Date.now()} = {}) { this.now = now; this.items = new Map(); }
  key(job, context) {
    if (!context?.allowReuse || !context.scopeId || !context.sourceRevision || !context.recordRevision || !context.evidenceKey) return null;
    return fingerprint({owner:job.owner_skill, binding:job.target_binding, kind:job.kind, url:job.start_url,
      code:job.browser_code || null, required:job.required_evidence || null,
      scope:context.scopeId, source:context.sourceRevision, record:context.recordRevision, evidence:context.evidenceKey});
  }
  get(job, context) {
    const key = this.key(job, context), entry = key && this.items.get(key);
    const now = this.now();
    if (!entry || now < entry.checkedAt || now >= entry.validUntil) { if (key) this.items.delete(key); return null; }
    return structuredClone(entry.value);
  }
  put(job, context, value) {
    const key = this.key(job, context), checkedAt = Date.parse(context?.checkedAt), validUntil = Date.parse(context?.validUntil), now = this.now();
    const evidence = value?.native_evidence;
    // Model prose, partial/truncated reads, blockers and active sessions cannot
    // become cached verification. scoped_read retains its owner-side checks.
    if (job.kind === 'scoped_read' || !key || !Number.isFinite(checkedAt) || !Number.isFinite(validUntil) || checkedAt > now || now >= validUntil
        || validUntil <= checkedAt || value?.state !== 'completed' || evidence?.ready !== true
        || evidence.status !== 'complete' || evidence.coverage?.complete === false || value.browser_error_count > 0
        || value.redactions_applied || (value.pending_approvals || []).length) return false;
    this.items.set(key, {checkedAt, validUntil, value:structuredClone({...value, checked_at:context.checkedAt, valid_until:context.validUntil})});
    if (this.items.size > 128) this.items.delete(this.items.keys().next().value);
    return true;
  }
}
