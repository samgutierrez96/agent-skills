# Bounded Gumloop browser fallback

## Ownership and availability

Skill Router runs the selected domain skill. That skill first uses sufficient
APIs and MCP connectors. Only its necessary UI portion reaches browser-navigation.
Gumloop can execute that bounded portion when explicitly selected and connected;
it does not choose another customer, replace the domain skill or redefine policy.
Agent 360 remains the existing Router browser default. A saved reference or a
successful desktop test does not configure Gumloop in production workers.

The versioned worker instructions are in
[gumloop-worker-prompt.md](gumloop-worker-prompt.md). Provisioning that template
is separate from activation. Keep account-specific agent/session IDs, OAuth
state, customer jobs and run receipts outside this public package. A synthetic
instance must additionally restrict its system prompt to its public fixtures.

## Job and continuation contract

Pass one cohesive browser task, not a separate agent call for each click. Bind
it to an explicit mode (start or resume), original job ID, calling skill,
authorized request/target, permitted
origins, required observations, explicitly allowed actions and completion check.
Keep direct-connector results already obtained by the owning skill. Do not send
irrelevant customer context. A read-only job has no write authority.

Use the same selected domain recipe, evidence requirements and stopping rule as
with Agent 360. Reuse its already-loaded sources; switching browser backends is
not a reason to reload the whole skill or create another business workflow.
Delegate only the currently missing browser facts and carry the recipe's
sufficient-evidence stopping point into the job's completion check. Do not turn
a narrow lookup into an exhaustive page, transaction-header or history audit.
Once the owning recipe has its supported answer and required checks, return the
draft instead of submitting another browser job for completeness or telemetry.

The worker should return a compact observation as soon as that bounded check is
satisfied. If a genuine conflict or unmet required gate remains, name it and
return control to the owning skill. A step-limit checkpoint is not permission
to repeat completed reads or extend the workflow; inspect the retained evidence
before deciding whether anything still necessary is missing.

## Focused read fast paths

Use `buildReadJob(input, workerContract)`, not a hand-built deployment payload.
The configured contract names exact allowed origins, read surfaces, required
binding fields and the Zendesk origin when relevant. Required ticket URLs are
derived from the already-verified ID; contradictory URLs, missing bindings and
unsupported origins fail locally. The host verifies its isolated worker's exact
version, model and prompt hash before a paid start. A changed deployment must be
reconciled with its contract, not retried under guessed requirements.

`scoped_read` supports a narrowly described missing fact when no registered DOM
reader exists. It keeps one exact URL and at most six required observations,
with no typing, extra origins, downloads, credentials or writes. Prefer the
prebuilt readers below where applicable. Scoped model prose is not automatic
verified evidence or a cacheable completion.

For a required Zendesk conversation or Home Access self-tourability read, use
`scripts/gumloop_coordinator.mjs` → `buildReadJob` with the original binding,
verified exact URL and only the currently missing fact. It compiles trusted
read-only code from `scripts/browser_readers.mjs`; pass that `browser_code` to
the isolated worker instead of asking it to rediscover the page. These readers
are also usable through another backend's documented read-only evaluation API.
Do not force browser work when a sufficient connector read is already available.

Zendesk readiness uses the visible exact ticket marker and the rendered comment
test IDs, not the absent `role=log`. An optional already-known inbound excerpt
guards staged routing; visible comments are checked in the same tool call.
Output limits are explicit coverage, not a claim that omitted history was read.
Home Access recognizes the actual semantic `Self-tourable` badge as a positive
value. Bare labels, generic tour buttons and colors alone do not qualify; explicit
negative or conflicting values keep their own outcomes. This supplies facts only,
not caller identity, eligibility or permission to book/unlock.

Reuse one configured MCP transport and a `GumloopReadCoordinator` across tasks,
but create a fresh bound interaction per new ticket. Its `start`/`resume` methods
submit once; `wait` performs bounded read-only polling without another model turn
per poll. Queued continuation acceptance is not completion: only that follow-up's
assistant phase counts. Step limits return the concrete checkpoint without an
automatic grant/restart. Status timeouts retain the same interaction for review.
Its compact results omit full transcripts, code and authentication query strings;
redactions and partial coverage remain visible.

Use `execute` for repeated host requests for the same bound read: a pending job
continues polling its original interaction. An uncertain start without a receipt
is quarantined, not retried. Hosts that survive process restarts must durably
claim each submission before calling Gumloop; a restarted process cannot infer
that an unreturned receipt means nothing started.

Evidence reuse is opt-in under the owning recipe, not a blanket browser cache.
Supply exact owner/case binding, evidence key, source revision (including the
owning instructions and reader), record revision, actual original check time
and its validity limit. `VerifiedReadCache` accepts only completed native reader
evidence with complete coverage and no errors/redaction. It preserves the
original timestamp, skips both metadata and browser reads while eligible, and
invalidates on target/task/source/record change or expiry. Missing revisions,
an explicit latest-check requirement without a valid receipt, partial coverage
or a page/model claim cannot authorize reuse. A finished/expired interaction
cannot be polled and relabeled as a new check; the owning skill must authorize
a fresh bound read. Do not add another instruction cache when Router already
has version-aware source loading.

