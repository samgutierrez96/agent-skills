# Account merge browser execution

Read this file once when an actual Admin or OpsHub browser step is needed,
after the entry skill’s identity and contact-choice gates. It is not required
for the first caller/profile clarification. Reuse its exact current contents
through the retained workflow; reload only missing or changed sections.
All authorization, identity, background-window and no-replay guards in SKILL.md
remain in force. Relative script paths below are rooted at the skill package.

## Admin access readiness

Before searching, establish Admin readiness on this workflow's bound unfocused
Admin tab. Do not infer a required login from Okta's “Connecting to…” page or its
generic “Sign in with your account to access Opendoor Admin” heading. The browser
can return before the SSO redirect finishes. Readiness is visible Admin controls;
a credential field, MFA challenge or account chooser is actual operator input.

For Agent 360 load the current `scripts/admin_access.js` once with the other
trusted helpers (allow 10000 output tokens per helper, store as `adminAccessSource`, do
not print). Use the following sequence even when Admin loads immediately.
Its access checks perform read-only DOM observations, waiting up
to ten seconds for a transition. A cross-document redirect can destroy the
original observer; it reads the same selected task tab once and, if still
connecting, makes one replacement-document wait. The access probe never handles credentials,
reads input values, returns OAuth query strings, changes focus or clicks anything.
The one recovery navigation goes only to the known Admin entry point; never
reload/reconstruct an OAuth callback URL or inspect cookies/tokens/private state.

On the original bound, pristine task tab, retain `taskWindow` from the decoded
neutral-window creation reply, including ok, eget_vindue, fokuseret, tabId and
windowId. Verify the Admin navigation returned that same tab. Never substitute
a newly active tab. Agent 360 lists one active tab per Chrome window, not
one per session. Let the helper match the exact task ID and Admin origin;
another window's unrelated active tab is normal. Never count active tabs
across windows, switch to a sibling or close it. An unresolvable second
Admin surface is ambiguous, not proof that the task tab changed. Use this
shape in one orchestration call:

```javascript
const access = eval(load('adminAccessSource'));
const operationId = retainedWorkflowId + ':admin-access';
const recovery = load('adminAccessRecovery') || {operationId, attempted: false};
let outcome;
try {
  const io = access.agent360({tools, guard});
  const options = {operationId, recovery, taskWindow, priorWriteUncertain: false, pristineTaskTab: true,
    identityVerified, mergeAuthorized};
  outcome = await access.ensure({...options, io});
  if (outcome.state === 'ready') outcome = await io.openCustomers(options);
  if (outcome.state === 'search-ready') {
    const request = {...options, purpose:'customers', value:confirmedPrimaryEmail};
    outcome = await io.search(request);
    if (outcome.state === 'inspect-results') {
      outcome = await io.openKeeper(request);
    }
  }
} finally { store('adminAccessRecovery', recovery); }
text(outcome);
```

Those flags require actual evidence: the selected tab belongs to this original
workflow and has no unsaved work, and no merge/contact save or other customer
write has an uncertain outcome. Otherwise reconcile that write first; never use
the flags to manufacture recovery authority. Retain the recovery record across
turns under the original workflow, not a new request ID to obtain another retry.
If the earlier run already restarted Admin for this access attempt, initialize
`attempted: true` from that evidence instead of granting a second restart.

`ready` proves access only. For the initial Customers link on Agent 360,
use `io.openCustomers` above instead of `browser_click`. The pointer path
can time out and fall back to a scripted click with uncertain focus.
The helper checks the session tab and background page, activates only the
unique exposed Customers index anchor once, then verifies the same tab,
the Customers route and a usable Search input with the page still unfocused.
It skips activation on that index. A lost reply or delayed render gets
only a bounded read in this run, not another click or an XA retry. Retain
`customersAttempted` on the same task tab. A new, independently authorized
start after confirmed closure of that tab uses a new verified window binding
and fresh index-navigation state only; preserve SSO recovery, decisions,
receipts and all uncertain-write guards. Never generalize this link-only
action to searching, typing, submitting, warning controls or native Chrome.
Do not apply this startup sequence to an in-progress customer/merge page.

Only `search-ready` proceeds to email search. Only `keeper-open` with the
matching visible email and numeric keepingAdminId proceeds to nav.open and
the full identity checks in this run. Admin can open a single match on its
own. Do not click it again. A navigation result is not identity proof or
a merge, verification or note receipt. If the result is not established,
check the actual state under Search submission below; never repeat Enter.
`authentication-required` pauses for the specific operator authentication step;
`session-timeout`, `sso-transition-did-not-settle`, denial or unreadable state
reports that actual remaining blocker. Ask in the retained Router reply, not
`browser_ask_user` with a short timeout; an expired browser dialog is not a login
response. For a real focus or binding failure, stop before input, keep the
original choices, and report the actual observation, e.g. "Account merge
blocked before submission. The Admin page reported focus before search.
The note remains pending." Only report pending steps that apply. Do not
infer OS window focus from document focus alone or prescribe a manual merge.
Do not ask the XA to repeat the already-selected verification decision,
keeping email or same-person answer. Once the XA explicitly continues after a
real login, recheck access and finish only remaining authorized work against the
same caller/case; never replay completed or uncertain actions. A maintenance
correction or report of manual completion is not a new live continuation.

Provider-free regression: `node scripts/test_admin_access.mjs`. Its synthetic
DOM/transport checks cover delayed readiness, one recovery, real authentication,
denial, cross-document observer loss and original-request/no-replay guards. They
are not proof of live Okta timing or Agent 360 background capability.
Add `--browser` with Playwright on NODE_PATH for intercepted Customers
navigation, delayed readiness, focus, stale binding and no-replay tests.

## Next pair background recovery

After a verified merge, the next distinct duplicate still needs its own
identity and warning review. For that pair, including on an explicit retained
continuation, use `io.openRemaining` below instead of issuing the next
`nav.open` directly. Reload the current trusted helpers on refresh, including
`admin_access.js`; discard cached selection or retry closures. Reconcile
submission history first. No remaining duplicate means no Admin work.

Keep the original access operation ID and neutral-window creation receipt
together with the access recovery object from initial keeper navigation.
Use the actual retained binding, not an active-tab guess. On an older run,
restore a missing navigation cache only from the same workflow's retained
creation receipt, successful keeper lookup and exact verified journal:
`customersTab` and `customersWindow` are the receipt's tabId and windowId,
`keeperQuery` is the confirmed email used for that lookup, `keeperId` is the
verified numeric Admin ID. Preserve the access attempt flag (treat unknown
SSO allowance as spent). Do not reset an outstanding or spent replacement.
Require evidence of no previous window replacement for that remaining pair.
If the prior tab was verifiably closed, use the normal fresh setup once, not
a guessed replacement binding. Missing authority, ambiguous prior attempts,
unresolved results, actual foreground use, unsaved edits or lost ownership
stop before navigation or tab retirement. Never close an operator tab.

Build `navigationOptions` as in Guarded customer-to-Merge navigation with
the remaining pair's stable operation ID and full verified journal. Use the
same access flags as above. Check the documented Agent 360 tools support
separate unfocused creation and exact session-owned tab closure by ID.

```javascript
const io = access.agent360({tools, guard});
const prepared = await io.openRemaining({...accessOptions, nav,
  navigation: navigationOptions,
  checkpoint: binding => store('adminBackgroundBinding', binding)});
```

Store and reuse this binding under the original workflow across replies.
The helper checks the old merge page first. Only a pre-submit
`admin-page-not-in-background` there permits one replacement. Stop input on
the old surface; the page signal alone does not establish desktop focus.
The helper reserves the attempt, creates a separate unfocused blank window,
checks both handles before retiring only the original pristine task tab by
ID, then verifies the new binding and reopens the same keeper via Customers.
Never switch tabs, force focus, dismiss a leave-page prompt, repeat a write,
or create a second replacement for the pair. A reserved but incomplete
attempt is a concrete recovery blocker. Do not ask the XA to move windows.

On `backgroundReplaced`, use the new checkpoint's taskWindow and recovery
for subsequent access and candidate search. Discard old selectors and
prepared/warning objects, not the original caller, decisions or journal.
Use the returned fresh `merge-ready` result for normal candidate targeting
and review immediately. Only `merge-ready` or a verified current
`candidate-selected` proceeds; `already-verified` skips the pair. Stop on
any other result and report the exact step. A single-login approval never
covers another login. Reuse the exact approved group entries below, not
the prior pair's decision. After the last verified pair, leave Admin and
start the connector-first procedure below without another Continue prompt.

## Search submission and same-run recovery

On Agent 360 use the current `io.search` above, not a separate click or
an ad hoc focus test. On the verified keeping record, only if candidate
search is needed and no candidate is selected, reuse the exact retained
pair, journal and the current `merge-ready` preparation from nav.open.
Use the **second profile's own saved contacts** from its verified UUID,
not the caller phone or the keeping profile's contact values. A shared
phone is eligible only if independently present on that second profile.
Do not select by name or infer contact ownership. With no verified contact
for that UUID, resolve just the missing evidence before searching.

```javascript
const duplicate = {uuid: secondProfile.uuid, email: secondProfile.email,
  phone: secondProfile.phone}; // verified values on the removing profile
const search = await io.search({...options, purpose:'candidate',
  keepingAdminId:pair.keepingAdminId, pair, prepared, duplicate,
  journal:retainedJournal});
```

Here io is the admin_access adapter and options are the original access
options including recovery and taskWindow. Do not pass a value or reuse the
index search request. The helper chooses the duplicate's distinct email,
otherwise its own saved phone. Do not use the old callerPhone example
from an earlier turn. A refreshed helper and a fresh verified task window
replace a closed task's navigation state only, never its pair or journal.
Retain recovery in finally as above. Never overwrite another workflow's query.
Do not describe a missing, loading, unverified or changed search field as
no matches. Report the precise blocker and "Account merge blocked before
submission" if still before the irreversible click, with any pending note.

