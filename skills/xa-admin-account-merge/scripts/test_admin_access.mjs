// Provider-free synthetic DOM and transport fixtures. Optional isolated headless browser only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source = fs.readFileSync(new URL('admin_access.js', import.meta.url), 'utf8');
const access = vm.runInNewContext(source);
const guard = vm.runInNewContext(fs.readFileSync(new URL('../../browser-navigation/scripts/agent360_guard.js', import.meta.url), 'utf8'));
const plain = value => JSON.parse(JSON.stringify(value));
const mcp = value => ({content: [{type: 'text', text: JSON.stringify(value)}]});
let checks = 0;

function screen({host = 'opendoor.okta.com', text = 'Connecting to\nSign in with your account to access Opendoor Admin (OIDC)',
  customers = false, input = false, merge = false, hidden = false} = {}) {
  const element = (extra = {}) => Object.defineProperties(
    {getClientRects: () => hidden ? [] : [{}], disabled: false}, Object.getOwnPropertyDescriptors(extra));
  return {host, text, links: customers ? [element({textContent: 'Customers'})] : [],
    credentials: input ? [element({type: 'password', get value() {throw Error('Must never read credentials');}})] : [],
    controls: merge ? [element({type: 'text'})] : []};
}
function domFixture(initial) {
  let current = initial;
  const observers = new Set();
  const context = vm.createContext({setTimeout, clearTimeout,
    location: {get hostname() {return current.host;}},
    getComputedStyle: () => ({visibility: 'visible', display: 'block'}),
    document: {documentElement: {}, body: {get innerText() {return current.text;}},
      querySelectorAll(selector) {
        if (selector === 'a') return current.links;
        if (selector === 'input:not([type=hidden]), select') return current.credentials;
        if (selector.startsWith('input[placeholder=')) return current.controls;
        throw Error('Unexpected DOM query');
      }},
    MutationObserver: class {
      constructor(check) {this.check = check;}
      observe() {observers.add(this);}
      disconnect() {observers.delete(this);}
    }});
  return {evaluate: code => vm.runInContext(code, context),
    change(next) {current = next; for (const observer of [...observers]) observer.check();},
    get observers() {return observers.size;}};
}
for (const [options, state, reason] of [
  [{}, 'connecting', 'sso-transition-pending'],
  [{input: true}, 'authentication-required', 'operator-authentication-required'],
  [{text: 'Check your phone. Approve the sign-in request.'}, 'authentication-required', 'operator-authentication-required'],
  [{text: 'Choose an account'}, 'authentication-required', 'operator-authentication-required'],
  [{text: 'The page has timed out. Please refresh your browser.'}, 'session-timeout', 'sso-session-timeout'],
  [{text: 'Access denied'}, 'blocked', 'access-denied'],
  [{host: 'opendoor.okta.com.example.invalid', customers: true}, 'blocked', 'unexpected-access-host'],
  [{host: 'admin.opendoor.com', customers: true}, 'ready', 'admin-controls-ready'],
  [{host: 'admin.opendoor.com', merge: true}, 'ready', 'admin-controls-ready'],
  [{host: 'admin.opendoor.com', customers: true, hidden: true}, 'connecting', 'admin-controls-pending'],
]) {
  const value = domFixture(screen(options)).evaluate(access.probeSource);
  assert.deepEqual(plain(value), {state, reason}); checks++;
}
const fixture = domFixture(screen());
let navigations = 0;
const tools = {
  async mcp__browser_mcp__browser_execute_script({code}) {return mcp({result: await fixture.evaluate(code)});},
  async mcp__browser_mcp__browser_navigate(args) {
    assert.deepEqual(plain(args), {url: 'https://admin.opendoor.com'});
    navigations++; fixture.change(screen({host: 'admin.opendoor.com', customers: true})); return mcp({ok: true});
  },
};
const io = access.agent360({tools, guard, timeoutMs: 100});
const options = () => ({operationId: 'synthetic-original-request', recovery: {operationId: 'synthetic-original-request', attempted: false},
  priorWriteUncertain: false, pristineTaskTab: true, io});
let args = options();
const connecting = access.ensure(args);
setTimeout(() => fixture.change(screen({host: 'admin.opendoor.com', customers: true})), 10);
assert.equal((await connecting).state, 'ready');
assert.equal(navigations, 0, 'Connecting is waited on, not mislabeled as a login blocker or immediately restarted');
assert.equal(fixture.observers, 0, 'Observer disconnects after readiness'); checks++;

