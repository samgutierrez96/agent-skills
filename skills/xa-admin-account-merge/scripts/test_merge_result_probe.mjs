import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const probe = fs.readFileSync(new URL('./merge_result_probe.js', import.meta.url), 'utf8');
const pair = {keepingAdminId: '1001', keepingUuid: '11111111-1111-4111-8111-111111111111',
  duplicateUuid: '22222222-2222-4222-8222-222222222222'};
const browser = await chromium.launch({headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? {executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH} : {})});
try {
  const context = await browser.newContext();
  await context.route('**/*', route => route.fulfill({contentType: 'text/html', body: '<main></main>'}));
  const page = await context.newPage();
  await page.goto('https://admin.opendoor.com/admin/customers/1001/merge');
  const fixture = `<aside><input ng-model="customer_merge.query"><p>Alex Morgan — alex@example.invalid</p></aside>
    <section id="keeping"><div>Keeping this customer</div><input value="alex@example.invalid">
      <p>UUID: ${pair.keepingUuid}</p><div class="alert-danger">Both of these customers have logins (humans).</div></section>
    <section id="removing"><div>Removing/merging this customer</div><input value="alex.secondary@example.invalid">
      <p>UUID: ${pair.duplicateUuid}</p><div class="alert-danger">This qualification data will be deleted</div></section>
    <div id="warning" class="alert-danger">Are you really sure? This cannot be undone.
      <button ng-click="customer_merge.merge()">I'm sure. Merge them.</button></div>`;
  const inspect = options => page.evaluate(`(${probe})(${JSON.stringify({...pair, ...options})})`);
  await page.setContent(fixture);
  const dom = await page.content();
  const before = await inspect();
  assert.equal(before.state, 'confirmation-ready');
  assert.deepEqual(before.errors, [], 'normal qualification deletion notice is not a failed merge');
  const detailed = await inspect({includeIdentity: true});
  assert.deepEqual(detailed.identities.keeping.values, ['alex@example.invalid']);
  assert.match(detailed.warningText, /Both of these customers have logins/);
  assert.match(detailed.warningText, /This qualification data will be deleted/);
  assert.ok(!detailed.standardQualificationNotice, 'login warning cannot be classified as qualification alone');
  const ordinary = fixture.replace('Both of these customers have logins (humans).','This qualification data will be kept');
  await page.setContent(ordinary);
  assert.equal((await inspect({includeIdentity:true})).standardQualificationNotice,true);
  for (const unsafe of [
    ordinary.replace('will be kept','will be deleted'),
    ordinary.replace('will be deleted','will be deleted. Merge denied.'),
    ordinary+'<div class="toast-error">This qualification data will be deleted</div>',
    ordinary+'<div role="alert">This qualification data will be deleted</div>'
  ]) {
    await page.setContent(unsafe);
    const held=await inspect({includeIdentity:true});
    assert.equal(held.state,'unverified');
    assert.ok(!held.standardQualificationNotice);
  }
  await page.setContent(fixture);
  assert.equal(await page.locator(detailed.controls.submit).count(), 1);
  assert.equal(await page.content(), dom, 'observation must not change the page');
  // A panel heading can be a sibling of its form rather than its ancestor.
  // Ascending from the second heading must not capture the first profile.
  const siblingPanels = `<main><aside><input ng-model="customer_merge.query"></aside>
    <div><div>Keeping this customer</div><section><input value="alex@example.invalid">
      <p>UUID: ${pair.keepingUuid}</p></section></div>
    <div>Removing/merging this customer</div><section id="sibling-removing">
      <input value="alex.secondary@example.invalid"><p>UUID: ${pair.duplicateUuid}</p></section>
    <div id="sibling-warning" class="alert-danger">Are you really sure? This cannot be undone.
      <button ng-click="customer_merge.merge()">I'm sure. Merge them.</button></div></main>`;
  await page.setContent(siblingPanels);
  const siblingDom = await page.content();
  const siblingBefore = await inspect({includeIdentity: true});
  assert.equal(siblingBefore.state, 'confirmation-ready');
  assert.equal(siblingBefore.identities.keeping.uuid, pair.keepingUuid);
  assert.equal(siblingBefore.identities.removing.uuid, pair.duplicateUuid);
  assert.deepEqual(siblingBefore.identities.removing.values, ['alex.secondary@example.invalid']);
  assert.equal(await page.content(), siblingDom, 'sibling-panel observation is read-only');
  await page.locator('#sibling-removing').evaluate(e => e.insertAdjacentHTML('beforeend',
    '<p>UUID: 33333333-3333-4333-8333-333333333333</p>'));
  await assert.rejects(inspect(), /Ambiguous merge panel/, 'multiple identities cannot be silently selected');
  await page.setContent(fixture);
  const mlsWarning = '"Could not find an MLS agent with that MLS ID."';
  await page.locator('#keeping').evaluate((e, text) =>
    e.insertAdjacentHTML('beforeend', '<div role="alert">' + text + '</div>'), mlsWarning);
  const withProfileWarning = await inspect({includeIdentity: true});
  assert.equal(withProfileWarning.state, 'confirmation-ready', 'embedded MLS validation is not a merge rejection');
  assert.deepEqual(withProfileWarning.errors, []);
  assert.deepEqual(withProfileWarning.profileWarnings, [{
    customerUuid: pair.keepingUuid, message: 'Could not find an MLS agent with that MLS ID.',
  }], 'retain the scoped warning rather than hiding it');
  await page.locator('#removing').evaluate(e => e.remove());
  await page.locator('#warning').evaluate(e => e.remove());
  assert.equal((await inspect({before: withProfileWarning, submitted: true})).state, 'verified',
    'unchanged profile warning does not block the captured completed-pair transition');
  assert.equal((await inspect({before, submitted: true})).state, 'unverified',
    'a warning first appearing after submission is unresolved, not allowlisted');
  for (const placement of ['page', 'toast', 'nested-toast']) {
    await page.setContent(fixture);
    await page.evaluate(({placement, text}) => {
      const host = placement === 'nested-toast' ? document.querySelector('#keeping') : document.body;
      host.insertAdjacentHTML('beforeend', '<div role="alert" class="'
        + (placement === 'page' ? 'alert-danger' : 'toast-error') + '">' + text + '</div>');
    }, {placement, text: mlsWarning});
    assert.equal((await inspect()).state, 'unverified', 'unscoped or explicit MLS error still blocks: ' + placement);
  }
  await page.setContent(fixture);
  await page.locator('#keeping').evaluate(e =>
    e.insertAdjacentHTML('beforeend', '<div role="alert">Could not find an MLS agent with that MLS ID. Merge failed.</div>'));
  assert.equal((await inspect()).state, 'unverified', 'do not suppress mixed/rejection text');
  await page.setContent(fixture);
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'warning is not success');
  await page.locator('[ng-click="customer_merge.merge()"]').evaluate(e => {e.textContent = ''; e.disabled = true;});
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'spinner is not success');
  await page.setContent(fixture);
  // Synthetic completion leaves the sidebar entry, but clears the submitted pair.
  await page.locator('#removing').evaluate(e => e.remove());
  await page.locator('#warning').evaluate(e => e.remove());
  let result = await inspect({before, submitted: true});
  assert.equal(result.state, 'verified');
  assert.equal(result.evidence, 'submitted-pair-panel-cleared');
  assert.equal(result.retryMerge, false);
  assert.equal(await page.locator('aside').innerText(), 'Alex Morgan — alex@example.invalid');
  for (const options of [{}, {submitted: true}, {before},
    {before: {...before, snapshot: {...before.snapshot, duplicateUuid: pair.keepingUuid}}, submitted: true}]) {
    assert.equal((await inspect(options)).state, 'unverified', 'blank panel alone is not a receipt');
  }
  await page.locator('#keeping').evaluate(e => e.insertAdjacentHTML('afterend', '<div class="fa-spinner">Loading</div>'));
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'incomplete render is not completion');
  await page.setContent(fixture + '<div class="toast-message">Merged customers</div>');
  result = await inspect({before, submitted: true});
  assert.equal(result.state, 'verified', 'new success toast also suffices if the panel lingers');
  const staleToast = await inspect();
  assert.equal((await inspect({before: staleToast, submitted: true})).state, 'unverified', 'prior-pair toast is not new success');
  await page.locator('#removing p').evaluate(e => e.textContent = 'UUID: 33333333-3333-4333-8333-333333333333');
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'new toast on a changed candidate is not this pair result');
  await page.setContent(fixture.replace(pair.keepingUuid, '33333333-3333-4333-8333-333333333333'));
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'different survivor must stop');
  await page.setContent(fixture + '<div class="toast-error">Merge failed</div>');
  assert.equal((await inspect({before, submitted: true})).state, 'unverified', 'failure prevents completion');
  for (const message of ['This qualification data will be deleted. Merge failed.',
    'Authorization denied', 'The merge could not be completed']) {
    await page.setContent(fixture + '<div class="alert-danger">' + message + '</div>');
    assert.ok((await inspect()).errors.includes(message), 'unexpected/rejection text must not be allowlisted');
  }
  await page.setContent(fixture + '<div class="toast-error">This qualification data will be deleted</div>');
  assert.equal((await inspect()).state, 'unverified', 'an explicit error toast is never a normal notice');
  await page.setContent(fixture);
  await page.locator('#warning').evaluate(e => {
    e.className = 'alert-warning';
    e.innerHTML = 'This cannot be undone <button ng-click="customer_merge.warned = true">Merge</button>';
  });
  const selected = await inspect({includeIdentity: true});
  assert.equal(selected.state, 'selection-ready');
  assert.equal(await page.locator(selected.controls.warning).innerText(), 'Merge');
  await page.locator('#warning').evaluate(e => e.insertAdjacentHTML('beforebegin',
    '<button style="display:none" ng-click="customer_merge.warned = true">Merge</button>'));
  assert.equal(await page.locator((await inspect()).controls.warning).count(), 1, 'skip hidden duplicate markup');
  await page.locator('#warning button').evaluate(e => e.disabled = true);
  assert.equal((await inspect()).state, 'unverified', 'disabled warning button is not actionable');
  await page.setContent(fixture.replace('will be deleted', 'will be kept'));
  assert.equal((await inspect()).state, 'confirmation-ready', 'normal retention notice is not a failure');
  await page.goto('https://admin.opendoor.com/admin/customers/1002/merge');
  await assert.rejects(inspect({before, submitted: true}), 'wrong Admin route must stop');
  assert.equal(result.retryMerge, false, 'probe never recommends repeating a submitted write');
  console.log('Merge-result fixtures passed: toast, cleared pair, retained sidebar, loading/warning/error, stale/wrong pair and no-retry guards. No live browser or mutation.');
} finally {
  await browser.close();
}