Agent 360 Admin search is keyboard-free. After the original Customers
click and visible form check, `io.search` uses browser_navigate on that same
verified task tab to load the normal UI result page. This is not an API.
It keeps the exact observed path, applies only the encoded query and index
search mode, checks the returned tab and session, and requires fresh result
evidence. No browser_fill, pointer input on Search, keypress, DOM assignment,
scripted submit or focus emulation. Do not print search URLs, raw replies,
customer data or navigation traces. The two Search fields share a placeholder
but have separate forms. The candidate path is available only on the already
verified numeric keeping record, never as a shortcut to that record.
Both routes and the automatic single match are defined in Admin's
`rb/services/web/app/assets/javascripts/admin/routes/customers/index.js` and
`merge.js`, with form selectors in the corresponding Jade templates.

After candidate search, inspect the actual settled list on the same
keeping record with nav.open before selecting a reviewed candidate.
Do not use openKeeper for a candidate search. Inspect existing results instead
of repeating an attempted search. If a response is lost, reconcile only on
the same verified task tab. Stop on binding, focus, authentication, conflict
or unresolved outcome. Preserve the exact stage and reason. Never retry
a customer write. Do not ask the operator to repeat known information.

A supported native browser still uses the visible search input and its
documented Enter control. An acknowledgment alone never proves a result.
On either surface, after the initial bounded result wait (up to 10 seconds), read the current URL, visible
search input value, visible customer-result rows and the scoped **Sort By**
control together. An unchanged Customers URL without the submitted query and
only **New Customer** is an unsubmitted/stalled search, not proof that the
customer is absent. Do not spend the only recovery repeating an ineffective
Enter or ask the XA to open Admin while the following visible recovery is usable.

When the full confirmed email is still in the search field and results have not
settled, inspect the visible `select[ng-model="admin_customers_index.sort_search_by"]`
and its actual options. If **Most Recent Event** is selected and **Most Recent SMS**
is available, select **Most Recent SMS** once through the documented UI control
(Agent 360: `browser_select_option`). If **Most Recent SMS** is selected, use the
observed **Most Recent Event** option instead. This changes only search ordering
and triggers Admin's search through its normal UI; it does not edit a customer.
Do not toggle back, reload, switch browser surfaces, repeat Enter, invoke Angular
handlers, dispatch scripted events or call hidden APIs. If the input is wrong on Agent 360, stop on the changed query. On native Chrome only, correct the input through the documented control before this single recovery.
A missing/ambiguous/disabled control, failed selection or uncertain selection
requires a focused state check; never assume the recovery landed.

After selection, wait up to 10 seconds for settled results and inspect the actual
row containing the exact confirmed email with its numeric Admin href. **New
Customer** (including `/new?mode=search&query=...`) is never a customer result;
a URL query or a successful sort alone is not an identity match. If the keeping
record is verified, continue step 4 in this run with the retained identities,
authorization and posting receipts. Do not stop for another "try again", ask the
XA to repeat confirmed information, or close the task window between recovery
and continuation. If matching results already appeared, skip recovery.

If this one distinct UI recovery is unavailable, fails, or still yields no
verified match after the bounded wait, apply the narrow updated-keeper
exception below only if qualified. Otherwise stop with the observed search/access
blocker and keep the note pending. Distinguish a settled no-match result from a
search that never submitted; report which occurred and the recovery attempted.
Ask for operator intervention only when that specific remaining blocker
requires it. This recovery applies only before a merge submission. It never
authorizes retrying a merge, contact save, Slack send or note post; inspect
uncertain mutations and reuse verified receipts under their existing guards.

### Updated-keeper recovery after saving a new email

For the explicitly selected blank-email recipient in SKILL.md only, use the
MCP addition below before entering Admin. Read the exact UUID's complete
saved contacts first. If already correct, do not edit. Otherwise require
explicit permission for the addition, the completed no-conflict email check
and the verified original caller phone. Preview only the new primary email
and follow the shared approval gate. Only for a genuine pre-submit capability
gap use the scoped Add control and unique form Save once. Do not consolidate
this intermediate state. A fresh exact-UUID saved read must show that email,
the original caller phone, and unchanged unrelated fields. An uncertain Save
permits only read-back. A missing control, actual validation error, another
owner or changed identity is a concrete blocker.

After this verified change (including an XA-reported addition verified by
read-back), a settled no-match for the new address even after Sort By recovery
may reflect index lag. Before **any** merge submission, use the following once
in the same run, on the same bound Customers page. Not for an unsubmitted
search, ambiguous match, unverified email, other caller or access failure.
Use the current trusted navigation helper. Retain the recovery object for the
original operation even on failure. Never reset it on a later reply.

```javascript
const recovery = load('updatedKeeperRecovery') || {operationId, attempted:false};
let located;
try {
  located = await nav.recoverUpdatedKeeper({operationId, keepingUuid, keepingEmail,
    callerPhone, saved, identityVerified, mergeAuthorized, pristineTaskTab,
    priorWriteUncertain, journal:retainedJournal, emailSearch:'settled-no-match',
    recovery, searchPhone, readRecord});
} finally { store('updatedKeeperRecovery', recovery); }
text(located);
```

`saved` is the exact persisted `{uuid,email,phone,freshlyVerified:true}` above.
`searchPhone(phone)` uses the same verified Customers results route with the
original verified number once on Agent 360, or native Chrome's search control.
This is the separate, qualified updated-keeper exception only. Return
`{settled,query,rows:[{phone,href,email,uuid}]}` from the submitted search and
all matching rows, with the actual numeric customer links and optional fields
only when displayed. Never claim settlement on loading, truncation, stale
results or an input value alone. `readRecord(row)` opens only that unique
observed row and reads `{adminId,uuid,email,phone}` from the settled detail.
Do not use a phone hit alone to authorize anything. Only `keeper-verified`
continues directly to step 4 using that numeric ID, still checking the exact
UUID and email. No further searches on failure. Retain the original posting
intent and any already verified save.

## After-search UI fast path

Use these selectors observed in the October 22 run as starting points, validating them against the current page. Rediscover only if absent, ambiguous, or changed. Keep the Customers-first search sequence above unchanged.

- **Admin navigation:** for an already-retained exact pair on Agent 360, use `scripts/admin_merge_navigation.js` below rather than improvising selectors and separate click/wait calls. It groups the current customer page → visible Links/menu controls → Merge → focused candidate list in one orchestration, with a shared ten-second readiness ceiling that returns early. A customer can open directly on `/links`; skip Links in that state and all navigation on a ready merge page. Hidden target markup is never a click target: open the visible `button[uib-tooltip="Switch tabs"]` once for the required target and wait for that target itself. Links can close the menu; resolve Merge visibility again without toggling an already-visible target. Other supported surfaces and newly discovered candidates retain the same state-based rules and review boundaries.
- **Collapsed details and hidden matches:** if Switch tabs and the intended link are both hidden, allow a short readiness wait (up to 3 seconds). In the October 26 run, `info_outline` was the visible details control while navigation was collapsed; the generic `button[ng-click="$emit($ctrl.eventName)"]` matched a hidden button and failed. Inspect only that control and its surrounding customer header. If a unique visible details toggle is identified there, open it once, then wait for visible navigation. Never click the generic `$emit` selector or an unrelated info button. If the control cannot be identified safely, report that specific blocker.
- **Visible target selection:** inspect all matches with `querySelectorAll` and select the unique visible, enabled match in the current customer pane. Check dimensions and computed visibility; do not assume `querySelector` returns the visible match. If duplicate hidden markup precedes the visible element, use a documented locator scoped to the verified visible element; native evaluation must not mutate the DOM. Do not force-click hidden elements. Re-query after each navigation change; stale element references and mere DOM existence are not readiness checks.
- **Bounded menu recovery:** if the intended target remains hidden after opening the menu, read its state once and allow one recovery based on that evidence. Stop and report a navigation blocker if it still fails. Do not cycle through Switch tabs → Links → Switch tabs repeatedly. Never wait for the merge form after a rejected Merge-link click; repair navigation first.
- **Candidate selection is the next action:** when the keeping customer and a qualifying candidate are already visible, use the helper's `select` in the same guarded orchestration call as the fresh target read. Pass the reviewed candidate descriptor unchanged; it re-resolves a unique matching label/href and uses its current observed plain-CSS selector. Never invent `a.media:text(...)`, retype a structural path, select by list order, or wait for a Merge button before selecting the candidate; selection reveals it. Read the selected customer’s full identity and warning-button state together, then reuse that `selected` result for `runner.review` without another link/HTML inventory. A brief heading-before-fields render settles in the original read-only observation, not another model recovery. If a missing surname or Agent label is the only new information, proceed under the qualification rule above without another user question. A true placeholder without independent compatible identity or verified matching phone can remain in the sidebar; missing email alone is never a reason to skip a named matching-phone candidate.
- **Merge-page readiness:** wait for `input[ng-model="customer_merge.query"]`, not a guessed heading. Read the keeping identity and candidate once; select the exact qualifying candidate, then inspect its full identity and visible `button[ng-click="customer_merge.warned = true"]`. Review the irreversible warning and exact final `button[ng-click="customer_merge.merge()"]`; if already at that warning, do not repeat the first button. Capture the pair-bound pre-submit observation described below, submit once, and immediately read the result in that guarded call. Stop waiting as soon as the toast or settled cleared-panel transition proves completion. Only a still-loading or ambiguous result gets a readiness wait, up to 10 seconds, followed by one focused result read; exact-account recovery is reserved for a result that remains ambiguous. Neither a warning, background timeout nor a retained sidebar entry authorizes another merge. Preserve identity and irreversible-warning review boundaries; no extra discovery after review.
- **OpsHub editor fallback only:** Admin verification returns to MCP. Only for the entry skill's established UI-only gap, navigate once to the retained OpsHub customer UUID. Use the read-only probe in `scripts/contact_editor_probe.js` below to resolve the unique visible, enabled **Customer Info → Edit**, not Agent Info's Edit. If the editor is already open, read the full contacts without clicking again. Do not target Edit by styling classes (including `button[class*="hover:bg-[var(--hover-bg)]"]`): the saved trace repeated that ineffective selector, while a text-targeted Edit opened the editor despite the same background-timeout warning. Do not infer OpsHub is broken from that warning. Only use visible Details if Customer Info is actually collapsed. Group ready-state resolution → one documented click → input-ready check → full contact read in one guarded orchestration call. Read every `input[name^="emails."]` and `input[name^="phones."]` with its value, primary state and associated remove control; observed controls are `button[title="Remove email"]`, `button[title="Remove phone"]` and `button[aria-pressed]`. Do not probe an empty dialog or dump the full page.
- Remove only the inspected non-primary contacts using their current rows, highest indexes first to handle renumbering; re-query after each removal. Execute those known removals sequentially in one orchestration call, stopping on failure. Read the desired full lists once and save once, then use one fresh authoritative saved-list read; reopen the editor only if that is the supported way to expose all persisted contacts. Do not separately inspect the saved page and then repeat the same verification in the editor. After this check, keep the unchanged verification editor open for connector posting when possible; if UI posting requires it closed, use the observed Cancel once with no unsaved changes, without another contact probe. Read back the created note once; do not reopen contacts after posting.