fixture.change(screen({text: 'The page has timed out'}));
args = options();
assert.equal((await access.ensure(args)).state, 'ready');
assert.equal(navigations, 1, 'An explicit SSO timeout gets exactly one root recovery');
assert.equal(args.recovery.attempted, true); checks++;
fixture.change(screen({text: 'The page has timed out'}));
assert.equal((await access.ensure(args)).state, 'session-timeout');
assert.equal(navigations, 1, 'A continuation retains the spent recovery, never loops'); checks++;

fixture.change(screen({input: true}));
assert.equal((await access.ensure(options())).state, 'authentication-required');
assert.equal(navigations, 1, 'A genuine password prompt is not retried or filled'); checks++;
fixture.change(screen({text: 'Access denied'}));
assert.equal((await access.ensure(options())).reason, 'access-denied');
assert.equal(navigations, 1, 'Access denial is never bypassed'); checks++;
for (const override of [{priorWriteUncertain: true}, {pristineTaskTab: false}, {operationId: 'different-request'}, {recovery: {}}]) {
  let reads = 0;
  assert.equal((await access.ensure({...options(), ...override, io: {read() {reads++;}}})).state, 'blocked');
  assert.equal(reads, 0, 'Wrong binding, unsaved task work or uncertain customer writes prevent even recovery reads'); checks++;
}

let reads = 0, waits = 0, reopens = 0;
args = {...options(), io: {async read() {reads++; return {state: 'connecting'};},
  async wait() {waits++; return {state: 'connecting'};}, async reopen() {reopens++; throw Error('lost navigation reply');}}};
assert.equal((await access.ensure(args)).reason, 'sso-transition-did-not-settle');
assert.equal(reads, 1); assert.equal(waits, 2); assert.equal(reopens, 1);
await access.ensure(args);
assert.equal(reopens, 1, 'An unresolved navigation cannot produce a second retry'); checks++;

let calls = 0;
const redirectIO = access.agent360({guard, timeoutMs: 100, tools: {
  async mcp__browser_mcp__browser_execute_script() {
    calls++;
    if (calls === 1) throw Error('Execution context destroyed by navigation');
    return mcp({result: {state: calls === 2 ? 'connecting' : 'ready'}});
  },
}});
assert.equal((await redirectIO.wait()).state, 'ready');
assert.equal(calls, 3, 'Cross-document SSO gets one fresh bound-tab read and replacement-document wait'); checks++;

for (const value of [undefined, {}, {state: 'invented'}]) {
  assert.equal((await access.ensure({...options(), io: {async read() {return value;}}})).reason, 'access-state-unreadable'); checks++;
}
for (const timeoutMs of [-1, 10001, NaN]) assert.throws(() => access.agent360({tools, guard, timeoutMs}));

