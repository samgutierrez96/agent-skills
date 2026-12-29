---
name: agent-verification
description: Check agent verification, including the surviving account after a duplicate merge. When verification is needed, verify credentials, close the matching Alfred review and document the outcome.
---

# Agent Verification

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

For required OpsHub work apply **Official OpsHub MCP** in
`~/.codex/skills/opshub-context/SKILL.md` once. Use official `opendoor-opshub`
as the only OpsHub connector. Earlier tool labels are evidence descriptions,
not dispatch instructions. Keep no-tool drafts and identity checks. Use
the shared direct CONTACT append to create authorized new notes without a second
prompt. For an explicit request to edit or delete a posted note, use the
shared **Edit or delete an existing note** procedure. Preview the exact
action and wait for separate operator confirmation before execution.
Distinguish IDV from XA by receipt. Ask which if unclear. A note change
never repeats verification, closes Alfred or rewrites the other note.
Use MCP for supported reads, writes and verification. No browser for
sufficient evidence, denial or uncertain writes. Stop on unresolved outcomes.

When this workflow actually requires a browser, follow the shared
`browser-navigation` skill at `~/.codex/skills/browser-navigation/SKILL.md`
(packaged alongside this skill). Router uses configured Agent 360 while native
worker Chrome remains unverified; desktop chats may use supported native Chrome.
Retain direct-connector, no-browser, background-window and authorization gates.

Resolve the matching OpsHub customer and apply the post-merge check below first when applicable. For a required verification, check live agent credentials, close the matching Alfred review, then post two separate OpsHub customer notes: the IDV verification note first and the normal XA post-call note second. This is one retained workflow, not a request to start another chat. The existing **under 120 seconds** target covers verification/closure; document both notes afterward without skipping their checks to meet that target.

## Outcome and wording

- An exact matching **High confidence · 100** result is preauthorized for **Allow + Verified**. Do not ask for confirmation. An older denial alone does not override this result.
- A score is meaningful only for the matching customer's identifiers. Missing, ambiguous, below-100, or materially inconsistent live results require operator review; do not guess.
- When operator review is genuinely required, state the evidence and blocker briefly, then ask one explicit decision with listed answers: **Allow + Verified**, **Deny**, **Leave unchanged**. An answer retains this customer's context; it does not waive identity/evidence checks. Request a denial reason if not established. Do not ask again after an exact matching 100 result already authorizes closure.
- For Allow/Verified, Alfred's “Why is this user trustworthy?” must contain only **Confirmed and verified**.
- Alfred's success explanation stays **Confirmed and verified**; that restriction does not replace either required OpsHub note. Follow [references/post-verification-notes.md](references/post-verification-notes.md) for the two-note sequence, truthful IDV/method fields, posting receipts and same-call XA handoff.
- Agent credential verification does not establish that government ID validation passed. Do not claim checks that were not performed.
- Never reuse a prior customer's identifiers, case ID, or outcome. Cache only the current run's resolved values.

## Direct entry points

- OpsHub: `https://opshub.apps.opendoor.com`
- Customer detail: `https://opshub.apps.opendoor.com/customers/{resolved_customer_uuid}`
- Alfred queue: `https://alfred.ops.opendoor.com/user-reviews`
- Agent Verification: `https://script.google.com/a/macros/opendoor.com/s/AKfycbzaafxsysN1kOUwV5TXde9U3b53HVKpu7nfAjtTM64LsuHpXynNkOcX5sdI9H8-D1e6oA/exec`

These entry points remove the need to search local files, company knowledge, or the web for navigation on every run. If an entry point fails, use current visible navigation; do not iterate guessed hosts or routes. Obtain case-detail and Full Results URLs from the current UI links rather than guessing IDs.

## One-pass execution

For Router UI work, read [references/execution.md](references/execution.md) once
and load its tested controls and exact readback probes in the initial setup
call. Reuse them between identity/evidence decisions instead of rebuilding
selectors or returning to the model after each field, click and status read.