### Guarded customer-to-Merge navigation

The candidate-pane probe anchors on Admin's unique visible merge-search control
and its nearest bounded candidate container, never the wording or spelling of
the sidebar heading. The container cannot include either customer identity form.
Partial rendering settles within the existing read-only readiness wait, then
continues this same attempt without another operator retry. Multiple search
controls, an unbounded pane, changed keeper identity or a different selected
UUID still block. Never bypass those checks or retry a merge to recover a
navigation failure. Tests use isolated synthetic pages, not live cases.

Load the current `scripts/admin_merge_navigation.js`, `scripts/merge_actions.js`,
`scripts/merge_result_probe.js` and shared guard together in the first necessary
setup call, without printing their source or a tool catalog. Keep their source
strings in runtime storage; evaluate locally on reuse instead of rereading or
regenerating browser plumbing. Establish the workflow's separate unfocused task
window first. On Agent 360 the helper activates only the rechecked visible Switch tabs,
Links, Merge navigation and reviewed candidate controls without pointer
input. A changed route, covered or ambiguous target or focused document
blocks further input. Never extend those activations to warning or submit
controls. Only the separate reviewed runner reveals the non-submitting warning
button after pair validation. It verifies the specific warning-only control,
then reads the consequences without submitting. The irreversible confirmation
alone uses the documented click tool after fresh review and checkpointing. No scripted submission, guessed URL or native DOM action.

Open the verified result link before calling `nav.open`, not from the search
list. The same numeric customer can land on `/viewing-appointments` as well as
the customer root, `/data`, `/links` or `/merge`. Use the helper's initial
read to check that landing and proceed through visible controls in the same
call. Do not add a narrower route check or manually toggle the menu first.

After opening the verified keeping record, or on an explicit continuation
blocked before submission, use the current helper on the original verified
task tab. A closed menu is an initial state, not a request for manual help.
Discard stale adapter closures and cached blocked navigation results, not the
original request, identities, answers, journal or receipts. On a source refresh,
reload these trusted helpers first. Reconcile any uncertain writes before
navigation. Never infer non-submission from a closed tab or an absent journal.

In each orchestration cell bind the host's original `tools` directly at top level
as below. Do not generate a timing proxy, destructure a local variable named
`tools`, or evaluate a saved wrapper that can dispatch back into itself. Use
`bound.counts.calls` for this block and time the block externally. Rebuild
the binding for selection and reviewed actions as needed, not the decisions.
Use the exact retained pair and the reconciled journal. If no journal was
created, initialize an empty one only when the original action history
establishes that no submission was attempted, including a verified failure
before the first navigation click. Pass `knownAgentUuids` on every binding:
the exact UUIDs of the pair already identified as agents in retained evidence,
including isAgent true. Use [] only if none are known. This prevents an entire
late Agent section from looking like a non-agent. Keep the journal's pair
unchanged. For a known agent keeper and a qualified non-agent duplicate,
also pass `nonAgentDuplicate` on every binding, including review, submission
and fresh continuations. Reuse the retained `data.customerService.get.customer`
for that removing UUID with explicit `isAgent: false`, only the verified
caller number and complete secondary lists. It may have blank names and
no email, or both names and one primary email on an established same-person
pair. The older `phoneOnlyDuplicate` option is for unnamed phone-only
records only. Never pass both. Omit this option for other pairs. Do not
infer a role from a candidate label or a missing Agent section.

```javascript
const nav = eval(load('adminNavigationSource'));
const runner = eval(load('mergeActionsSource'));
const guard = eval(load('agent360GuardSource'));
const bound = nav.bindAgent360(tools, {guard, runner, knownAgentUuids,
  nonAgentDuplicate, // retained qualifying customer object, otherwise undefined
  mergeProbeSource: load('mergeProbeSource')});
const navigationOptions = {operationId: retainedNavigationRequestId, pair,
  keepingEmail: confirmedPrimaryEmail, identityVerified: true,
  mergeAuthorized: true, pristineTaskTab: true, priorWriteUncertain: false,
  journal: retainedJournal, io: bound.navigation}; // reconciled array, never {}
// First pair only. For a remaining pair use Next pair background recovery.
const prepared = await nav.open(navigationOptions);
store('adminNavigation', prepared);
text(prepared);
```

If a legacy wrapper failed before its first click, use the fresh direct
binding once in this run with those same gates. `navigation-initial-read-failed`
means this invocation could not inspect the page before clicking; it does not
prove a menu click failed. If direct inspection fails, report the read/access
blocker. Do not request that the XA operate the task window. A hard or uncertain
click is not an initial-read failure and never authorizes a replay.

The flags require the original workflow's actual verified facts and authority,
not a new approval or assumed clean tab. Reuse the original submission journal
and reconcile uncertain actions before navigating; never substitute an empty
journal on recovery. A verified pair returns `already-verified` with no browser
work. `candidate-selected` reuses its full selected identity observation without
clicking again. `merge-ready` carries only the current candidate descriptors,
not an identity/merge decision. Qualify under SKILL.md; do not choose between
identical rows by position or use a caller-supplied selector. Once a descriptor
is reviewed (already-retained qualification can continue in the same call):

```javascript
const selection = await nav.select({...navigationOptions,
  prepared, candidate: reviewedCandidateDescriptor});
if (selection.state === 'candidate-selected') store('mergeSelected', selection.selected);
text(selection);
```

On a blocked result stop this sequence and report its reason and any
`agentIssues` directly. Do not store an absent selection, use a stale one
or repeat a timed-out read. Inspect a successful `selection.selected`'s
full exact pair before warning review. Use the
bound choice path below or staged review before submission. Neither gate is
skipped by navigation or earlier same-person confirmation. The helper freshly
checks the original route, keeper email/UUID and candidate descriptor; stale,
ambiguous or changed targets stop before further action. A hard click failure
starts no destination wait or dependent click. A `maybe_landed` reply permits
only its read-only postcondition; no click is repeated. Keep its concrete blocker
pending rather than issuing manual selector variants or asking again for known
identity. A genuinely new candidate, collapsed header or unavailable control
uses only the focused inspection/recovery above, never a hidden click or guessed
identity. This helper's `writeAttempted: false` refers to customer writes: it can
change the inspected page/tab selection, never the saved customer.

Run `node scripts/test_admin_merge_navigation.mjs` with the existing Playwright
dependency on `NODE_PATH`. Intercepted synthetic pages cover ready/hidden/delayed
navigation, stale/ambiguous candidates, hard/uncertain click replies and retained
receipts. They assert bounded tool counts and no warning/submission clicks;
they do not establish a live end-to-end duration or authorize a customer run.

## Pair-bound completion, then ambiguous-result recovery

Load `scripts/merge_result_probe.js` and `scripts/merge_actions.js` once alongside
the shared guard in the first necessary setup call; keep their trusted source
in runtime storage without printing it. The probe is read-only; the runner
groups documented UI actions within each reviewed decision boundary. Evaluate
the trusted runner expression and use
`const io = bound.actions` from the direct binding above, with the retained exact
`pair = {keepingAdminId, keepingUuid, duplicateUuid}`.

Reuse `selection.selected` from `nav.select` or the already-selected result
of `nav.open`. Only if a successful selection lacked that observation, obtain
`io.read({...pair, includeIdentity: true})` in the same orchestration call.
It returns scoped identity UUIDs/input values, unique observed plain-CSS controls
and state. Review those identities under the entry skill, not more ancestors or
page dumps; pass its observed CSS selector unchanged instead of composing a new
text selector.

**Retained Merge and post note choice:** use this path instead of splitting
the standard warning review across turns. Bind the explicit original choice
to this operation ID, exact ordered pair and verified caller UUID once the
pair is resolved. Keep it across a pre-submit resume. Do not infer a choice
from the current screen, a phone match, a note-only selection or a warning.
Use only after verifying the original caller, keeper, removing profile,
scope and prior outcomes. Reconcile submitted or uncertain pairs separately;
never reset the journal to enter this path.

