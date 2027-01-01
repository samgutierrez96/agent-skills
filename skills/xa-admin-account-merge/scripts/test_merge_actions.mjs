import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const source = fs.readFileSync(new URL('./merge_actions.js', import.meta.url), 'utf8');
const probeSource = fs.readFileSync(new URL('./merge_result_probe.js', import.meta.url), 'utf8');
const guardSource = fs.readFileSync(new URL('../../browser-navigation/scripts/agent360_guard.js', import.meta.url), 'utf8');
const pair = {keepingAdminId: '1001', keepingUuid: '11111111-1111-4111-8111-111111111111',
  duplicateUuid: '22222222-2222-4222-8222-222222222222'};
const browser = await chromium.launch({headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {})});
const mcp = value => ({content: [{type: 'text', text: JSON.stringify(value)}]});
let checks = 0;
try {
  const context = await browser.newContext();
  await context.route('**/*', route => route.fulfill({contentType: 'text/html', body: '<main></main>'}));
  const page = await context.newPage();
  await page.goto('https://admin.opendoor.com/admin/customers/1001/merge');
  let reads, clicks, journal, checkpoints, saved, loseReply, rejectClick, checkpointFailure;
  const actions = eval(source);
  const guard = eval(guardSource);
  const tools = {
    async mcp__browser_mcp__browser_execute_script({code}) {
      if (code.startsWith('(function revealWarning(')) {
        const result = await page.evaluate(code);
        if (result === true) clicks.push('customer_merge.warned = true');
        return mcp({result});
      }
      reads++;
      return mcp({result: await page.evaluate(code)});
    },
    async mcp__browser_mcp__browser_click({selector}) {
      const control = page.locator(selector);
      assert.equal(await control.count(), 1, 'only an exact, unique observed control may be clicked');
      const action = await control.getAttribute('ng-click');
      assert.equal(action,'customer_merge.merge()','only the final reviewed button uses the click tool');
      clicks.push(action);
      if (rejectClick) return mcp({ok: false, error: 'fixture-click-rejected'});
      await control.click({timeout: 1000});
      if (loseReply && action === 'customer_merge.merge()') throw Error('fixture-lost-reply');
      return mcp({ok: true, landed: true});
    },
  };
  const io = actions.agent360({tools, guard, probeSource, timeoutMs: 80});
  const gates = {operationId: 'synthetic-request:pair-1', pair, identityVerified: true, mergeAuthorized: true, io};
  const checkpoint = async entries => {
    checkpoints++;
    if (checkpoints === 1) assert.equal(await page.evaluate('window.submits'), 0, 'save intent before final click');
    if (checkpointFailure === true || (checkpointFailure === 'after' && checkpoints > 1)) {
      throw Error('fixture-checkpoint-failed');
    }
    saved = JSON.parse(JSON.stringify(entries));
  };
  async function fixture({confirmation = false, delay = 0, error = false, complete = true, profileWarning = false} = {}) {
    reads = 0; clicks = []; journal = []; checkpoints = 0; saved = null;
    loseReply = false; rejectClick = false; checkpointFailure = false;
    await page.setContent('<aside><input ng-model="customer_merge.query"><p>Retained suggestion</p></aside>'
      + '<section id="keeping"><div>Keeping this customer</div><input value="Alex"><input value="Morgan">'
      + '<input value="alex@example.invalid"><p>UUID: ' + pair.keepingUuid + '</p>'
      + (profileWarning ? '<div role="alert">"Could not find an MLS agent with that MLS ID."</div>' : '') + '</section>'
      + '<section id="removing"><div>Removing/merging this customer</div><input value="Alex"><input value="Morgan">'
      + '<input value="alex.secondary@example.invalid"><p>UUID: ' + pair.duplicateUuid + '</p>'
      + '<div class="alert-danger">This qualification data will be deleted</div></section>'
      + '<div id="warning" class="alert-warning"><button ng-click="customer_merge.warned = true">Merge</button></div>');
    await page.evaluate(({confirmation, delay, error, complete}) => {
      document.hasFocus = () => false;
      window.submits = 0;
      const warning = document.querySelector('#warning');
      const installFinal = () => {
        warning.className = 'alert-danger';
        warning.innerHTML = 'Are you really sure? This cannot be undone. '
          + '<button ng-click="customer_merge.merge()">I\'m sure. Merge them.</button>';
        warning.querySelector('button').addEventListener('click', () => {
          window.submits++;
          if (error) {
            document.body.insertAdjacentHTML('beforeend', '<div class="toast-error">Merge failed</div>');
            return;
          }
          if (!complete) return;
          const finish = () => {
            document.querySelector('#removing').remove();
            warning.remove();
            document.body.insertAdjacentHTML('beforeend', '<div class="toast-message">Merged customers</div>');
          };
          if (delay) {
            warning.querySelector('button').disabled = true;
            warning.querySelector('button').textContent = '';
            setTimeout(finish, delay);
          } else finish();
        });
      };
      warning.querySelector('button').addEventListener('click', installFinal, {once: true});
      if (confirmation) installFinal();
    }, {confirmation, delay, error, complete});
  }
  async function review() {
    const selected = await io.read({...pair, includeIdentity: true});
    const result = await actions.review({...gates, selected});
    assert.equal(result.state, 'confirmation-ready');
    assert.match(result.before.warningText, /cannot be undone/);
    assert.equal(await page.evaluate('window.submits'), 0, 'warning review never submits');
    return result;
  }
  const submit = (reviewed, overrides = {}) => actions.submit({...gates, reviewed,
    warningReviewed: true, journal, checkpoint, ...overrides});

  // Both UUIDs and the Merge control can arrive before Agent Info. Exercise
  // the actual nav -> warning -> submit path, including a value-only update.
  const nav = eval(fs.readFileSync(new URL('./admin_merge_navigation.js', import.meta.url), 'utf8'));
  const bound = nav.bindAgent360(tools, {guard, runner:actions, mergeProbeSource:probeSource, timeoutMs:600});
  // Admin disables the form during validation. Its label is a sibling of the
  // wrapper, and the combobox and backing input are one logical field.
  const material = (id, display, raw = display, label = 'Agent Verification Status') =>
    `<div class="MuiFormControl-root MuiTextField-root"><label id="${id}-label">${label}</label>
      <div><div role="combobox" aria-labelledby="${id}-label ${id}" id="${id}">${display}</div>
      <input class="MuiSelect-nativeInput" aria-hidden="true" style="opacity:0" value="${raw}">
      <fieldset><legend>${label}</legend></fieldset></div></div>`;
  const append = (role, html) => page.locator('#'+role).evaluate((el, markup) =>
    el.insertAdjacentHTML('beforeend', '<p>Status: Agent</p>'+markup), html);
  const linkedDiv = material('status','Verified')
    .replace('<label ', '<div class="MuiFormLabel-root MuiInputLabel-root" ')
    .replace('</label>', '</div>').replace('status-label status"', 'status-label"');
  await fixture();
  await append('keeping', linkedDiv);
  const linked = await io.read({...pair,includeIdentity:true});
  assert.equal(linked.identities.keeping.agentStatus,'Verified');
  assert.equal((await submit(await review())).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;
  for (const bad of [linkedDiv.replace('aria-labelledby="status-label"',''),
      linkedDiv.replace('aria-labelledby="status-label"', 'aria-labelledby="peer-label"'),
      linkedDiv.replace('<fieldset>', '<span id="status-label"></span><fieldset>'),
      linkedDiv.replace('id="status-label"', 'id="status-label" style="display:none"')]) {
    await fixture();
    await append('keeping', bad);
    await append('removing', material('peer','Verified'));
    const item = await io.read({...pair, includeIdentity:true});
    assert.equal((await actions.review({...gates,selected:item})).reason,'agent-details-not-ready');
    assert.deepEqual(clicks,[]);
    checks++;
  }
  await fixture();
  await append('keeping', material('access','Restricted','restricted','Home Access Status') + material('keeper','Verified'));
  await append('removing', material('other','Requires Verification'));
  const selectedMui = await nav.open({...gates, io:bound.navigation, keepingEmail:'alex@example.invalid',
    pristineTaskTab:true, priorWriteUncertain:false, journal});
  assert.equal(selectedMui.state,'candidate-selected');
  assert.equal(selectedMui.selected.identities.keeping.agentStatus,'Verified');
  assert.equal(selectedMui.selected.identities.removing.agentStatus,'Requires Verification');
  const reviewedMui = await actions.review({...gates,selected:selectedMui.selected});
  assert.equal(reviewedMui.state,'confirmation-ready');
  assert.equal((await submit(reviewedMui)).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;

  for (const markup of [material('other','Verified','Verified','Email Verification Status'),
      material('agent','&#8203;',''), material('agent','Verified','Denied'),
      material('agent','Verified').replace('aria-labelledby="agent-label agent"','aria-labelledby="peer-label agent"')]) {
    await fixture();
    await append('keeping', markup);
    await append('removing', material('peer','Verified'));
    const selected = await io.read({...pair,includeIdentity:true});
    assert.equal(selected.identities.keeping.agentStatus,null);
    assert.equal((await actions.review({...gates,selected})).reason,'agent-details-not-ready');
    assert.deepEqual(clicks,[]);
    checks++;
  }

  await fixture();
  await append('keeping', material('keeper','Verified'));
  const stableReview = await review();
  await page.locator('#keeper').evaluate(el => {
    el.innerText = 'Denied';
    el.nextElementSibling.value = 'Denied';
  });
  assert.equal((await submit(stableReview)).state,'blocked');
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;

  await fixture();
  await append('keeping', material('first','Verified') + material('second','Verified'));
  await assert.rejects(page.evaluate('('+probeSource+')('+JSON.stringify({...pair,includeIdentity:true})+')'),
    /Ambiguous agent field/);
  assert.deepEqual(clicks,[]);
  checks++;

  const credential = label => '<div class="MuiFormControl-root"><div class="MuiInputLabel-root">'+label
    + '</div><div><input value=""></div></div>';
  const credentials = credential('MLS ID') + credential('License Number');
  const blankStatus = material('empty','<span aria-hidden="true">&#8203;</span>','')
    .replace('<label ', '<div class="MuiFormLabel-root MuiInputLabel-root" ')
    .replace('</label>', '</div>').replace('empty-label empty"', 'empty-label"');
  const validating = blankStatus.replace('role="combobox"', 'role="combobox" aria-disabled="true"')
    .replace('aria-hidden="true" style', 'aria-hidden="true" disabled style') + credentials.replaceAll('<input ', '<input disabled ');
  async function blankPair(markup = blankStatus + credentials) {
    await fixture();
    await append('keeping', markup);
    await append('removing', material('peer','Verified'));
  }
  const knownPair = nav.bindAgent360(tools,{guard,runner:actions,mergeProbeSource:probeSource,timeoutMs:700,
    knownAgentUuids:[pair.keepingUuid,pair.duplicateUuid]});
  // The removing card is a confirmed non-agent, not an Agent form still loading.
  const phoneOnly = {uuid:pair.duplicateUuid, isAgent:false, firstName:'', lastName:'',
    primaryEmail:null, otherEmails:[], primaryPhoneNumber:{number:{value:'+12025550101'}}, otherPhoneNumbers:[]};
  const singleAgent = (duplicate, agents = [pair.keepingUuid]) => nav.bindAgent360(tools,
    {guard,runner:actions,mergeProbeSource:probeSource,timeoutMs:700, knownAgentUuids:agents,
      phoneOnlyDuplicate:duplicate});
  async function phonePair(markup = blankStatus + credentials) {
    await fixture();
    await append('keeping', markup);
    await page.evaluate(() => {
      document.querySelector('#keeping').insertAdjacentHTML('beforeend','<input value="+1 (202) 555-0101">');
      const fields = document.querySelectorAll('#removing input');
      fields[0].value = fields[1].value = fields[2].value = '';
      document.querySelector('#removing').insertAdjacentHTML('beforeend','<input value="202-555-0101">');
    });
  }
  const inspectPhone = binding => nav.open({...gates,io:binding.navigation,keepingEmail:'alex@example.invalid',
    pristineTaskTab:true,priorWriteUncertain:false,journal});
  const mixed = singleAgent(phoneOnly);
  // A named non-agent with a separate email has no Agent form either.
  const named = {...phoneOnly,firstName:'Alex',lastName:'Morgan',
    primaryEmail:{address:{value:'alex.secondary@example.invalid'}}};
  const namedBinding = (nonAgentDuplicate,knownAgentUuids = [pair.keepingUuid]) =>
    nav.bindAgent360(tools,{guard,runner:actions,mergeProbeSource:probeSource,timeoutMs:700,
      knownAgentUuids,nonAgentDuplicate});
  async function namedPair() {
    await fixture();
    await append('keeping',blankStatus + credentials + '<input value="+1 (202) 555-0101">');
    await page.locator('#removing').evaluate(el =>
      el.insertAdjacentHTML('beforeend','<input value="202-555-0101">'));
  }
  const namedPeer = namedBinding(named);
  await namedPair();
  const namedSelection = await inspectPhone(namedPeer);
  assert.equal(namedSelection.state,'candidate-selected','blank agent status with a named non-agent duplicate');
  assert.equal(namedSelection.selected.identities.keeping.agentStatus,'');
  assert.ok(!('agentStatus' in namedSelection.selected.identities.removing));
  const namedReview = await actions.review({...gates,io:namedPeer.actions,selected:namedSelection.selected});
  assert.equal(namedReview.state,'confirmation-ready');
  assert.equal((await submit(namedReview,{io:namedPeer.actions,warningReviewed:false})).state,'blocked');
  assert.equal(await page.evaluate('window.submits'),0);
  assert.equal((await submit(namedReview,{io:namedPeer.actions})).state,'verified');
  assert.equal((await submit(namedReview,{io:namedPeer.actions})).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;
  for (const binding of [namedBinding({...named,isAgent:undefined}),namedBinding({...named,isAgent:true}),
      namedBinding({...named,uuid:pair.keepingUuid}),namedBinding({...named,otherEmails:undefined}),
      namedBinding({...named,otherPhoneNumbers:[{number:{value:'202-555-0102'}}]}),
      namedBinding({...named,primaryEmail:{address:{value:'other@example.invalid'}}}),
      namedBinding(named,[pair.keepingUuid,pair.duplicateUuid]),singleAgent(named)]) {
    await namedPair();
    assert.equal((await inspectPhone(binding)).reason,'agent-details-not-ready');
    assert.deepEqual(clicks,[]);
    checks++;
  }
  await namedPair();
  await append('removing',material('unexpected','Verified'));
  assert.equal((await inspectPhone(namedPeer)).agentIssues.removing,'agent-role-conflict');
  assert.deepEqual(clicks,[]);
  checks++;
  await namedPair();
  await page.locator('#removing input').nth(2).fill('');
  assert.equal((await inspectPhone(namedPeer)).reason,'agent-details-not-ready');
  assert.deepEqual(clicks,[]);
  checks++;
  await namedPair();
  const recheck = await inspectPhone(namedPeer);
  await page.locator('#removing input').last().fill('202-555-0102');
  assert.equal((await actions.review({...gates,io:namedPeer.actions,selected:recheck.selected})).state,'blocked');
  assert.deepEqual(clicks,[]);
  checks++;
  await namedPair();
  const beforeChange = await actions.review({...gates,io:namedPeer.actions,selected:(await inspectPhone(namedPeer)).selected});
  await page.locator('#removing input').nth(2).fill('other@example.invalid');
  assert.equal((await submit(beforeChange,{io:namedPeer.actions})).state,'blocked');
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;
  await phonePair();
  const repeated = singleAgent({...phoneOnly,otherPhoneNumbers:[{number:{value:'(202) 555-0101'}}]});
  assert.equal((await inspectPhone(repeated)).state,'candidate-selected');
  assert.deepEqual(clicks,[]);
  checks++;
  await phonePair();
  const mixedSelection = await inspectPhone(mixed);
  assert.equal(mixedSelection.state,'candidate-selected','stable blank keeper with a phone-only non-agent');
  assert.equal(mixedSelection.selected.identities.keeping.agentStatus,'');
  assert.ok(!('agentStatus' in mixedSelection.selected.identities.removing));
  const reviewMixed = selected => actions.review({...gates,io:mixed.actions,selected});
  // Long agent forms can push the rendered, enabled button below the viewport.
  await page.locator('#warning').evaluate(el => { el.style.marginTop = '150vh'; });
  assert.ok(await page.locator('#warning button').evaluate(el => el.getBoundingClientRect().top > innerHeight));
  const mixedReview = await reviewMixed(mixedSelection.selected);
  assert.equal(mixedReview.state,'confirmation-ready');
  assert.deepEqual(clicks,['customer_merge.warned = true']);
  assert.equal(await page.evaluate('window.submits'),0);
  assert.equal((await submit(mixedReview,{io:mixed.actions})).state,'verified');
  assert.equal((await submit(mixedReview,{io:mixed.actions})).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;
  for (const [scenario,reason] of [
    ['nested',null], ['covered','warning-control-covered'], ['still-covered','warning-control-covered'],
    ['stuck','warning-control-out-of-view'], ['changed','selected-pair-changed'],
    ['focus','admin-page-not-in-background'], ['disabled','warning-control-changed'],
    ['replaced','warning-control-changed'], ['form','warning-control-unavailable'],
    ['read-failed','post-scroll-pair-read-failed']
  ]) {
    await fixture();
    await page.evaluate(mode => {
      const button = document.querySelector('#warning button');
      const cover = () => document.body.insertAdjacentHTML('beforeend',
        '<div style="position:fixed;inset:0;z-index:10"></div>');
      window.scrolls = 0;
      if (mode === 'covered') cover();
      else if (mode === 'nested') {
        button.parentElement.style.cssText = 'height:50px;overflow:auto';
        button.style.marginTop = '200px';
      } else button.parentElement.style.marginTop = '150vh';
      if (mode === 'form') {
        document.body.insertAdjacentHTML('beforeend','<form id="unsafe"></form>');
        button.setAttribute('form','unsafe');
      }
      const scroll = button.scrollIntoView.bind(button);
      button.scrollIntoView = options => {
        window.scrolls++;
        if (mode !== 'stuck') scroll(options);
        if (mode === 'still-covered') cover();
        if (mode === 'changed') document.querySelector('#removing input').value = 'Changed';
        if (mode === 'focus') document.hasFocus = () => true;
        if (mode === 'disabled') button.disabled = true;
        if (mode === 'replaced') button.before(document.createElement('br'));
        if (mode === 'read-failed') history.replaceState(null,'','/admin/customers/9999/merge');
      };
    },scenario);
    const selected = await io.read({...pair,includeIdentity:true});
    const outcome = await actions.review({...gates,selected});
    assert.equal(outcome.state,reason ? 'blocked' : 'confirmation-ready',scenario);
    assert.equal(outcome.reason,reason || undefined,scenario);
    assert.equal(outcome.writeAttempted,false);
    assert.equal(await page.evaluate('window.scrolls'),['covered','form'].includes(scenario) ? 0 : 1,scenario);
    assert.deepEqual(clicks,reason ? [] : ['customer_merge.warned = true'],scenario);
    assert.equal(await page.evaluate('window.submits'),0);
    assert.deepEqual(journal,[]);
    if (scenario === 'read-failed') await page.evaluate(() =>
      history.replaceState(null,'','/admin/customers/1001/merge'));
    checks++;
  }
  for (const binding of [singleAgent(undefined),singleAgent({...phoneOnly,isAgent:undefined}),
      singleAgent({...phoneOnly,uuid:pair.keepingUuid}),singleAgent({...phoneOnly,firstName:'Other'}),
      singleAgent({...phoneOnly,otherEmails:[{}]}),singleAgent({...phoneOnly,otherPhoneNumbers:[{}]}),
      singleAgent({...phoneOnly,otherPhoneNumbers:[{number:{value:'+12025550102'}}]}),
      singleAgent(phoneOnly,[pair.keepingUuid,pair.duplicateUuid])]) {
    await phonePair();
    assert.equal((await inspectPhone(binding)).reason,'agent-details-not-ready');
    assert.deepEqual(clicks,[]);
    checks++;
  }
  for (const markup of [validating,blankStatus,blankStatus + credentials.replace('value=""','value="KNOWN"')]) {
    await phonePair(markup);
    assert.equal((await inspectPhone(mixed)).reason,'agent-details-not-ready');
    assert.deepEqual(clicks,[]);
    checks++;
  }
  await phonePair();
  await page.locator('#removing input').last().evaluate(el => { el.value = '202-555-0102'; });
  assert.equal((await inspectPhone(mixed)).reason,'agent-details-not-ready');
  assert.deepEqual(clicks,[]);
  checks++;
  await phonePair();
  await page.locator('#removing input').first().evaluate(el => { el.value = 'other@example.invalid'; });
  assert.equal((await inspectPhone(mixed)).reason,'agent-details-not-ready');
  assert.deepEqual(clicks,[]);
  checks++;
  await phonePair();
  const priorMixed = await reviewMixed((await inspectPhone(mixed)).selected);
  await append('removing','');
  assert.equal((await submit(priorMixed,{io:mixed.actions})).state,'blocked');
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;
  const blankGates = {...gates,io:knownPair.actions};
  const inspectBlank = () => nav.open({...gates,io:knownPair.navigation,keepingEmail:'alex@example.invalid',
    pristineTaskTab:true,priorWriteUncertain:false,journal});
  await fixture();
  await append('removing',material('peer','Verified'));
  assert.equal((await inspectBlank()).reason,'agent-details-not-ready','an absent known Agent section must not pass');
  const incomplete = await knownPair.actions.read({...pair,includeIdentity:true});
  assert.equal((await actions.review({...blankGates,selected:incomplete})).reason,'agent-details-not-ready');
  assert.deepEqual(clicks,[]);
  checks++;
  await page.evaluate(markup => {
    setTimeout(()=>document.querySelector('#keeping').insertAdjacentHTML('beforeend',markup),80);
  },material('late','Requires Verification'));
  assert.equal((await inspectBlank()).selected.identities.keeping.agentStatus,'Requires Verification');
  assert.deepEqual(clicks,[]);
  checks++;
  await blankPair();
  const blank = await inspectBlank();
  assert.equal(blank.state,'candidate-selected');
  assert.equal(blank.selected.identities.keeping.agentStatus,'');
  assert.equal(blank.selected.identities.removing.agentStatus,'Verified');
  assert.equal(reads,1);
  const reviewedBlank = await actions.review({...blankGates,selected:blank.selected});
  assert.equal(reviewedBlank.state,'confirmation-ready');
  assert.equal((await submit(reviewedBlank,{io:knownPair.actions,warningReviewed:false})).state,'blocked');
  assert.equal((await submit(reviewedBlank,{io:knownPair.actions})).state,'verified');
  assert.equal((await submit(reviewedBlank,{io:knownPair.actions})).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;
  for (const markup of [blankStatus, blankStatus + credentials.replace('value=""','value="KNOWN"'),
      material('empty','&#8203;','Verified') + credentials, blankStatus + credentials + credentials,
      validating, blankStatus.replace('role="combobox"', 'role="combobox" aria-disabled="true"') + credentials,
      blankStatus + credentials.replace('<input ', '<input disabled '),
      blankStatus.replace('aria-hidden="true" style','aria-hidden="true" disabled style') + credentials,
      blankStatus + credentials + '<span aria-busy="true">Loading</span>']) {
    await blankPair(markup);
    const stopped = await inspectBlank();
    assert.equal(stopped.reason,'agent-details-not-ready');
    assert.ok(stopped.agentIssues.keeping);
    if (markup === validating) assert.equal(stopped.agentIssues.keeping,'status-control-disabled');
    assert.deepEqual(clicks,[]);
    checks++;
  }
  await blankPair();
  await page.locator('#peer').evaluate(el=>el.setAttribute('aria-disabled','true'));
  assert.equal((await inspectBlank()).agentIssues.removing,'status-control-disabled');
  assert.deepEqual(clicks,[]);
  checks++;
  await blankPair(validating);
  await page.evaluate(() => {
    setTimeout(() => {
      document.querySelectorAll('#keeping input').forEach(field => { field.disabled = false; });
      document.querySelector('#empty').removeAttribute('aria-disabled');
    },90);
  });
  assert.equal((await inspectBlank()).state,'candidate-selected','enabled form after validation can establish a stable blank');
  assert.deepEqual(clicks,[]);
  checks++;
  const populate = () => {
    const el = document.querySelector('#empty');
    el.innerText = 'Denied';
    el.nextElementSibling.value = 'Denied';
  };
  await blankPair();
  await page.evaluate(() => {
    setTimeout(() => {
      const el = document.querySelector('#empty');
      el.innerText = 'Denied';
      el.nextElementSibling.value = 'Denied';
    },500);
  });
  assert.equal((await inspectBlank()).selected.identities.keeping.agentStatus,'Denied');
  assert.deepEqual(clicks,[]);
  checks++;
  await blankPair();
  const changedBlank = await actions.review({...blankGates,selected:(await inspectBlank()).selected});
  assert.equal(changedBlank.state,'confirmation-ready');
  await page.evaluate(populate);
  assert.equal((await submit(changedBlank,{io:knownPair.actions})).reason,'reviewed-target-or-warning-changed');
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;

  async function stagedAgent() {
    await fixture();
    await page.evaluate(() => {
      const keeping = document.querySelector('#keeping'), removing = document.querySelector('#removing');
      keeping.insertAdjacentHTML('beforeend','<p>Status: Agent</p><div><label>Agent Verification Status</label>'
        + '<select><option selected>Requires Verification</option></select></div>');
      removing.insertAdjacentHTML('beforeend','<p>Status: Agent</p>');
    });
  }
  await stagedAgent();
  await page.evaluate(() => {
    setTimeout(() => {
      document.querySelector('#removing').insertAdjacentHTML('beforeend',
        '<div><label>Agent Verification Status</label><input id="status"></div><input placeholder="License Number">');
      setTimeout(() => {
        document.querySelector('[placeholder="License Number"]').value = 'SYNTHETIC';
        document.querySelector('#status').value = 'Fully Verified';
      }, 35);
    }, 30);
  });
  const prepared = await nav.open({...gates, io:bound.navigation, keepingEmail:'alex@example.invalid',
    pristineTaskTab:true, priorWriteUncertain:false, journal});
  assert.equal(prepared.state,'candidate-selected');
  assert.equal(prepared.selected.identities.removing.agentStatus,'Fully Verified');
  assert.equal(prepared.selected.identities.keeping.agentStatus,'Requires Verification');
  assert.equal(reads,1,'late details settle within one browser observation');
  const readyAgent = await actions.review({...gates,selected:prepared.selected});
  assert.equal(readyAgent.state,'confirmation-ready');
  assert.deepEqual(clicks,['customer_merge.warned = true']);
  assert.equal((await submit(readyAgent)).state,'verified');
  assert.equal((await submit(readyAgent)).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;

  await stagedAgent();
  const unfinished = await io.read({...pair,includeIdentity:true});
  assert.equal((await actions.review({...gates,selected:unfinished})).reason,'agent-details-not-ready');
  assert.deepEqual(clicks,[]);
  await page.locator('#removing').evaluate(e=>e.insertAdjacentHTML('beforeend',
    '<input aria-label="Agent Verification Status" value="Fully Verified">'));
  const changedAgent = await review();
  await page.locator('#keeping select').evaluate(e=>e.options[0].text='Denied');
  assert.equal((await submit(changedAgent)).state,'blocked','a changed verification status after review still blocks');
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;

  async function delayedProfile({status = 'deny', phone = '+12025550101',
    label = 'Home Access Status', initial = '', change = ''} = {}) {
    await fixture();
    await page.evaluate(({initial, label}) => {
      document.querySelector('#keeping').insertAdjacentHTML('beforeend',
        '<div><input value="unrestricted">Unrestricted<br>Home Access Status</div>');
      const panel = document.querySelector('#removing');
      panel.querySelectorAll('input').forEach(input => { input.value = ''; });
      panel.insertAdjacentHTML('beforeend', '<input value="+1 (202) 555-0101">'
        + '<div><input id="late" value="' + initial + '">' + label + '</div><input value="3">');
    }, {initial, label});
    const selected = await io.read({...pair, includeIdentity: true});
    await page.evaluate(({status, phone, change}) => {
      const late = document.querySelector('#late');
      late.value = status;
      late.before(status, document.createElement('br'));
      if (phone) late.parentElement.insertAdjacentHTML('afterend', '<input value="' + phone + '">');
      if (change === 'email') document.querySelector('#keeping input:nth-of-type(3)').value = 'other@example.invalid';
      if (change === 'name') document.querySelector('#removing input').value = 'Other';
      if (change === 'error') document.body.insertAdjacentHTML('beforeend', '<div role="alert">Merge denied</div>');
    }, {status, phone, change});
    return actions.review({...gates, selected});
  }
  for (const options of [{}, {status: 'restricted', phone: ''}, {status: 'unrestricted'}, {status: ''}]) {
    const ready = await delayedProfile(options);
    assert.equal(ready.state, 'confirmation-ready', 'late profile details are not a new target');
    assert.equal(reads, 3);
    assert.equal(await page.evaluate('window.submits'), 0);
    assert.equal((await submit(ready)).state, 'verified');
    assert.equal(reads, 5);
    assert.equal(clicks.length, 2);
    checks++;
  }
  for (const options of [{phone: '+12025550102'}, {label: 'Last Name'}, {status: 'unknown'},
    {initial: 'restricted'}, {change: 'name'}, {change: 'email'}, {change: 'error'}]) {
    const stopped = await delayedProfile(options);
    assert.equal(stopped.state, 'blocked');
    if (options.change === 'error') assert.equal(stopped.reason, 'admin-reported-error');
    assert.equal(clicks.length, 0, 'ambiguous or conflicting changes stop before warning');
    checks++;
  }
  // The removing card can finish loading a status and another display
  // of its own email at the same time. Never accept a different address.
  for (const email of ['alex.secondary@example.invalid','alex@example.invalid','new@example.invalid']) {
    await fixture();
    await page.locator('#removing').evaluate(el=>el.insertAdjacentHTML('beforeend',
      '<div><input id="late" value="">Home Access Status</div><input value="3">'));
    const selected = await io.read({...pair,includeIdentity:true});
    await page.locator('#late').evaluate((el,email)=>{
      el.value='allow';
      el.before('Allow',document.createElement('br'));
      const extra = document.createElement('input');
      extra.value=email; el.parentElement.after(extra);
    },email);
    const check = await actions.review({...gates,selected});
    if (email==='alex.secondary@example.invalid') {
      assert.equal(check.state,'confirmation-ready');
      assert.equal((await submit(check)).state,'verified');
    } else {
      assert.equal(check.state,'blocked');
      assert.deepEqual(clicks,[]);
    }
    checks++;
  }
  await fixture();
  await page.locator('#keeping').evaluate(el=>el.insertAdjacentHTML('beforeend',
    '<div class="alert-danger">Both of these customers have logins (humans). The other login will be soft deleted.</div>'));
  const loginReview = await review();
  assert.equal(loginReview.nextStep,'review-warning','a login warning is a separate decision');
  const approval = {...pair,operationId:gates.operationId,warningText:loginReview.before.warningText,approved:true};
  for (const bad of [undefined,{...approval,approved:false},{...approval,keepingUuid:pair.duplicateUuid},
      {...approval,duplicateUuid:pair.keepingUuid},{...approval,operationId:'other'},{...approval,warningText:'old'}]) {
    assert.equal((await submit(loginReview,{loginLossApproval:bad})).reason,'separate-login-decision-required');
    assert.equal(journal.length,0);
    assert.equal(await page.evaluate('window.submits'),0);
  }
  assert.equal((await submit(loginReview,{loginLossApproval:approval})).state,'verified');
  assert.equal((await submit(loginReview)).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;

  // One informed group decision, five independently verified submissions.
  // Rebuild the synthetic page for each pair, carrying a serialized journal.
  const requestId='fixture-call', keepingEmail='alex@example.invalid';
  const removals = Array.from({length:5}, (_,i) => ({operationId:requestId+':'+i,
    duplicateUuid:pair.duplicateUuid.replace(/2$/, String(i+3)),email:'other'+i+'@example.invalid'}));
  const group = {requestId, keepingEmail, keepingUuid:pair.keepingUuid,
    approved:true, samePersonConfirmed:true, removals};
  const batch = {requestId, keepingEmail, loginGroupApproval:group};
  const groupJournal = [];
  async function prepareRow(row, extra='') {
    await fixture();
    const target = {...pair,duplicateUuid:row.duplicateUuid};
    await page.locator('#removing p').evaluate((el,id)=>el.textContent='UUID: '+id,row.duplicateUuid);
    await page.locator('#removing input').last().fill(row.email);
    await page.locator('#keeping').evaluate((el,[email,extra])=>{
      const alert = document.createElement('div');
      alert.className='alert-danger';
      alert.textContent="Both of these customers have logins (humans). The keeping (left) customer's login will be kept. "
        +email+" will be soft deleted, blocking any future loginsor attempts to register with that email address. "
        +"If you wish to keep "+email+" for logging in please initiatemerge from the other customer."+extra;
      el.append(alert);
    },[row.email,extra]);
    const selected=await io.read({...target,includeIdentity:true});
    const opts={...gates,...batch,operationId:row.operationId,pair:target,selected};
    return {...opts,reviewed:await actions.review(opts),warningReviewed:true,checkpoint,journal:groupJournal};
  }
  for (const row of removals) {
    const opts=await prepareRow(row);
    assert.equal(opts.reviewed.state,'confirmation-ready');
    for(const change of [{requestId:'other'}, {keepingEmail:row.email},
      ...[{approved:false},{samePersonConfirmed:false},{keepingUuid:row.duplicateUuid},
        {removals:removals.slice(1).filter(r=>r!==row)},
        {removals:removals.map(r=>r===row?{...r,email:'new@example.invalid'}:r)},
        {removals:removals.map(r=>r===row?{...r,operationId:'other'}:r)},
        {removals:[...removals,row]}].map(delta=>({loginGroupApproval:{...group,...delta}}))]) {
      assert.equal((await actions.submit({...opts,...change})).reason,'separate-login-decision-required');
    }
    assert.equal(await page.evaluate('window.submits'),0);
    const result=await actions.submit(opts);
    assert.equal(result.state,'verified',JSON.stringify(result));
    assert.equal(result.pair.keepingUuid,group.keepingUuid);
    assert.deepEqual(await actions.submit({...opts,journal:saved}),result);
    assert.equal(await page.evaluate('window.submits'),1);
    checks++;
  }
  assert.equal(groupJournal.length,5);
  groupJournal.length=0;
  const unknown=await prepareRow(removals[0],' Another credential will be lost.');
  assert.equal((await actions.submit(unknown)).reason,'separate-login-decision-required');
  const changed=await prepareRow({...removals[0],email:'changed@example.invalid'});
  assert.equal((await actions.submit(changed)).reason,'separate-login-decision-required');
  const wrongPrimary=await prepareRow(removals[0]);
  await page.locator('#keeping input').first().evaluate(el=>el.value='different@example.invalid');
  const freshSelected=await io.read({...wrongPrimary.pair,includeIdentity:true});
  const different=await actions.review({...wrongPrimary,selected:freshSelected});
  assert.equal((await actions.submit({...wrongPrimary,reviewed:different})).reason,'separate-login-decision-required');
  assert.equal(await page.evaluate('window.submits'),0);
  const protectedRow={...removals[0],email:'fixture@opendoor.com'};
  const denied=await prepareRow(protectedRow);
  assert.equal(denied.reviewed.reason,'protected-opendoor-login');
  assert.equal(denied.reviewed.nextStep,'retain-selected-keeper');
  assert.equal(denied.reviewed.writeAttempted,false);
  assert.equal(denied.reviewed.retryMerge,false);
  assert.equal(denied.reviewed.adminRejected,undefined);
  assert.equal(await page.evaluate('window.submits'),0);
  // Reconcile a historic refusal only after the operator narrows this call.
  const callerPhone='+12025550145';
  const customer=(uuid,address)=>({uuid,primaryEmail:{address:{value:address}},
    primaryPhoneNumber:{number:{value:callerPhone}}});
  const keeper=customer(pair.keepingUuid,keepingEmail);
  const excluded=customer(protectedRow.duplicateUuid,protectedRow.email);
  const miss={content:[{type:'text',text:'No results were returned by Employee Search. Try a Glean Search to search more broadly.'}]};
  const searched=[];
  const directory={requestId,operationId:protectedRow.operationId,keeper,keepingEmail,
    candidate:excluded,keeperVerified:true,duplicateVerified:true,mergeAuthorized:true,
    journal:[],priorWriteUncertain:false,lookup:async email=>{searched.push(email);return miss;}};
  for(const change of [{candidate:keeper},{candidate:customer('another','other@opendoor.com.example.invalid')},
      {candidate:customer('third','agent@example.invalid')},{mergeAuthorized:false},
      {duplicateVerified:false},{priorWriteUncertain:true},{journal:[{state:'submitted'}]}]) {
    assert.notEqual((await actions.directoryExclusion({...directory,...change})).state,'excluded');
    checks++;
  }
  assert.equal(searched.length,0);
  for(const result of [null,{...miss,isError:true},{...miss,truncated:true},{...miss,nextCursor:'later'},
      {...miss,structuredContent:{employees:[1]}},{content:[]},{content:[...miss.content,...miss.content]},
      {content:[{type:'text',text:'Employee found'}]},{content:[{type:'text',text:'Permission denied'}]}]){
    assert.equal((await actions.directoryExclusion({...directory,lookup:async()=>result})).state,'blocked');
    checks++;
  }
  const skipped=await actions.directoryExclusion(directory);
  assert.deepEqual(searched,[protectedRow.email]);
  assert.equal(skipped.state,'excluded');
  assert.equal(skipped.writeAttempted,false);
  const exclusions=[skipped.exclusion];
  assert.equal((await actions.review({...denied,exclusions})).reason,'outside-remaining-merge-scope');
  assert.equal((await actions.submit({...denied,exclusions})).reason,'outside-remaining-merge-scope');
  assert.equal(await page.evaluate('window.submits'),0);
  const decision={requestId,operationId:protectedRow.operationId,action:'exclude-protected-profile',
    keepingUuid:keeper.uuid,duplicateUuid:excluded.uuid,keepingEmail,excludedEmail:protectedRow.email};
  const beforeSkip=await io.read({...denied.pair,includeIdentity:true});
  const afterSkip={state:'unverified',snapshot:{...beforeSkip.snapshot,ready:false},
    errors:['Could not merge customers\nCannot delete human with opendoor.com email. Try keeping the other customer.']};
  const failed={operationId:protectedRow.operationId,pair:denied.pair,state:'unconfirmed',
    before:beforeSkip,outcome:{operationId:protectedRow.operationId,pair:denied.pair,
      writeAttempted:true,state:'unconfirmed',reason:'admin-reported-error'}};
  const priorOk={operationId:'earlier',pair:{...pair},state:'verified'};
  priorOk.outcome={...priorOk,writeAttempted:true,evidence:'merge-success-toast'};
  const args={requestId,decision,keeper,excluded,keepingEmail,callerPhone,journal:[priorOk,failed],after:afterSkip};
  const frozen=JSON.stringify(args);
  for (const delta of [{requestId:'unrelated'}, {decision:null},{decision:{...decision,action:'continue'}},
    {decision:{...decision,duplicateUuid:keeper.uuid}}, {keeper:excluded}, {excluded:keeper},
    {callerPhone:'+12025550146'},{after:undefined},{after:{...afterSkip,errors:['other failure']}},
    {journal:[failed,failed]},{journal:[priorOk,failed,{state:'submitted'}]},
    {journal:[{...failed,state:'verified'}]}, {journal:[]}]) {
    assert.equal(actions.excludeProtected({...args,...delta}).state,'blocked'); checks++;
  }
  const scoped=actions.excludeProtected(args);
  assert.equal(scoped.state,'scoped');
  const directoryRecovery=await actions.directoryExclusion({...directory,callerPhone,
    journal:args.journal,after:args.after});
  assert.equal(directoryRecovery.state,'scoped');
  assert.deepEqual(directoryRecovery.journal,[priorOk]);
  assert.equal(directoryRecovery.excludedEntry.state,'unconfirmed');
  assert.equal((await actions.directoryExclusion({...directory,callerPhone,
    journal:args.journal})).state,'blocked');
  assert.equal((await actions.directoryExclusion({...directory,lookup:async()=>{throw Error('timeout');}})).state,'blocked');
  assert.equal((await actions.directoryExclusion({...directory,lookup:async()=>({...miss,partial:true})})).state,'blocked');
  checks+=4;
  assert.deepEqual(scoped.journal,[priorOk]);
  assert.deepEqual(scoped.excludedEntry,failed);
  assert.equal(JSON.stringify(args),frozen);
  const event=(tool,response,turn,id,argumentsValue={})=>({type:'item_completed',
    thread_id:'fixture-thread',turn_id:turn,item:{id,type:'McpToolCall',server:'browser-mcp',
      status:'completed',tool,arguments:argumentsValue,result:mcp(response)}});
  const triplet=(pre,post,turn)=>[
    event('browser_execute_script',{result:pre},turn,turn+'-before'),
    event('browser_click',{ok:true},turn,turn+'-click',{selector:pre.controls.submit}),
    event('browser_execute_script',{result:post},turn,turn+'-after')];
  const firstBefore=structuredClone(beforeSkip);
  firstBefore.snapshot.duplicateUuid=firstBefore.identities.removing.uuid=pair.duplicateUuid;
  firstBefore.warningText=firstBefore.warningText.replaceAll(protectedRow.email,'other@example.invalid');
  const firstAfter={state:'verified',evidence:'merge-success-toast',errors:[],snapshot:{
    ...firstBefore.snapshot,successVisible:true,removingPresent:false,duplicateUuid:null}};
  const events=[...triplet(firstBefore,firstAfter,'first'),...triplet(beforeSkip,afterSkip,'second')];
  const history={events,threadId:'fixture-thread',keepingUuid:keeper.uuid,
    submittedUuids:[pair.duplicateUuid,excluded.uuid],excludedUuid:excluded.uuid};
  const recovered=actions.recoverJournal(history);
  assert.equal(recovered.state,'recovered');
  assert.deepEqual(recovered.journal.map(r=>r.state),['verified','rejected']);
  assert.equal(actions.excludeProtected({...args,journal:recovered.journal,
    decision:{...decision,operationId:recovered.journal[1].operationId}}).state,'scoped');
  for (const alter of [h=>h.events.pop(),h=>h.events[1].turn_id='wrong',h=>h.events[1].item.status='failed',
    h=>h.events[1].item.arguments.selector='wrong',h=>h.events[4].thread_id='different',
    h=>h.events[2].item.result=mcp({result:{...firstAfter,errors:['conflict']}}),
    h=>h.events[5].item.result=mcp({result:{...afterSkip,errors:['timeout']}}),
    h=>h.events.push(...h.events),h=>h.submittedUuids.reverse(),h=>h.excludedUuid=keeper.uuid]){
    const bad=structuredClone(history);alter(bad);
    assert.equal(actions.recoverJournal(bad).state,'blocked');checks++;
  }
  const limits={exclusion:scoped.exclusion,requestId,keepingEmail,journal:scoped.journal,exclusions};
  assert.equal((await actions.review({...denied,...limits})).reason,'outside-remaining-merge-scope');
  assert.equal((await actions.submit({...denied,...limits})).reason,'outside-remaining-merge-scope');
  const remaining=await prepareRow(removals[1]);
  assert.equal((await actions.submit({...remaining,...limits,requestId:'changed'})).reason,'outside-remaining-merge-scope');
  assert.equal(await page.evaluate('window.submits'),0);
  assert.equal((await actions.submit({...remaining,...limits})).state,'verified');
  assert.equal((await actions.submit({...remaining,...limits})).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  assert.equal(JSON.stringify(args),frozen);
  assert.equal(scoped.journal.length,2);
  checks++;
  // Recovery of a previously submitted, explicitly rejected pair is sticky.
  const rejected=await prepareRow(removals[0]);
  await page.locator('#warning button').evaluate(button=>button.addEventListener('click',event=>{
    event.stopImmediatePropagation();
    document.body.insertAdjacentHTML('beforeend','<div class="toast-error">Could not merge customers<br>'
      +'Cannot delete human with opendoor.com email. Try keeping the other customer.</div>');
  },true));
  const outcome=await actions.submit(rejected);
  assert.equal(outcome.reason,'protected-opendoor-login');
  assert.equal(outcome.state,'rejected');
  assert.equal(groupJournal[0].state,'rejected');
  const refused=await io.read({...rejected.pair,submitted:true,before:groupJournal[0].before,waitFor:['verified']});
  assert.equal(actions.protectedRejection(refused,rejected.pair,groupJournal[0].before),true);
  for (const bad of [undefined,{...refused,errors:[]},{...refused,errors:[...refused.errors,'Unexpected result']},
      {...refused,snapshot:{...refused.snapshot,duplicateUuid:removals[1].duplicateUuid}},
      {...refused,snapshot:{...refused.snapshot,successVisible:true}}]) {
    assert.equal(actions.protectedRejection(bad,rejected.pair,groupJournal[0].before),false);
  }
  assert.equal(actions.protectedRejection(refused,rejected.pair,undefined),false);
  assert.equal(actions.protectedRejection(refused,rejected.pair,{...groupJournal[0].before,errors:refused.errors}),false);
  assert.equal(outcome.adminRejected,true);
  assert.equal(outcome.retryMerge,false);
  assert.equal(outcome.nextStep,'retain-selected-keeper');
  assert.deepEqual(outcome.pair,rejected.pair);
  const prior=structuredClone(groupJournal);
  prior[0].state=prior[0].outcome.state='unconfirmed';
  prior[0].outcome.nextStep='check-distinct-profiles-for-xa-review';
  const savedBefore=JSON.stringify(prior);
  const resumed=await actions.submit({...rejected,journal:prior,io:null});
  assert.deepEqual(resumed,outcome,'do not reopen a keeper choice on a saved rejection');
  assert.equal(JSON.stringify(prior),savedBefore,'preserve original evidence');
  checks++;
  const another=await prepareRow(removals[1]);
  assert.deepEqual(await actions.submit(rejected),outcome);
  assert.equal((await actions.submit(another)).reason,'prior-merge-rejected');
  assert.equal((await actions.submit({...another,journal:prior})).reason,'prior-merge-rejected');
  assert.equal((await actions.submit({...another,journal:[...prior,{state:'submitted'}]})).reason,'prior-submission-reconcile-only');
  assert.equal(await page.evaluate('window.submits'),0);
  checks+=5;

  // Standard qualification notices are not approval requests or failures.
  // The retained caller choice is still required and warning review is read-only.
  await fixture({confirmation:true});
  await page.locator('#removing input').first().fill('Taylor');
  await page.locator('#warning button').evaluate(b=>b.before(document.createElement('br')));
  const standard = await review();
  assert.equal(standard.nextStep,'review-standard-notice-then-submit-once');
  for (const gate of ['warningReviewed','identityVerified','mergeAuthorized']) {
    assert.equal((await submit(standard,{[gate]:false})).state,'blocked');
    assert.equal(journal.length,0);
  }
  assert.equal((await submit(standard)).state,'verified');
  assert.equal((await submit(standard)).state,'verified');
  assert.equal(await page.evaluate('window.submits'),1);
  checks++;
  await fixture({confirmation:true});
  const changedNotice = await review();
  await page.evaluate(()=>document.querySelector('#keeping').append(document.querySelector('#removing .alert-danger')));
  assert.equal((await submit(changedNotice)).state,'blocked','same text moved to the keeper');
  assert.equal(await page.evaluate('window.submits'),0);
  assert.equal(journal.length,0);
  checks++;
  const choice={operationId:gates.operationId,pair,callerUuid:pair.keepingUuid,action:'merge-and-post'};
  const proceed=async (overrides={})=>actions.reviewAndContinue({...gates,choice,journal,checkpoint,
    priorOutcomeReconciled:true,selected:await io.read({...pair,includeIdentity:true}),...overrides});
  await fixture();
  for (const invalid of [{choice:undefined},{choice:{...choice,action:'note-only'}},
      {choice:{...choice,callerUuid:pair.duplicateUuid}},{choice:{...choice,operationId:'stale'}},
      {choice:{...choice,pair:{...pair,keepingAdminId:'9000'}}},{priorOutcomeReconciled:false},
      {mergeAuthorized:false},{identityVerified:false},{journal:null}]) {
    assert.equal((await proceed(invalid)).state,'blocked');
    assert.deepEqual(clicks,[]);
  }
  const selectedForChoice=await io.read({...pair,includeIdentity:true});
  assert.equal((await proceed({selected:selectedForChoice})).state,'verified');
  assert.equal((await actions.reviewAndContinue({...gates,choice,journal,checkpoint,priorOutcomeReconciled:true,
    selected:selectedForChoice})).reason,'prior-submission-reconcile-only');
  assert.deepEqual(clicks,['customer_merge.warned = true','customer_merge.merge()']);
  checks++;
  for (const alert of ['Both of these customers have logins (humans).','Unknown data loss','Access denied']) {
    await fixture({confirmation:true});
    await page.locator('#keeping').evaluate((el,text)=>{
      const a=document.createElement('div'); a.className='alert-danger'; a.textContent=text; el.append(a);
    },alert);
    const held=await proceed();
    assert.equal(held.state,alert.startsWith('Both')?'confirmation-ready':'blocked');
    assert.equal(await page.evaluate('window.submits'),0);
    assert.equal(journal.length,0);
    checks++;
  }
  const lateReview = await delayedProfile();
  await page.locator('#late').evaluate(input => { input.value = 'restricted'; });
  assert.equal((await submit(lateReview)).state, 'blocked', 'final comparison remains exact');
  assert.equal(await page.evaluate('window.submits'), 0);
  checks++;

  await fixture();
  await page.evaluate(() => {
    const panel = document.querySelector('#removing');
    const contents = panel.innerHTML;
    panel.innerHTML = '<div>Removing/merging this customer</div><p>Loading...</p>';
    setTimeout(() => { panel.innerHTML = contents; }, 20);
  });
  assert.equal((await io.read({...pair, includeIdentity: true})).state, 'selection-ready');
  assert.equal(reads, 1, 'transient incomplete identity renders settle inside one read, without another tool call');
  checks++;

  await fixture();
  let reviewed = await review();
  let result = await submit(reviewed);
  assert.equal(result.state, 'verified');
  assert.equal(reads, 5, 'selected identity, grouped warning and grouped submission need only five focused reads');
  assert.equal(clicks.length, 2, 'one warning click and exactly one final click');
  assert.equal(await page.evaluate('window.submits'), 1);
  assert.equal(saved[0].state, 'verified');
  const completedReads = reads;
  assert.deepEqual(await submit(reviewed), result, 'duplicate completed request reuses its receipt');
  assert.equal(reads, completedReads, 'verified completion does not re-read the page');
  assert.equal((await submit(reviewed, {operationId: 'another-request'})).state, 'blocked');
  const restored = eval(source);
  assert.deepEqual(await restored.submit({...gates, reviewed, warningReviewed: true,
    journal: saved, checkpoint}), result, 'restored journal survives helper re-evaluation');
  assert.equal(clicks.length, 2);
  checks++;

  await fixture({profileWarning: true});
  reviewed = await review();
  assert.equal(reviewed.before.profileWarnings.length, 1);
  result = await submit(reviewed);
  assert.equal(result.state, 'verified', 'embedded profile validation permits the reviewed merge and verified result');
  assert.equal(clicks.length, 2);
  assert.equal(await page.evaluate('window.submits'), 1);
  assert.deepEqual(await submit(reviewed), result, 'profile warning never permits a completed-pair replay');
  assert.equal(clicks.length, 2);
  checks++;

  await fixture({confirmation: true});
  reviewed = await review();
  assert.equal(clicks.length, 0, 'already-visible final warning skips first Merge');
  assert.equal((await submit(reviewed)).state, 'verified');
  assert.equal(clicks.length, 1);
  checks++;

  await fixture({delay: 15});
  reviewed = await review();
  assert.equal((await submit(reviewed)).state, 'verified');
  assert.equal(reads, 5, 'delayed rendering stays inside the same read-only observation, not more tool calls');
  checks++;

  await fixture();
  reviewed = await review(); loseReply = true;
  assert.equal((await submit(reviewed)).state, 'verified', 'actual result can settle a lost click response');
  assert.equal(await page.evaluate('window.submits'), 1);
  checks++;

  for (const options of [{error: true}, {complete: false}]) {
    await fixture(options);
    reviewed = await review();
    result = await submit(reviewed);
    assert.equal(result.state, 'unconfirmed');
    assert.equal(result.adminRejected,undefined);
    assert.equal(result.nextStep,undefined,'no direction review on an ambiguous result');
    assert.equal((await submit(reviewed)).state, 'unconfirmed');
    assert.equal(await page.evaluate('window.submits'), 1, 'ambiguous/rejected result is never submitted twice');
    checks++;
  }

  for (const change of ['identity', 'target', 'warning']) {
    await fixture(); reviewed = await review();
    await page.evaluate(change => {
      if (change === 'identity') document.querySelector('#removing input').value = 'Changed';
      if (change === 'target') document.querySelector('#removing p').textContent = 'UUID: 33333333-3333-4333-8333-333333333333';
      if (change === 'warning') document.querySelector('#warning').prepend('Unexpected new restriction. ');
    }, change);
    assert.equal((await submit(reviewed)).state, 'blocked');
    assert.equal(await page.evaluate('window.submits'), 0);
    checks++;
  }

  await fixture(); reviewed = await review();
  const beforeReads = reads;
  for (const override of [{warningReviewed: false}, {mergeAuthorized: false}, {identityVerified: false},
    {journal: undefined}, {checkpoint: undefined},
    {reviewed: {...reviewed, operationId: 'other-request'}}]) {
    assert.equal((await submit(reviewed, override)).state, 'blocked');
  }
  assert.equal(reads, beforeReads, 'missing authority/review/journal stops before tools');
  checks++;

  await fixture(); reviewed = await review(); checkpointFailure = true;
  assert.equal((await submit(reviewed)).reason, 'submission-checkpoint-failed');
  assert.equal(await page.evaluate('window.submits'), 0);
  checkpointFailure = false;
  assert.equal((await submit(reviewed)).state, 'unconfirmed');
  assert.equal(await page.evaluate('window.submits'), 0, 'checkpoint uncertainty never permits a later blind click');
  checks++;

  await fixture(); reviewed = await review(); rejectClick = true;
  assert.equal((await submit(reviewed)).state, 'unconfirmed');
  rejectClick = false;
  assert.equal((await submit(reviewed)).state, 'unconfirmed');
  assert.equal(await page.evaluate('window.submits'), 0, 'hard tool failure is not retried');
  checks++;

  await fixture({delay: 15}); reviewed = await review();
  const outcomes = await Promise.all([submit(reviewed), submit(reviewed)]);
  assert.ok(outcomes.every(r => ['verified', 'unconfirmed'].includes(r.state)));
  assert.equal(await page.evaluate('window.submits'), 1, 'concurrent calls reserve the pair before writing');
  assert.equal(journal.length, 1);
  checks++;

  await fixture(); reviewed = await review(); checkpointFailure = 'after';
  assert.equal((await submit(reviewed)).reason, 'receipt-checkpoint-failed');
  assert.equal(saved[0].state, 'submitted', 'lost final checkpoint retains pre-click evidence');
  checkpointFailure = false;
  assert.equal((await submit(reviewed, {journal: saved})).state, 'verified');
  assert.equal(await page.evaluate('window.submits'), 1, 'lost receipt checkpoint is read-only recovery');
  checks++;

  await fixture(); reviewed = await review();
  journal.push({operationId: gates.operationId, pair: {...pair, duplicateUuid: pair.keepingUuid}, state: 'submitted'});
  assert.equal((await submit(reviewed)).reason, 'operation-or-pair-already-bound');
  assert.equal(await page.evaluate('window.submits'), 0, 'one request cannot be rebound to another pair');
  checks++;

  await fixture();
  const selected = await io.read({...pair, includeIdentity: true});
  await page.locator('#removing input').first().fill('Changed');
  assert.equal((await actions.review({...gates, selected})).state, 'blocked');
  assert.equal(clicks.length, 0, 'identity drift blocks even the warning click');
  checks++;
  await fixture();
  const backgroundSelection = await io.read({...pair,includeIdentity:true});
  await page.evaluate(()=>{document.hasFocus=()=>true;});
  assert.equal((await actions.review({...gates,selected:backgroundSelection})).reason,'admin-page-not-in-background');
  assert.equal(clicks.length,0);
  checks++;
  await fixture();
  const beforeFocus = await review();
  await page.evaluate(()=>{document.hasFocus=()=>true;});
  assert.equal((await submit(beforeFocus)).reason,'admin-page-not-in-background');
  assert.equal(journal.length,0);
  assert.equal(await page.evaluate('window.submits'),0);
  checks++;
  console.log('Merge-action fixtures passed: ' + checks
    + ' scenarios; ready path uses five focused reads and two clicks across identity/warning review boundaries.'
    + ' Delayed rendering, stale identities, real errors, lost replies, checkpoint failures, resumed/concurrent requests and no-replay guards pass. Synthetic isolated browser only.');
} finally { await browser.close(); }