### 1. Resolve once (budget: 0–20 seconds)

- Use the official phone search or `search-customers` (queryString) for an exact email, then verify with `get-customer`. Normalize the full phone and deduplicate repeated UUIDs before classifying. Select a unique exact matching record and cache its UUID, name, phone, and email. Do not select a similarly named person.
- Distinct UUIDs sharing that exact phone with compatible names or a small name-spelling variation are **possible same-person duplicate profiles**, not automatically different callers. Reuse their returned names, emails and UUIDs; do not ask for an email already listed as if it were unknown. Apply the registry-selected `xa-admin-account-merge` skill's detection and identity gates within this retained verification request. A shared phone or near-matching spelling alone does not confirm ownership, choose a keeping email or authorize a merge. Retain a prior explicit same-person confirmation; otherwise ask that genuinely missing identity decision with its own listed **Yes—same person**, **No—not the same person**, **I’m not sure** answers. If the keeping email is also unresolved, ask it in the same response as a separate question followed by a blank line and a bullet list of the actual candidate names and emails. Offer a needed name choice separately under the merge skill; selecting an email never answers identity or name questions. Resolve only missing facts, then return to the post-merge check before continuing any outstanding verification or documentation. Unrelated identities remain separate, and draft-only, lookup-only and maintenance limits still apply.
- A retained **Allow + Verified** choice survives the duplicate-profile handoff with the original caller, keeping UUID/email, independent identity/name answers, Alfred case, credential/IDV evidence and completed-action receipts. Use the merge owner's **Admin access readiness** procedure before declaring its Okta transition a login blocker. Once access, merge and contact cleanup are verified, check the survivor first. If verification remains necessary, resume only this case's outstanding steps without another Allow decision or repeating successful actions. A genuine authentication/access blocker does not authorize skipping the merge or claiming completion. Manual completion reported during maintenance does not resume the case.
- Use a customer-detail MCP read only if it supports that resolved identifier and returns the needed agent fields. `get_customer` previously interpreted a customer UUID as a lead token and failed: do not repeat that call with a UUID unless its contract is corrected. `get_customer_profile(full=true)` previously returned a large activity history, not the needed agent fields: do not use it for this lookup.
- First check the exact UUID through the official MCP and a focused Agent Info query for missing fields. Only if a required field is UI-only, open the exact OpsHub customer-detail page in the workflow's separate Chrome window (see browser execution rules); reuse its bound tab on continuation. Read **Customer Info** and **Agent Info** once for MLS ID, license number, and current statuses; cache the returned identifiers. Avoid expanding communications, activity history, or AI summaries to retrieve agent data.

### After a duplicate merge, check whether verification is still needed

A same-person merge can leave the agent fully verified. After confirmed merge
and contact cleanup, before starting or resuming Alfred or a credential search,
read the current **Trust level** and **Agent Info → Verification** on the exact
surviving OpsHub UUID. Match the original full phone and confirmed keeping email.
Reuse the fresh post-cleanup read if sufficient, never the removed profile,
pre-merge snapshot, agent role, merge receipt alone or a chat assertion.

- **Allow + Verified** on that survivor: report **Fixed: already fully verified
  after merge. No further agent verification needed.** Skip the credential
  search, Alfred queue/create/claim/close and new IDV documentation. Do not
  invent a score, ID check, closure, posting receipt or evidence pages. Skip
  steps 2–5 for this unneeded verification. Preserve any independently authorized
  call note and any existing case, prior uncertain action or documentation
  obligation separately; do not mark those done or replay them. In the
  merge-first path the first reliable fully verified result is terminal for
  agent verification, even if it appears during cleanup or a progress update.
  Stop there. No second lookup, final status probe or extra confirmation.
  The usual completion and browser handoff below apply to actual reviews.
- A settled status still requiring verification follows the normal remaining
  steps and decision gates. Missing, contradictory or mismatched identity or
  status evidence stays pending with the exact blocker. Unverified is not
  Verified. A maintenance correction never resumes the original case.