```javascript
// retainedChoice: {action:'merge-and-post', operationId, pair, callerUuid}
const outcome = await runner.reviewAndContinue({
  operationId: retainedPairRequestId, pair, selected, choice: retainedChoice,
  identityVerified: true, mergeAuthorized: true, priorOutcomeReconciled: true,
  io, journal: retainedJournal, checkpoint: entries => store('adminMergeJournal', entries)
});
store('adminMergeOutcome', outcome);
text(outcome);
```

Only the exact scoped standard qualification notice and ordinary confirmation
take the combined path. It rechecks the unchanged pair and warning and saves
intent before the one final click. A verified, rejected or unconfirmed result has
already reached submission: use the result handling below, never submit it
again. A returned `confirmation-ready` is instead a non-submitting review:
inspect that result as `reviewed` under the separate warning rules below.
A blocked result preserves the concrete blocker and all existing receipts.

**Other authorized merges:** call
`runner.review({operationId, pair, selected, identityVerified: true,
mergeAuthorized: true, io})` using that inspected `selected` result and flags
from the original completed gates. This rechecks the identities, opens the warning
once if needed, and returns `confirmation-ready` with `before.warningText`
and `nextStep`. Keep the whole result, not just the raw alert text.
It never submits. Review the returned irreversible/login consequences before
the next phase; an already-open final warning skips the first Merge button.

In both review paths the helper may center the first Merge button once
when clipped by the background window or a scroll pane. Scrolling does not
click. The helper rechecks the exact pair, contacts, warning control, route,
background state and unobstructed center before revealing the warning.
Do not scroll or click manually to work around a stop. Report a covered,
unavailable, changed or still off-screen button as blocked before submission,
not an Admin rejection. Preserve the selected pair and prior receipts.
This recovery never applies to the final confirmation or a prior submission.

The runner compares each card to itself. For an Agent pair the helper waits
inside the bounded observation for each displayed Agent Verification Status
to settle, including property-only field updates. Only the current helper may
classify one explicitly blank Material status as `agentStatus: ""`:
the enabled labelled display and backing input agree, the same card's MLS ID
and license number are present, enabled and empty, and the pair stays stable.
The other status must be populated unless the blank is on the known agent
keeper and the bound non-agent has no Agent section. The same full phone
must appear on both exact cards. The removing card must show its own saved
email if named, no email if phone-only, and no competing contact. This
only resolves field readiness, never ownership or consent to disable a login.
Recheck through the same staged helper at warning review
and submission. Never convert null, a missing control, timeout or an empty
selector result into a settled blank. On a later authorized continuation
after this pre-submit blocker, reload current helpers, retain the original
pair and choices, reconcile the journal and inspect the same pair again.
Do not repeat a submitted action or treat a blank as verified. Inspect the settled cards
in this same run. A populated status on one card need not equal the other
card's status. Neither status authorizes an action. A status that changes on
the **same** card after inspection is different: keep the exact comparison,
reinspect only before submission, and review any new evidence and warning.
An `agent-role-conflict` means the removing profile was identified as a
non-agent but has Agent evidence. Stop and reconcile that discrepancy.
An unsettled field after the bounded wait is `agent-details-not-ready`, not
evidence of conflicting licenses. Use the returned `agentIssues` by card.
Disabled controls indicate validation may still be in progress, not proof
of a saved blank. Distinguish incomplete fields, a display mismatch and
nonempty credential fields from a status that did not settle. Do not repeat
the wait or run a page-wide label search. Never skip the controlled warning, treat
loss of credentials or a separate login as routine, or retry a final click.
During initial review it allows a
blank labelled Home Access Status to populate (including Allow) and one
additional rendering of the same full phone or exact email on that card.
Keep the returned full snapshot. Different
statuses across the two profiles are not an Admin rejection. Do not probe
ancestors or pause for those labels. If `selected-pair-changed` remains before
any click, inspect the same bound selection once. Only an unchanged exact pair
with the same identity and contacts and explained display-only differences can
resume review in this run. Never rebaseline changed facts, an action restriction
or a changed final warning. The last pre-submit comparison remains exact.

For `nextStep: "review-standard-notice-then-submit-once"`, the current probe
matched the standard qualification notice on the expected card and the normal
irreversible confirmation without another alert. Follow **Final Admin warning
review** in SKILL.md now, then use the submit phase below under the original
authority. This does not set `warningReviewed`, grant permission, submit or
establish completion. A changed classification on the final read stops the
click even if the visible words are unchanged. For `review-warning`, inspect
all consequences as usual; never treat it as clearance for an unknown loss.

### Employee directory check

After the keeper and same-person duplicates are confirmed, before building
the login list, use the current merge_actions.js locally. No browser setup
is needed for this read. Use only Glean Employee Search on the duplicate's
exact primary work email. No broad content search, alternate spellings,
phone/name guesses, directory scans or search for the keeper. Bind its
documented tool once and return its unmodified result:

```javascript
const result = await runner.directoryExclusion({
  requestId, operationId, keeper, candidate, keepingEmail,
  keeperVerified, duplicateVerified, mergeAuthorized, priorWriteUncertain,
  journal:retainedJournal, lookup: query => tools.mcp__codex_apps__glean_glean_opendoor_employee_search({
    _user_goal:operatorRequest, query
  })
});
```

Use the current host's documented equivalent Glean employee search if
the binding name differs. Use the actual original XA request for the goal.
Use fresh verified customer objects, original request and pair IDs, and
real authorization flags. Cache one successful exact-address result per
unchanged request. For a never-submitted pair only `excluded` narrows the
worklist. For a previously rejected pair first recover the matching journal
below. Pass the rejected operationId, callerPhone and matching after result
as well; only `scoped` permits continuing with that active journal and its
excludedEntry retained. A miss alone never settles any prior submission.
Keep the returned exclusion
with the original caller and verified contacts across replies. Pass the
array as `exclusions`, with requestId and keepingEmail, through navigation,
selection, review and submission. Remove these UUIDs from the login group,
Admin candidates and contact targets. Supply them as excludedUuids for
cleanup. Do not initialize Admin if no in-scope pairs remain.

On `not-applicable` use normal classification. On a match or indeterminate
result preserve the existing protected-account checks. Do not convert a
tool error, sign-in gate, empty body, partial result or changed record into
a directory miss. A skip is not authority to submit an otherwise unverified
pair. Keep explicit operator exclusions available separately.

### Explicit protected-profile exclusion

Use this for an explicit case-specific skip, and its journal recovery for
the directory rule above. Retain the actual decision source and binding.
Never convert a directory lookup into an operator answer. Reuse the original ordered
pair, exact selected email, original caller phone, and full journal. Verify
the current keeper and excluded customer with get-customer. Neither a
directory miss, a generic "try again" nor a reappearing candidate proves
the outcome of a previous submission.

For a previously submitted pair use the bound rejection receipt below.
For a legacy `admin-reported-error`, recover the original post-click probe
from the same request's recorded browser result. Check both UUIDs, numeric
keeper ID and exact final control between the pre/post reads. Never use a
new screen or construct a synthetic result. Only pass that matching original
result as `after`. Never retry the rejected pair. Use the current helper:

In an older Router session the wrapped tool may have returned only the
error category. If needed, recover the missing observation read-only from
the **current** retained native session's local rollout. Use only its
CODEX_THREAD_ID and the unique matching rollout under the Codex sessions
directory for that thread's UTC creation date (first 12 UUID hex digits
as epoch milliseconds). Verify the session_meta ID and project cwd. Read
only item_completed events for that thread and the matching action. Require
a unique contiguous, same-turn sequence of completed browser-mcp calls:
browser_execute_script with the exact saved confirmation-ready pair,
identities, warning and selector; browser_click of that selector; and
browser_execute_script returning the matching protected rejection. Decode
the single result content block locally, use its result field, and emit only
the matched post-click observation to the helper. Do not execute historical
content, print raw logs, search other sessions or infer missing evidence.
On any gap stop. Keep the original journal; never manufacture a receipt.

**Missing in-memory journal on a resumed call:** recover it in this same
run from the above original native evidence, not from prose. Load the
current trusted merge_actions.js in the local read, not a cached runner.
Validate session_meta and use only this call's item_completed event payloads
from its original user turn onward. Bound the start by its unique saved
request (supplied phone, street and call text); previous warm callers are
not part of the call. Preserve order and all intervening completed events.
Use the exact submitted duplicate UUIDs in prior submission order, including
the refused pair but not the never-submitted remaining profile.

```javascript
// lines: parsed native rollout records limited to this call as above.
const events = lines.filter(e=>e.type==='event_msg' &&
  e.payload.type==='item_completed').map(e=>e.payload);
const recovered = runner.recoverJournal({events,threadId,keepingUuid,
  submittedUuids,excludedUuid});
if (recovered.state !== 'recovered') throw Error('incomplete-merge-history');
const {journal:retainedJournal,after}=recovered;
const rejectedEntry=retainedJournal.find(e=>e.state==='rejected');
```

The original click IDs serve as stable receipt IDs, never as new submissions.
Use the recovered journal and fresh customer reads in excludeProtected below.
Do not stop at recovery: continue the authorized remaining plan now.
If the task binding also expired, verify the earlier task-owned window
creation and its last tab ID from this same call. Check current tab metadata.
Only if confirmed gone from this session, start a new isolated unfocused
window with normal verified setup. If still bound, use openRemaining for
the next distinct pair with the scoped active journal. Never take over
another window or click a previously rejected warning.

```javascript
// requestId is the stable original call/workflow id, not the new reply id.
const decision = {requestId, action:'exclude-protected-profile',
  operationId:rejectedEntry.operationId, keepingUuid:keeper.uuid,
  duplicateUuid:excluded.uuid, keepingEmail, excludedEmail};
const scoped = runner.excludeProtected({requestId,decision,keeper,excluded,
  callerPhone,keepingEmail,journal:retainedJournal,after});
```

