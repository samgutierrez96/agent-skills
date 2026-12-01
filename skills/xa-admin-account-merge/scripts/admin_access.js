// Admin readiness only: no credentials, account choices, customer writes or merge retries.
(() => {
  function probe() {
    const host = location.hostname;
    if (!['admin.opendoor.com', 'opendoor.okta.com'].includes(host)) {
      return {state: 'blocked', reason: 'unexpected-access-host'};
    }
    const visible = e => !!e.getClientRects().length
      && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
    const text = document.body?.innerText || '';
    if (/access denied|not authorized|do not have (?:access|permission)|unable to sign in/i.test(text)) {
      return {state: 'blocked', reason: 'access-denied'};
    }
    // Never return field values, OAuth URLs/query strings or authentication text.
    const credential = [...document.querySelectorAll('input:not([type=hidden]), select')]
      .some(e => visible(e) && !e.disabled && !['checkbox', 'radio', 'button', 'submit'].includes(e.type));
    const challenge = /verify (?:your identity|with)|verification code|security key|approve (?:the|this|a) (?:sign.in|request)|check your (?:phone|device)|okta verify|choose (?:an?|your) account/i.test(text);
    if (host === 'opendoor.okta.com' && (credential || challenge)) {
      return {state: 'authentication-required', reason: 'operator-authentication-required'};
    }
    if (/the page has timed out|session (?:has )?expired/i.test(text)) {
      return {state: 'session-timeout', reason: 'sso-session-timeout'};
    }
    if (host === 'admin.opendoor.com') {
      const customers = [...document.querySelectorAll('a')]
        .some(e => visible(e) && e.textContent.trim() === 'Customers');
      const control = [...document.querySelectorAll('input[placeholder="Search"], input[ng-model="customer_merge.query"]')]
        .some(e => visible(e) && !e.disabled);
      if (customers || control) return {state: 'ready', reason: 'admin-controls-ready'};
    }
    return {state: 'connecting', reason: host === 'opendoor.okta.com'
      ? 'sso-transition-pending' : 'admin-controls-pending'};
  }

  function observe(read, timeoutMs) {
    const first = read();
    if (first.state !== 'connecting' || timeoutMs === 0) return first;
    return new Promise((resolve, reject) => {
      let timer;
      const finish = (value, error) => {
        observer.disconnect(); clearTimeout(timer);
        error ? reject(error) : resolve(value);
      };
      const check = () => {
        try { const value = read(); if (value.state !== 'connecting') finish(value); }
        catch (error) { finish(null, error); }
      };
      const observer = new MutationObserver(check);
      observer.observe(document.documentElement,
        {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => { try { finish(read()); } catch (error) { finish(null, error); } }, timeoutMs);
      check();
    });
  }

  function agent360({tools, guard, timeoutMs = 10000} = {}) {
    if (!tools || !guard || !Number.isFinite(timeoutMs) || timeoutMs < 0 || timeoutMs > 10000) {
      throw Error('invalid-admin-access-adapter');
    }
    const code = ms => '(' + observe.toString() + ')((' + probe.toString() + '),' + ms + ')';
    return {
      async read() { return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code: code(0)})).result; },
      async wait() {
        try { return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code: code(timeoutMs)})).result; }
        catch {
          // A normal cross-document SSO redirect may destroy the observer's context.
          // Rebind once by reading the same selected task tab; never click or navigate here.
          const current = guard.read(await tools.mcp__browser_mcp__browser_execute_script({code: code(0)})).result;
          if (current?.state !== 'connecting') return current;
          // One replacement-document wait, not a navigation/polling loop.
          return guard.read(await tools.mcp__browser_mcp__browser_execute_script({code: code(timeoutMs)})).result;
        }
      },
      async reopen() {
        return guard.read(await tools.mcp__browser_mcp__browser_navigate({url: 'https://admin.opendoor.com'}));
      },
    };
  }

  async function ensure({operationId, recovery, priorWriteUncertain, pristineTaskTab, io} = {}) {
    const blocked = reason => ({state: 'blocked', reason, writeAttempted: false});
    if (typeof operationId !== 'string' || !operationId || recovery?.operationId !== operationId
        || typeof recovery.attempted !== 'boolean' || priorWriteUncertain !== false || pristineTaskTab !== true) {
      return blocked('retained-task-and-reconciled-actions-required');
    }
    const valid = value => value && ['ready', 'connecting', 'session-timeout', 'authentication-required', 'blocked'].includes(value.state);
    try {
      let current = await io.read();
      if (!valid(current)) return blocked('access-state-unreadable');
      if (current.state === 'connecting') current = await io.wait();
      if (!valid(current)) return blocked('access-state-unreadable');
      if (['connecting', 'session-timeout'].includes(current.state) && !recovery.attempted) {
        // Reserve before navigation. An uncertain reply cannot permit another SSO restart.
        recovery.attempted = true;
        try { await io.reopen(); } catch { /* Inspect the same tab; never navigate again. */ }
        current = await io.wait();
      }
      if (!valid(current)) return blocked('access-state-unreadable');
      if (current.state === 'connecting') return blocked('sso-transition-did-not-settle');
      return {...current, writeAttempted: false};
    } catch { return blocked('admin-access-read-failed'); }
  }
  return Object.freeze({probeSource: '(' + probe.toString() + ')()', agent360, ensure});
})()