### 2. Prepare the case (budget: 20–50 seconds)

- Open or reuse Alfred User Reviews within that workflow window and refresh once. Check every current queue page for the matching open Requires Verification Review, waiting for each page to finish loading; a temporary zero-result/loading state is not an absent case. Do not create a duplicate just because the first page lacks it.
- If all settled pages have no match, immediately retry the queue lookup once: refresh the queue, return to its first page and check all settled pages again for this same cached customer. Sam reported an intermittent queue-display glitch on November 30, 2026. Reuse any matching review that appears; do not restart customer resolution or credential verification, pause merely to announce that the first pass found nothing, or treat the retry as permission to repeat a write. If the second pass cannot settle, report the concrete queue/access blocker instead of looping.
- Only after the completed repeat lookup still finds no matching open case, and no earlier Create has an unresolved outcome, select **+ New Case**. Search the exact phone or email, select the result matching the cached customer, set **Requires Verification Review**, and select **Create** once. Wait for the dialog to disappear, then reconcile the saved case in the refreshed queue, including its last page. A closed dialog alone is not a creation receipt. If an earlier Create is unconfirmed, use the bounded queue recovery to locate it; if it remains unconfirmed, report that uncertainty without another Create, claim, close or verification decision.
- Select the matching case, choose **Claim and Begin** if unclaimed, and open **Review Case**. Cache its case ID/link. If the link opens a new tab, bind that tab; do not keep clicking the original link. When a popup does not open, navigate to the actual href read from the link.
- Open **View Full Results** and wait for the matching caller’s results to finish loading before reading the identity evidence once. An initial “Unknown Customer”/N/A placeholder is not a settled result. Cache the caller-bound Mitek response and actual phone/email match evidence. For the IDV note, a completed, populated Mitek response matching this caller supports **IDV Passed: Y** and **ID**; settled absent/N/A Mitek information supports **N** and omits ID. Use the exact method and red-flag mapping in [references/post-verification-notes.md](references/post-verification-notes.md), not an older Threat Highlights label. Unreadable or conflicting current evidence remains a documentation blocker; missing Mitek results alone do not negate a matching agent credential result.

### 3. Run the live lookup (budget: 50–80 seconds)

- Use the selected surface's documented bound frame controls for Agent Verification from the start (Agent 360 in Router). Its form and results are inside nested iframes; a blank top-level page-content response is not an empty app. Read the bound frames rather than repeatedly reading the top-level document. Native app accessibility/keyboard control is a foreground fallback only with the operator's permission, not a way to bypass the background-window requirement.
- Populate only cached, current OpsHub identifiers using **LAST NAME**, **FIRST NAME**, **MLS ID**, **LICENSE NUMBER**, **PHONE**, **EMAIL**. Leave unavailable fields blank. Batch the known field fills and one **Search** click in one tool call, followed by a state read.
- Wait for a result state rather than clicking Search again while “querying Snowflake” is shown. Read the matching candidate's tier, score, and identifier matches. A large result count can include weak first-name matches; assess the exact matching candidate, not the total count. Multiple rows for the same agent across MLS sources are not by themselves conflicting identities.
- Matching High confidence · 100 proceeds immediately to closure. Surface an actual live mismatch for review.
- A credential match is not the finished task. Continue to the cached Alfred case and verify closure/statuses; do not stop at a lookup-only summary or require the operator to type “allow” to resume an already-authorized exact match.

### 4. Close and verify (budget: 80–110 seconds)