Keep independent connector reads parallel under the owning recipe. A supplied
verified URL or loaded source is reused, not fetched again for benchmark analysis.
Record request-to-draft timing outside this browser helper and keep reporting off
the drafting path. Coordinator wait, provider session span and actual UI work
are different measurements; do not label a provider's whole agent run as browser
execution time or subtract guessed savings. A known connection/auth failure can
be retained for that unchanged connection rather than rediscovered on each ticket;
clear it on reauthentication, configuration change or an explicit retry. Required
evidence still uses the existing fallback, never an unsupported draft.

Offline checks: `node --test scripts/test_gumloop_coordinator.mjs`. The DOM readers
also have isolated headless-browser fixtures in `scripts/test_browser_readers.mjs`
(the same optional Playwright dependency used by the existing browser tests).
No live Chrome profile, customer record or paid agent run is used by these tests.

Require `validateJobMode(job, retainedJob).valid === true` before
submitting a start or follow-up. Start requires a fresh interaction and a
not_started checkpoint; resume requires the retained original job, owner and
target. A failed check makes no agent submission. This check does not grant
action authority or replace the calling skill's identity and permission gates.

Use actual tool schemas from the executing connection. `start_agent` creates
an interaction; retain its returned ID. Continue that exact interaction with
`send_session_message`, using a stable idempotency key for the same follow-up.
An accepted/queued message is a storage receipt, not evidence that work finished.
Poll/read the session until terminal and grade its actual browser evidence.
Neither a platform COMPLETED label nor model prose proves the task succeeded.
If a start/follow-up outcome is uncertain, reconcile the existing interaction
before another submission. Never substitute a recent unrelated session.

Keep the original binding and last verified checkpoint in the coordinator.
The worker may return a checkpoint, but a self-reported checkpoint cannot grant
authority or prove a post/merge/booking. A continuation re-observes the current
page and exact original target. It advances past verified completed steps only.
If browser state was lost, report that fact instead of claiming the task resumed.

## Recovery that does not repeat actions

- For loading or missing/stale frame content, make a bounded condition-based
  readiness check, then obtain fresh frame/element bindings. A null nested
  document is not by itself an access denial or proof of missing browser support.
- `scripts/gumloop_recovery.mjs` supplies a pure read-only readiness-expression
  builder and a conservative coordinator decision helper. It performs no
  browsing or permission checks by itself. Pass only trusted job selectors and
  expected origin/path. Evaluate the returned expression through the documented
  browser API; for the validated fixture, `page.evaluate(expression, timeout_s=12)`
  allows the helper's eight-second condition wait to finish. Use documented bound
  frame APIs for cross-origin frames. This helper never bypasses same-origin rules.
- Recover at most twice per step by re-observing. Do not use a read-recovery budget
  as an action-retry budget. On an uncertain write, inspect its receipt/final
  state through an authorized read. If already done, advance without repeating.
  If unknown, return needs_review. Even verified-not-done writes return to the
  calling skill's existing authorization/action-time checks, not an automatic loop.
- A sign-in, MFA or genuine access restriction returns needs_input with the
  exact blocker and original job binding. Use supported browser handoff for
  credentials, never request passwords in the model chat. Recheck the original
  target after handoff. Do not alter proxies, policy, permissions or credentials
  to evade a restriction. Do not manufacture another approval for unchanged,
  already-authorized work or facts the domain skill already verified.

Use statuses complete, checkpointed, needs_input, needs_review or blocked.
Return the job ID, original target binding, checkpoint, concrete blocker when
applicable, and minimal observed evidence. The owning skill decides the next
authorized step. No browser executor repairs a customer conversation on its own.

## Validation and measurement

Unit tests: `node --test scripts/test_gumloop_recovery.mjs`.
Test real browser behavior only in an isolated synthetic instance. Verify
delayed/nested readiness, same-interaction continuation and final browser state.
Test the decision helper against target mismatch, login, completed actions and
unknown writes; these fixtures are not live merge/post/booking acceptance.

Record first-attempt success and recovery-assisted success separately, total
turnaround, actual reported credits and human interventions. Include failed
attempts and continuation costs. A worker-only test is not comparable to the
earlier full Router-planner A/B timings. Do not claim a new speed winner or
production qualification from this recovery pilot. Live SSO, cross-origin
interaction and authorized writes need their own scoped acceptance.

## Isolated validation, December 14, 2026

The readiness helper passed six public nested-frame jobs across prompt
iterations. Compact-output handling recovered a deliberately interrupted read
without another navigation. An explicit-mode, three-turn fixture paused,
continued the same interaction and rechecked completion with one navigation,
two intended clicks and one field fill in total. The completed steps were not
replayed. Twelve local helper tests cover readiness, bindings and recovery
decisions. These are synthetic checks, not live workflow acceptance.

Keep the development failures: one spilled-output evidence capture, one
ambiguous initial start/resume job, and a coordinator status-read timeout whose
existing handoff session was reconciled read-only. A coordinator timing outlier
also prevents treating this pilot as a new latency comparison. The synthetic
sign-in fixture returned needs_input without credentials; actual Okta/MFA or
native browser takeover was not retested. No production default, Router service,
proxy setting or owning skill's connector-first behavior was changed.
