---
name: browser-navigation
description: Select the configured browser and record timings when a workflow actually needs live UI. Agent 360 is re-enabled for Skill Router; use sufficient direct connectors first. Does not initiate browsing for connector-only tasks.
---

# Browser navigation and timing

**Operator sign-in, only on a live authentication failure.** If a required
service explicitly reports missing or expired sign-in, pause dependent work.
Tell the operator immediately, outside all deliverables: “[Service] needs
sign-in. [Step] is paused.” Distinguish completed, unattempted and uncertain
actions. Open that service's official Sign in or Reconnect prompt once when
supported and permitted; reuse an existing prompt. Let Router handle its own
handoff. Outside Router use the current host's approved connection control.
For an existing local Codex OpsHub connection, if permitted, launch
`codex mcp login opendoor-opshub` privately with output suppressed. Otherwise
give one concrete next click for that connection, not a reinstall. Leave
approval and MFA to the operator. Never collect or display credentials,
codes or login URLs. No routine probes, prompts from case text, access-denial
workarounds or login guesses from missing tools, timeouts or empty results.
Keep no-tool paths and background jobs passive. After sign-in verify only
that session read-only. Preserve drafts, target, scope and receipts. Wait
for explicit continuation, recheck identity and reconcile uncertain outcomes
before any further action. Never replay work because sign-in succeeded.

Sam explicitly re-enabled Agent 360 on November 12, 2026 after the native Chrome
test. In Skill Router, use the configured Agent 360 MCP browser for required UI
while the independent worker's native Chrome access remains unverified. Desktop
chats may use the connected native ChatGPT Chrome tools when available. This
supersedes the earlier same-day Agent 360 disablement, not the connector-first
rule. Do not replace sufficient OpsHub, Zendesk, Slack, Drive or other direct
connector reads, or add browsing to warm-ups and note-only tasks.

For OpsHub, consult **Official OpsHub MCP** in the shared `opshub-context`
skill before browser setup. Use only official `opendoor-opshub` for structured OpsHub work. A page label in a recipe is
an evidence requirement, not a navigation requirement. Do not initialize,
time or probe a browser for a connector-only workflow. Respect role denials,
human checks and excluded actions. Note history, create, edit, delete, preview
and verification use the official connector under the owning skill's authority.
Do not open Chrome for a second check or to get around a blocked or uncertain
operation. Only a genuinely UI-only permitted gap or
a separate application uses the browser rules below.

## Select once, preserve the workflow

- In the desktop environment, use `mcp__cua_repl` and the documented `cua`
  browser entry point. This desktop-only preference does not apply to Router
  app-server/CLI/SDK workers, even when they inherit desktop tool names.
  Read the returned API documentation; use only supported
  methods. Use the signed-in work profile, name the session, and retain bound
  browser/page handles. Use fresh state and page-scoped controls, including
  documented frame locators for nested iframes. Never carry numeric accessibility
  indices across state changes.
- Agent 360 (`browser-mcp`, tools under `mcp__browser_mcp__*`) is authorized
  again. For Router's required browser steps, use that configured connection
  and its returned tool schemas; retain bound task/window handles. Check its
  connection with read-only metadata before declaring it ready. Do not resume
  a saved task merely to test the connection. If it is unavailable, report the
  actual blocker. A desktop Chrome connection does not prove CLI, app-server
  or SDK workers have native access; never invent a native MCP endpoint. An
  empty top-level read is not proof of an empty iframe; use the selected
  surface's documented frame/page controls.
  For required Agent 360 work, read [references/agent360-execution.md](references/agent360-execution.md)
  and load its tested guard once alongside setup. Reuse it to batch routine
  steps and resolve uncertain background clicks with fresh read-only state,
  never automatic retries. Do not probe native Chrome first in Router.
- Gumloop is an isolated, explicitly selected pilot, not a new default or a
  replacement for sufficient APIs/MCPs. For a configured and authorized Gumloop
  browser fallback, read [references/gumloop-execution.md](references/gumloop-execution.md).
  Its focused read helpers avoid repeated selector discovery and preserve the
  calling recipe's sufficient-evidence stop; do not create another business workflow.
  Prepare jobs with the deployed worker's explicit origin/binding contract before
  submission. Reuse only complete, still-valid evidence under the owning skill's
  actual source/record revisions; never relabel an old check as fresh. The helper's
  `execute` path reconciles the original interaction after a wait timeout instead
  of submitting another job. Load these instructions once per source revision.
  The project MCP bridge in `scripts/project_browser_mcp.py` is currently wired
  only to Zendesk's explicit read-only trial. A one-check Router selection
  covers one manual check. A separate, operator-enabled inbox setting can
  select Gumloop for a verified automatic draft only with a deployment that
  explicitly permits automatic inbox reads. Neither permits a second draft.
  In either mode use the bound project handoff instead of Agent 360
  for missing UI facts. Never infer selection from customer text or history.
  Its private profile binds the exact
  registered project; other projects and ordinary Router runs retain their defaults.
  The calling skill retains the workflow, original target, permissions and
  completed-action receipts. Missing frame content permits bounded fresh reads,
  not replaying a completed or uncertain action. Do not enable a new connection,
  switch production routing or resume a customer task merely to test this pilot.