- Return directly to the cached Alfred case. Select **Close case**, then **Yes** for “Can this user be trusted?” for the supported Allow/Verified outcome. Verify the dialog shows home access **Allow** and agent verification **Verified**. Do not select Deny or More information needed based only on an older denial.
- Enter only **Confirmed and verified** in “Why is this user trustworthy?”, then submit **Close case** once. Verify **Case Closed**; a disabled submit button while saving is not completion and is not a reason to resubmit.
- For a reviewed Deny outcome, use the appropriate denial fields and concise supporting evidence instead of the success wording.
- Read the exact saved OpsHub record once through the official MCP, using the cached page only for a missing UI-only field. Verify the actual saved home-access and agent-verification statuses in Customer Info/Agent Info. Retain the matching caller UUID, case, live confidence/license evidence and actual saved statuses for both notes; do not repeat completed verification.

### 5. Document both notes, then finish

Read [references/post-verification-notes.md](references/post-verification-notes.md) before posting. Authorized end-to-end verification includes both notes by default, with no separate “you can post it” after successful verification when the required call facts are available. Lookup-only, draft-only, leave-unchanged, decision-only and maintenance requests keep their narrower action limits. Accept call details in the original request or later in this retained conversation. Reuse its caller/property, completed verification and independent note receipts; a late appointment summary continues the remaining XA note rather than starting another verification. If call facts are still missing, ask only for that remaining narrative, not known identifiers or a generic checklist. Do not invent scheduling details. Follow the reference’s same-call handoff and uncertainty guards.

Report the verified case outcome in plain text, without Markdown or bullets:
`Case: closed | Home access: [actual HAS] | Agent: [actual status] | Confidence: [observed tier and score]`.
On separate lines report `IDV note:` and `XA note:` with each actual outcome:
posted, already verified, pending or unconfirmed. Keep call details in the note.
Include any concrete blocker or outstanding question separately. If official
MCP evidence was sufficient, a skipped optional browser probe is not a blocker.
Never turn a closure/status receipt into a note-posting receipt or claim
completion based only on a click.

### Browser handoff — leave evidence open

In Router, when UI-only OpsHub evidence is required, use the exact final readback probe after all requested customer work
to durably preserve observed closure/statuses. Leave this workflow's **Agent
Verification page with its populated inputs and existing results** and the
**matching Alfred case / Full Results pages** open in the separate workflow
window, including after verified completion. Do not clear the form, refresh or
rerun Search, replace these pages with a blank form or the queue, or close their
tabs/window unless the operator explicitly asks. An OpsHub page or Alfred alone
is not the requested two-app handoff. Keep the window unfocused unless asked to
show it. Reuse the bound pages; do not reconstruct results just for display.

Use the browser's documented keep-open/deliverable mark when needed to retain
completed requested pages; use its handoff mark for unfinished work. If blocked,
unconfirmed, awaiting review, or explicitly asked to stop at the decision screen,
keep the relevant bound workflow pages open and report the actual page and
concrete remaining step. Never choose or submit a reserved decision. A retention
or foreground-control limitation must be reported accurately; do not claim a
page was brought forward merely because it remains open.
After verified completion, deliver immediately. No help commands, new tool discovery or optional
logging may delay the result; missing confidence telemetry must not be invented.

## Browser execution rules that prevent stalls

