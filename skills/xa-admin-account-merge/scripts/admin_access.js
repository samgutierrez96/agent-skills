// Admin readiness, read-only search and verified result navigation. No customer writes.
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

  function observe(read, timeoutMs, watchFocus = false) {
    const first = read();
    if (first.state !== 'connecting' || timeoutMs === 0) return first;
    return new Promise((resolve, reject) => {
      let timer;
      const finish = (value, error) => {
        observer.disconnect(); clearTimeout(timer);
        if (watchFocus) window.removeEventListener('focus', check);
        error ? reject(error) : resolve(value);
      };
      const check = () => {
        try { const value = read(); if (value.state !== 'connecting') finish(value); }
        catch (error) { finish(null, error); }
      };
      const observer = new MutationObserver(check);
      if (watchFocus) window.addEventListener('focus', check);
      observer.observe(document.documentElement,
        {subtree: true, childList: true, attributes: true, characterData: true});
      timer = setTimeout(() => { try { finish(read()); } catch (error) { finish(null, error); } }, timeoutMs);
      check();
    });
  }

  // Agent 360's pointer fallback can coincide with the task page gaining focus.
  // Activate just the visible index link, without pointer input or direct navigation.
  function customersIndex(activate) {
    const stop = reason => ({state:'blocked', reason});
    const pending = {state:'connecting'};
    if (location.origin !== 'https://admin.opendoor.com' || window !== window.top)
      return stop('unexpected-admin-surface');
    if (document.hasFocus() !== false) return stop('admin-page-not-in-background');
    const visible = e => e.checkVisibility({opacityProperty:true, visibilityProperty:true})
      && e.getClientRects().length > 0;
    const enabled = e => !e.closest('[inert],[aria-disabled="true"],[disabled]') && !e.readOnly;
    const exposed = e => {
      const r = e.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit === e || (hit && e.contains(hit) && hit.closest('a,button,input,select,[role="button"]') === e);
    };
    if (/^\/admin\/customers\/?$/.test(location.pathname)) {
      const inputs = [...document.querySelectorAll('input[placeholder="Search"]')].filter(visible);
      if (inputs.length > 1) return stop('ambiguous-customers-search');
      if (inputs.length !== 1 || !enabled(inputs[0]) || !exposed(inputs[0])) return pending;
      return {state:'search-ready'};
    }
    if (!/^\/(?:admin(?:\/properties)?\/?)?$/.test(location.pathname)) return stop('unexpected-admin-route');
    if (!activate) return pending;
    const links = [...document.querySelectorAll('a[ui-sref="customers"]:not(.nav-list-item)')].filter(visible);
    const link = links[0];
    if (links.length !== 1 || link.textContent.trim() !== 'Customers'
        || !/^https:\/\/admin\.opendoor\.com\/admin\/customers\/?$/.test(link.href)
        || (link.target && link.target !== '_self') || document.querySelector('base[target]')
        || link.hasAttribute('download') || !enabled(link) || !exposed(link))
      return stop('customers-link-not-verified');
    if (document.hasFocus() !== false) return stop('admin-page-not-in-background');
    link.click();
    return pending;
  }

  // The caller number is the desired post-merge contact, not necessarily
  // an identifier on the record being removed. Never take a free-form query.
  function candidateTarget({pair,prepared,duplicate,journal,keepingAdminId}, recovery) {
    const sameEmail = (a,b) => typeof a === 'string' && typeof b === 'string'
      && a.trim().toLowerCase() === b.trim().toLowerCase();
    if (!pair?.keepingUuid || !pair.duplicateUuid || pair.keepingUuid === pair.duplicateUuid
        || duplicate?.uuid !== pair.duplicateUuid || prepared?.state !== 'merge-ready'
        || !prepared.operationId || !sameEmail(prepared.keepingEmail,recovery.keeperQuery)
        || String(pair.keepingAdminId) !== String(keepingAdminId)
        || String(recovery.keeperId) !== String(keepingAdminId)
        || !['keepingUuid','duplicateUuid','keepingAdminId'].every(k=>prepared.pair?.[k] === pair[k])
        || !Array.isArray(journal) || journal.some(row=>row?.state !== 'verified'
          || !row.pair?.duplicateUuid || row.pair.duplicateUuid === pair.duplicateUuid)) return null;
    const email = typeof duplicate.email === 'string' ? duplicate.email.trim() : '';
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !sameEmail(email,prepared.keepingEmail)) return email;
    const phone = typeof duplicate.phone === 'string' ? duplicate.phone.trim() : '';
    if (!/^[+(). \d-]+$/.test(phone)) return null;
    const digits = phone.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
    return /^\d{10}$/.test(digits) ? digits : null;
  }

  // Read the exact screen reached through the visible Customers/merge controls.
  // No DOM.focus, keyboard, synthetic event, scripted submission or private API.
  function searchField(selector, keeper, expected = null) {
    const fail = reason => ({reason});
    if (window !== window.top || location.origin !== 'https://admin.opendoor.com'
        || (keeper ? location.pathname.replace(/\/$/, '') !== '/admin/customers/' + keeper + '/merge'
          : !/^\/admin\/customers\/?$/.test(location.pathname))) return fail('search-route-changed');
    if (document.hasFocus() !== false) return fail('admin-page-not-in-background');
    if (keeper && [...document.querySelectorAll('button[ng-click="customer_merge.merge()"],button[ng-click="customer_merge.warned = true"]')]
      .some(el => el.getClientRects().length)) return fail('candidate-already-selected');
    const fields = document.querySelectorAll(selector);
    const field = fields[0];
    // After a route change the document can precede Angular's search form.
    // Wait for that form in the existing bounded observer, never navigate again.
    if (expected !== null && !fields.length) return {state:'connecting'};
    if (fields.length !== 1 || !['text','email','search','tel'].includes(field.type)
        || !field.form || field.readOnly || field.matches(':disabled')
        || field.form.getAttribute('ng-submit') !== (keeper ? 'customer_merge.search()' : 'admin_customers_index.search()')
        || field.form.method.toLowerCase() !== 'get' || new URL(field.form.action).origin !== location.origin
        || field.closest('[inert],[aria-disabled="true"]')
        || !field.checkVisibility({opacityProperty:true, visibilityProperty:true})
        || field.form.querySelector('[ng-click="customer_merge.merge()"],[ng-click="customer_merge.warned = true"],input[type=password]'))
      return fail('search-field-not-verified');
    const rect = field.getBoundingClientRect();
    if (document.elementFromPoint(rect.left + rect.width/2, rect.top + rect.height/2) !== field)
      return fail('search-field-covered');
    if (expected !== null) {
      const params = new URL(location.href).searchParams;
      if (params.getAll('query').length !== 1 || params.get('query') !== expected)
        return fail('search-query-changed');
      return {state:field.value === expected ? 'results-ready' : 'connecting'};
    }
    return {value:field.value, path:location.pathname};
  }

  // Observe the submitted query's exact result. The single-match route
  // auto-opens; never click a second time or trust an ID without its email.
  function keeperResult(email, activate) {
    const stop = reason => ({state:'blocked',reason});
    if (window !== window.top || location.origin !== 'https://admin.opendoor.com')
      return stop('unexpected-admin-surface');
    if (document.hasFocus() !== false) return stop('admin-page-not-in-background');
    const pending = {state:'connecting'};
    const visible = e => e.getClientRects().length && e.checkVisibility({opacityProperty:true,visibilityProperty:true});
    const detail = /^\/admin\/customers\/(\d+)(?:\/(?:data|links|viewing-appointments|merge))?\/?$/;
    const current = location.pathname.match(detail);
    if (!current && !/^\/admin\/customers\/?$/.test(location.pathname)) return stop('unexpected-admin-route');
    const matches = [...document.querySelectorAll('a.nav-list-item.customer-item[href]')].filter(link =>
      link.origin === location.origin && detail.test(link.pathname)
      && [...link.querySelectorAll('.icon-dictionary-value')].some(e => visible(e)
        && e.innerText.trim().toLowerCase() === email.toLowerCase()));
    if (matches.length > 1) return stop('ambiguous-keeper-result');
    if (!matches.length) return pending;
    const link = matches[0], id = link.pathname.match(detail)[1];
    if (current) return current[1] === id ? {state:'keeper-open', keepingAdminId:id} : stop('keeper-route-changed');
    const query = new URL(location.href).searchParams.getAll('query');
    if (query.length !== 1 || query[0] !== email) return pending;
    if (!activate) return pending;
    const r = link.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    if (!hit || !link.contains(hit) || hit.closest('a,button,input,select,[role=button]') !== link
        || link.closest('[inert],[aria-disabled=true],[download]') || (link.target && link.target !== '_self')
        || document.querySelector('base[target]')) return stop('keeper-link-not-verified');
    if (typeof activate === 'string') {
      if (id !== activate) return stop('keeper-link-changed');
      link.click();
      return pending;
    }
    return {state:'keeper-link',keepingAdminId:id};
  }

  function agent360({tools, guard, timeoutMs = 10000} = {}) {
    if (!tools || !guard || !Number.isFinite(timeoutMs) || timeoutMs < 0 || timeoutMs > 10000) {
      throw Error('invalid-admin-access-adapter');
    }
    const code = ms => '(' + observe.toString() + ')((' + probe.toString() + '),' + ms + ')';
    const script = async code => guard.read(await tools.mcp__browser_mcp__browser_execute_script({code})).result;
    const blocked = reason => ({state:'blocked', reason, writeAttempted:false});
    const validTask = ({operationId, recovery, taskWindow, priorWriteUncertain, pristineTaskTab}) => {
      if (typeof operationId !== 'string' || !operationId || recovery?.operationId !== operationId
        || priorWriteUncertain !== false || pristineTaskTab !== true || taskWindow?.ok !== true
        || taskWindow.eget_vindue !== true || taskWindow.fokuseret !== false
        || !Number.isSafeInteger(taskWindow.tabId) || !Number.isSafeInteger(taskWindow.windowId)
        || taskWindow.tabId < 0 || taskWindow.windowId < 0) return false;
      return true;
    };
    const bindingError = async (taskWindow, listed) => {
      const tabs = listed ?? guard.read(await tools.mcp__browser_mcp__browser_list_tabs({})).tabs;
      // Chrome marks one tab active PER WINDOW. The session's target is
      // pinned by the creation/navigation receipts, not by counting flags.
      const matches = tabs.filter(tab => tab.id === taskWindow.tabId);
      const target = matches[0];
      const isAdmin = tab => /^https:\/\/admin\.opendoor\.com(?:\/|$)/i.test(tab.url);
      if (matches.length !== 1 || target.active !== true || !isAdmin(target)
          || (target.windowId !== undefined && target.windowId !== taskWindow.windowId))
        return 'admin-tab-changed';
      // Script calls use the session's selected surface. Another Admin
      // surface cannot be disambiguated by origin, even if inactive.
      if (tabs.some(tab => tab !== target && (isAdmin(tab) || !tab.url
          || (tab.windowId === taskWindow.windowId && tab.active === true))))
        return 'admin-tab-ambiguous';
      return null;
    };
    const io = {
      // After a verified pair the final pointer click can leave document
      // focus behind. Never repeat that click or route input to that page.
      async openRemaining(options = {}) {
        const {taskWindow:old, recovery, nav, navigation, checkpoint} = options;
        const {pair, journal, keepingEmail, operationId} = navigation || {};
        const sameKeeper = p => p?.keepingUuid === pair?.keepingUuid
          && String(p?.keepingAdminId) === String(pair?.keepingAdminId);
        const verified = entry => entry?.state === 'verified' && sameKeeper(entry.pair)
          && entry.pair.duplicateUuid && entry.pair.duplicateUuid !== pair.keepingUuid
          && entry.operationId && entry.outcome?.operationId === entry.operationId
          && entry.outcome.state === 'verified' && entry.outcome.writeAttempted === true
          && sameKeeper(entry.outcome.pair) && entry.outcome.pair.duplicateUuid === entry.pair.duplicateUuid;
        if (!validTask(options) || typeof operationId !== 'string' || !operationId || !pair?.keepingUuid || !pair.duplicateUuid
            || pair.duplicateUuid === pair.keepingUuid || !/^\d+$/.test(String(pair.keepingAdminId))
            || typeof recovery.attempted !== 'boolean' || recovery.customersTab !== old.tabId
            || recovery.customersWindow !== old.windowId || recovery.keeperQuery !== keepingEmail
            || !keepingEmail || String(recovery.keeperId) !== String(pair.keepingAdminId)
            || options.identityVerified !== true || options.mergeAuthorized !== true
            || navigation.identityVerified !== true || navigation.mergeAuthorized !== true
            || navigation.pristineTaskTab !== true || navigation.priorWriteUncertain !== false
            || !Array.isArray(journal) || !journal.length || !journal.every(verified)
            || typeof checkpoint !== 'function' || typeof nav?.open !== 'function')
          return blocked('verified-prior-pair-and-window-required');
        const done = journal.find(e => e.pair.duplicateUuid === pair.duplicateUuid);
        if (done) return {state:'already-verified',receipt:done.outcome,writeAttempted:false};
        if (journal.some(e=>e.operationId === operationId)) return blocked('operation-or-pair-already-bound');
        const previous = recovery.backgroundReplacement;
        if (previous && previous.state !== 'ready') return blocked('background-recovery-unresolved');
        const list = async () => guard.read(await tools.mcp__browser_mcp__browser_list_tabs({})).tabs;
        const matches = (tab,w) => tab?.id === w.tabId && tab.active === true && tab.focused !== true
          && (tab.windowId === undefined || tab.windowId === w.windowId);
        const route = 'https://admin.opendoor.com/admin/customers/' + pair.keepingAdminId + '/merge';
        const original = tab => matches(tab,old) && [route,route+'/'].includes(tab.url.split('?')[0]);
        const saved = JSON.stringify({operationId,pair,keepingEmail,journal,old});
        const unchanged = () => saved === JSON.stringify({operationId:navigation.operationId,pair:navigation.pair,
          keepingEmail:navigation.keepingEmail,journal:navigation.journal,old}) && validTask(options)
          && options.taskWindow === old && options.mergeAuthorized === true && options.identityVerified === true
          && options.recovery === recovery && recovery.keeperQuery === keepingEmail
          && navigation.mergeAuthorized === true && navigation.identityVerified === true
          && navigation.priorWriteUncertain === false && navigation.pristineTaskTab === true;
        try {
          const tabs = await list();
          const originalTab = tabs.find(original);
          if (!originalTab || await bindingError(old,tabs)) return blocked('admin-tab-changed');
          const siblings = tabs.filter(t=>t.id !== old.tabId);
          const stable = rows => siblings.every(t=>rows.some(row=>row.id === t.id && row.url === t.url
            && row.active === t.active && row.windowId === t.windowId));
          if (!unchanged()) return blocked('recovery-target-changed');
          const prepared = await nav.open(navigation);
          if (prepared.reason !== 'admin-page-not-in-background' || prepared.state !== 'blocked'
              || prepared.writeAttempted !== false) return prepared;
          if (previous?.operationId === operationId || previous?.duplicateUuid === pair.duplicateUuid
              || recovery.backgroundReplacement !== previous)
            return blocked('background-recovery-exhausted');
          if (!unchanged() || typeof tools.mcp__browser_mcp__browser_close_tab !== 'function'
              || typeof tools.mcp__browser_mcp__browser_navigate !== 'function')
            return blocked('background-replacement-unavailable');
          // Reserve before the first change. A lost acknowledgement never
          // permits another window or another close on continuation.
          const mark = {operationId,duplicateUuid:pair.duplicateUuid,state:'reserved'};
          recovery.backgroundReplacement = mark;
          await checkpoint({taskWindow:old,recovery});
          if (!unchanged()) return blocked('recovery-target-changed');
          const fresh = guard.read(await tools.mcp__browser_mcp__browser_navigate({
            url:'about:blank',new_tab:true,eget_vindue:true,fokuser:false}));
          if (!validTask({...options,taskWindow:fresh}) || fresh.tabId === old.tabId
              || fresh.windowId === old.windowId) return blocked('replacement-window-unverified');
          const neutral = tab => matches(tab,fresh) && tab.url === 'about:blank';
          const both = await list();
          if (!unchanged() || both.length !== siblings.length+2 || !stable(both)
              || siblings.some(tab=>tab.id === fresh.tabId || tab.windowId === fresh.windowId)
              || !both.some(neutral) || !both.some(tab=>original(tab) && tab.url === originalTab.url))
            return blocked('replacement-session-changed');
          const closed = guard.read(await tools.mcp__browser_mcp__browser_close_tab({tab_id:old.tabId}));
          const remaining = await list();
          if (closed.ok !== true || closed.active_tab === null || remaining.length !== siblings.length+1
              || !stable(remaining) || !remaining.some(neutral) || !unchanged())
            return blocked('replacement-tab-not-isolated');
          const receipt = guard.read(await tools.mcp__browser_mcp__browser_navigate({url:'https://admin.opendoor.com'}));
          if (receipt.ok !== true || receipt.tab_id !== fresh.tabId || receipt.fokuseret === true
              || (receipt.windowId !== undefined && receipt.windowId !== fresh.windowId))
            return blocked('replacement-admin-not-bound');
          const next = {operationId:options.operationId,attempted:recovery.attempted,backgroundReplacement:mark};
          const request = {...options,taskWindow:fresh,recovery:next,io,purpose:'customers',value:keepingEmail};
          let stage = await ensure(request);
          if (stage.state === 'ready' && unchanged()) stage = await io.openCustomers(request);
          if (stage.state === 'search-ready' && unchanged()) stage = await io.search(request);
          if (stage.state === 'inspect-results' && unchanged()) stage = await io.openKeeper(request);
          if (!unchanged()) return blocked('recovery-target-changed');
          if (stage.state !== 'keeper-open') return stage;
          if (String(stage.keepingAdminId) !== String(pair.keepingAdminId)) return blocked('keeper-route-changed');
          const current = await nav.open(navigation);
          if (current.state !== 'merge-ready') return current.state === 'blocked' ? current : blocked('fresh-merge-pane-required');
          if (await bindingError(fresh) || !unchanged()) return blocked('recovery-target-changed');
          next.backgroundReplacement = {...mark,state:'ready'};
          await checkpoint({taskWindow:fresh,recovery:next});
          return unchanged() ? {...current,backgroundReplaced:true} : blocked('recovery-target-changed');
        } catch { return blocked('background-recovery-unverified'); }
      },
      async openCustomers(options = {}) {
        if (!validTask(options)) return blocked('bound-background-window-required');
        const {recovery,taskWindow} = options;

        try {
          if (recovery.customersAttempted && (recovery.customersTab !== taskWindow.tabId
              || recovery.customersWindow !== taskWindow.windowId)) return blocked('admin-tab-changed');
          if (!recovery.customersAttempted) {
            const before = await bindingError(taskWindow);
            if (before) return blocked(before);
            recovery.customersAttempted = true;
            recovery.customersTab = taskWindow.tabId;
            recovery.customersWindow = taskWindow.windowId;
            let start;
            try { start = await script('(' + customersIndex.toString() + ')(true)'); }
            catch { /* Navigation can destroy the context. Inspect only, never activate again. */ }
            if (start?.state === 'blocked') return blocked(start.reason);
            if (start && !['connecting','search-ready'].includes(start.state)) return blocked('customers-navigation-unreadable');
          }
          const after = await bindingError(taskWindow);
          if (after) return blocked(after);
          const current = await script('(' + observe.toString() + ')(() => (' + customersIndex.toString()
            + ')(false),' + timeoutMs + ',true)');
          if (current?.state !== 'search-ready') return blocked(current?.reason || 'customers-search-not-ready');
          recovery.searchReady = true;
          return {state:'search-ready', writeAttempted:false};
        } catch { return blocked('customers-navigation-unverified'); }
      },
      async search(options = {}) {
        const {taskWindow, recovery, keepingAdminId, purpose} = options;
        if (!validTask(options) || recovery.searchReady !== true || recovery.customersTab !== taskWindow.tabId
            || recovery.customersWindow !== taskWindow.windowId || options.identityVerified !== true
            || options.mergeAuthorized !== true) return blocked('verified-search-binding-required');
        const candidate = purpose === 'candidate';
        const value = candidate ? candidateTarget(options,recovery) : options.value;
        if (candidate && (!value || (options.value !== undefined && options.value !== value)))
          return blocked('verified-duplicate-contact-required');
        if (typeof value !== 'string' || !value || value !== value.trim() || /[\r\n\0]/.test(value)
            || (candidate ? !/^\d+$/.test(String(keepingAdminId)) : purpose !== 'customers')
            || typeof tools.mcp__browser_mcp__browser_navigate !== 'function')
          return blocked('invalid-search-request');
        const selector = candidate ? 'input[ng-model="customer_merge.query"]' : 'input[ng-model="admin_customers_index.query"]';
        const field = '(' + searchField.toString() + ')(' + JSON.stringify(selector) + ','
          + JSON.stringify(candidate ? String(keepingAdminId) : null);
        const key = candidate ? 'candidateSearch:' + options.pair.duplicateUuid : 'customerSearch';
        if (recovery[key]) return blocked('inspect-existing-search');
        try {
          const reason = await bindingError(taskWindow);
          if (reason) return blocked(reason);
          const before = await script(field + ')');
          if (before?.reason) return blocked(before.reason);
          if (typeof before?.value !== 'string' || (before.value && before.value !== value
              && !(candidate && before.value === recovery.lastCandidateQuery)))
            return blocked('search-input-changed');
          if (recovery[key]) return blocked('inspect-existing-search');
          // Admin's own index.js / merge.js search routes. Preserve the observed
          // pathname, change only its search query, and use the same bound tab.
          const expectedPath = '/admin/customers' + (candidate ? '/' + keepingAdminId + '/merge' : '');
          if (before.path !== expectedPath && before.path !== expectedPath + '/') return blocked('search-route-changed');
          const url = 'https://admin.opendoor.com' + before.path
            + (candidate ? '?query=' : '?mode=search&query=') + encodeURIComponent(value);
          recovery[key] = 'navigation-attempted';
          const receipt = guard.read(await tools.mcp__browser_mcp__browser_navigate({url}));
          if (receipt.ok !== true || receipt.tab_id !== taskWindow.tabId
              || (receipt.windowId !== undefined && receipt.windowId !== taskWindow.windowId)
              || receipt.fokuseret === true) return blocked('search-navigation-not-bound');
          const changed = await bindingError(taskWindow);
          if (changed) return blocked(changed);
          if (candidate) {
            const check = await script('(' + observe.toString() + ')(() => ' + field + ','
              + JSON.stringify(value) + '),' + timeoutMs + ',true)');
            if (check?.state !== 'results-ready') return blocked(check?.reason || 'candidate-results-unverified');
            recovery.lastCandidateQuery = value;
          } else recovery.keeperQuery = value;
          recovery[key] = 'inspect-results';
          return {state:'inspect-results',writeAttempted:false};
        } catch { return blocked('search-navigation-unverified'); }
      },
      async openKeeper(options = {}) {
        const {taskWindow,recovery,value} = options;
        if (!validTask(options) || recovery.customerSearch !== 'inspect-results' || !value
            || recovery.keeperQuery !== value || recovery.customersTab !== taskWindow.tabId
            || recovery.customersWindow !== taskWindow.windowId || options.identityVerified !== true
            || options.mergeAuthorized !== true) return blocked('verified-search-binding-required');
        const sample = activate => '(' + keeperResult.toString() + ')(' + JSON.stringify(value) + ',' + JSON.stringify(activate) + ')';
        const wait = activate => script('(' + observe.toString() + ')(() => ' + sample(activate)
          + ',' + timeoutMs + ',true)');
        try {
          const reason = await bindingError(taskWindow);
          if (reason) return blocked(reason);
          let found = await wait(!recovery.keeperLinkAttempted);
          if (found?.state === 'keeper-link' && !recovery.keeperLinkAttempted) {
            const changed = await bindingError(taskWindow);
            if (changed) return blocked(changed);
            if (recovery.keeperLinkAttempted) return blocked('inspect-existing-keeper');
            recovery.keeperLinkAttempted = true;
            const id = found.keepingAdminId;
            let result;
            try { result = await script(sample(id)); }
            catch { /* Lost navigation reply. Only the observed destination can settle it. */ }
            if (result?.state === 'blocked') return blocked(result.reason);
            const rebound = await bindingError(taskWindow);
            if (rebound) return blocked(rebound);
            found = await wait(false);
            if (found?.state === 'keeper-open' && found.keepingAdminId !== id) return blocked('keeper-route-changed');
          }
          if (found?.state !== 'keeper-open') return blocked(found?.reason || 'keeper-match-not-established');
          if (recovery.keeperId && recovery.keeperId !== found.keepingAdminId) return blocked('keeper-route-changed');
          recovery.keeperId = found.keepingAdminId;
          return {...found,writeAttempted:false};
        } catch { return blocked('keeper-navigation-unverified'); }
      },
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
    return io;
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
