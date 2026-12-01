// Provider-free synthetic DOM and transport fixtures. Never connects to any browser or service.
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
console.log(`PASS ${checks} synthetic Admin readiness checks: bounded SSO wait/recovery, real authentication/access blockers, original-request guards and no customer actions. Not live/browser acceptance.`);
