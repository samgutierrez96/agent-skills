// Pure helpers. No browser calls, I/O, action retries or authorization grants.
export function validateJobMode(job, retained = null) {
  if (!['start','resume'].includes(job?.mode)) return {valid:false,reason:'explicit_mode_required'};
  if (typeof job.job_id !== 'string' || !job.job_id || typeof job.owner_skill !== 'string' || !job.owner_skill || !job.target_binding || typeof job.target_binding !== 'object' || Array.isArray(job.target_binding)) return {valid:false,reason:'invalid_job_binding'};
  if (job.mode === 'start') {
    if (retained) return {valid:false,reason:'start_requires_fresh_interaction'};
    return job.checkpoint?.stage === 'not_started' ? {valid:true} : {valid:false,reason:'fresh_job_not_initial'};
  }
  if (!retained || retained.job_id !== job.job_id || retained.owner_skill !== job.owner_skill) return {valid:false,reason:'resume_without_matching_job'};
  const stable = value => Array.isArray(value) ? value.map(stable) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])])) : value;
  if (JSON.stringify(stable(job.target_binding)) !== JSON.stringify(stable(retained.target_binding))) return {valid:false,reason:'target_binding_mismatch'};
  return {valid:true};
}

export function buildReadinessCheck({expectedOrigin, expectedPath, frameSelectors = [], selector, visible = false, timeoutMs = 8000}) {
  const origin = new URL(expectedOrigin);
  if (origin.protocol !== 'https:' || origin.origin !== expectedOrigin || origin.username || origin.password) throw Error('Use an exact HTTPS origin');
  if (expectedPath != null && (typeof expectedPath !== 'string' || !expectedPath.startsWith('/'))) throw Error('Invalid expected path');
  if (!Array.isArray(frameSelectors) || frameSelectors.length > 8 || frameSelectors.some(s => typeof s !== 'string' || !s || s.length > 300)) throw Error('Invalid frame selectors');
  if (selector != null && (typeof selector !== 'string' || !selector || selector.length > 300)) throw Error('Invalid selector');
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 10000) throw Error('Invalid readiness timeout');
  const config = {expectedOrigin, expectedPath, frameSelectors, selector, visible, timeoutMs};
  return `(async () => {
    const config = ${JSON.stringify(config)};
    const began = performance.now();
    const result = (ready, reason, extra = {}) => ({ready, reason, url:location.href, waited_ms:Math.round(performance.now()-began), ...extra});
    const observe = () => {
      if (location.origin !== config.expectedOrigin || (config.expectedPath != null && location.pathname !== config.expectedPath)) return {ready:false,reason:'target_mismatch',terminal:true};
      let doc = document;
      try {
        for (let depth=0; depth<config.frameSelectors.length; depth++) {
          const frame = doc.querySelector(config.frameSelectors[depth]);
          if (!frame) return {ready:false,reason:'frame_not_ready',depth};
          const child = frame.contentDocument;
          if (!child) {
            try { void frame.contentWindow.location.href; } catch { return {ready:false,reason:'frame_requires_bound_api',depth,terminal:true}; }
            return {ready:false,reason:'frame_not_ready',depth};
          }
          doc = child;
          if (doc.readyState === 'loading') return {ready:false,reason:'frame_not_ready',depth};
        }
        if (config.selector) {
          const element = doc.querySelector(config.selector);
          if (!element) return {ready:false,reason:'element_not_ready'};
          if (config.visible && !element.getClientRects().length) return {ready:false,reason:'element_not_visible'};
        }
        return {ready:true,reason:'ready',depth:config.frameSelectors.length};
      } catch (error) {
        return {ready:false,reason:error.name==='SecurityError'?'frame_requires_bound_api':'invalid_readiness_query',terminal:true};
      }
    };
    while (true) {
      const state = observe();
      if (state.ready || state.terminal) return result(state.ready,state.reason,state);
      const remaining = config.timeoutMs - (performance.now()-began);
      if (remaining <= 0) return result(false,state.reason,{...state,timed_out:true});
      await new Promise(resolve=>setTimeout(resolve,Math.min(100,remaining)));
    }
  })()`;
}

export function recoveryDecision({sameBinding, accessRestricted = false, loginRequired = false, actionKind = 'read', outcome = 'unknown', recoverable = false, recoveriesUsed = 0, lastVerifiedStep = null}) {
  if (!Number.isInteger(recoveriesUsed) || recoveriesUsed < 0) throw Error('Invalid recovery count');
  if (!['read','ui_write','submit'].includes(actionKind) || !['unknown','verified_complete','verified_not_done'].includes(outcome)) throw Error('Invalid recovery input');
  const answer = (decision, reason) => ({decision, reason, lastVerifiedStep});
  if (sameBinding !== true) return answer('blocked','target_binding_mismatch');
  if (accessRestricted || loginRequired) return answer('needs_input',accessRestricted?'access_restriction':'sign_in_required');
  if (outcome === 'verified_complete') return answer('advance_only','already_completed');
  if (actionKind !== 'read') return answer('needs_review',outcome === 'unknown'?'action_outcome_unknown':'return_to_owning_skill');
  if (recoverable && recoveriesUsed < 2) return answer('reobserve','bounded_read_recovery');
  return answer('blocked',recoveriesUsed >= 2?'read_recovery_exhausted':'unresolved_read');
}