const taskWindow = {ok:true,eget_vindue:true,fokuseret:false,tabId:41,windowId:8};
const start = () => ({...options(),taskWindow});
// Agent 360 reports Chrome's per-window active flag. No windowId on current list rows.
const admin = {id:41,active:true,url:'https://admin.opendoor.com/admin/properties'};
const other = {id:37,active:true,url:'https://other.example.invalid/home'};
for (const [name,before,after,expected,expectedScripts] of [
  ['separate windows',[other,admin],[admin,other],'search-ready',2],
  ['inactive sibling',[admin,{...other,active:false}],[admin],'search-ready',2],
  ['missing task',[other],[],'admin-tab-changed',0],
  ['duplicate task ID',[admin,admin],[],'admin-tab-changed',0],
  ['wrong window',[{...admin,windowId:9}],[],'admin-tab-changed',0],
  ['inactive task',[other,{...admin,active:false}],[],'admin-tab-changed',0],
  ['wrong origin',[{...admin,url:other.url}],[],'admin-tab-changed',0],
  ['another Admin surface',[admin,{...admin,id:42}],[],'admin-tab-ambiguous',0],
  ['two active in one window',[admin,{...other,windowId:8}],[],'admin-tab-ambiguous',0],
  ['another Admin after opening',[other,admin],[admin,{...admin,id:42}],'admin-tab-ambiguous',1],
  ['wrong host lookalike',[{...admin,url:'https://admin.opendoor.com.example.invalid/'}],[],'admin-tab-changed',0],
  ['changed after opening',[other,admin],[other],'admin-tab-changed',1],
  ['changed window after opening',[admin],[other,{...admin,windowId:10}],'admin-tab-changed',1],
]) {
  let calls = 0, lists = 0;
  const adapter = access.agent360({guard,tools:{
    async mcp__browser_mcp__browser_list_tabs() { return mcp({tabs:lists++ ? after : before}); },
    async mcp__browser_mcp__browser_execute_script() {
      return mcp({result:{state:++calls === 1 ? 'connecting' : 'search-ready'}});
    },
  }});
  const outcome = await adapter.openCustomers(start());
  assert.equal(outcome.reason || outcome.state,expected,name);
  assert.equal(calls,expectedScripts,name);
  checks++;
}
for (const override of [{operationId:'other'}, {priorWriteUncertain:true}, {pristineTaskTab:false},
  ...[{ok:false},{fokuseret:true},{eget_vindue:false},{windowId:null}].map(change=>({taskWindow:{...taskWindow,...change}}))]) {
  assert.equal((await io.openCustomers({...start(),...override})).reason,'bound-background-window-required'); checks++;
}
// Optional fresh, intercepted headless browser. Focus is simulated, not a desktop acceptance test.
// A reviewed final click can change page focus, even when Chrome is
// displaying another window. Only navigation for the next pair may recover.
const nav = eval(fs.readFileSync(new URL('admin_merge_navigation.js',import.meta.url),'utf8'));
for (const mode of ['replace','still-background','already-done','unconfirmed','changed-owner','unknown-window',
  'stale-route','unsaved','changed-pair','new-focused','same-window','lost-close','extra-admin','wrong-tab',
  'lost-checkpoint','new-focus-stop','wrong-keeper','repeated','concurrent','denied','stale-authorization']) {
  const pair = {keepingAdminId:'1001',keepingUuid:'keep',duplicateUuid:'next'};
  const first = {...pair,duplicateUuid:'first'};
  const receipt = {operationId:'initial',state:'verified',pair:first,writeAttempted:true,evidence:'merge-success-toast'};
  const journal = [{operationId:'initial',state:'verified',pair:first,outcome:receipt}];
  const keeper = 'alex@example.invalid';
  const fresh = {...taskWindow,tabId:42,windowId:9};
  const root = 'https://admin.opendoor.com';
  const url = root+'/admin/customers/1001/merge';
  let tabs = [{...admin,url},other], opened=0, closed=0, located=0, reads=0, stored;
  const transport = {
    async mcp__browser_mcp__browser_list_tabs(){return mcp({tabs});},
    async mcp__browser_mcp__browser_navigate(args) {
      if (args.new_tab) {
        assert.deepEqual(plain(args),{url:'about:blank',new_tab:true,eget_vindue:true,fokuser:false});
        opened++;
        tabs.push({id:42,url:'about:blank',active:true});
        if (mode==='changed-pair') pair.duplicateUuid='changed';
        if (mode==='stale-authorization') request.mergeAuthorized=false;
        return mcp({...fresh,fokuseret:mode==='new-focused',windowId:mode==='same-window'?8:9});
      }
      assert.equal(tabs.length,2);assert.equal(tabs[0],other);assert.equal(tabs[1].id,42);
      assert.equal(args.url,root);
      tabs[1].url=root+'/admin/properties';
      return mcp({ok:true,tab_id:mode==='wrong-tab'?43:42});
    },
    async mcp__browser_mcp__browser_close_tab(args) {
      assert.deepEqual(plain(args),{tab_id:41});
      closed++;
      if (mode==='lost-close') throw Error('unknown');
      tabs.shift();return mcp({ok:true});
    }
  };
  const adapter=access.agent360({guard,tools:transport});
  adapter.read=async()=>({state:mode==='denied'?'blocked':'ready'});
  adapter.openCustomers=async o=>{
    assert.equal(o.taskWindow.tabId,42);
    assert.equal(o.recovery.attempted,true);
    assert.equal(o.recovery.customerSearch,undefined);
    return {state:'search-ready'};
  };
  adapter.search=async o=>{assert.equal(o.value,keeper);located++;return {state:'inspect-results'};};
  adapter.openKeeper=async()=>{tabs[1].url=url;return {state:'keeper-open',keepingAdminId:mode==='wrong-keeper'?'1002':'1001'};};
  const recovery={...start().recovery,attempted:true,keeperQuery:keeper,keeperId:'1001',
    customersTab:41,customersWindow:8,customerSearch:'inspect-results'};
  const request={...start(),identityVerified:true,mergeAuthorized:true,recovery,nav,
    checkpoint:state=>{if(mode==='lost-checkpoint') throw Error(); stored=plain(state);},
    navigation:{...options(),operationId:'next-pair',identityVerified:true,mergeAuthorized:true,
      journal,pair,keepingEmail:keeper,io:{read:async()=>{
        reads++;
        return mode==='still-background' || (closed && mode!=='new-focus-stop')
          ? {state:'merge-ready',candidates:[]} : {state:'blocked',reason:'admin-page-not-in-background'};
      }}}};
  if(mode==='already-done')pair.duplicateUuid='first';
  if(mode==='unconfirmed')journal[0].state='submitted';
  if(mode==='changed-owner')pair.keepingUuid='different';
  if(mode==='unknown-window')request.taskWindow=null;
  if(mode==='stale-route')tabs[0].url=root+'/admin/customers/1002/merge';
  if(mode==='unsaved')request.pristineTaskTab=false;
  if(mode==='extra-admin')tabs.push({...admin,id:43});
  if(mode==='repeated')recovery.backgroundReplacement={operationId:'next-pair',state:'ready',duplicateUuid:'next'};
  const before=JSON.stringify(journal);
  const result=await Promise.all(Array.from({length:mode==='concurrent'?2:1},()=>adapter.openRemaining(request)));
  assert.equal(JSON.stringify(journal),before);
  assert.ok(opened<=1 && closed<=1 && located<=1);
  if(mode==='replace'||mode==='concurrent'){
    assert.equal(result.filter(r=>r.backgroundReplaced && r.state==='merge-ready').length,1);
    assert.deepEqual([opened,closed,located],[1,1,1]);
    assert.equal(stored.taskWindow.tabId,42);assert.equal(stored.recovery.backgroundReplacement.state,'ready');
  } else if(mode==='already-done'||mode==='still-background'){
    assert.equal(result[0].state,mode==='already-done'?'already-verified':'merge-ready');
    assert.equal(opened,0);assert.equal(reads,mode==='already-done'?0:1);
  } else {
    assert.equal(result[0].state,'blocked',mode);
    if(!['lost-close','wrong-tab','new-focus-stop','wrong-keeper','denied'].includes(mode))assert.equal(closed,0,mode);
    if(!['changed-pair','new-focused','same-window','lost-close','wrong-tab','new-focus-stop','wrong-keeper','denied','stale-authorization'].includes(mode))
      assert.equal(opened,0,mode);
    if(opened) {
      assert.equal(stored.recovery.backgroundReplacement.state,'reserved');
      assert.equal((await adapter.openRemaining(request)).state,'blocked');
      assert.equal(opened,1);
    }
  }
  checks++;
}

