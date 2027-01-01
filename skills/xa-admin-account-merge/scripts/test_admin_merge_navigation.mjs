// New isolated browser; synthetic DOM only. Never attaches to working Chrome.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const navigation = eval(fs.readFileSync(new URL('./admin_merge_navigation.js', import.meta.url), 'utf8'));
const runner = eval(fs.readFileSync(new URL('./merge_actions.js', import.meta.url), 'utf8'));
const mergeProbeSource = fs.readFileSync(new URL('./merge_result_probe.js', import.meta.url), 'utf8');
const guard = eval(fs.readFileSync(new URL('../../browser-navigation/scripts/agent360_guard.js', import.meta.url), 'utf8'));
const pair = {keepingAdminId: '1001', keepingUuid: '11111111-1111-4111-8111-111111111111',
  duplicateUuid: '22222222-2222-4222-8222-222222222222'};
const mcp = value => ({content: [{type: 'text', text: JSON.stringify(value)}]});
const browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {})});
let checks = 0;
try {
  const context = await browser.newContext();
  await context.route('**/*', route => route.fulfill({contentType: 'text/html', body: '<main></main>'}));
  const page = await context.newPage();
  let clicks, rejected, uncertain, wrongSelection, changedRoute, io;
  const tools = {
    async mcp__browser_mcp__browser_execute_script({code}) {
      if (code.startsWith('(function activateNavigation(')) {
        const {selector} = JSON.parse(code.slice(code.lastIndexOf(')(')+2,-1));
        const control = page.locator(selector);
        assert.equal(await control.count(),1);
        const label = (await control.innerText()).trim();
        clicks.push(label);
        assert.ok(!/I'm sure|^Merge$/.test(label));
        if (rejected) return mcp({result:{ok:false,reason:'synthetic-click-rejected'}});
        const result = await page.evaluate(code);
        if (wrongSelection && label.startsWith('Alex')) {
          await page.locator('#removing p').evaluate(e=>{e.textContent='UUID: 33333333-3333-4333-8333-333333333333';});
        }
        if (changedRoute) await page.evaluate(()=>history.replaceState({},'', '/admin/customers/9999/links'));
        return mcp({result:uncertain ? {ok:false,maybe_landed:true} : result});
      }
      const before = await page.content();
      const result = await page.evaluate(code);
      // Static observations never inject markers or use DOM actions; fixture timers alone may change content.
      if (!await page.evaluate('window.delayed')) assert.equal(await page.content(), before);
      return mcp({result});
    },
    async mcp__browser_mcp__browser_click() {throw Error('pointer not permitted for navigation');},
  };
  const options = () => ({operationId: 'synthetic-request:navigation', pair, keepingEmail: 'alex@example.invalid',
    identityVerified: true, mergeAuthorized: true, pristineTaskTab: true, priorWriteUncertain: false, journal: [], io});
  async function fixture({section = 'links', direct = false, delay = 0, incomplete = false,
    ambiguous = false, selected = false, wrongEmail = false,
    candidateHeading = 'Potential Duplicates', nestedHeading = false} = {}) {
    clicks = []; rejected = false; uncertain = false; wrongSelection = false; changedRoute = false;
    await page.goto('https://admin.opendoor.com/admin/customers/1001/' + section);
    const target = '/admin/customers/1001/';
    await page.setContent('<header><button uib-tooltip="Switch tabs">Switch tabs</button><nav hidden>'
      + '<a href="' + target + 'links">Links</a><a href="' + target + 'merge">Merge customer</a></nav></header>'
      + '<div id="content"></div><a style="display:none" href="' + target + 'merge">Hidden Merge</a>');
    await page.evaluate(({section, direct, delay, incomplete, ambiguous, selected, wrongEmail,
      candidateHeading, nestedHeading, pair}) => {
      document.hasFocus = () => false;
      window.delayed = Boolean(delay || incomplete);
      const nav = document.querySelector('nav');
      const content = document.querySelector('#content');
      const keeping = '<section id="keeping"><h3>Keeping this customer</h3><input value="Alex">'
        + '<input value="Morgan"><input value="' + (wrongEmail ? 'other@example.invalid' : 'alex@example.invalid')
        + '"><p>UUID: ' + pair.keepingUuid + '</p></section>';
      const render = () => {
        content.innerHTML = '<aside><h4>' + (nestedHeading ? '<span>' + candidateHeading + '</span>' : candidateHeading)
          + '</h4><input ng-model="customer_merge.query">'
          + '<a class="media" href="#" ng-click="customer_merge.setMergeCandidate(customer)">Alex Morgan alex.secondary@example.invalid (202) 555-0101</a>'
          + (ambiguous ? '<a class="media" href="#" ng-click="customer_merge.setMergeCandidate(customer)">Alex Morgan alex.secondary@example.invalid (202) 555-0101</a>' : '')
          + '<a class="media" href="#" ng-click="customer_merge.setMergeCandidate(customer)">Different Person other@example.invalid (202) 555-0199</a></aside>'
          + keeping;
        const select = () => {
          if (document.querySelector('#removing')) return;
          const panel = document.createElement('section'); panel.id = 'removing';
          const fill = () => {
            panel.innerHTML = '<h3>Removing/merging this customer</h3><input value="Alex"><input value="Morgan">'
              + '<input value="alex.secondary@example.invalid"><p>UUID: ' + pair.duplicateUuid + '</p>';
            content.insertAdjacentHTML('beforeend', '<button ng-click="customer_merge.warned = true">Merge</button>');
          };
          content.append(panel);
          if (incomplete) {
            panel.innerHTML = '<h3>Removing/merging this customer</h3><p>Loading...</p>';
            setTimeout(fill, 20);
          } else fill();
        };
        content.querySelector('a.media').addEventListener('click', event => {event.preventDefault(); select();});
        if (selected) select();
      };
      const install = name => {
        history.replaceState({}, '', '/admin/customers/1001/' + name);
        nav.hidden = !direct;
        if (name === 'merge') render(); else content.innerHTML = '<p>Customer ' + name + '</p>';
      };
      document.querySelector('button').addEventListener('click', () => {
        if (delay) setTimeout(() => {nav.hidden = false;}, delay); else nav.hidden = false;
      });
      for (const link of nav.querySelectorAll('a')) link.addEventListener('click', event => {
        event.preventDefault(); install(link.textContent === 'Links' ? 'links' : 'merge');
      });
      install(section);
    }, {section, direct, delay, incomplete, ambiguous, selected, wrongEmail, candidateHeading, nestedHeading, pair});
    io = navigation.agent360({tools, guard, mergeProbeSource, timeoutMs: 100});
  }
  const open = overrides => navigation.open({...options(), ...overrides});
  const select = (prepared, overrides) => navigation.select({...options(), prepared,
    candidate: prepared.candidates?.[0], ...overrides});

  const saved = {uuid:pair.keepingUuid, email:'alex@example.invalid',phone:'+1 202-555-0101',freshlyVerified:true};
  const row = {phone:'2025550101', href:'/admin/customers/1001/links'};
  let searches = 0, records = 0;
  const recoveryOptions = () => ({...options(), keepingUuid:pair.keepingUuid, saved, callerPhone:saved.phone,
    emailSearch:'settled-no-match', recovery:{operationId:options().operationId,attempted:false},
    searchPhone:async query=>{searches++;return {settled:true, query, rows:[row]};},
    readRecord:async match=>{records++;assert.equal(match,row);return {...saved,adminId:'1001'};}});
  const recovery = recoveryOptions();
  assert.equal((await navigation.recoverUpdatedKeeper(recovery)).keepingAdminId,'1001');
  for (const scenario of [recovery, {identityVerified:false}, {mergeAuthorized:false}, {priorWriteUncertain:true},
    {emailSearch:'loading'}, {saved:{...saved,freshlyVerified:false}}, {saved:{...saved,uuid:pair.duplicateUuid}},
    {journal:[{state:'submitted'}]}, {journal:[{state:'verified'}]}]) {
    assert.equal((await navigation.recoverUpdatedKeeper({...recoveryOptions(),...scenario})).state,'blocked');
  }
  assert.equal(searches,1);
  for (const rows of [[],[row,row],[{...row,href:'/admin/customers/new'}],
    [{...row,href:'https://other.invalid/admin/customers/1001'}],[{...row,email:'different@example.invalid'}]]) {
    const result = await navigation.recoverUpdatedKeeper({...recoveryOptions(),
      searchPhone:async query=>({query,settled:true,rows})});
    assert.equal(result.state,'blocked');
  }
  assert.equal(records,1);
  for (const changed of [{adminId:'1002'},{phone:'2025550199'},{email:''},{uuid:pair.duplicateUuid}]) {
    assert.equal((await navigation.recoverUpdatedKeeper({...recoveryOptions(),
      readRecord:async()=>({...saved,adminId:'1001',...changed})})).state,'blocked');
  }
  checks++;

  await fixture();
  let prepared = await open();
  assert.equal(prepared.state, 'merge-ready');
  assert.deepEqual(clicks, ['Switch tabs', 'Merge customer']);
  assert.equal(io.counts.reads, 3, 'Links to Merge is one host call, three focused reads and two visible clicks');
  let result = await select(prepared);
  assert.equal(result.state, 'candidate-selected');
  assert.equal(result.selected.snapshot.duplicateUuid, pair.duplicateUuid);
  assert.equal(result.selected.state, 'selection-ready');
  assert.equal(io.counts.reads, 5, 'selection adds only fresh targeting and the identity postcondition');
  assert.equal(clicks.length, 3, 'one candidate click, no warning or final merge');
  assert.equal((await select(prepared)).state, 'candidate-selected');
  assert.equal(clicks.length, 3, 'an already-selected pair is not selected twice');
  checks++;

  for (const candidateHeading of ['Potential Duplicates', 'Potenial Duplicates']) {
    for (const nestedHeading of [false, true]) {
      await fixture({section: 'merge', candidateHeading, nestedHeading});
      prepared = await open();
      assert.equal(prepared.state, 'merge-ready', 'both observed heading spellings identify the bounded candidate pane');
      assert.equal(clicks.length, 0, 'observing a ready pane performs no clicks');
      assert.equal((await select(prepared)).selected.snapshot.duplicateUuid, pair.duplicateUuid);
      assert.equal(clicks.length, 1, 'exact candidate selection only, no warning or submission');
      checks++;
    }
  }

  for (const candidateHeading of ['', 'Other Duplicates', 'Potential Duplicates archive']) {
    await fixture({section: 'merge', candidateHeading});
    prepared = await open();
    assert.equal(prepared.state, 'merge-ready', 'presentation wording is not an identity or readiness gate');
    assert.equal(clicks.length, 0, 'a ready pane needs no recovery click');
    assert.equal((await select(prepared)).selected.snapshot.duplicateUuid, pair.duplicateUuid);
    assert.equal(clicks.length, 1, 'selection still checks the exact retained duplicate UUID');
    checks++;
  }

  await fixture({section: 'merge', candidateHeading: 'Potenial Duplicates'});
  await page.locator('aside').evaluate(e => {
    e.insertAdjacentHTML('beforeend', '<h4>Potential Duplicates</h4>');
  });
  assert.equal((await open()).state, 'merge-ready');
  assert.equal(clicks.length, 0, 'duplicate decorative headings are not duplicate customer targets');
  checks++;

  await fixture({section: 'merge'});
  await page.locator('aside h4').evaluate(e => {e.remove();});
  prepared = await open();
  assert.equal(prepared.state, 'merge-ready', 'a unique scoped search and candidate list need no heading');
  assert.equal((await select(prepared)).selected.snapshot.duplicateUuid, pair.duplicateUuid);
  checks++;

  await fixture({section: 'merge'});
  await page.locator('aside input').evaluate(e => {e.after(e.cloneNode());});
  assert.equal((await open()).reason, 'candidate-pane-ambiguous');
  assert.equal(clicks.length, 0, 'multiple visible search controls still block');
  checks++;

  await fixture({section: 'merge'});
  await page.locator('aside').evaluate(e => {
    window.delayed = true;
    const nodes = [...e.children].filter(child => child.tagName !== 'INPUT');
    nodes.forEach(child => child.remove());
    setTimeout(() => {e.prepend(...nodes);}, 20);
  });
  assert.equal((await open()).state, 'merge-ready', 'partial candidate rendering settles in the current attempt');
  assert.equal(io.counts.reads, 1, 'one bounded read, no extra model round or navigation retry');
  assert.equal(clicks.length, 0);
  checks++;

  await fixture({section: 'merge'});
  await page.locator('aside').evaluate(e => {
    window.delayed = true;
    [...e.children].filter(child => child.tagName !== 'INPUT').forEach(child => child.remove());
  });
  assert.equal((await open()).reason, 'candidate-pane-loading', 'a genuinely missing pane has a concrete bounded blocker');
  assert.equal(io.counts.reads, 1);
  assert.equal(clicks.length, 0);
  checks++;

  await fixture({section: 'merge', candidateHeading: 'Potenial Duplicates'});
  await page.locator('aside input').evaluate(e => {document.body.append(e);});
  assert.equal((await open()).reason, 'candidate-pane-ambiguous');
  assert.equal(clicks.length, 0, 'heading and search must share a bounded pane outside the keeper');
  checks++;

  for (const section of ['data', 'viewing-appointments']) {
    await fixture({section});
    assert.equal((await open()).state, 'merge-ready', section);
    assert.deepEqual(clicks, ['Switch tabs', 'Links', 'Switch tabs', 'Merge customer']);
    assert.equal(io.counts.reads, 5);
    checks++;
  }
  await fixture({section: 'unrecognized'});
  assert.equal((await open()).reason, 'keeping-customer-route-changed');
  assert.equal(clicks.length, 0);
  checks++;

  // A stale local dispatcher can fail before any request reaches the browser.
  // Continue must build a fresh adapter, not reuse that dispatcher or merely
  // report that the hidden tab isn't open. Keep the same task and journal.
  await fixture({section: 'data'});
  const retained = options();
  const broken = navigation.agent360({tools: {
    mcp__browser_mcp__browser_execute_script() { throw new RangeError('Maximum call stack size exceeded'); },
  }, guard, mergeProbeSource});
  assert.deepEqual(await navigation.open({...retained, io: broken}),
    {state: 'blocked', reason: 'navigation-initial-read-failed', writeAttempted: false});
  assert.equal(broken.counts.clicks, 0);
  assert.deepEqual(clicks, []);
  const bound = navigation.bindAgent360(tools, {guard, runner, mergeProbeSource, timeoutMs: 250});
  const continued = {...retained, io: bound.navigation};
  prepared = await navigation.open(continued);
  assert.equal(prepared.state, 'merge-ready');
  assert.deepEqual(clicks, ['Switch tabs', 'Links', 'Switch tabs', 'Merge customer']);
  assert.equal(bound.counts.calls, 9, 'measure direct reads and clicks without a generated proxy');
  result = await navigation.select({...continued, prepared, candidate: prepared.candidates[0]});
  assert.equal(result.state, 'candidate-selected');
  const observed = await bound.actions.read({...pair, includeIdentity: true});
  assert.equal(observed.snapshot.duplicateUuid, pair.duplicateUuid);
  assert.equal(bound.counts.calls, 13);
  assert.equal(clicks.length, 5, 'selection only, no warning or submit');
  checks++;

  for (const state of ['submitted', 'unconfirmed', 'rejected', 'verified']) {
    const resumed = navigation.bindAgent360(tools, {guard, runner, mergeProbeSource});
    const outcome = await navigation.open({...retained, io: resumed.navigation, journal: [{pair, state}]});
    assert.equal(outcome.state, state === 'verified' ? 'already-verified' : 'blocked');
    if (state === 'rejected') assert.equal(outcome.reason,'prior-merge-rejected');
    assert.equal(resumed.counts.calls, 0, 'fresh binding does not reset the retained journal');
    checks++;
  }
  assert.throws(() => navigation.bindAgent360({}, {guard, runner, mergeProbeSource}), /browser-tools-unavailable/);
  checks++;

  for (const config of [{direct: true}, {section: 'merge'}, {delay: 15}, {section: 'merge', selected: true}]) {
    await fixture(config);
    result = await open();
    assert.equal(result.state, config.selected ? 'candidate-selected' : 'merge-ready');
    if (config.section === 'merge') assert.equal(clicks.length, 0, 'ready merge screen skips navigation');
    else if (config.direct) assert.deepEqual(clicks, ['Merge customer'], 'visible link never toggles its menu');
    checks++;
  }

  await fixture();
  await page.evaluate(()=>{document.hasFocus=()=>true;});
  assert.equal((await open()).reason,'admin-page-not-in-background');
  assert.equal(clicks.length,0);
  checks++;
  await fixture({section:'merge'}); prepared=await open();
  await page.locator('a.media').first().evaluate(e=>e.setAttribute('ng-click','customer_merge.merge()'));
  assert.equal((await select(prepared)).reason,'candidate-changed-or-ambiguous');
  assert.equal(await page.locator('#removing').count(),0);
  checks++;
  await fixture(); rejected = true;
  result = await open();
  assert.equal(result.state, 'blocked');
  assert.equal(io.counts.reads, 1, 'hard click failure never starts a destination wait or dependent read');
  assert.equal(clicks.length, 1);
  checks++;

  await fixture(); uncertain = true;
  assert.equal((await open()).state, 'merge-ready', 'maybe-landed is settled with read-only state');
  assert.equal(clicks.length, 2, 'no replay of either uncertain menu/navigation click');
  checks++;

  await fixture({section: 'merge'}); prepared = await open(); rejected = true;
  const failedSelectionReads = io.counts.reads;
  assert.equal((await select(prepared)).state, 'blocked');
  assert.equal(io.counts.reads, failedSelectionReads + 1, 'rejected candidate click starts no profile wait');
  assert.equal(clicks.length, 1);
  checks++;

  await fixture();
  await page.locator('nav a').last().evaluate(e => {
    const duplicate = e.cloneNode(true);
    document.body.append(duplicate);
    document.querySelector('nav').hidden = false;
  });
  assert.equal((await open()).reason, 'ambiguous-visible-navigation');
  assert.equal(clicks.length, 0);
  checks++;

  await fixture();
  await page.locator('button[uib-tooltip]').evaluate(e => {e.remove();});
  result = await open();
  assert.equal(result.state, 'blocked');
  assert.equal(clicks.length, 0, 'a missing navigation control is never force-clicked or guessed');
  assert.equal(io.counts.reads, 1, 'one bounded observation, not repeated tool polling');
  checks++;

  await fixture({section: 'merge', incomplete: true});
  prepared = await open();
  result = await select(prepared);
  assert.equal(result.state, 'candidate-selected', 'partial profile rendering settles within the original observation');
  assert.equal(io.counts.reads, 3);
  assert.equal(clicks.length, 1);
  checks++;

  await fixture({section: 'merge', ambiguous: true});
  prepared = await open();
  assert.equal((await select(prepared)).reason, 'candidate-changed-or-ambiguous');
  assert.equal(clicks.length, 0, 'identical candidates are never selected by list order');
  checks++;

  await fixture({section: 'merge'}); prepared = await open();
  await page.locator('a.media').first().evaluate(e => {e.textContent = 'Changed identity';});
  assert.equal((await select(prepared)).reason, 'candidate-changed-or-ambiguous');
  assert.equal(clicks.length, 0);
  checks++;

  await fixture({section: 'merge'}); prepared = await open(); wrongSelection = true;
  assert.equal((await select(prepared)).state, 'blocked', 'a different full selected UUID never reaches warning review');
  assert.equal(clicks.length, 1);
  checks++;

  await fixture({section: 'merge', wrongEmail: true});
  assert.equal((await open()).reason, 'keeping-email-changed');
  assert.equal(clicks.length, 0);
  checks++;

  await fixture(); changedRoute = true;
  assert.equal((await open()).state, 'blocked', 'target drift after a click stops all subsequent navigation');
  assert.equal(clicks.length, 1);
  checks++;

  await fixture();
  for (const override of [{identityVerified: false}, {mergeAuthorized: false}, {pristineTaskTab: false},
    {priorWriteUncertain: true}, {operationId: ''}, {journal: undefined},
    {journal: [{pair, state: 'submitted'}]}, {journal: [{pair, state: 'unconfirmed'}]}]) {
    assert.equal((await open(override)).state, 'blocked');
  }
  assert.equal(io.counts.reads, 0, 'missing gates and uncertain writes stop before the browser');
  const omission={requestId:'one',operationId:'ignored',action:'exclude-protected-profile',
    keepingUuid:pair.keepingUuid,keepingEmail:retained.keepingEmail,duplicateUuid:pair.duplicateUuid};
  for(const exclusions of [[omission],[{...omission,requestId:'old',duplicateUuid:'another'}]]){
    const scope={...retained,requestId:'one',exclusions,io};
    assert.equal((await navigation.open(scope)).reason,'outside-remaining-merge-scope');
    assert.equal((await navigation.select(scope)).reason,'outside-remaining-merge-scope');
    assert.equal(io.counts.reads,0);
  }
  result = await open({journal: [{pair, state: 'verified', outcome: {state: 'verified'}}]});
  assert.equal(result.state, 'already-verified');
  assert.equal(io.counts.reads, 0, 'completed-pair receipts bypass navigation entirely');
  checks++;

  await fixture({section: 'merge'}); prepared = await open();
  const before = io.counts.reads;
  for (const override of [{prepared: {...prepared, operationId: 'another-request'}},
    {prepared: {...prepared, pair: {...pair, keepingUuid: pair.duplicateUuid}}},
    {candidate: {...prepared.candidates[0], label: 'invented selector'}}]) {
    assert.equal((await select(prepared, override)).state, 'blocked');
  }
  assert.equal(io.counts.reads, before, 'a stale or rebound preparation cannot operate the browser');
  assert.equal(clicks.length, 0);
  checks++;
  console.log('Admin merge navigation: ' + checks + ' synthetic scenarios passed; hidden/visible menus, ready screens,'
    + ' delayed rendering, failed/uncertain clicks, stale/ambiguous targets and no-replay guards.'
    + ' Ready Links path: 3 reads + 2 clicks in one orchestration, then 2 reads + 1 candidate click.'
    + ' No live timing claim or customer actions.');
} finally { await browser.close(); }