Only `scoped.state === 'scoped'` permits moving to remaining work. Preserve
the original journal including the rejected entry. Keep the returned
exclusion and excludedEntry separately from the active journal. Use
`scoped.journal` for navigation, candidate search and submission. Checkpoint
that active journal alongside the exclusion; never recreate it from the old
snapshot after another action. Pass `requestId, keepingEmail, exclusion:
scoped.exclusion` to review and submit. Check scope again before candidate
selection. Use only remaining authorized UUIDs and their own operation IDs.
Do not select a completed or excluded candidate. A stale rejected warning
is not the next pair. Use the verified keeper in a fresh separate unfocused
task window if the old task was closed; otherwise follow Next pair background
recovery. Verify each in-scope result and use steps 6–8; never edit the
excluded customer. If nothing was ever submitted for the excluded account,
keep the explicit exclusion separately, with the full original journal and
all prior-outcome checks; do not invent a rejection.

### Bound login decisions

Before starting a multi-profile merge, inspect any candidate with an
@opendoor.com primary email first. If a warning says Admin would disable
that address, stop on `protected-opendoor-login` before even asking about
login loss. Never infer protection solely from an unrelated secondary address.
For an earlier submission, the exact pair-bound Admin error "Cannot delete
human with opendoor.com email" is a protected-login rejection. Use the
original matching post-click error, not a paraphrase, a second search hit
or a missing success toast. For saved submissions with the original action
evidence, verify the retained request, ordered pair and exact final click
between the two observations. Use the pure read-only classifier
`runner.protectedRejection(after, pair, before)` on those observations.
Never submit to classify a prior action. Only a match or a bound rejection
receipt means `rejected`. A pre-submit warning is `blocked`, not an attempted
write; incomplete or mixed evidence stays `unconfirmed`. Neither proves
completion. A `prior-merge-rejected` stop needs no duplicate login approval,
polling or retry. Report the refusal and keep dependent work pending
unless the exact profile has a validated exclusion as described above.
Retain the blocked journal entry even if the
toast disappears. Do not reselect, resubmit, or infer completion from a
later blank screen. For other ambiguous outcomes use read-only recovery
below, without offering a direction change.

For a pre-submit protected warning or an exact rejection, retain the
selected keeper. Even a saved earlier suggestion to review the opposite
direction is not a pending decision. Verify the two exact UUIDs, caller
and known contacts before reporting what is still separate. Do not
offer a switch. Only on an independent XA request to review a different
direction, explain it without making changes. Check agent roles and known
qualifications; do not promise transfer or alter credentials. Do not send
the original approval, switch profiles in the saved call, clear a journal,
or reuse a pair operation ID to try the other direction. A changed keeper
needs a separately authorized plan tied to this request, both UUIDs and
fresh warning review. A new plan must retain prior receipts and exclude
already completed pairs. No new action on ambiguous or conflicting evidence.

For the entry skill's **explicit group decision**, freeze this record with
the original request, caller, operator, comparison and answer. Keep the
same unique operation IDs across replies and fresh sessions:

```javascript
// Only after an informed affirmative answer covering these exact rows.
const loginGroupApproval = {approved:true, samePersonConfirmed:true,
  requestId, keepingUuid, keepingEmail,
  removals: reviewedLoginRows.map(({operationId, duplicateUuid, email}) =>
    ({operationId, duplicateUuid, email}))};
```

Include only confirmed same-person duplicates with distinct disclosed
primary logins at risk. Do not construct a new list from later suggestions.
Before each submit, reconcile the saved request, operator, selected keeper,
current primary emails, exact identity, group answer and journal. Pass the
original group, request ID and independently verified keeping email to
`submit`. The runner checks the actual standard Admin warning against the
listed duplicate UUID, operation and exact login. Keep the original group
intact as pairs finish. A newly exposed login, new consequence or changed
target is not covered. Never downgrade a group mismatch into an automatic
single-pair approval. Without a login consequence use the normal review.

For a single warning outside a group, separately retain the operator's
explicit decision about loss of that exact login. Bind it to the original
operation ID, keeping and duplicate UUIDs, and verbatim reviewed warning.
For a matching approval only, set `loginLossApproval` to the retained
`{approved:true, operationId, keepingUuid, duplicateUuid, warningText}`.
Otherwise leave it undefined. A contact selection, ordinary merge approval
or “proceed” without the login consequence is not this decision. On return,
reuse the inspected pair and warning only if still current. Changed evidence
requires renewed review, never transfer an approval to another warning.

Once reviewed, execute the final phase in one orchestration call:

```javascript
const journal = retainedJournal;
// Supply only the applicable retained decision; neither for ordinary merges.
const loginLossApproval = load('approvedLoginLoss') || undefined;
const outcome = await runner.submit({operationId: retainedPairRequestId, pair,
  reviewed, warningReviewed: true, identityVerified: true, mergeAuthorized: true,
  ...(retainedGroup ? {loginGroupApproval:retainedGroup, requestId, keepingEmail}
                     : {loginLossApproval}),
  io, journal, checkpoint: entries => store('adminMergeJournal', entries)});
store('adminMergeOutcome', outcome);
text(outcome);
```

`reviewed` is that operation's exact review result. The runner freshly checks
the identities and unchanged warning, checkpoints the pair before the final
click, submits once, then reads its bound result. Its single read-only DOM
observer resolves immediately when ready, with a ten-second rendering ceiling;
no sleeps or repeated tool/model polls. Real merge/permission errors, changed
identities/targets or changed review text stop dependent work. The normal
qualification `will be deleted/kept` notices are not failures. The probe separately
returns `profileWarnings` for the exact pre-existing MLS-agent lookup validation
inside an inspected keeping/removing profile; that embedded form warning is not
a merge rejection and does not require editing unrelated agent/MLS fields.
Continue the reviewed merge when the exact pair and controls are ready. The same
message outside those profiles, any explicit error toast, unknown/mixed rejection
text, or a warning newly appearing after submission remains blocking. Do not
claim Admin rejected a merge that was never submitted.
A lost click response or repeated/concurrent call
reconciles only the recorded submission; a verified receipt skips further reads.

Retain the serializable journal and receipts in the original workflow context.
Runtime storage is not crash-durable and does not replace Router's existing
request/receipt guards. A fresh recovery reuses recorded action evidence, never
an empty journal to retry an uncertain merge. No intervening search, selection or
navigation may stand in for this pair's result. `verified` requires a new
success toast or the inspected pair + final warning clearing on the same ready
keeping account, not a sidebar entry, green checkmark or click acknowledgement.

Retain the pair IDs and returned evidence with completed-action receipts in the
original workflow, exclude that pair from remaining work, and move directly to
the next genuinely distinct candidate or OpsHub cleanup. The read-only probe
performs no action and never returns merge-retry authority. If already verified,
reuse the receipt without rerunning the probe. A retained sidebar suggestion is
not a new unmerged candidate and must not trigger reselection of that pair.
An empty old profile or missing association on an unrelated/initial page is not
this captured transition: missing before/after evidence takes the recovery below.

Regressions: `node scripts/test_merge_result_probe.mjs` and
`node scripts/test_merge_actions.mjs` use intercepted synthetic
pages in a new isolated headless browser. They cover toast-free completion with
a retained sidebar entry, a new/stale toast, loading, warning/error states,
missing pre-submit evidence and mismatched keeping/duplicate IDs. Like the
contact-editor regression, they require the existing Playwright dependency on
`NODE_PATH`; they never attach to working Chrome or exercise a live merge.

A confirmation that remains visible is a state to inspect, not by itself a
blocker or permission to click Merge again. Reuse any completed-merge receipt
already captured for this exact keeping/duplicate pair; a generic selected-record
checkmark is not that receipt.

If the focused post-submit read and bounded wait show only the old warning or
otherwise ambiguous UI, use one read-only recovery in the workflow's background
window. Open the retained exact duplicate profile link and inspect its resolved
account identity alongside the retained keeping account. Use observed links or
documented profile reads, not guessed routes, hidden state or merge APIs. A
duplicate that now redirects/resolves to the exact surviving account, or an
explicit merged-into relationship naming that survivor, establishes completion.
Matching names, email or phone on still-distinct accounts do not. This navigation
is not a merge retry or a refresh loop.

On the pair-bound cleared-panel transition, a merge-specific success receipt,
or that exact-account resolution,
retain the evidence and immediately continue OpsHub cleanup, full-contact
verification and the original authorized task. Do not seek another approval,
wait for a confirmation/sidebar entry to vanish, or revisit Admin after success.
If the duplicate remains distinct without a completed-merge receipt, or the
supported read is unavailable, preserve the uncertain submission without
resubmitting it. Report the exact unresolved state or failed read and recovery
attempted, not merely “Admin still showed the confirmation.” No completion
evidence means no dependent contact save or posting.

## Connector-first contact-only update

For explicitly requested repeated-number-only cleanup, prefer this supported
operation with valid or unknown names; no browser is needed when complete saved contact evidence and the
operation are already available. Load this section, the planner and the tested
`scripts/contact_cleanup.js` runner only,
not the Admin/browser procedures. Call `planRepeatedPhone({customer,
customerUuid, callerPhone, identityVerified, cleanupAuthorized, contactsComplete,
accountConflict: false})` under the entry skill's narrow gates. It removes only
non-primary copies of the verified primary caller number and preserves all email
and distinct-phone entries and primary states; no keeping-email answer is needed.
Same-number primary/secondary fields alone never qualify a routine post for this
path, a completeness/type read or browser setup. The runner additionally requires
`repeatedPhoneCleanupRequested: true` from the original explicit XA request;
general posting/cleanup authority is insufficient. Use the returned `ready`
request once and one complete persisted read with `verify`; `noop` skips the
write and second read and is not a cleanup receipt. A conflict or ambiguous/missing target returns
`blocked`, never broader cleanup. Preserve draft-only and uncertain-write guards.