if (process.argv.includes('--browser')) {
  const {createRequire} = await import('node:module');
  const {chromium} = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext({serviceWorkers:'block'});
    await context.route('**/*', route=>route.fulfill({contentType:'text/html',body:'<main></main>'}));
    const page = await context.newPage();
    for (const [mode,expected,clicks] of [
      ['normal','search-ready',1],['multiple-windows','search-ready',1],['lost','search-ready',1],['already','search-ready',0],
      ['before','admin-page-not-in-background',0],['after','admin-page-not-in-background',1],
      ['multiple-focused','admin-page-not-in-background',0],
      ['stale','admin-tab-changed',0],['switched','admin-tab-changed',1],
      ['duplicate','customers-link-not-verified',0],['covered','customers-link-not-verified',0],
      ['wrong','customers-link-not-verified',0],['disabled','customers-link-not-verified',0],
      ['stalled','customers-search-not-ready',1],['ambiguous','ambiguous-customers-search',1],
    ]) {
      await page.goto('https://admin.opendoor.com/admin/properties');
      await page.evaluate(mode=>{
        window.counters = {clicks:0,pointers:0};
        let focused = mode === 'before' || mode === 'multiple-focused';
        document.hasFocus = () => focused;
        document.body.innerHTML = '<a ui-sref="customers" href="/admin/customers">Customers</a>';
        const link = document.querySelector('a');
        if (mode === 'wrong') link.href = '/admin/customers/new';
        if (mode === 'disabled') link.setAttribute('aria-disabled','true');
        if (mode === 'duplicate') link.after(link.cloneNode(true));
        if (mode === 'covered') link.insertAdjacentHTML('afterend','<div style="position:fixed;inset:0"></div>');
        const ready = () => {
          history.pushState({},'',link.href);
          document.body.innerHTML = '<input placeholder="Search">'.repeat(mode === 'ambiguous' ? 2 : 1);
        };
        if (mode === 'already') ready();
        link.onpointerdown = () => { focused = true; counters.pointers++; };
        link.onclick = event => {
          event.preventDefault(); counters.clicks++;
          if (mode === 'after') focused = true;
          if (mode !== 'stalled') setTimeout(ready,15);
        };
      },mode);
      let lists = 0;
      const nav = access.agent360({guard,timeoutMs:250,tools:{
        async mcp__browser_mcp__browser_list_tabs() {
          lists++;
          const task = {...admin,url:page.url(),id:mode === 'stale' || (mode === 'switched' && lists > 1) ? 42 : 41};
          return mcp({tabs:mode.startsWith('multiple-') ? [other,task] : [task]});
        },
        async mcp__browser_mcp__browser_execute_script({code}) {
          const result = await page.evaluate(code);
          if (mode === 'lost' && lists === 1) throw Error('reply lost');
          return mcp({result});
        }
      }});
      const request = start();
      const result = await nav.openCustomers(request);
      assert.equal(result.reason || result.state,expected,mode);
      if (mode === 'normal' || mode === 'stalled') await nav.openCustomers(request);
      if (mode === 'normal') {
        assert.equal((await nav.openCustomers({...request,taskWindow:{...taskWindow,tabId:42}})).reason,'admin-tab-changed');
      }
      assert.deepEqual(await page.evaluate(()=>window.counters),{clicks,pointers:0},mode); checks++;
    }
    // Intercept every request, including Agent 360's same-tab results navigation.
    // Reproduce focus after any fill; the corrected path must never ask for it.
    for (const mode of ['index','auto-open','ambiguous-result','wrong-result','candidate','lost-navigation',
      'changed-tab','wrong-receipt','before-search','after-search','wrong-query','denied','obscured','duplicate',
      'wrong-route','no-authority','wrong-window','prior-write','other-form','no-form','concurrent']) {
      const candidate = mode === 'candidate';
      const value = candidate ? '+1 202-555-0103' : 'alex+tag@example.invalid';
      await page.goto('https://admin.opendoor.com/admin/customers');
      const render = async (searched=false)=>page.evaluate(({mode,candidate,searched})=>{
        window.foreground = searched && mode === 'after-search';
        document.hasFocus = () => window.foreground;
        window.counts = {pointer:0,search:0,other:0};
        document.body.innerHTML = '<form id="search" ng-submit="admin_customers_index.search()">'
          + '<input ng-model="admin_customers_index.query" placeholder="Search"></form>'
          + '<form id="other"><input id="wrong"><button>Save</button></form>';
        document.onpointerdown = () => {counts.pointer++; window.foreground = true;};
        window.opened = 0;
        document.querySelector('#search').onsubmit = e => {e.preventDefault();counts.search++;};
        document.querySelector('#other').onsubmit = e => {e.preventDefault(); counts.other++;};
        if (!searched) return;
        const query = new URL(location.href).searchParams.get('query');
        if (candidate) {
          document.body.insertAdjacentHTML('beforeend','<form ng-submit="customer_merge.search()">'
            + '<input ng-model="customer_merge.query" placeholder="Search"></form>');
          document.querySelector('[ng-model="customer_merge.query"]').value = query;
        } else {
          document.querySelector('#search input').value = query;
          const href = '/admin/customers/1001/data?mode=search';
          const row = '<a class="customer-item nav-list-item" href="'+href+'">'
            + '<span class="icon-dictionary-value">alex+tag@example.invalid</span></a>';
          document.body.insertAdjacentHTML('beforeend',row.repeat(mode === 'ambiguous-result' ? 2 : 1));
          document.querySelector('a').onclick = event => {
            event.preventDefault(); window.opened++; history.pushState({},'',href);
          };
          if (mode === 'auto-open') history.pushState({},'',href);
          if (mode === 'wrong-result') history.pushState({},'','/admin/customers/1002/data');
        }
      },{mode,candidate,searched});
      await render();
      let navigations = 0, fills = 0, keys = 0, clicks = 0;
      const transport = {
        async mcp__browser_mcp__browser_list_tabs() {
          return mcp({tabs:[other,{...admin,url:page.url(),id:navigations && mode === 'changed-tab' ? 42 : 41}]});
        },
        async mcp__browser_mcp__browser_execute_script({code}) {return mcp({result:await page.evaluate(code)});},
        async mcp__browser_mcp__browser_click({selector}) {
          clicks++;
          const el = page.locator(selector);
          const action = await el.getAttribute('ng-click');
          assert.equal(action,'customer_merge.merge()');
          await el.click({timeout:500});
          return mcp({ok:true,landed:true});
        },
        async mcp__browser_mcp__browser_fill() {
          fills++; await page.evaluate(()=>{window.foreground=true;}); return mcp({ok:true});
        },
        async mcp__browser_mcp__browser_press_key() { keys++; throw Error('unexpected keyboard input'); },
        async mcp__browser_mcp__browser_navigate(args) {
          navigations++;
          if (mode === 'auto-open' && navigations === 2) {
            assert.deepEqual(plain(args),{url:'https://admin.opendoor.com/admin/customers/1001/merge?query=second%2Btag%40example.invalid'});
            await page.evaluate(url=>{
              history.pushState({},'',url);
              const form = document.querySelector('aside form');
              form.remove();
              setTimeout(()=>{
                form.querySelector('input').value = new URL(location.href).searchParams.get('query');
                document.querySelector('aside').prepend(form,window.candidateLink);
              },30);
            },args.url);
            return mcp({ok:true,tab_id:41,url:page.url()});
          }
          assert.deepEqual(plain(args),{url:'https://admin.opendoor.com/admin/customers'
            + (candidate ? '/1001/merge?query=2025550103' : '?mode=search&query=alex%2Btag%40example.invalid')});
          if (mode === 'denied') return mcp({ok:false});
          await page.goto(mode === 'wrong-query' ? args.url+'&query=other' : args.url);
          await render(true);
          if (mode === 'lost-navigation') throw Error('reply lost');
          return mcp({ok:true,tab_id:mode === 'wrong-receipt' ? 42 : 41,url:page.url()});
        },
      };
      const adapter = access.agent360({guard,timeoutMs:200,tools:transport});
      const request = {...start(),identityVerified:true,mergeAuthorized:true,
        purpose:candidate?'candidate':'customers',value,keepingAdminId:candidate?'1001':undefined};
      assert.equal((await adapter.openCustomers(request)).state,'search-ready');
      if (candidate) {
        const pair = {keepingUuid:'keep',duplicateUuid:'other',keepingAdminId:'1001'};
        Object.assign(request.recovery,{keeperId:'1001',keeperQuery:'alex@example.invalid'});
        Object.assign(request,{value:undefined,pair,journal:[],duplicate:{uuid:'other',phone:value},
          prepared:{state:'merge-ready',pair,operationId:'test',keepingEmail:request.recovery.keeperQuery}});
      }
      await page.evaluate(mode=>{
        const e = document.querySelector('#search input');
        if (mode === 'candidate') {
          history.pushState({},'','/admin/customers/1001/merge');
          e.setAttribute('ng-model','customer_merge.query');
          e.form.setAttribute('ng-submit','customer_merge.search()');
          document.body.insertAdjacentHTML('afterbegin','<input ng-model="admin_customers_index.query" placeholder="Search">');
        }
        if (mode === 'before-search') window.foreground = true;
        if (mode === 'wrong-route') history.pushState({},'','/admin/customers/999/merge');
        if (mode === 'other-form') e.form.method = 'post';
        if (mode === 'no-form') document.body.append(e);
        if (mode === 'duplicate') e.after(e.cloneNode(true));
        if (mode === 'obscured') e.insertAdjacentHTML('afterend','<div style="position:fixed;inset:0"></div>');
      },mode);
      if (mode === 'no-authority') request.mergeAuthorized = false;
      if (mode === 'wrong-window') request.taskWindow = {...taskWindow,windowId:9};
      if (mode === 'prior-write') request.priorWriteUncertain = true;
      const success = ['index','auto-open','ambiguous-result','wrong-result','candidate','after-search','wrong-query','concurrent'].includes(mode);
      const attempts = await Promise.all(mode === 'concurrent'
        ? [adapter.search(request),adapter.search(request)] : [adapter.search(request)]);
      assert.equal(attempts.filter(r=>r.state === 'inspect-results').length,Number(success),mode);
      if (success) assert.equal((await adapter.search(request)).reason,'inspect-existing-search');
      if (success && !candidate) {
        const outcome = await adapter.openKeeper(request);
        if (mode === 'after-search') assert.equal(outcome.reason,'admin-page-not-in-background');
        else if (mode === 'wrong-query') assert.equal(outcome.reason,'keeper-match-not-established');
        else if (mode === 'ambiguous-result') assert.equal(outcome.reason,'ambiguous-keeper-result');
        else if (mode === 'wrong-result') assert.equal(outcome.reason,'keeper-route-changed');
        else {
          assert.equal(outcome.state,'keeper-open',mode);
          assert.equal((await adapter.openKeeper(request)).keepingAdminId,'1001');
        }
        assert.equal(await page.evaluate(()=>window.opened),Number(!['auto-open','ambiguous-result','wrong-result','wrong-query','after-search'].includes(mode)));
      }
      assert.equal(clicks,0,mode);
      assert.equal(keys,0,mode);
      assert.equal(fills,0,mode);
      assert.equal(navigations,Number(success || ['denied','changed-tab','wrong-receipt','lost-navigation'].includes(mode)),mode);
      assert.deepEqual(await page.evaluate(()=>window.counts),{pointer:0,search:0,other:0},mode);
      if (mode === 'auto-open') {
        // Carry the actual search result into the production navigation and
        // staged action adapters in the same isolated page. No live requests.
        const helper = file => fs.readFileSync(new URL(file,import.meta.url),'utf8');
        const nav = eval(helper('admin_merge_navigation.js')), runner = eval(helper('merge_actions.js'));
        const pair = {keepingAdminId:'1001',keepingUuid:'11111111-1111-4111-8111-111111111111',
          duplicateUuid:'22222222-2222-4222-8222-222222222222'};
        await page.evaluate(pair=>{
          document.body.insertAdjacentHTML('beforeend','<header><button uib-tooltip="Switch tabs">Switch tabs</button>'
            + '<nav hidden><a href="/admin/customers/1001/links">Links</a><a href="/admin/customers/1001/merge">Merge</a></nav></header>');
          const menu = document.querySelector('nav');
          document.querySelector('header button').onclick = ()=>{menu.hidden=false;};
          for (const link of menu.children) link.onclick = event=>{
            event.preventDefault(); history.pushState({},'',link.href); menu.hidden=true;
            if (!link.href.endsWith('/merge')) return;
            document.body.insertAdjacentHTML('beforeend','<aside><h4>Duplicates</h4>'
              + '<form ng-submit="customer_merge.search()"><input placeholder="Search" ng-model="customer_merge.query"></form>'
              + '<a class="media" href="#" ng-click="customer_merge.setMergeCandidate(customer)">Alex second+tag@example.invalid 202-555-0103</a></aside>'
              + '<section><div>Keeping this customer</div><input value="alex+tag@example.invalid"><p>UUID: '+pair.keepingUuid+'</p></section>');
            window.candidateLink = document.querySelector('a.media');
            window.candidateLink.remove();
            window.candidateLink.onclick = event=>{
              event.preventDefault();
              document.body.insertAdjacentHTML('beforeend','<section id="removing"><div>Removing/merging this customer</div>'
                + '<input value="Alex"><p>UUID: '+pair.duplicateUuid+'</p></section>'
                + '<div id="warn"><button ng-click="customer_merge.warned = true">Merge</button></div>');
              const warn = document.querySelector('#warn');
              warn.querySelector('button').onclick = ()=>{
                warn.className = 'alert alert-danger';
                warn.innerHTML = 'Are you really sure? This cannot be undone. <button ng-click="customer_merge.merge()">I\'m sure. Merge them.</button>';
                warn.querySelector('button').onclick = ()=>{
                  window.completed = (window.completed || 0)+1;
                  warn.remove(); document.querySelector('#removing').remove();
                };
              };
            };
          };
        },pair);
        const bound = nav.bindAgent360(transport,{guard,runner,mergeProbeSource:helper('merge_result_probe.js'),timeoutMs:500});
        const opts = {...request,io:bound.navigation,pair,keepingEmail:value,journal:[]};
        let prepared = await nav.open(opts);
        assert.equal(prepared.state,'merge-ready');
        assert.equal(prepared.candidates.length,0);
        const duplicate = {uuid:pair.duplicateUuid,email:'second+tag@example.invalid',phone:'202-555-0103'};
        const query = {...opts,value:undefined,purpose:'candidate',keepingAdminId:pair.keepingAdminId,prepared,duplicate};
        for (const invalid of [{value:'2025550111'},{duplicate:{...duplicate,uuid:pair.keepingUuid}},
          {duplicate:{uuid:pair.duplicateUuid,email:value}},{journal:[{state:'submitted',pair}]},
          {prepared:{...prepared,state:'candidate-selected'}},{journal:[{state:'verified',pair}]}]) {
          assert.equal((await adapter.search({...query,...invalid})).reason,'verified-duplicate-contact-required');
        }
        assert.equal(navigations,1);
        const located = await adapter.search(query);
        assert.equal(located.state,'inspect-results',located.reason);
        assert.equal((await adapter.search(query)).reason,'inspect-existing-search');
        assert.equal(navigations,2);
        prepared = await nav.open(opts);
        assert.equal(prepared.candidates.length,1);
        assert.ok(prepared.candidates[0].label.includes(duplicate.email));
        const choice = await nav.select({...opts,prepared,candidate:prepared.candidates[0]});
        assert.equal(choice.selected.snapshot.duplicateUuid,pair.duplicateUuid);
        assert.equal(clicks,0);
        const reviewed = await runner.review({...opts,io:bound.actions,selected:choice.selected});
        assert.equal(reviewed.state,'confirmation-ready',reviewed.reason);
        assert.equal(clicks,0);
        assert.equal(await page.evaluate(()=>window.counts.pointer),0);
        const final = {...opts,io:bound.actions,reviewed,warningReviewed:true,checkpoint:()=>{}};
        assert.equal((await runner.submit(final)).state,'verified');
        assert.equal((await runner.submit(final)).state,'verified');
        assert.equal(clicks,1);
        assert.equal(await page.evaluate(()=>window.completed),1);
        // Carry a real synthetic verified journal into the next pair. The
        // first click set document focus; the old page must get no input.
        assert.equal(await page.evaluate(()=>document.hasFocus()),true);
        const oldUrl=page.url(), firstReceipt=plain(opts.journal);
        const nextPair={...pair,duplicateUuid:'33333333-3333-4333-8333-333333333333'};
        const nextWindow={...taskWindow,tabId:42,windowId:9};
        let binding, created=false, retired=false;
        const replacement={
          ...transport,
          async mcp__browser_mcp__browser_list_tabs(){
            return mcp({tabs:[...(!retired?[{...admin,url:oldUrl}]:[]),
              ...(created?[{...admin,id:42,url:retired?page.url():'about:blank'}]:[])]});
          },
          async mcp__browser_mcp__browser_close_tab({tab_id}){
            assert.equal(tab_id,41);assert.equal(created,true);assert.equal(retired,false);
            retired=true;await page.goto('about:blank');return mcp({ok:true});
          },
          async mcp__browser_mcp__browser_navigate(args){
            if(args.new_tab){assert.equal(created,false);created=true;return mcp(nextWindow);}
            assert.equal(retired,true);
            if(args.url==='https://admin.opendoor.com'){
              await page.goto(args.url+'/admin/customers');await render();
            } else {
              assert.equal(args.url,'https://admin.opendoor.com/admin/customers?mode=search&query=alex%2Btag%40example.invalid');
              await page.goto(args.url);await render(true);
              await page.evaluate(pair=>{
                history.pushState({},'','/admin/customers/1001/merge');
                document.body.insertAdjacentHTML('beforeend','<aside><h4>Duplicates</h4>'
                  +'<form><input ng-model="customer_merge.query"></form>'
                  +'<a class="media" href="#" ng-click="customer_merge.setMergeCandidate(customer)">Next profile</a></aside>'
                  +'<section><div>Keeping this customer</div><input value="alex+tag@example.invalid"><p>UUID: '+pair.keepingUuid+'</p></section>');
              },pair);
            }
            return mcp({ok:true,tab_id:42});
          }
        };
        const nextNav=nav.bindAgent360(replacement,{guard,runner,mergeProbeSource:helper('merge_result_probe.js'),timeoutMs:500});
        const pending={...opts,operationId:'next',pair:nextPair,io:nextNav.navigation};
        const resumed=await access.agent360({tools:replacement,guard,timeoutMs:250}).openRemaining({
          ...request,nav,navigation:pending,checkpoint:value=>{binding=plain(value);}});
        assert.equal(resumed.state,'merge-ready',resumed.reason);
        assert.equal(resumed.backgroundReplaced,true);
        assert.equal(resumed.candidates[0].label,'Next profile');
        assert.equal(binding.recovery.keeperId,'1001');
        assert.equal(binding.taskWindow.tabId,42);
        assert.deepEqual(plain(opts.journal),firstReceipt);
        assert.equal(clicks,1,'No replay and no unreviewed second submission');
        checks++;
        checks++;
      }
      checks++;
    }
  } finally { await browser.close(); }
}
console.log(`PASS ${checks} synthetic Admin readiness checks: bounded SSO wait/recovery, real authentication/access blockers, original-request guards and no customer actions. Not live/browser acceptance.`);