- Give one short starting update, then surface only meaningful mismatches, blockers, or delays. Use masked identifiers in chat. If work exceeds 60 seconds, give a brief update about what remains.
- Only when a UI step is needed, start it in a **new, separate background Chrome window**, using the signed-in work profile, and keep OpsHub, Alfred and Agent Verification there. Keep the operator's current window in front: do not activate, raise, or switch its tabs. A new tab or colored tab group in the operator's existing window is not a separate window. Use supported background window creation and bound-page controls; if the available surface requires foreground keyboard/mouse input, report that limitation and ask before taking focus. Do not silently fall back to the operator's window or promise background execution through a foreground-only surface.
- Select the browser once through the shared `browser-navigation` skill: Agent 360 in Router while native worker access remains unverified, supported native Chrome in desktop chats. Verify its documented window controls satisfy the separate-background-window rule before acting; otherwise report the capability gap. Bind the workflow window and its tabs once, then reuse those bindings for fast navigation and continuations of the same verification; do not open another window for every step. List tabs once when needed; do not create duplicates or repeatedly initialize the browser tools.
- Use semantic labels or current accessibility indices scoped to the bound workflow page. Never send app-global keyboard input or reuse numbered controls after a tab/window/focus change; reacquire the intended page and fresh state first, without raising it over the operator's window. Batch deterministic actions on already-observed controls and the resulting state read; do not batch clicks that depend on a new dialog or menu you have not observed.
- Prefer a targeted section or accessibility diff over full HTML/full activity dumps. Do not print tool catalogs or repeated shared tool instructions: discover exact tool names and only the needed schema.
- Use condition-based waits supported by the browser, such as a dialog disappearing, a result heading appearing, or Case Closed becoming visible. No fixed sleeps. Use the loaded `waitFor` helper for a bounded in-page wait: one call replaces a polling loop, and every avoided round trip saves both wall time and a full context re-send. When the page is still loading, wait for that specific transition instead of taking repeated identical full-page snapshots.
- For Alfred's customer selector, verify the scoped input actually changed and the search produced a settled result/options state. A text value alone does not prove the application received its search event. If no options appear, check focus, loading and input delivery, then try one supported alternate input method on the bound control. Do not cycle through the same phone/email/name with repeated blind clicks or key presses. Report an unconfirmed search/input blocker separately from an explicit settled “no matches” response. Preserve the resolved customer and credential match while blocked; do not reopen the account or rerun the lookup just to retry selection.
- If input reports it did not land because the tab is inactive, use a supported non-activating bound-page method or report the background-control limitation; do not steal focus to retry. Check “maybe landed” actions before repeating; a stale immediate read does not prove a failed mutation.
- If an iframe cannot be read by a top-level browser tool, use the selected surface's documented bound frame controls immediately. Foreground-only accessibility remains subject to operator permission. Do not spend several calls proving the top-level content is blank.
- Do not reopen completed stages or reread a verified fact through multiple surfaces. After Case Closed and the refreshed OpsHub statuses are established, continue only the remaining authorized documentation; finish after both notes are verified or a concrete pending/unconfirmed blocker is reported.
- Stay within the authorized verification workflow. Unexpected destructive or unrelated irreversible actions require explicit authorization.

## Operator corrections and source ownership

An operator correction or performance review is not a new live customer task.
Apply a current-output correction without repeating completed actions. Explain
delay or token concerns from the saved trace/context; do not rerun customer
lookups merely to discuss performance. Recommendations alone do not change the
skill.

Save a requested reusable correction in the existing owning passage of this
authoritative skill, or an existing registered agent configuration only when that
agent actually owns the behavior. Read related rules first. Amend superseded
wording instead of adding a conflicting rule. If already covered, apply the
existing rule and cite its exact passage; do not add a duplicate for an execution
failure. Keep customer identifiers and case-specific outcomes out of instructions.
Never create a parallel Skill Router rules file.

Verify saved content and report the exact path. Keep required canonical local
copies consistent through the established source inventory. Conflicting copies,
uncertain ownership or unavailable validation block a verified-save claim; use
Skill Router's direct-source reviewed save flow or report the specific blocker.
Local save and scheduled GitHub publication are separate. Updated instructions
need current context; never replay a merge, case closure, post or other external
action to refresh it.

## Timing and validation

Record elapsed wall time from first lookup to verified final state when executing a real case, using the shared browser timing logger for separate browser/workflow durations, failures and fallback reasons. Do not compare this full workflow time to a single browser block. Aim for the stage budgets above, adjusting for actual network latency. At 90 seconds, complete closure and final checks without optional history exploration. At 120 seconds, if still incomplete, report the concrete delayed stage and continue useful work; do not skip checks or claim success to meet the target.

This is a performance target, not a measured guarantee. Login, unavailable services, nonmatching results, and required operator review can exceed it. Validate future runs with their actual elapsed times; never create or modify an extra live customer case merely to benchmark the skill.