The broader `plan` path below is for authorized consolidation to confirmed sole
contacts, not repeated-number-only cleanup.

### Grouped cleanup

For a single caller with multiple in-scope edits, start here before showing
any cleanup question. Use the current contact_cleanup.js and
contact_update_plan.js. Bind query, describe and mutate to the official
connector as below. Confirm all applicable mergers and the selected
survivor first. Keep one stable original requestId, operatorId, keeperUuid,
callerPhone, unique batchId for this preview version, and excludedUuids
(empty array if none). Use these fields in options with the planner, tools,
verified identityVerified, detectionComplete, requiredMergesVerified and
cleanupAuthorized gates, accountConflict:false and priorWriteUncertain:false
only when established.

Set options.targets to the complete ordered list. Each target has its own
stable operationId, customerUuid, identityVerified and cleanupAuthorized.
Reuse currentProfile only when fresh. If only wrong-phone edits remain,
omit the keeper from targets only with keeperAlreadyVerified:true and
fresh verified caller evidence. Otherwise put the keeper first, mode
`consolidate`, primaryEmail and any confirmed name options. For other
verified people use `misassigned-phone`, misassignmentConfirmed:true and
replacementPhone only when a primary needs replacing and the alternative
was resolved. Never consolidate another person's emails or remove a sole
phone. Excluded, ambiguous or shared contacts are not cleanup candidates.

1. Call `await cleanup.prepareBatch(options)`. It builds and previews a
   separate exact update per changed UUID without submitting any. Resolve
   blockers first. For `not-needed` continue without approval. For
   `approval-required`, retain the entire returned batch, including before
   snapshots, variables and raw previews. Show all non-null reviews in one
   complete preview using the entry skill's combined question. Never show
   only the first record, turn an unfinished preview into approval or
   treat a null review as an edit.
2. Only after explicit approval of the displayed set, bind the decision
   to a frozen copy of that exact batch: `{approved:true,batch}`. Never
   reconstruct an approval from a fresh plan or a different request. Recheck
   current binding, operator, authority, exclusions and prior receipts.
   Call `await cleanup.runBatch({...options,batch,decision,checkpoint})`.
   Supply a checkpoint callback that retains each target's submission
   intent and result in the original workflow, separately from approvals.
   It must throw on failure. Do not print raw snapshots or connector data.
3. The runner rechecks the set before the first write, then saves and
   verifies each edit in order. A grouped approval is not an atomic save:
   on failure stop with the actual target and retain each completed
   receipt. Reconcile uncertain writes read-only, never replay a batch.
   When a runtime is lost, recover the original approvals, previews and
   receipts or stop. Changed plans require a new batchId and one new
   approval of the complete remaining set, never silent carryover to
   different edits. Exclude verified saves and reconcile any uncertainty
   first. On verified success continue only the original
   remaining actions. Never add another post or approval for a finished step.

Single-target edits use the following procedure. If a different supported
narrow edit cannot use the batch planner, collect its validated preview
alongside the others before the same combined question. Recheck each
approved exact payload and target under the same guards; do not broaden
a planner's scope to make it fit. A prerequisite whose result changes
later contacts must be verified first; never pre-approve unseen changes.

### Hosted cleanup: plan, preview, then verify

Use this section alone for supported contact work. Never initialize a browser
because Admin was used earlier. Bind `query` and `mutate` to the official
`opshub_execute_action` and `opshub_execute_mutation` respectively, returning
unaltered MCP results. The local helpers are not remote tools.

For a verified post-merge survivor, stay on MCP. Load the current
`contact_cleanup.js` and `contact_update_plan.js` (allow 12000 output tokens
each). Reuse the retained merge result; do not recreate Admin access or
use a profile selected in another conversation. Use one orchestration for
preparation, retaining the returned review privately with the original
request. Bind describe to official `opshub_describe_action`. Pass only raw
MCP envelopes from this operation; omit currentProfile or currentDescription
if not already current. An earlier blocked operation is not fresh evidence.

1. For consolidation, call `await cleanup.prepareHosted({...options,
   mode:'consolidate', operatorId, priorWriteUncertain:false, planner,
   query, describe, mutate, currentProfile, currentDescription})` with
   actual resolved authority, operator, operation, identity and contact
   options below. It reads the survivor once, plans only the intended
   delta, then concurrently checks vendor, communication preferences and
   the action description before one unconfirmed preview. A no-op needs
   neither preview nor update. Never repeat a read or preview it completed.
   For other scoped modes plan against get-customer and use
   `cleanup.readHosted(query, customerUuid, currentProfile)` only for an edit.
   Do not add these checks to ordinary posts.
2. For approval-required, reuse the returned review and show every actual
   change from its full variables. For other modes describe `update-customer`, then
   preview `{id: 'update-customer', variables: plan.request.variables}` via
   `mutate`, omitting confirmed. Require a production preview_only result,
   nothingChanged true, matching action and values. Show the full change,
   even when a preview string is abbreviated. Retain the raw preview,
   full variables and snapshot as `review = {operationId, operatorId,
   customerUuid, before, preview, variables}` in the original request.
   Stop for explicit approval. Never treat a keeping-contact choice as approval.
3. Only after the operator approves this exact preview, revalidate the original
   workflow, receipts, operator and target. Set `review.approved` from that
   decision only. For either planner mode call
   `cleanup.runHosted({...options, operatorId, review, query, mutate})`
   with the same operationId and gates below. It batches fresh same-UUID
   reads, replans, checks the reviewed snapshot and variables, issues at most
   one confirmed update, checks updatedCustomer.uuid and verifies one fresh
   batch. Do not read the same fields again. Use a new bound review version
   for a changed plan only after ruling out a prior write. Never switch to
   the generic runner or editor to bypass a blocked review.
   On verified success reuse the runner's saved read; continue only the
   outstanding authorized note or escalation, never the completed merge.
4. A denied, missing or mismatched receipt is not success. Stop dependent
   work. For uncertainty, reconcile only by an authorized read on that UUID,
   never a second write or browser retry. Preserve previous Admin receipts.

Read `get-comm-preference` at
`data.customerCommPreferences.getCommPreference.commPreference`, not
`customerCommPreferences.get`. An explicitly null preference or vendor is
different from omitted evidence. For a blocked result report the specific
stage and safe failure code in plain language (vendor, communication
preferences, typed contacts, target mismatch, description or preview).
Do not call a parser mismatch a missing OpsHub record or use the browser
to work around a failed MCP read. If no write was attempted, label the
pending cleanup and original unposted note separately. A preview never
verifies persistence or counts as operator approval.

**Narrow edits outside the two planner modes.** Use the same hosted reads,
preview, approval, fresh comparison, single confirmed mutation and receipt
checks directly. Compare the whole expected snapshot, including unrelated
contacts and preferences, on fresh read-back. Never force a narrower edit
through sole-contact consolidation. Use only the source-verified
`input: {uuid, params}` differences from `buildFieldDiffs.ts`:

- For an explicitly selected blank-email recipient, only
  `emails: [{new: {address, makePrimary: true}}]`. For a confirmed correction
  of an existing malformed primary to a new address include `old: {address: original}`
  in that same entry. Combine only separately authorized changes. A saved
  target instead uses the existing-contact path.
- On another person's multi-phone record, remove only the verified wrong
  number via `{old: {number, type}}`. If primary, also promote the chosen
  existing alternative with its exact old number/type and matching new
  number/type plus makePrimary true. Preserve all other values. Verify the
  caller still retains their number. Never merge as a shortcut.
- If no caller phone was supplied, omit phones entirely and verify them
  unchanged. Do not synthesize missing contacts to satisfy a planner.

### Runner options and UI-only evidence fallback

Use `scripts/contact_cleanup.js` instead of regenerating read/plan/save/verify
code across model turns. Evaluate the exact trusted helper and
`scripts/contact_update_plan.js` locally without printing their contents. Its
`runHosted` accepts `operationId` bound to the originating caller/request, `mode`
(`repeated-phone` or `consolidate`), retained `customerUuid`, `callerPhone`,
`identityVerified: true`, `cleanupAuthorized: true`, `accountConflict: false`,
and, only in `repeated-phone` mode, `repeatedPhoneCleanupRequested: true` from
the retained explicit repeated-entry cleanup request,
the `planner`, and the hosted arguments above. It supplies the runner's
`readSavedContacts` / `updateCustomer` callbacks internally.
Consolidation also requires `detectionComplete: true` and the confirmed
`primaryEmail`. These values come from the entry skill's completed gates, not
from the helper. Check `planner.reviewEmailFormat(primaryEmail)` from retained
evidence before execution. An `email-format-confirmation-required` result carries
`emailFormatReview` with issue codes and an optional syntax-only suggestion;
the runner returns this before any read/write. Present the entry skill's Use /
Enter corrected email choices, not a generic disabled-Save dead end. A new
corrected address takes the narrow MCP path above; the planner never fabricates
a missing contact. For an explicitly selected exact first/last pair, also pass
`nameCorrection: {firstName, lastName}` and `nameCorrectionConfirmed: true` in
`consolidate` mode. `nameCorrectionPending: true` is allowed only with that
complete confirmed pair; an unresolved choice or uncertain prior write blocks.
The repeated-phone fast path never accepts a name correction. The operation's
retained signature includes the exact pair, so another selection cannot reuse
an earlier result. Omit name arguments to preserve existing names unchanged.
`readSavedContacts({phase, customerUuid})` must return `{customer,
contactsComplete: true, persisted: true, preferences}` from one current complete
saved read, using the CustomerDetail shape below; never label unsaved form state
as persisted. Reuse a sufficient connector; do not add a browser for this helper.