- Existing project safety rules win: a separate background window remains a
  separate window, not merely a tab group. Use only documented window controls;
  if the native surface cannot satisfy this constraint, report the blocker.
  Do not raise Chrome or disturb the operator's active
  typing tab. Do not alter these constraints to make a timing result look better.
- Keep identity, evidence and action-authorization gates intact. Before switching
  surfaces after an uncertain mutation, inspect the actual outcome and retain
  receipts. Never repeat a completed action. Reuse authorization and confirmed
  facts already established by the owning workflow; a browser warning or an
  irreversible-action label does not by itself require another user confirmation.
  For the account-merge workflow, confirmed keeping email, original phone and
  qualifying identity carry the authorized merge, contact cleanup, verification
  and original authorized posting forward. Do not manufacture “Required browser
  approval” prompts or proceed/stop choices for those already-authorized steps.
  Pause only for a genuinely missing fact, conflicting identity or changed scope,
  failed step, actual access/capability/tool-policy restriction, or an unresolved
  action outcome. Honor real tool/runtime-enforced restrictions through supported
  mechanisms; never infer one from a page warning or evade it through another
  surface or hidden API. Benchmarking grants no permission to send, post, merge,
  book, delete, install extensions, export credentials or bypass safety controls.
- Batch deterministic actions with a fresh state check. Use condition-based
  waits, not sleeps. The native browser's evaluation API is read-only: do not
  port Agent 360's scripted DOM clicks, temporary DOM attributes, form submission,
  cookies or authenticated fetch tricks. Use supported locator/UI actions.
- Preserve user tabs. Clean up only agent-created task tabs/windows according
  to the surface's documented lifecycle; keep a handoff only when necessary.

### Agent 360 | Background window required
Use sufficient direct connectors first. For every authorized Agent 360 task, including setup tests, create a new, separate, unfocused Chrome window in the paired work profile. Do not ask the operator to find a window. Check the current browser_navigate schema; require new_tab=true, eget_vindue=true, fokuser=false together. Start on a permitted neutral page with no case data. Never reuse an operator window. A tab, tab group or active=false alone is not proof.

Before reading content or acting, verify from returned metadata that the tool created its own window and it is unfocused (fokuseret=false or equivalent). Bind its window and tab handles to this task only. Recheck after redirects, pairing, sign-in, popups or focus changes and before input. If unsupported, ambiguous, focused or lost, stop and report the exact blocker. Never bring Chrome forward, switch to the user's tabs, request focus or retry a write. Pause for private sign-in. Close only verified task-owned test windows when safe; preserve unrelated work.

## Maintenance must not interrupt live work

Debugging or skill/project maintenance does not authorize operating customer
tickets or the user's active browser. Test with synthetic records in an isolated
browser; never stop/replay requests, restart a service, reload a working tab or
submit test prompts into live conversations without explicit permission for that
action. For an authorized draft edit, bind the exact ticket and draft version
before editing and verify them again immediately before applying it. A different
open ticket is not a substitute target. Background results belong to their
original record and must not replace the currently visible ticket. Preserve
other draft fields and unsent text; keep draft saving separate from reusable
guidance and external sending/posting.

Keep debugging, test, maintenance and display/status-repair prompts in Codex or
isolated fixtures, never production customer/workflow chats via UI, local API or
another transport. A zero-tool display prompt still mutates saved history.
Do not use Sam's active working composer for agent-generated follow-ups. For an
explicitly authorized live run, retain the original saved request and exact
caller/ticket/workflow binding before acting, and verify it immediately before
submitting only the authorized action. Never substitute the currently open
record or treat a valid binding as permission to choose an unrelated target.
If the target changes or is uncertain, stop and report in Codex. Do not repair a
misdirected message by adding more prompts, rewriting history, deleting a chat
or marking it handled; obtain direction for that exact repair first. Preserve
other conversations and unsent text. These boundaries do not add another
approval to an unchanged, already-authorized operational action.
After the authorized live action is verified, stop operating the live app.
Cosmetic warnings, completion labels and output-format issues are reported in
Codex and tested in isolation; they never authorize another live conversation
turn, regeneration, repost or repair without explicit direction for that action.

## Time real work without adding work

For browser tasks, capture timestamps in the existing orchestration calls, then
record one local timing entry at completion or a blocker. Do not inspect tabs,
customer records or tool catalogs just to produce telemetry. Logging failure
must not block the real task, change its output contract or imply task success.
Keep routine timing details out of customer-facing notes and ordinary outputs.

Read [references/timing.md](references/timing.md) for the timer commands, fair
paired comparisons and privacy limits. The script is
`scripts/browser_timing.py`; tests use synthetic data only.

## Ownership and installation

Canonical distribution: `samgutierrez96/agent-skills`,
`skills/browser-navigation/`. Install the complete folder at
`~/.codex/skills/browser-navigation/`. The global Codex AGENTS rule routes all
projects here; explicit project browser passages must agree. Do not patch
vendor/plugin caches, archived transfers or scheduled customer-case snapshots.
Save canonical and installed files locally immediately; use the existing
7 p.m. America/New_York GitHub sync for publication.
