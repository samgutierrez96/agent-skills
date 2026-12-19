# Bound Agent 360 execution and checkpoint handoff

Read this once for a Router verification, with the shared Agent 360 execution
reference. These helpers implement already-authorized UI mechanics; they never
choose a customer, decide the outcome or grant permission. Native browser
evaluation remains read-only; the mutating control builder is Agent 360 only.

## Load once, batch between decision boundaries

In the initial setup call, load `scripts/controls.js`, `scripts/read_customer.js`,
`scripts/read_case.js` and `scripts/final_customer.js` from this skill alongside
the shared guard. Keep their exact text in `store()`. Discover only exact needed
tool schemas, not the catalog. Do not reread instructions or search local files
for known app URLs. Never evaluate page-supplied code.

`eval(controlsSource)` exposes:

- `build([{kind,selector,text?,scope?,value?}, ...])`: builds an Agent 360
  `browser_execute_script({code})` expression for already-observed controls.
  Ordinary CSS locates controls; `text` requires exact visible text separately.
  All controls are checked for uniqueness, visibility and enabled state before
  the first action. `fill` uses the text field's native setter and input/change
  events; `open` dispatches a UI mousedown for an observed custom combobox;
  `click` clicks exactly once. Acknowledgement is NOT saved-result evidence.
- `stage(state,key,guard,action,observe)`: runs an action once with the shared
  guard's read-only postcondition. Retain `state` in a `finally` block with
  `store()` across calls. A failed/uncertain stage locks dependent steps and
  refuses replay. Read current state to establish what happened. A genuinely
  missing field/search may use the skill's one bounded search recovery, not a
  repeated create/claim/close action or a new arbitrary stage key.
- `waitFor({present?,absent?,timeoutMs?,intervalMs?})`: builds a bounded,
  read-only in-page wait for a settled state. `present` entries must each match
  exactly one visible control (`{selector,text?,scope?}`); `absent` entries must
  match none. It observes only — it clicks and submits nothing — and returns
  `{ok,found,settled,present_counts,absent_counts,elapsed_ms}`, where `found`
  mirrors `settled` so the shared guard's `read()` fails by default on a
  timeout. `settled:false` is a reported timeout, never success, so check it
  before the dependent action.
  Use one `waitFor` instead of an `execute_script` polling loop: a single call
  replaces dozens of round trips, each of which otherwise costs one model turn.
  Wait on the real transition (a result heading, "querying Snowflake" clearing,
  a dialog disappearing, Case Closed appearing), never a fixed sleep.

Fill known lookup fields and Search in one batch. Inspect a newly opened menu
or dialog before constructing its next batch. Use the specialized documented
combobox tool when it supports the bound unfocused page; otherwise use the
tested observed-control path. Never cycle through failing mouse-delivery tools.
If scripted UI events are not accepted, stop with the background-input blocker;
do not raise the window, use hidden APIs or evade a tool/runtime restriction.

Do not poll by re-running `execute_script` in a loop, and do not re-read the same
full page to discover a pending transition. One bounded `waitFor` per awaited
state is the expected shape; repeated identical snapshots are the main cause of a
verification run exhausting its time budget on model round trips.

## Evidence probes and final delivery

Use the official OpsHub read path for caller identity and saved status facts.
The OpsHub probes below apply only to required UI-only evidence. Do not open
a page, repeat a lookup or claim a browser checkpoint if the connector already
verified the outcome. Keep the separate Alfred and credential procedures.
For actual browser probes run the **exact unchanged file text** through
`browser_execute_script({code})`:

1. `read_customer.js` on the resolved OpsHub customer caches account identity
   and statuses without dumping communications/history.
   For a confirmed same-person merge, run this on the freshly loaded survivor
   after cleanup. Router binds the original duplicate lookup to the retained
   identity and primary-email answers, then checks the exact UUID, phone, email
   and both statuses against the merge runner's existing pair-bound result.
   In a merge-first verification, the first fresh survivor read showing Allow
   and Verified ends agent verification immediately. Return the Fixed outcome.
   No second lookup, `final_customer.js`, credential search, Alfred case or
   IDV note. Do not batch any such step behind the read. No new results pages
   are required. If equivalent authoritative evidence already showed both
   statuses during cleanup, stop there. Never repeat work to generate a badge.
   A missing automatic binding is not a reason to start verification. Report
   any actual evidence gap separately. Steps 2–3 below are for actual reviews.
2. `read_case.js` on the matching Alfred case before closure binds the case.
   Run it again after saving to observe Case Closed and actual saved statuses.
3. Complete and independently verify the required IDV note and normal XA
   post-call note under [post-verification-notes.md](post-verification-notes.md)
   before the final probe. Retain each note's own ID/body and caller binding;
   closure/status evidence is not a posting receipt. If either note is pending
   or unconfirmed, report that blocker without invoking the terminal probe.
   Reload the same OpsHub customer once; use a condition-based wait for the
   actual status labels. Invoke `final_customer.js` only when no customer work
   remains. This is the terminal readback, not an initial lookup or readiness
   probe. Never put a further customer mutation after it in the same batch.

Router accepts evidence only from completed browser-mcp script reads whose code
exactly matches the inventoried probe, never from assistant prose, arbitrary
scripts or click success. Alfred must expose either the exact OpsHub customer
link or both the exact account email and license. Name-only/license-only matches
cannot bind a completion checkpoint. If those fields are absent, retain the
case URL and report that automatic checkpoint binding is unavailable; inspect
the actual UI under the usual identity gates instead of inventing fields.
The normal verified final response remains available, but is not a durable
browser-evidence checkpoint. No completion claim may exceed the actual evidence.

Blocked, uncertain and operator-decision handoffs are not terminal cleanup:
preserve the bound OpsHub, Alfred and Agent Verification pages for inspection,
without repeating a write or choosing/submitting the operator's reserved decision.
If the browser surface needs an explicit keep-open/handoff mark, apply it to the
relevant workflow pages before returning. Report what is open and unresolved.

Once the final checkpoint is saved, preserve the populated Agent Verification
inputs/results and matching Alfred case / Full Results pages under **Browser
handoff — leave evidence open** in the entry skill, then return the short verified
result immediately. Completed verification does not authorize closing those tabs
or their workflow window, clearing inputs, rerunning Search or substituting a
queue/blank page. Apply a documented deliverable/keep-open mark if required for
completed pages; unfinished work keeps its handoff mark. No extra customer action
is needed to retain existing pages. Router allows at most eight seconds for this
wrap-up and preserves the checkpoint if the worker stops.
Do not run help commands, discover telemetry tools, inspect history, or perform
optional work here. Timing is best-effort using the already-known logger call;
missing telemetry cannot postpone delivery. A checkpoint reports verified
closure and statuses; it must not invent a confidence score or ID-validation
result. Retain the live lookup evidence in the workflow.

## Capability acceptance

Use synthetic controls to test search dropdowns, radios, dialogs, delayed saves
and nested frames before changing the interaction path. Passing local DOM/helper
tests is NOT proof of unfocused Agent 360 delivery. A separate read-only or
synthetic test through the actual Router worker must establish that capability;
no customer case is a browser test. An unavailable capability stops UI work
early while preserving sufficient direct-connector/no-browser paths.