Only if a confirmed pre-submit UI-only gap requires Agent 360, load the current shared guard and
`scripts/contact_editor_probe.js` alongside this helper in the same necessary
setup call. Establish the separate unfocused task window under the shared
browser skill first, opening the retained exact customer URL with
`new_tab: true, eget_vindue: true, fokuser: false`; do not reuse an operator-owned
editor or unsaved work. Before running the write helper, describe `update-customer` and use the
planner's exact request.variables in an official unconfirmed mutation preview.
Show the full per-contact delta. Set approvedPreview only from an explicit
post-preview approval tied to this operator, request, survivor and exact plan.
No approval means stop before cleanup.run. Then create its tested reader:

```javascript
const readSavedContacts = cleanup.agent360Reader({tools, guard, probeSource,
  expectedUrl: retainedCustomerUrl, pristineTaskWindow: true});
const outcome = await cleanup.run({operationId: retainedRequestId,
  mode: 'repeated-phone', customerUuid: retainedCustomerUuid,
  callerPhone: verifiedOriginalPhone, identityVerified: true,
  cleanupAuthorized: true, accountConflict: false,
  repeatedPhoneCleanupRequested: retainedExplicitRepeatedEntryCleanupRequest,
  planner, readSavedContacts,
  updateCustomer: request => {
    text('OpsHub contact cleanup started — no account merge needed');
    if (request.operation_name !== 'UpdateCustomer' || !approvedPreview ||
        approvedPreview.id !== 'update-customer' ||
        JSON.stringify(request.variables) !== JSON.stringify(approvedPreview.variables))
      throw new Error('Review and approve this exact contact preview first');
    return tools.mcp__opendoor_opshub__opshub_execute_mutation({
      id: 'update-customer', variables: request.variables, confirmed: true});
  }});
store('contactCleanupOutcome', outcome);
text({state: outcome.state, reason: outcome.reason,
  writeAttempted: outcome.writeAttempted, failure: outcome.failure,
  emailFormatReview: outcome.emailFormatReview});
```

Establish the explicit repeated-entry request before constructing the browser
reader or opening any task window; the callback's start status runs only after
the runner has a safe nonempty plan. This example is not a routine-post audit.
Use the runtime's already-bound documented operation tool; the shown name is
the Router OpsHub binding, not permission to invent an absent tool. The reader
requires no host `URL` global. Its read-only state observation handles collapsed
Details, expanded Customer Info and an already-open editor; it never waits for
a heading hidden by that editor. It opens each necessary Details/Edit control
once through the guarded click tool, shares one ten-second readiness budget per
visit, and combines editor readiness with the complete saved snapshot. After the
connector write it revisits once for persisted verification. It decodes actual
primary flags, phone types and labelled public role/preference switches. Radix's
transparent, `aria-hidden` native form inputs are mirrors, not additional Agent
controls; associated labels supply stable names without changing any toggle.
Missing state or genuinely ambiguous public controls still stop the batch with
a safe `failure.stage` / `failure.code`. Do not add a separate input/type inventory or return
to the model between these deterministic steps. The runner makes at most one
update, reads persisted state once afterward (also after a lost response), and
never retries an uncertain write. Repeated in-memory operation IDs share their
original result; this does not replace the containing workflow's durable
request/receipt guards. Retain the helper instance and outcome, not a fresh
evaluation to retry it. Blocked/unconfirmed is not permission to post.

`not-needed` with `repeated-phone-cleanup-not-requested` means no read/edit is
required; it must not block the original task or trigger browser discovery.
`not-needed` with `already-correct` retains the sufficient fresh read and skips
the save and second read. Neither is a cleanup receipt: do not announce removal
or cleanup verified. Report no contact changes needed only when useful for the
operator's explicit request. `verified` requires a nonempty edit and persisted
read-back; describe only the fields actually changed. Retain that evidence and immediately continue the original
authorized note/escalation; when its exact retained body and target are ready,
do its connector post in this same orchestration call, retaining the real note
receipt. This runner never generates or posts a note, performs an Admin merge,
chooses contacts, clears attention or authorizes any action. Leave an unchanged
verification editor open until the task is complete, then close only its owned
task window and record timing in the existing finalization call. No additional
contact check or model-only finalization round is needed.

Provider-free runner tests and isolated intercepted headless-browser adapter
tests are `scripts/test_contact_cleanup.mjs` and
`scripts/test_contact_cleanup_browser.mjs`. They make no live customer changes.

Source-verified November 19, 2026 in `opendoor-labs/code`:
`js/packages/opshub/src/features/Customer/types.ts` requires nonempty first and
last names, and `components/EditCustomerPanel/EditCustomerPanel.tsx` disables
Save while that entire schema is invalid. `EditCustomerName.tsx` renders
`firstName-error` / `lastName-error` paragraphs; they need not have role=alert.
A profile with a blank surname can therefore block a phone-only save even when
the email/phone fields have no errors. Do not demand an unavailable name,
reformat a correct phone, click unrelated fields, or repeat the same editor
attempt to clear that whole-form validation. Sam permits the exact temporary
first/last pair `Customer` / `Customer` under the entry skill's rare fallback;
this is not an invented personal identity or a substitute for normally
obtaining the caller's real name.

Reverified November 20, 2026: the same `editCustomerSchema` validates every email
with `z.string().email()`, and Save requires the entire form's `isValid`. A
legacy address with a dot immediately before `@` fails that validation even
when the name/phone fields have no visible errors. Missing displayed errors or
native `aria-invalid` flags do not establish schema validity. Do not silently
remove that dot, substitute a secondary email, force Save, or attribute this to
an OpsHub outage. Apply the entry skill's email-format correction choices before
the next write, even when that malformed email was previously selected as the
keeping account. Do not use omission of the malformed address from a delta as a
substitute for that correction decision. Retain all completed merge receipts.
After the exact corrected address is selected/supplied and its relevant account
conflicts are resolved, keep an existing matching contact through the runner or
replace the malformed primary with the reviewed MCP delta when the address
is new to this profile. Save it with the confirmed name/removals once and verify
the full persisted result. A still-disabled Save gets one focused full-form
diagnostic; an actual backend rejection remains a concrete blocker, not success
or permission to guess another address or retry an uncertain write.

The same feature's `utils/buildCustomerUpdateParams.ts`,
`utils/buildFieldDiffs.ts`, `graphql/mutations/UpdateCustomerMutation.ts` and
`protobuf/customer/v1/services/customer.proto` establish a supported alternative:
`UpdateCustomer` takes `variables.input = {uuid, params}`; `params.emails` and
`params.phones` are arrays of **old/new deltas**, not replacement contact lists.
Unchanged names are omitted, not required or repaired by this contact update.
`buildCustomerUpdateParams.ts` also source-verifies scalar `params.firstName`
and `params.lastName`, submitted together when a name changes. The tested
planner/runner supports that exact combined name/contact delta only for an
explicitly confirmed pair; it never infers or chooses one. It omits Agent,
Vendor and communication-preference writes and verifies their saved state.
Use only the official `update-customer` mutation under the shared preview/approval rules,
not an in-page fetch, hidden API, generic `edit_customer.fields` guess or direct
Admin request. Existing identity, authorization, destination and result guards
still apply; this is the authorized contact cleanup, not permission to bypass
an access restriction or retry an uncertain mutation.

Prefer this path for qualified consolidation, including a confirmed name pair,
before opening a known-invalid full editor. Also use it after one scoped editor
diagnostic establishes whole-form validation rather than repeating form edits:

1. Reuse a fresh, complete persisted profile read on the resolved surviving UUID,
   including primary/other emails and primary/other phones with each phone's
   **actual type**. Compact search results and an unsaved edited form are not
   sufficient. Use the existing documented profile connector when complete;
   otherwise read the saved profile through the authorized background browser,
   before changing any inputs. Do not invent a GetCustomer operation that is not
   in the executing connector's catalog. A just-opened editor can expose the
   saved contacts; an operator-owned unsaved draft must not be canceled or
   treated as persisted data. Reconcile any uncertain prior save before planning.
2. Load `scripts/contact_update_plan.js` once and evaluate its trusted expression
   locally; it returns pure `plan` and `verify` functions, not an executor.
   Pass `plan({customer, customerUuid, primaryEmail, callerPhone,
   identityVerified, cleanupAuthorized, contactsComplete})`. `customer` uses
   the source-verified CustomerDetail shape: `uuid`, `firstName`, `lastName`,
   `isAgent`, `primaryEmail: {address: {value}} | null`, `otherEmails`,
   `primaryPhoneNumber: {number: {value}, type} | null`, and
   `otherPhoneNumbers`. Both other-contact arrays are required, even if empty.
   Map complete evidence into this shape; never assert completeness or verified
   identity from an email selection. Phone types are HOME, MOBILE, OTHER or WORK.
3. For `ready`, use exactly the returned operation and variables once under
   the original cleanup authority and real runtime restrictions. Preserve an
   explicit draft-only limit. Remove deltas use the original email address or
   original phone **number + type**. Preserve the confirmed original caller
   phone and primary email. An identical displayed phone with a different type
   can be removed precisely; indistinguishable number/type tuples cannot be
   safely targeted and return a concrete ambiguity blocker. Never use a row
   index as an API identifier, strip all matches, or invent a phone type.
   The plan omits isAgent and all communication preferences, and omits names
   unless the exact pair is explicitly supplied and confirmed as above. With a
   changed confirmed pair it includes both scalar name fields in this same
   mutation; never silently drop the requested name edit or invent a payload.
4. `noop` means no write: verify the complete fresh read and proceed.
   `blocked` means inspect/report the precise missing evidence or unsupported
   target; do not improvise another payload or turn an unavailable name into
   a repeated caller question. A captured operation missing at runtime or an
   actual backend rejection remains a concrete blocker, not a success. If this
   contact-only capability is unavailable and the only form-validation blocker
   is an unknown name, apply the entry skill's authorized `Customer` / `Customer`
   fallback in the scoped editor and save the contact cleanup and that exact
   pair together. Never use it to resolve identity/contact-target ambiguity or
   retry an uncertain write. Prefer an available genuine personal name.
5. A mutation response is not contact verification. Read the complete saved
   profile once and require `verify(planResult, savedCustomer, true)` to return
   true: exact surviving UUID, desired sole primary contacts/type, the exact
   confirmed name pair (or unchanged names when none was supplied), and unchanged
   agent role. A dry-run preview is not a save receipt. On an uncertain
   response, reconcile persisted state read-only; never repeat the write.
   Once verified, retain the receipt and continue the original authorized note
   exactly once under steps 7–8; do not reopen the verified Admin merge. The
   temporary-name editor path instead verifies the authorized `Customer` /
   `Customer` pair plus the complete saved contacts and preserved unrelated
   fields; do not pass it off as an unchanged-name contact-only result.

Tests: `node scripts/test_contact_update_plan.mjs` is provider-free. The probe
regression below also covers foreign submit buttons and full-form name errors.
All fixtures use synthetic data; no live merge, contact write or note post.

## Contact-editor targeting and same-run recovery

Load `scripts/contact_editor_probe.js` from this installed package once when
contact UI is actually required. It is a read-only function expression: evaluate
its exact trusted source through the selected browser's documented read tool
with the retained exact OpsHub customer URL as its argument. It returns
`editor-open` or `edit-ready` with an observed plain CSS selector; it checks the
customer route and scopes Edit to Customer Info without styling classes or
temporary DOM attributes. In the same orchestration call, assign the decoded
probe result to a variable and pass its exact `.selector` value directly to the
documented click tool; never retype, shorten or reconstruct the structural path,
or return to model reasoning between probe and click. If it reports
`editor-open`, skip the click. Follow with the bounded input-ready check and one
full contact read in that same call. A failed or ambiguous probe stops the batch.
The probe never clicks, saves, changes focus or authorizes an action.

When already open, the probe also returns every named visible field's `value`
and exact `selector`, checkbox/radio state, and `editor.controls` with observed
remove/primary selectors and pressed/enabled state. Reuse that same full-form
read to resolve the inspected contact rows and supported name changes; do not
request a second input/HTML inventory. A just-opened, unchanged editor can expose
saved values; an operator-owned unsaved draft cannot establish persisted state.

The probe returns `editor.form_selector`, the unique
form-associated `editor.save.selector` and ready/disabled/saving/missing/ambiguous
state, empty name fields, every visible form field's validity/associated error
text, and scoped errors. Inspect only this Save, never the page's first
`button[type="submit"]` or an unrelated form. Use its exact fresh selector for
a permitted save; `saving` requires persisted-state reconciliation, never another
Save click. Once the desired contacts/name are known, make the reviewed
removals/field changes sequentially in one guarded call, re-querying current rows
after removal. Read the resulting full fields and scoped Save readiness together
and save once immediately when valid. Do not return to general discovery or
pause on an already-ready editor. A disabled button alone does not establish why it is disabled:
check the whole editor, including first/last-name errors, an unchanged blank
surname and retained legacy email syntax, not just visible email/phone errors.
Use the supported delta path above for unchanged unknown names or an exact
confirmed name pair rather than hand the same edit back to the XA. Never label
the current edited form as persisted: reuse a complete pre-edit snapshot or
obtain a fresh saved read in the workflow's own background window. Do not cancel
operator-owned work or reopen Admin. Do not force-enable Save, invoke form handlers, fill
unapproved placeholder surnames or change contact formatting to provoke
validation. The exact `Customer` / `Customer` pair is permitted only under the
entry skill's rare, operator-authorized unknown-name fallback.

Use `guard.step(action, observe)` for opening Edit: after any
`maybe_landed:true` response, observe the actual editor instead of treating
`ok:false`/`landed:false` as failure. If inputs are visible, continue cleanup
in this run without another click or operator confirmation. A generic tool
warning or lack of a dialog is not proof that the inline editor failed.

If the editor is still closed, make one focused readiness/state check (up to
10 seconds). If a previously used styling/generic selector did not open it and
the fresh probe identifies the exact enabled Customer Info Edit, use that
distinct scoped target once as the bounded navigation recovery, then check
the editor again. Do not repeat the ineffective selector, cycle variants,
steal focus or reload. Opening Edit is a reversible UI navigation step, not a
contact save; this narrow recovery never retries a merge, contact save, Slack
send or note post. If the editor's state is uncertain, inspection only.
Continue the retained authorized cleanup → fresh full-list verification →
original note/escalation immediately after recovery, preserving completed
receipts and confirmed facts. Do not ask the XA to verify contacts or say
“continue” merely because the first selector or browser acknowledgement failed.
If this scoped recovery truly fails, report the observed control/editor state
and recovery attempted, retaining the pending task; do not claim an OpsHub
outage, successful cleanup or posting without evidence.

Regression: `node scripts/test_contact_editor_probe.mjs` from this package
with the existing Playwright dependency on `NODE_PATH`. It uses only an isolated
headless browser with intercepted synthetic pages, never working Chrome.
An existing standalone headless executable can be selected with
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`; this launches a new isolated test browser
and never attaches to an operator session.

## Efficiency rules

- In the existing finalization call, use the shared timing reference's
  `record --backend agent360 --runtime router --project account-merge --site admin --scenario workflow`
  for Router Admin work with the measured `--calls`, `--browser-ms`, clock,
  cache, retries and status. Success requires measured browser time. Never
  guess durations or spend additional turns retrying a failed log.

- **Round trips dominate latency:** the October 26 trace had about 82 seconds between orchestration calls, plus substantial delivery overhead beyond the browser tool’s own execution time. A working click can take 0.2 seconds internally and nearly 7 seconds end to end. Minimize separate calls and repeated discovery rather than adding waits or merely shortening narration. These measurements do not establish an intentional pause or a server-side merge delay.
- **Ready-screen execution:** after a focused read establishes identity and the next visible control, issue the next action immediately. Read keeping/candidate identity, candidate selectors, and readiness together when the merge form opens; do not follow with another link/HTML inventory. After candidate selection, combine selected-identity and warning-button readiness in one read. After reviewing it, group opening the warning with reading the full warning and final-button readiness. Once that warning and the exact targets are reviewed under the established authorization, submit immediately and group submission with a bounded result check. Preserve the identity and irreversible-warning review boundaries; do not add further discovery between a completed review and its action.
- **No startup catalog scan:** use the selected browser surface's known, documented controls. Use the selected surface's documented bound-page operations; Agent 360 is re-enabled for Router. Load a missing declaration only when required by the runtime, without repeating the shared manual. Do not enumerate the catalog, rediscover schemas, reload skills, or repeat verified customer lookups.
- **Batch by decision boundary:** use the tested `agent360_guard.js` and its usage reference from the shared browser skill for Agent 360 batches; it decodes nested MCP JSON and stops dependent actions on hard failures. An `ok:false` / `maybe_landed:true` background click allows only a fresh read of the expected state, then continuation if verified, never an automatic click retry. Use one orchestration call for session-tab check → unfocused Admin open. Group io.openCustomers → io.search → io.openKeeper in another. Never click the search input. After identity review, reuse the open keeper and group guarded Links/menu navigation → merge-ready wait → focused candidate read. Execute calls sequentially with an explicit success/state guard after each dependent action; stop the batch on failure. Logging a failed result with `text()` and continuing is not a guard. Hidden-element errors and `found: false` must prevent later clicks and waits. For `maybe_landed`, unknown, or unverified outcomes, inspect the current page before deciding the next action. Check the visible result; never substitute Enter for the Agent 360 Admin search route. Return to reasoning when identity, candidate selection, or the irreversible warning requires review, rather than after every routine click. Never batch the final merge across an unreviewed confirmation.
- **Native scripting boundary:** evaluation is read-only. Use documented scoped locators for clicks, fills, keypresses and contact removal; never use temporary DOM attributes, scripted submissions, hidden application state or direct merge API calls. For Router, use the reauthorized Agent 360 surface when native access is unavailable; if neither surface meets the workflow requirements, report the concrete blocker.
- **Read field values, not labels:** Admin identity fields are editable inputs; `innerText` can return only “First Name / Last Name / Email” and omit their values. Read visible input `.value` together with the keeping/removing section’s UUID, email, phone and control visibility in one focused result. Avoid slicing around guessed text markers or dumping the candidate’s unrelated Agent settings, tasks or event history. Repeat only for a missing required value or actual state change.
- Read visible identity sections and relevant control state together. Omit full-page text, input inventories, parent `outerHTML`, hidden warnings, and unrelated customer forms. An identity/confirmation read replaces repeated top/tail/HTML probes; repeat only when missing or contradictory.
- Prefer focused DOM/text reads over screenshots and full-page dumps. Return only the relevant customer identity, merge state, or complete contact lists; skip unrelated histories and page content.
- Batch independent reads when useful. Keep merge, cleanup, verification, and posting sequential. Browser actions share page state: do not parallelize them or batch across a confirmation that still needs inspection.
- Use the page's ready/result state instead of fixed sleeps. Readiness waits return as soon as the target is ready; a timeout is a ceiling, never an instruction to pause after a successful check. Do not insert a sleep, status polling loop or extra discovery between a ready candidate and selection, a reviewed warning and submission, or valid cleanup fields and Save. Keep routine reasoning brief. Send the start, submission, verified-cleanup-stage, and completion statuses at their actual transitions, outside the note. If a stage lasts 30 seconds, report the current concrete blocker or pending check; never leave only `Account merge started` visible for minutes. Do not imply submission or completion before the corresponding action or verification.
- Do not repeat a successful check without new conflicting evidence. Exceeding 60 seconds does not permit omitting verification or leaving additional real duplicates unhandled.
