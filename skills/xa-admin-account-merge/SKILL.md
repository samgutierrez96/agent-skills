---
name: xa-admin-account-merge
description: Detect and resolve duplicate customer profiles or extra contacts during an authorized OpsHub XA workflow, including named phone-only callers and incomplete seller identity on a known property. Merge same-person duplicates or qualified verified-caller sole-phone profiles in Admin, clean one profile without a merge, or remove confirmed misassigned phones; ordinary drafts and maintenance authorize no customer actions.
---

# XA Admin Account Merge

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
Return note actions to the originating workflow with the verified survivor
and receipt. Merge authority never authorizes an edit, deletion or repeat merge.
Use MCP for supported reads, writes and verification. No browser for
sufficient evidence, denial or uncertain writes. Stop on unresolved outcomes.

When this workflow actually requires a browser, follow the shared
`browser-navigation` skill at `~/.codex/skills/browser-navigation/SKILL.md`
(packaged alongside this skill). In Skill Router, use the configured Agent 360
connection while native worker Chrome remains unverified; desktop chats may use
the supported native integration. Retain direct-connector, no-browser,
background-window and authorization gates.

## Outcome and speed

Target **under two minutes of execution for the Admin merge and verified OpsHub contact cleanup**, starting once the primary email and caller identity are confirmed, when Admin and OpsHub respond normally. Ask for any required details together before starting; user response time is outside this execution target. Resume the original note/escalation immediately after verification; separate Slack routing or posting work adds its own time. This is a performance target, never a reason to skip checks or claim success early. Prioritize few tool round trips, small outputs, and reuse of verified context.

Merge verified same-person duplicates, or qualified **Verified-caller sole-phone recovery** targets below, in **Admin** (`admin.opendoor.com`); then clean contacts in **OpsHub** only as needed, verify, and post the original XA note/escalation. Routine contact checks use OpsHub MCP evidence and do not require a browser audit. Repetition of the same normalized phone is not an automatic cleanup trigger, including primary/secondary fields or differently typed saved rows. The repeated-phone fast path requires an explicit XA request to remove those repeated entries; an ordinary post/escalation request is not that request. Distinct extra contact values require the duplicate-detection check before choosing single-profile cleanup. Wrong-phone matches with another distinct saved number take the separate phone-cleanup path; a qualified sole-phone match takes the recovery merge below. Never substitute an OpsHub contact edit for a required Admin merge.

The complete current source attached by the runtime counts as loaded; apply it
without rereading this file. The containing workflow's required caller/property
identity reads come before note formatting. On a real profile conflict, reuse
that first lookup and any required property-identity check, then return the
missing caller/identity and contact-choice questions together as independent
explicit answer lists immediately. Retain the original call shorthand or an
already-existing note and its posting intent; do not compose, format, regenerate
or make a separate tool call to store a new five-field note before these choices
or before starting an already-qualified merge. Browser setup, execution-reference
reads and unrelated history are not prerequisites for the questions. A known shared phone
does not prove same-person ownership; sole-phone recovery is a separate scoped
correction authorization, not an ownership inference. Keep the original post pending. Once the
answers satisfy the gates, continue the retained authorized workflow immediately
using those facts and completed-action receipts, not another round of lookups.
Compose the final note from the retained call content once cleanup is verified;
do not draft it once before the merge and again afterward. This changes work
ordering only: identity/choice gates still precede any mutation, and an existing
draft, explicit draft-only limit or original caller-facing solution is preserved.

## Routine contact check — OpsHub MCP, no browser audit

Use hosted `get-customer` on the verified UUID for contact discovery,
cleanup and read-back. It requests primaryEmail and otherEmails (address.value),
primaryPhoneNumber and otherPhoneNumbers (number.value and type), firstName,
lastName and isAgent. Reuse a complete current result. A real cleanup requires
both primary fields (explicit null is distinct from omission), both secondary
arrays, even when empty, and every actual phone type. Check the returned UUID,
not just the input. Missing, truncated or failed evidence never proves absence.
Do not open Customer Info, initialize a browser or load browser helpers when
the official connector supplies the required facts and exact edit. Only the
actual account merge requires Admin; return to MCP on the surviving UUID.

For an authorized XA note or escalation, inspect the caller/contact facts and
customer UUIDs already returned by required OpsHub MCP reads. Normalize contacts
and deduplicate repeated UUIDs before classifying. A unique verified caller with
no observed contact/account conflict continues directly to the originating MCP
send/post path after applicable bounded name discovery or the **Incomplete seller
identity — scoped property check** below. Do not load browser-navigation, browser execution references or
helpers, check browser connectivity, open Customer Info/the editor, or require
complete secondary-contact lists merely to prove that cleanup is unnecessary.
Omitted optional fields are unknown, not a conflict or proof of empty lists;
report only that no conflict was observed, never that a full audit was verified.

Reuse current caller evidence. If a required identity/contact fact is missing,
use one exact-caller MCP read: `opshub_execute_action` with
`id: "get-customer"`, `variables: {"uuid": "<retained caller UUID>"}`.
Verify `customerService.get.customer.uuid` and the needed name, `isAgent`,
`primaryEmail.address.value`, `primaryPhoneNumber.number.value` and
`otherPhoneNumbers[].number.value`. Inspect returned secondary emails and types
too. An otherwise sufficient routine lookup need not expose optional fields.
Do not repeat a sufficient read. Activity history is not saved-contact evidence.

An XA-reported duplicate/contact problem, observed distinct extra contact values,
relevant distinct UUIDs or identity conflict enters the applicable detection/cleanup
path below. The same normalized phone in `primaryPhoneNumber` and
`otherPhoneNumbers`, a compact string or even differently typed saved rows does
not trigger cleanup on an otherwise resolved routine post/escalation. Normalize
and compare values, not array lengths or field labels. Without another genuine
issue or an explicit repeated-entry cleanup request, continue the original task:
no cleanup announcement, helper/reference loading, phone-type/completeness read,
browser/editor, contact write or cleanup-dependent posting hold. Do not turn
unavailable optional row/type evidence into a blocker for this non-issue.
For a genuine issue, complete saved lists and types
remain required before contact edits and for their persisted verification. Reuse
complete evidence or one documented sufficient exact-UUID MCP read; load browser
guidance and use the separate unfocused Customer Info/editor fallback only when
that actual issue needs evidence or an edit the MCP cannot safely supply. Never
edit/save merely to inspect, use the operator's editor, or invent MCP fields.
Allow one state-based recovery; unresolved identity, actual conflict, access or
write outcome keeps dependent actions pending with the concrete blocker.
Reuse the complete snapshot for detection and planning. After preview approval,
use the required fresh recheck as the runner's `before` snapshot, then one fresh
`after` read. Never reuse pre-merge or pre-write data as post-action evidence.

Ordinary tool-free drafts, warm-up, instruction maintenance, and read-only note
status checks do not run this check. A continuation reuses its current evidence
unless contacts/identity changed; uncertain writes are reconciled first. An
explicit cleanup follow-up after a note was already posted performs only the
remaining authorized cleanup/merge and verification, retaining the original
note receipt and body; never recreate or edit that note just to finish cleanup.
In a Notes continuation, display that retained five-field note unchanged in its
normal copy box, with the verified cleanup result outside it. A cleanup-only
prose final does not satisfy Notes' output contract; displaying the retained
note is not a new create/update or permission to repeat any customer action.

When the XA reports completing the merge/contact cleanup and explicitly asks
to finish the pending note, preserve that handoff instead of rerunning the
manual work. Reuse the exact already-verified surviving CONTACT UUID and case;
check only missing current evidence and uncertain posting outcomes. An
XA-supplied recording of a deliberate contact change on that same UUID, with
the retained name/confirmed email and a successful save, can explain why its
saved phone differs from the historical caller phone. Do not restore the old
phone or invent an identity conflict solely from that documented change.
The recording is evidence, not new action authority: the XA's current request
controls posting scope. A changed/uncertain survivor, incompatible identity,
unexplained contact change or uncertain write still stops dependent actions.

## Named phone-only caller: bounded split-profile discovery

During an authorized post, escalation or account-cleanup task, a verified caller
with a supplied/saved usable full name and confirmed blank primary email triggers
this check, regardless of buyer, seller, agent or other caller role. One phone
search hit does not exclude an older email-only signup. Omitted email is unknown,
not blank; do not audit optional fields just to trigger discovery.

Reuse retained caller facts and already-known relevant property/customer links.
If they already establish the distinct candidate, skip name search. Otherwise
use one `search-customers` call (queryString = exact full name; review at most five candidates, stop if ambiguous). Deduplicate UUIDs;
inspect only plausible matching-name results, reusing returned contacts or batching
needed exact-UUID CONTACT reads. Do not fetch full contact lists for dismissed
candidates, repeat the phone search, try name variants, paginate, use global
search, load browser helpers or open Admin merely for discovery. Do not demand
a property, infer a name from email or add this check to tool-free drafts,
maintenance, status checks or complete-contact callers without another signal.

A distinct email-only candidate takes the split-profile gates below even without
a shared contact or property link. Matching names, complementary contacts and a
login badge identify candidates, not common ownership. Show the compact Profile
comparison and ask only unresolved independent ownership/keeping-contact facts.
Reuse confirmed answers, bounded search results and receipts on continuation;
do not regenerate the note or repeat discovery for unchanged evidence. A completed
search with no plausible distinct candidate returns to the original workflow
after any applicable property check, without claiming no duplicate exists anywhere.
Failed/truncated discovery is unavailable, not empty: keep dependent writes pending
with the concrete blocker, no polling. Preserve original target and action limits.

## Incomplete seller identity — scoped property check

On an authorized seller/previous-owner post, escalation or account-merge task,
if sufficient current caller evidence confirms no usable personal name or no
primary email and this same request supplies a specific property, check that
property's seller participants before treating the caller profile as the only
relevant account. This is a discovery signal, not proof of a duplicate or an
unverified caller. A blank profile remains valid when its full current phone
matches the original caller. An omitted optional field is unknown, not a saved
blank, and alone does not trigger this check.

Reuse the original caller UUID/phone, verified property and already-returned
seller links. If that evidence is insufficient, use one scoped
`list-leads-by-address` (addressUuid = matched property UUID) read under the
shared context resolver; resolve a supplied full address with the existing
property lookup first when needed. Inspect only distinct relevant seller
customer UUIDs from that property, using sufficient retained evidence or the
exact-UUID CONTACT read above for missing identity/contact facts. Do not use a
customer event-history payload to infer saved contacts. Name discovery uses only
the bounded named-caller exception above. Do not check unrelated properties, open a browser merely for discovery, or
repeat sufficient reads on continuation. If no specific property is supplied
or already verified for this caller/request, do not demand one solely to hunt
for hypothetical duplicates. This exception adds no reads to ordinary
tool-free drafts, maintenance, status-only checks or otherwise resolved calls.

Classify the scoped result before any dependent write:

- Distinct caller-phone and plausible property-seller UUIDs take **Split
  phone/email profiles** below, even without a shared contact or an
  Admin duplicate suggestion. A shared property, complementary contacts or a
  primary-seller badge never establishes common ownership.
- Repeated links to the same UUID are one account. If the completed scoped read
  finds no distinct relevant candidate, continue the original workflow on the
  verified caller without Admin, contact edits, invented names/emails or a
  mandatory name/email question. Report only that no separate candidate was
  found on this property, not that no duplicate exists anywhere.
- Keep co-sellers, agents and other people separate. With multiple plausible
  seller profiles, show their identities/relationships and ask only which, if
  any, belongs to the caller; never select by list order or merge the household.
- A failed, truncated or incomplete scoped read is **Property-linked profile
  check unavailable**, not “none found.” Retain its precise missing evidence or
  access blocker and keep dependent writes pending, without a polling loop.

For every cleanup or merge clarification, including a follow-up, put the
current records outside all note/Slack copy boxes before the independent
answer lists. Reuse the retained evidence, not a new search for display.
One profile with several contacts gets one **Caller profile** row. Distinct
accounts, including shared-phone matches, get a **Profile comparison** with
one row per UUID. Do not collapse them into prose or an email-only list.
Use a separate line per record in this form, replacing the bracketed fields:
`Caller profile: [displayed name](customer link), email(s), phone(s)`.
Use **Caller profile** only for a known caller,
**Matched profile** (one per distinct candidate; **Property seller profile**
when the candidate came from the property read). Put **Why this surfaced**
on its own line with the specific conflict or blocker. No verified record
means a lookup gap, not an empty or invented profile comparison.
Merging is contact work: include each exact customer link, displayed name, and
known email(s)/phone(s). The verified property link and seller relationship
stay in retained evidence; they are not part of the comparison. Distinguish
confirmed blanks (“no name saved”) from unknown fields (“not returned”); an
Apple private-relay address is an existing email, not a missing email or a
guessed personal name. Do not turn these facts into answer buttons or put
questions in the comparison. Keep the actual pending outcome/blocker visible
alongside it. Never ask an identity, keeping-email or surviving-name question
from answer labels alone: the comparison accompanies every such clarification.
Identity, keeping-email and any supported name choice remain separate explicit
question-and-answer groups; reuse existing confirmations, never silently copy
identity between accounts.

Retain this discovery result with the original caller/property, independent
answers and action receipts. A later authorized cleanup of an already-posted
call performs only the remaining work; preserve its note body/receipt and do
not recreate, edit or repost it to repair this discovery gap.

## Preconditions

Maintenance acceptance cases: [routine contact checks](references/routine-contact-check-cases.json).
Use only in isolated tests/reviews, never as an extra live-call read.

- Use the applicable XA caller verification. Reuse verification already completed in this workflow.
- **Entry gate:** routine authorized posts/escalations use the MCP-only contact check above, not a mandatory complete-list/browser audit. Discovery starts from an XA-reported duplicate/contact problem, a distinct extra contact value/account or identity conflict in required reads, or bounded named-caller/incomplete-seller discovery above; discovery alone never authorizes a mutation. Same-number repetition is not such a signal and is not an instruction to clean contacts. Otherwise a unique verified caller with no observed conflict returns directly to the originating post without browser setup, broader searches or Admin, without claiming complete contact lists. Missing target identity still requires clarification, never a guessed post. Once a real signal exists, retain all classification, same-person, primary-choice and verification gates below.
- **Split phone/email profiles:** when required reads, bounded name discovery or the scoped property check expose distinct caller-phone and plausible email-profile UUIDs, compare their retained identities and show the Profile comparison above. Do not add property/contact discovery outside those scoped exceptions solely to search for a hypothetical split on an otherwise resolved routine post. An email-only candidate from either scoped check plus a distinct caller-phone profile is a duplicate candidate even without a shared phone, matching email, multiple phone-search hits, or a Potential Duplicates entry. Missing phone on the candidate and missing email/name on the caller profile do not dismiss the pair as stubs. Retain both exact UUIDs, displayed identities, known emails, original caller number and any verified property relationship.
  Matching names, complementary contacts or a shared property alone do not prove the same person. If the caller's ownership of the email-only candidate is not already verified, explain the split and ask whether both profiles belong to this caller, using the separate identity answers below. Ask for the keeping email in that same turn only if it is genuinely unconfirmed, listing the known email(s); one listed email alone is not an operator confirmation. Apply the narrow contextual merge instruction below before asking again. Email selection never answers the identity question. Reuse prior explicit confirmations and do not ask again when both facts are established. Keep the original send/post pending until identity, keeping email, Admin merge and cleanup verification are complete. Do not silently choose one UUID, post to both as different people, or just add the phone/email to bypass an actual merge. Once verified, keep the confirmed email profile and merge the retained distinct phone profile in Admin under the existing authorization; inspect the exact candidate even if Admin did not suggest it automatically. A different person, uncertain ownership, same UUID returned twice, or a single email-only profile with no separate phone account is not an authorized two-account merge; clarify only missing facts and never create a duplicate to merge.
  **Contextual merge instruction — one known email:** after this exact pair has been shown, an XA instruction such as “it's the same person, merge them” confirms common ownership and selects the existing email-only profile as the keeping account when it has the only known valid saved email, the verified caller-phone profile has no email, and no competing candidate, contact choice or identity conflict remains. Retain that email and the original caller phone without a separate one-option email question, another same-person/merge approval or a missing-name question. State the retained email/phone briefly outside the note, then continue the original authorized merge, cleanup, verification and remaining posting steps. Missing phone on the email-only profile is not contrary ownership evidence; do not require a shared phone or research whether the caller previously called or worked through email. Do not assert that communication history without evidence. A bare same-person answer, one displayed email without this pair-bound merge instruction, an unrelated “merge them,” multiple known emails, conflicting evidence, or unknown rather than confirmed blank caller-email data does not take this shortcut: ask only the genuinely unresolved independent questions together. Do not infer a different keeping email or overwrite an earlier explicit choice. If required pre-submit inspection exposes a new conflict, stop for that fact before submitting; do not broaden discovery merely to qualify for the shortcut. All exact-target, name/email-format, action-authority, draft-only, uncertain-outcome and no-replay guards remain. Source maintenance never continues the live case.
- **Verified-caller sole-phone recovery takes precedence:** apply that section before the same-person, compatible-name and surviving-name gates below. A verified caller selection, complete sole-phone match and confirmed wrong attachment authorize its Admin merge even with a different name/email or a different-person/wrong-number answer. Preserve the selected caller name and contacts; do not ask whether the profiles belong to the same person or ask again which name/email to keep. Outside this scoped exception, the existing independent identity/contact gates remain.
- **Unnamed phone-only exception:** once the caller and keeping profile are verified, merge a remaining unnamed profile whose only contact is that same normalized caller phone into the keeping profile in Admin. Blank or generic placeholder names do not supply another person's identity. This is a qualifying duplicate even without an email or compatible personal name; do not ask for another identity confirmation, try to strip its sole phone, or block because OpsHub has no phone-removal control. A named profile does not take the unnamed exception; evaluate verified-caller sole-phone recovery instead. Preserve the selected caller, primary email, original phone and all merge-result/posting verification guards. This exception overrides the compatible-name requirement below only for this unnamed, phone-only case.
- Resolve the keeping customer and property from the verified caller context. A candidate in that customer’s **Potential Duplicates** list qualifies when its normalized phone matches the verified caller phone and its displayed name is compatible: a matching first name with a missing surname is sufficient. An Agent role, absent surname, or different email spelling is not by itself conflicting identity. Reuse an XA confirmation that the profiles belong to the same person. Potential Duplicates is a candidate list, not proof for unrelated people: outside qualified sole-phone recovery, a shared phone alone with no compatible name or prior XA confirmation, an affirmative name/phone conflict, or unresolved property scope requires clarification before submission.
- A named profile with the same normalized verified caller phone is a duplicate candidate even when its email is blank. Apply the compatible-identity or prior XA same-person confirmation rule above, or qualified sole-phone recovery; missing email alone never excludes it. Keep the confirmed primary-email profile and inspect its Potential Duplicates in Admin. Ignore only true placeholders such as `Client-####` with no independent compatible identity or verified matching phone; do not classify a named, matching-phone profile as a stub just because it has no email. Without a duplicate/contact signal, return directly to the original note/escalation MCP path; do not inspect contacts or initiate cleanup.
- **Ask only for needed information:** once the primary email and qualifying identity are established, a usable personal name is not an additional prerequisite. If neither inspected profile supplies a usable personal name and the XA has not provided one, preserve the keeping profile's existing name fields and continue the authorized workflow. This includes an email used as the displayed name: retain it as-is until a real name is supplied; do not infer a name from it, require first/last fields, or ask again for the confirmed email. Missing names alone are not an identity conflict. Qualified sole-phone recovery retains the selected caller's name without offering the other profile's name as a new choice. Otherwise ask about the name only for a genuine identity ambiguity or an actionable surviving-name choice supported by an inspected profile or XA-supplied name: genuinely different personal names, occupational labels around a personal name, a full name duplicated across first/last fields, or another malformed split of a known personal name. Apply the confirmed spelling-variation rule below before treating different spellings as an unresolved name choice. Selecting a primary email alone does not confirm common ownership or a supported name correction. Collect all genuinely missing identity, email and actionable name choices in the same clarification as independent questions. Reuse explicit answers; do not ask for a name again when the XA already supplied the corrected fields or said no name was provided and to proceed as-is. An unknown-name full-form validation restriction takes the schema-backed contact-only path or the rare operator-authorized temporary-name fallback below, not another question for an unavailable name.
- **Rare temporary-name fallback (Sam-authorized November 19, 2026):** the XA should normally obtain the caller's real name during the call. If no usable personal name exists in either inspected profile or the supplied caller context, and OpsHub's required name fields block an otherwise authorized edit, first name `Customer` / last name `Customer` is allowed as a temporary placeholder without another approval or name question. Prefer the contact-only path when it can preserve existing fields; if that path is unavailable, use this exact pair in the scoped editor's same contact-cleanup save. An email-as-name is not a known personal name and may take this fallback. Never overwrite any known personal name, choose this instead of an available genuine name correction, infer a name from an email, or use the placeholder as identity evidence. It does not resolve conflicting accounts, missing contact types, uncertain writes or another action blocker. Verify both placeholder fields with the complete saved contacts, identify it as temporary outside the note, and use the verified real name when it is later supplied. This rare recovery is not the routine caller-name collection process and does not resume a customer task during source maintenance.
- The duplicate-profile workflow authorizes the complete merge → contact cleanup → verification → original authorized posting sequence once the primary email, original caller phone and qualifying caller identity are established. Carry those confirmed facts through the full sequence without another approval question. Treat an email-only reply as the primary choice, retaining customer-name or same-person verification already completed. A confirmed phone or name that unambiguously selects the keeping record reuses its already-known primary email and verified identity; do not ask for the same information in another form. A shared phone or ambiguous name alone does not resolve conflicting identities or select between unresolved primary emails. Different email spellings on otherwise qualifying duplicates are not a new identity conflict.
- Do not add workflow-level “same person?”, “do you want to merge?”, “confirm removal,” or “post the note?” questions after the relevant facts and original posting authority are established. Removing secondary emails and extra phone entries from the surviving caller profile is required cleanup under steps 6–7, preserving the confirmed primary email and original supplied phone; a leftover secondary email triggers cleanup, not a new primary-choice question. Retain genuine identity/misassignment conflicts, draft-only limits and uncertain-action verification guards.
- **No redundant browser approval:** once the primary email, original caller phone and qualifying identity are established, inspect the exact keeping record, duplicate targets and desired contact lists, then perform the authorized merge and required cleanup without asking again. Review Admin's ordinary irreversible warning yourself. A separate login loss or mandatory connector preview is a distinct decision under Execute once below. Do not generate a “Required browser approval” prompt, proceed/stop choices, or another merge/removal/post confirmation merely because the action is irreversible or a secondary contact is listed. Ask only for a genuinely unresolved identity, misassignment, keeping-contact choice or changed scope. Recover bounded search/navigation failures in the current run; stop only for an actual capability/access/tool-policy restriction, failed step, or unresolved action outcome, and report that concrete blocker. Honor a real tool/runtime-enforced restriction through its supported mechanism, never invent an approval from a page warning or bypass a restriction. Preserve draft-only limits and completed-action receipts; source maintenance never resumes the customer task.

## Required answers in any containing workflow

When a genuinely missing choice blocks a merge or cleanup, make its available answers
explicit rather than leaving them implicit in prose. This applies when called
from XA notes, escalations, Zendesk, or the standalone merge workflow. Put each
question outside note copy boxes, followed by a blank line and a plain bullet
list of short, complete answers. Skill Router renders those answers as buttons;
do not depend on its recognizing a particular sentence or ask the XA to type an
answer that is already offered. These choices resolve genuinely missing facts;
do not add workflow-level confirmations. Always honor the separate mandatory
MCP preview approval and distinct Admin login-loss decision below.
For an unresolved identity conflict, for example:

Does this account belong to the verified caller?

- Yes—same person
- No—not the same person
- I’m not sure

For a required primary-email choice, list the actual known candidate emails
with their displayed profile names, not invented contacts. Offer these matches
in the first clarification instead of a bare email-entry question when the
lookup already supplied them. Retain typed entry for another email or unknown
information. Selecting a name/email identifies the caller’s account, not
ownership of every shared-phone match. Collect several missing details in the same message as
separate question-and-answer-list groups. Each selection answers only its own
question: choosing an email does not confirm identity. Unknown information still
needs a typed answer; uncertainty never authorizes a merge. Do not add a question
when the preconditions already establish the answer. Reuse confirmed answers,
the original caller/workflow and pending authorized actions; continue that same
workflow after its remaining verification gates, without another merge/post
request or replaying completed actions.

**Confirmed same person, minor spelling variation:** when the XA has already
confirmed that this exact retained pair belongs to the same person and the
keeping account/email is resolved, a minor spelling, accent, capitalization or
punctuation difference alone is not another name decision. Preserve the usable,
well-formed first/last fields already saved on the keeping profile and continue
only the original authorized remaining steps. Briefly state which existing name
is retained; do not ask which spelling to use, infer a preferred spelling from
an email, or silently normalize either name. This is unchanged-name preservation,
not a name correction: omit `nameCorrection` arguments from contact cleanup.
An explicit XA-supplied name or prior name selection takes precedence. Genuinely
different personal names, a malformed/uncertain field split, contrary identity
evidence or a requested name correction still require only the unresolved fact.
Without the pair-bound same-person confirmation, similar names or a shared
phone alone never establish ownership; without a resolved keeping account, do
not choose one by its name. Retain verification decisions and completed-action
receipts independently. Source maintenance never resumes the live case.

For a genuinely unresolved surviving-name choice after that check, ask **Which name should the merged
profile use?** Reuse the retained names from **both** inspected profiles, not
only the keeping-email profile. List every distinct usable personal name as an
explicit answer, including its supported first/last split, so Router renders
buttons; do not return a bare name-entry question when either profile already
supplies an option. Include **Enter a different name (provide first and last
name)** as the final answer option to open typed entry, not as a name to save or
a complete answer. For example, synthetic profiles might offer:

Which name should the merged profile use?

- Alex Morgan — first name: Alex; last name: Morgan
- Alexandra Morgan — first name: Alexandra; last name: Morgan
- Enter a different name (provide first and last name)

Explain that any existing same-person confirmation is retained. Deduplicate
identical cleaned options; even one supported correction gets a button alongside
the different-name option. Identify a blank or placeholder-only profile as
having no usable personal name; do not hide the other profile's usable name or
offer the placeholder as a personal name. If neither profile supplies a usable
personal name and the XA has not supplied one, do not open a name question or
require typed entry; preserve the keeping profile's current name fields,
including an email-as-name, and continue under the preconditions above; only the explicitly authorized rare temporary-name fallback may replace those unknown-name fields when required to save. When a real displayed name has an
uncertain split, show that name with **(provide first and last name)** and collect
the split before saving. Reuse retained profile context for these options; no
extra lookup is needed just to construct the question. Do not invent spellings,
infer names from email addresses, or arbitrarily split multi-part names. Present
personal-name options without occupational labels such as REALTOR or Broker;
preserve agent/vendor roles, brokerage and other unrelated fields. Apply only
the selected or explicitly supplied first/last pair during the authorized
cleanup, retaining the primary-email keeping UUID. A name choice neither
confirms identity nor changes the keeping email/account. Resolve an already-known
name choice before the first mutation, not after completing the merge.

An XA's explicit custom name resolves this choice; do not ask how to save the
same name again. Accept labeled First name / Last name fields exactly as
supplied, including an LLC in parentheses in the last-name field. Also accept
an unambiguous two-part personal name followed by a parenthesized company: for
`Alex Morgan (Example LLC)`, use first name `Alex` and last name
`Morgan (Example LLC)`. Preserve the operator's spelling and parenthetical text;
do not remove it, move it to company information, or offer those alternatives
as another question. This explicit selection is not an occupational-label
cleanup or new identity conflict. Ask only for a genuinely ambiguous multi-part
split, missing field, contradictory answer, or actual editor restriction, and
ask only that unresolved detail. Retain the established same-person and primary
email answers while continuing the original authorized workflow; do not require
the XA to retype them alongside the name. A custom name alone still does not
confirm identity or choose an unresolved primary email.

### Email-format correction choices

Before an authorized consolidation or full-editor save, check the already
retained keeping email for an obvious formatting fault: misplaced leading,
trailing or doubled local-part dots, whitespace, missing/multiple `@`, or a
malformed/missing domain. Reuse that evidence; do not add a contact audit to
routine note-only or repeated-phone-only work. The planner's pure
`reviewEmailFormat` provides conservative issue codes and, when possible, a
syntax-only suggestion. It is not a complete validator or proof of ownership
or deliverability. A valid interior dot or `+` tag is not an error.

Ask for the actual correction as soon as the fault is known, including before
an unsubmitted merge when possible. A previous account/email choice does not
confirm a new spelling. Explain the specific issue outside the note, retain
verified identity, name choices, keeping UUID, merge receipts and posting intent,
and use the shared explicit question-and-answer lists. For example:

Which email should this profile use?

- Use alex@example.invalid
- Enter corrected email

Label the candidate as a suggested correction in the explanation, show the
observed original separately, and include a Use button only when the suggestion
comes from the observed punctuation/spacing or an already-known candidate.
Otherwise offer Enter corrected email alone. That button opens a value field;
its label is not an email or a complete answer. Never silently change spelling,
strip genuine dots/tags, invent a domain, or complete around the known bad
format by leaving it unreviewed. This supersedes preserving a malformed primary
through the delta path merely to get past disabled Save. If uncertain, request
the correct address instead of claiming a particular correction is right.

After the XA selects or supplies a syntactically acceptable correction, retain
all other answers and continue only the original authorized remaining steps.
Resolve any newly exposed ownership/account conflict under the existing focused
duplicate-detection gates; syntax alone never re-verifies identity or selects a
different customer. If the corrected address is already a saved contact on this
same verified profile, use the qualified runner to keep/promote that exact row.
If it is new to this profile, use the reviewed MCP primary replacement
under the contact procedure below, combining only separately confirmed changes.
Do not pass an unsaved address as an existing-contact planner target
or invent a connector payload. Verify the corrected full saved contacts, exact
name pair and unrelated fields before continuing the pending note/escalation
once. Reconcile any uncertain prior save first. A completed Admin merge is never
reopened or repeated, and no fresh Post it/merge confirmation is required when
the original authority remains. Preserve draft-only limits and real blockers;
maintenance never resumes or edits a customer task.

## Repeated-number-only cleanup — explicit-request OpsHub fast path

Enter this path only when the XA explicitly requests removing repeated saved
entries on the retained caller profile. This is **contact cleanup, not an account
merge**. A general post/escalation request does not authorize this cosmetic
deduplication, even if complete evidence already shows differently typed rows
with the same normalized number. Same-UUID rows are not separate people.
Normalize `WebCustomer.phone_numbers` (slash-separated String or legacy list)
and primary/secondary number values before classifying. Their repetition alone
does not establish extra distinct contact information or a need for cleanup.
With a unique verified caller and no other conflict, return directly to the
originating MCP posting path. Do not load cleanup helpers/browser guidance,
audit complete lists/types, open an editor, announce cleanup or delay posting.
Different normalized contacts, distinct relevant UUIDs, an XA-reported contact
problem and required survivor consolidation after a verified Admin merge retain
their own gates; this exception never hides those issues or reconciles an
uncertain prior write.
Do not open Admin, search every email, or audit unrelated contacts to prove no
other account exists. A known distinct relevant UUID or unresolved identity
conflict instead takes the detection/merge gates below; never ignore it.

Reuse complete saved contacts, or obtain one sufficient exact-UUID read if
needed. Keep the existing primary entry for that number, remove only its redundant
non-primary copies, and preserve every email, distinct number, name, role and
communication preference. Do not ask which email to keep when no email is being
changed. Do not apply the broader sole-email/sole-phone consolidation here.
If the primary number differs, the caller's number is unverified, a phone type
is missing, or safe targeting is ambiguous, resolve only that fact/target; do not
guess. An indistinguishable API tuple can use the scoped editor when the exact
non-primary row is safely identifiable, never an unsafe delta.

Use the MCP contact procedure below in `repeated-phone` mode with
`repeatedPhoneCleanupRequested: true` only for the retained explicit request.
The planner's `planRepeatedPhone` removes only redundant non-primary copies.
Never derive that flag from general cleanup or posting authority. Preserve the
preview boundary, verify the saved result, then resume only remaining actions.

Announce `OpsHub contact cleanup started — no account merge needed` only after
the explicit request and a current safe nonempty removal plan are established,
not while investigating whether there is anything to remove. A `not-needed`
runner result or `noop` plan is not a cleanup receipt: skip the write and fresh
read, report `No contact changes needed` only if a result was requested, and
continue the original task. Never say removed, cleaned up or cleanup verified
without a verified nonempty edit. Return a real blocker only for remaining
required work. Latency, token efficiency and
output quality are joint priorities: reuse context, return only relevant fields,
batch independent reads and ready sequential steps, and avoid repeated source
loads or note generation. Aim for a short read/edit/verify sequence, not the
two-minute Admin-merge budget; report measured times without promising a target.

## Extra contacts and repeated customer links — detect before classifying

During an authorized post/escalation, enter this detection path only when the
required reads already expose distinct extra email/phone values or distinct
relevant customer UUIDs; do not fetch full lists to hunt for a signal. Repeated
representations of the same number or UUID are not that signal. Once qualified,
inspect the selected customer's complete email/phone lists and the customer
links exposed by the required matched-property read. Do not wait for the XA to
mention genuinely distinct extras. First flag
the observed issue outside the note, for example `This OpsHub profile has multiple
emails and phone numbers — checking for separate customer accounts before
posting.` Mention only the contact types/links actually observed; this is not
yet a merge or cleanup receipt.

Reuse the retained full contacts, property customer links and lookup evidence.
Read the exact UUID from each relevant customer link; deduplicate repeated rows
resolving to the same UUID, but do not dismiss different UUIDs because their
displayed names, roles or contact summaries match. Inspect each distinct relevant
candidate's identity and complete contacts, including email-only and phone-only
profiles. If retained evidence cannot resolve candidates behind extra contacts,
perform focused exact-email/exact-phone lookups for those observed contacts,
deduplicating normalized values and results. Do not repeat the same caller-number
search; name discovery is limited to the bounded named-caller exception above. A single phone hit, an Agent role, an empty
Potential Duplicates list, or lack of a shared phone does not rule out a distinct
email-linked/property-linked account. Reuse complete current evidence rather than
starting discovery again on continuation.

For exact email or full-name discovery use official `search-customers` (queryString); verify by UUID via `get-customer`. Do not infer identity from rank.
Use only returned query IDs (action search limit 25); do not infer an email
action from the phone action or treat a human login as a customer match.
Reuse the results and verify exact contact ownership
on each relevant UUID with `get-customer`. A denial, failed or incomplete
lookup is not an empty result. Do not bypass access controls or change accounts.

Classify only after this check: distinct qualifying same-person accounts require
the existing Admin merge followed by cleanup; one verified UUID with extra
contacts and no unresolved separate-account candidate takes single-profile
cleanup below. Unrelated accounts retain their separate identity/misassignment
guards. Multiple contact rows alone do not prove multiple accounts, and multiple
same-name rows alone do not authorize merging. If a candidate cannot be resolved
because evidence/access is missing, keep the original task pending and report
that precise detection blocker; never label it cleanup-only or post around it.
Retain candidate UUIDs, qualification decisions and completed receipts through
the original workflow. These checks do not run for ordinary tool-free drafts or
skill maintenance and do not authorize unrelated customer searches.

## Single-profile OpsHub cleanup — no merge needed

When the detection check establishes one verified caller profile with extra
emails or phones and no unresolved distinct-account candidate, skip Admin and
clean that exact OpsHub customer. The caller number not being attached to another
page is insufficient on its own; check the observed emails, other numbers and
property customer links first as above. Never create a duplicate to merge.

Keep one correct primary email and one correct primary phone on the selected
caller profile, removing its extra entries. Reuse the verified original caller
number and any explicitly supplied/confirmed keeping email, including earlier
answers retained with this request. Do not ask again because a confirmed value
was omitted from the latest message. If the keeping email is genuinely unknown,
ask which email is correct using the actual known candidates as explicit answers
under Required answers above, with typed entry for another email. If several
phones exist but the correct phone is unknown, ask only which number to keep.
Collect all known missing choices together before editing. Do not choose from
list order, a primary badge or email spelling. Missing email alone does not
authorize inventing one or block an otherwise valid phone-only caller under the
containing workflow.

Once a real extra-contact issue, identity and necessary keeping-contact facts
are established, the original authorized post/escalation includes that cleanup
without another workflow approval. The MCP change preview still requires an
explicit answer. Same-number-only
repetition does not qualify. Establish a safe nonempty edit before sending
`OpsHub profile cleanup started — no merge needed`,
skip steps 1–5 and enter steps 6–7 on the same retained customer UUID without
the Admin-verified status. Use the MCP contact procedure below,
preserve unrelated fields, save once and verify the full persisted lists before
step 8 continues the original authorized task. If already correct, reuse the
fresh complete read, skip the write and second read, and report no changes needed,
not cleanup started/completed/verified. Preserve draft-only/paste-only limits;
maintenance never authorizes live cleanup.

For consolidation, use the same tested runner in `consolidate` mode after
detection and keeping-contact choices are complete; this also applies after a
verified Admin merge. An explicitly selected first/last pair can be included as
`nameCorrection` with `nameCorrectionConfirmed: true`; an unresolved name choice
still blocks. This supported delta saves the selected name and contact removals
together without resubmitting unchanged legacy fields through the full form.
Never use that mode
to bypass detection, select contacts, resolve an identity conflict or submit an
unreviewed merge. Keep the Admin identity/candidate/warning review boundaries.
For Agent 360 merges, use the staged `scripts/merge_actions.js` runner in the
execution reference: a focused identity read, a warning-review result, then a
grouped submit/result check. Load trusted helpers without printing source;
do not regenerate their browser plumbing between model turns.

Keep a blocked task pending with `OpsHub profile cleanup blocked` and the actual
missing fact, failed save or unverified field, never an unverified merge. Reconcile
an uncertain save before another write. Report verified cleanup separately from
posting; use `OpsHub profile cleanup completed — no merge needed` only after both
cleanup and the original authorized posting succeed. Never claim an Admin merge
on this path. This sole-contact cleanup applies to the selected caller, not
unrelated profiles or legitimately shared numbers on other accounts.

## Verified-caller sole-phone recovery

During an originally authorized post/escalation or account-cleanup task, the
other retained profile qualifies for recovery into the selected caller when:

- The original caller's full normalized phone and exact keeping customer UUID
  are verified, and the XA has selected the caller's identity and keeping
  contacts. Reuse prior selections; never choose a survivor by list order.
- A complete current phone list for the exact other UUID contains only that
  verified caller number. Count distinct normalized numbers, not typed rows.
  Omitted or collapsed additional phones are unknown, not proof of a sole phone.
- The XA or retained verified evidence confirms the number is incorrectly
  attached there, not legitimately shared. A retained different-person answer
  paired with wrong attachment satisfies this assignment fact.

**Call Notes action choice (before any change).** On an authorized XA Call
Notes post for this exact different-person, incorrectly attached sole-phone
pair, the XA chooses the scope. This takes precedence over automatic merge
and cleanup requirements for this case only. Caller and wrong-attachment
answers establish facts, not the action. If no action has been chosen, show
the profile comparison and identify the keeper. Explain before the choice
that merging is irreversible, combines histories and can permanently delete
the other profile's qualification data. Posting only leaves both profiles
and the phone issue unchanged. Keep the note pending and ask once:

How should I finish this call?

- Merge and post note
- Post note only

Reuse the explicit choice for this same pending request, including from a
saved pre-submit refusal. Recheck the original caller, exact pair, phone
evidence, action scope and prior outcomes first. A changed target or phone
list invalidates the choice. Reconcile uncertain actions read-only. Never
assume eligibility from the button, a prior refusal or a bare "yes".

- **Merge and post note**: follow the Admin warning and survivor preservation
  procedure below. Verify before posting. Never fall back to posting alone on
  failure, a restriction, or a pending warning or cleanup approval.
- **Post note only**: skip Admin and all profile/contact changes. Return the
  verified original caller UUID to Notes for only the original missing CONTACT
  post, once, with the usual identity, duplicate and receipt checks. Report
  separately that the phone issue remains unresolved. Never treat the choice
  as confirmation of sharing or queue a later merge. This is not available
  after a submitted merge, for another unresolved conflict, or for any other
  workflow. Never repeat a verified note or change a draft-only request.

For merge execution this is Sam's standing correction path, including a named profile
with a different email. Do not require common account ownership, another merge
approval, a replacement number or a failed removal attempt. Do not block on a
missing sole-phone removal control. The complete phone list determines merge
versus phone cleanup; a missing control does not. This is explicit correction
authority, not an assertion that both accounts belong to the same person.
Caller verification alone does not settle shared use. If different people are
already established and only assignment is unknown, show the comparison and ask:

Why is the caller's number on the other profile?

- Incorrectly attached
- Legitimately shared
- I'm not sure

Reuse a confirmed answer. Do not request details when the missing step is
system work. Name the blocked check and the specific next action instead.
A blank display or omitted list requires the complete saved read. A truly
empty list alone supplies no wrong-number link: use the split-profile rules
for a verified same-person phone-less account. Never assume a hidden number.

Before the irreversible submit, inspect the exact retained pair under the
existing Admin target/warning checks and reconcile changed evidence. If another
distinct saved phone is found, do not use this exception: take the cleanup-only
path below and remove only the caller number. Preserve legitimate shared use.
A failed, uncertain or completed merge retains the existing no-replay guards;
never substitute another open record or repeat a final confirmation click.

Freeze the verified caller UUID, existing name, complete contacts (including
secondary entries, primary flags and phone types), roles and preferences before
merging. Keep that UUID and profile intact. This overrides routine sole-contact
consolidation in steps 6–7. Do not edit the caller in preparation for a merge.
Compare the fresh survivor to that snapshot. An unchanged caller needs no write.
Only undo changes introduced by this merge, such as a transferred email or
changed name. Never remove pre-existing caller contacts. Use the supported
nameCorrection with nameCorrectionConfirmed: true for exact name restoration,
not a new name choice. Use consolidation only if its entire verified plan
restores the snapshot; otherwise use the contact procedure's narrow edits.
Require preview approval for any edit. If preservation cannot be verified,
stop with the specific difference, retain the merge receipt and keep posting
pending. Never repeat the merge. Verify the complete original caller profile
before continuing only remaining originally authorized posting.
Apply existing missing/malformed-name and email-format handling only to genuinely
unresolved caller facts. This scoped identity/contact cleanup does not authorize
purging histories, property links or other non-contact data. Source maintenance
never resumes a live case.

## Unrelated-profile phone cleanup

Classify each retained match separately using the verified caller and selected
name/email. Apply qualified sole-phone recovery above first. Otherwise merge
only qualifying same-person duplicates; account ownership and phone assignment
remain separate facts. A different displayed name or selected caller email does
not settle either fact by itself. Reuse compatible-name and prior same-person
confirmations. An unnamed phone-only duplicate keeps its existing exception.

For unresolved ownership outside qualified sole-phone recovery, ask **How is
this second profile related to the caller?** Identify the retained profiles
outside the independent explicit answers:

- Both profiles belong to the caller; merge into the selected caller profile
- It belongs to a different person; the caller number is incorrectly attached
- It belongs to a different person; the number is legitimately shared
- I'm not sure

Do not assume distinct people in the question. Retain a prior wrong-attachment
answer and caller selection; do not ask them again. If that answer and a complete
sole-phone match qualify for recovery, follow that section including its Call
Notes action choice without a same-person question. If the exact profiles are explicitly confirmed as caller
duplicates instead, keep the selected name/email and take the usual Admin merge,
survivor cleanup, verification and remaining originally authorized posting.
Neither path requires another merge or posting approval. Source maintenance
never resumes the live task.

For a different-person profile with another distinct saved number and confirmed
misassignment of the caller number, remove only the caller number in OpsHub.
No Admin merge is needed. Keep the selected caller's profile, name, email and
original phone intact. On the other profile preserve its identity, every other
contact, role and communication preference. Do not apply survivor sole-contact
consolidation, overwrite its name or remove its email/legitimate numbers.
Preserve legitimate household, business or agent shared use. If assignment is
uncertain, ask only that fact before editing. Required facts and original action
authority suffice for scope; the exact MCP preview still requires approval.

Retain each exact target UUID and match its full displayed identity, not name
fragments; one multi-part name does not establish several profiles. Inspect its
full contact lists immediately before editing. Read every saved phone row
through MCP first. Only for a genuine UI-only gap, expand additional-number
disclosures in the scoped editor.
A compact lookup, collapsed list or single input does not prove a sole phone.
If a fresh complete list contradicts a prior sole-phone claim, use the fresh
list to choose cleanup rather than merge. Missing complete evidence is its own
blocker, not permission to guess. Use only the supported contact-list update or
scoped editor; never invent a payload, create a replacement number or delete an
account to avoid a contact restriction.

When the wrong number is secondary, retain the existing legitimate primary.
When it is primary, use the other verified saved number as primary and remove
only the wrong number in the same scoped save. Reuse a confirmed replacement;
exactly one verified legitimate alternative needs no new choice. With several
alternatives and no confirmed primary, ask only which existing number to use,
listing the candidates as independent answers. Do not select by row order or
remove other valid contacts. Save once and freshly verify that the caller number
is absent there, every other contact is preserved and the caller still retains
the original number. An uncertain save is reconciled before another write.

A missing removal control alone never authorizes merging. A complete sole-phone
match with caller selection and confirmed misassignment instead takes recovery
before testing removal. For remaining cleanup-only targets, inspect the supported
MCP schema first, then only a permitted editor fallback. A real access/edit restriction
retains the exact blocker; do not merge a multi-phone profile as a workaround.

For mixed targets, complete required Admin merges first. Plan survivor
cleanup and confirmed wrong-phone corrections together for **one combined
cleanup approval** below. Apply and verify the survivor first, then each
remaining correction, before step 8. If no required Admin merges remain, skip Admin and perform only
remaining cleanup and original posting. Preserve concrete missing facts/access
blockers and independent merge/cleanup/posting receipts. Reuse completed steps
on continuation and never repost an already verified note. Report an Admin merge
only for a verified merge, not phone cleanup. Maintenance authorizes no live edit.

## Newly supplied keeping email

When the XA gives a different primary email, reuse the exact-email ownership
check or perform it once if missing. An unused address does not identify the
survivor. If it is not already selected, ask which existing profile should
survive **and receive that address** alongside any other genuinely missing
choices. Offer the retained profiles as separate answers. Never create a new
account or infer the survivor from the email, name or list order.

If the XA has explicitly selected that recipient for the new address, the
same-person, original caller, email-format, ownership and write-authority
checks all passed, and the selected profile has no email, handle that approved
prerequisite in this same run. Use the MCP contact procedure below for a
new primary on a blank profile. Add only the confirmed email to that exact UUID,
save once and verify persistence and unchanged other contacts. Do not ask
the XA to add it manually just because the existing-contact delta planner
cannot add it. Never overwrite a different address, edit credentials or change
another profile. If already added, verify and skip the save. A conflicting
owner, missing permission or uncertain save requires reconciliation, not a
retry. Keep the merge, cleanup and original posting distinct and pending.
For a freshly verified address that Admin search has not indexed yet, use the
single guarded updated-keeper recovery below before returning a blocker.

## Execute once, in order

Steps 1–5 apply to required same-person Admin merges and qualified verified-caller
sole-phone recovery. Single-profile cleanup
enters at step 6 as specified above and keeps its own statuses; step 8's merge
completion status applies only when a merge occurred. Admin availability is not
a gate for either OpsHub cleanup-only path.

Once the required decisions are resolved, keep the same workflow running
through all remaining qualified pairs, contact verification and the originally
authorized deliverable. A ready-state transition, warning review by the agent,
or a completed pair is a progress update, not a handoff to the XA. Retain the
survivor UUID, individual answers, corrected call details and per-pair receipts.
Never ask for “continue” or “try again” to cross those boundaries. Do not
restart the task, discard a usable window between stages, or retry a customer write.

**Next duplicate after a verified merge:** On Agent 360, including a saved
Continue or Try Again, use the current `admin_access.js` adapter's
[`io.openRemaining`](references/browser-execution.md#next-pair-background-recovery)
for the next distinct pair, not a cached selection wrapper. If the old Admin
page reports focus, stop input there. The helper can replace a verified,
pristine task window once in this run, then recheck the same keeper and
fresh candidate pane. Never ask the XA to switch windows or press Continue
again for that check. Review the remaining pair and warning independently.
Reuse its own entry in an approved group below. A one-pair decision or
completed receipt never transfers to another pair.
If every pair is verified, skip all browser recovery and proceed straight
to the OpsHub MCP cleanup preview or verified no-op, then the remaining
original steps. A real access, identity, focus or uncertain-action blocker
stays pending; report verified pairs and the specific pending step separately.

**Agent details:** wait for the selected cards' Agent fields to settle using
the current navigation and merge helpers before comparing snapshots. A helper
result of `agentStatus: ""` means a stable, explicitly blank status on a
ready form, not a verification decision. For an agent keeper and a qualified
non-agent duplicate with the same phone, pass the removing profile's complete
retained `get-customer` customer object as `nonAgentDuplicate` on every
`nav.bindAgent360` call, including continuations. This includes a named
non-agent with its own saved email as well as an unnamed phone-only profile.
Only explicit `isAgent: false` and the execution reference's matching
card evidence qualify. A missing Agent section alone is insufficient.
Keep the normal keeper, warning and submission
checks. Admin disables these controls during
validation. Continue to normal warning review only after the helper is ready.
Null, missing or conflicting Agent evidence is different: if the helper returns
`agent-details-not-ready` before any submission, report "Account merge blocked
before submission" with the affected card, the specific `agentIssues` reason
in plain language and any pending note. Use that result without repeating
the same timed-out read or asking for another blind retry. Do not
describe this as an Admin rejection or failed note post. Different
settled Agent Verification Status values on two confirmed same-person profiles
are not by themselves a changed target, a license conflict, or a request for
agent verification. Review each card against itself and inspect the actual
Admin warning in this run.

**Confirmed agent duplicates:** For the exact XA-confirmed same-person accounts,
when the confirmed primary email and verified original phone identify one
Unrestricted, Fully Verified agent keeper, use its existing agent details,
including its MLS ID. “Use the unrestricted profile” also answers a pending
identifier choice for that unique matching keeper. Apply this on the first
pass and on continuation, including a prior stop based solely on different
identifier strings. A different MLS entry on a duplicate alone does not prove
a different person. Do not ask which number is correct, guess its type from
its format, edit credentials or require a new verification. Continue the
normal bound Admin warning review, required cleanup and original escalation
or note in the same run. Never choose by trust level alone.

Competing verified credential owners, contradictory identity evidence,
an ambiguous keeper, explicit credential loss or replacement, access
restrictions, a changed target or an uncertain write still block. Name the
specific conflict, not just “verification required”. If a real choice remains,
show the comparison and list each supported profile and identifier as a
separate answer. A choice cannot clear an actual restriction. Never change the
survivor or promise verification transfers. Follow step 8 for an original
verification request.

**Final Admin warning review, including saved continuations:** after an explicit
**Merge and post note** choice, use the execution reference's pair-bound
`runner.reviewAndContinue` after inspecting the identities and reconciling
prior outcomes. It performs the exact standard warning review and journaled
submission together. On verified success go straight to survivor verification
and the pending note. Do not call submit again. For other authorized merges
use the staged `runner.review` and inspect the returned warning yourself.
For a saved stop at the first Merge button, reload the current merge helper
and execution reference on authorized continuation. Reconcile prior outcomes
and recheck the same pair. The helper handles an off-screen button once.
If still blocked, name the specific failed check and whether submission was
attempted. Do not ask for a blind retry or bypass a covered control.
“This qualification data will be deleted” on the removing card or “kept” on
the keeper describes the ordinary irreversible merge. It is not an Admin
rejection or another XA decision. For an already authorized, verified merge,
including **Merge and post note** in sole-phone recovery, proceed in the same
run to the journaled `runner.submit` phase once after review. Do not close
Admin, ask for review, or stop solely on this notice. It is not proof of a
merge. A deletion on the keeper, unbound notice, mixed error, unexpected loss,
restriction or changed evidence is not this case. Never infer approval from
the label. Apply the separate login gate below.

For **Resume merge and post** after a saved stop before submission, preserve the exact original action choice
and caller, verify the journal and prior outcomes first, then recheck that
pair and its current warning. Never submit from old prose or an old snapshot.
Do not present the initial two choices again. Never switch on failure or
bypass another restriction. Reconcile uncertain actions read-only.

**Directory check before the login list (Sam's standing merge preference).**
On an authorized merge with a confirmed keeper, check each verified
same-person non-keeper whose current primary email is exactly on the
@opendoor.com domain. Before opening Admin or asking for login approval,
use the [employee directory check](references/browser-execution.md#employee-directory-check).
An explicit Glean Employee Search no-result for the exact address means
**leave only that duplicate separate and continue**. Do not ask the XA to
skip it, change the keeper, disable a login or escalate. Never delete or edit
the excluded profile, remove its phone, count it as merged, or include it
in login or cleanup approvals. Report it briefly as excluded. A directory
miss does not establish non-employment, account ownership or login status.

Do not apply this to the keeper, a secondary email, a similar domain,
unrelated people or unresolved identity. A possible employee match,
failed, partial, unavailable or inconclusive search is not a miss. Keep
protected-login, authorization, explicit exclusion and uncertain-action
safeguards below. No directory lookups for drafts, maintenance, ordinary
posts or other domains. After a submission never auto-exclude an uncertain
attempt: require the exact protected rejection and scoped journal below.

**One login decision for multiple same-person duplicates.** Once the keeper
and exact caller group are known, list the keeper and each remaining duplicate
by linked profile and its own primary email. Exclude other people, shared or
misassigned numbers, completed pairs and phone-only accounts from login consent.
For accounts still in scope, prioritize inspecting a proposed removal with an
@opendoor.com primary email for a protected login. An email alone is not
proof of a login. Apply the protected-login stop below before partial work.

For two or more distinct eligible duplicate logins or potential logins,
include this decision **once**, alongside any final independent name choice
when possible. Say exactly which login stays and which listed addresses, if
they have a separate login, will be permanently blocked from signing in or
registering again. Explain that merges are irreversible and can delete the
removing profiles' qualification data. Use Profile comparison with Keeping
and Removing rows. Do not claim uninspected logins exist.

Disable the listed duplicate logins and merge these profiles?

- Yes, disable the listed duplicate logins and merge
- No, leave the remaining profiles unchanged

Retain the explicit group answer under the [bound login procedure](references/browser-execution.md#bound-login-decisions).
An equivalent prior informed instruction covering exactly those logins counts.
Email, identity, name, a prior single-login answer or generic approval alone
does not. On decline stop. On approval inspect each warning, submit and verify
each covered pair sequentially without another XA click. Do not ask about
phone-only pairs without a login warning. Stop on changed scope, actual
restrictions, conflicting evidence or unverified outcomes. A new login or
consequence needs its own review. Keep the separate MCP preview for actual edits.

**Explicitly leave one protected duplicate separate.** When the XA says to
skip the @opendoor.com profile and proceed, narrow this retained request only.
This is not an instruction to change the keeper, disable that login, remove
a contact on the excluded profile, or abandon the remaining merge and note.
This explicit instruction is independent of the standing exact directory
check. A domain, error or generic continue alone never excludes a record.
Require a unique identified same-person duplicate, confirmed keeper
and current distinct records. Never exclude the keeper or an unrelated person.

Before any submission on that pair, retain the explicit exclusion with its
UUID and omit that account from the plan. For either exclusion path after submission, require the
exact protected-login rejection and the [scoped journal](references/browser-execution.md#explicit-protected-profile-exclusion)
before proceeding. On a saved continuation with missing in-memory journal,
use the same reference's read-only `runner.recoverJournal` on the original
call's recorded observations before declaring them unavailable. Reload
current helpers after a source refresh, including on a resumed session.
Unknown outcomes, a different error, changed identity
or another unresolved attempt still stop the workflow. Preserve the refused
pair as excluded, not merged, and the verified pairs as complete. Leave the
excluded profile, login and all its contacts untouched even if the caller
number remains there. Do not rediscover it as a duplicate or a wrong-phone
cleanup target. Keep the exclusion through later replies for this request.

Continue the remaining authorized pairs immediately with their own identity
and warning checks. Then verify the selected survivor, finish required
cleanup on in-scope records with exact MCP preview approval for changes, and
resume the original authorized post once. Report verified merges and the
separate excluded profile distinctly. The protected-login stop below applies
to required pairs, not an already reconciled excluded account.

**Protected login and XA review:** In this workflow the XA handles authorized
merges in Admin. Do not suggest or initiate Identity Escalations just because
there are duplicates or Admin protects a login. This is not a waiver of an
actual access restriction, credential conflict or Trust & Safety hold.

If Admin would disable an Opendoor login, stop before submission. For a
previous attempt use the [bound login procedure](references/browser-execution.md#bound-login-decisions)
to distinguish a verified protected-login rejection from an uncertain write.
If the XA has already approved the exact login loss, the approval is
settled. Do not treat it as missing, ask again or describe a rejection
as a risk to the keeper. Distinguish a normal login warning from Admin
actually refusing to disable the duplicate's @opendoor.com login. On a
confirmed refusal report "Admin rejected the merge" with that reason,
verified pair count and outstanding steps. No retry or approval will
change an Admin restriction. Preserve the original choice, verified pairs
and note intent. Never retry the rejected direction,
change an email to evade protection, skip a required pair or post early.

The XA's explicit keeper is settled. Preserve that exact UUID, role,
chosen email and original phone on every continuation. Do not propose a
switch, ask the XA to choose again or treat Admin's suggestion to keep
the other customer as a new selection. Name both as Opendoor profiles
identified by their emails, not as accounts with different companies.
Report whether the chosen profile already has the requested primary
contacts. Distinguish that from full cleanup, account consolidation and
sign-in: an Admin merge may retire the other login as a side effect even
when no deletion was requested. A contact change is not proof of login
transfer or a way to resolve a blocked merge.

Only if the XA independently requests an alternative review for the same
verified person, explain the affected logins, qualification data and agent
status. Review is not permission to change the survivor or disable a login.
Keep a real credential or access conflict blocked. Require a new explicit
survivor selection and exact informed login-loss decision before any changed
plan can run. Never reverse a completed merge. Verify any reported manual
resolution against the original pair before continuing. After all required
merges and cleanup, use the verified final UUID for the original note and
check its ID and full body on that CONTACT before claiming completion.

**Single login warning:** If no matching group decision covers this login and
Admin says the other account's login will
be disabled, first verify both IDs, the retained login and the exact login
at risk. Show the profile comparison and explain the actual sign-in and
registration consequences. Ask only for this new decision if not already
answered for this exact warning, before the irreversible click:

Should I disable the other login and complete this merge?

- Yes, disable that login and merge
- No, leave both accounts unchanged

Use the execution reference's single-pair login-loss approval. This exception
does not add a confirmation to routine merges, authorize another account,
or resolve a credential conflict, access denial or uncertain submission.

**One combined cleanup approval.** Once all in-scope merges are verified,
resolve any remaining contact choices together and prepare every ready
contact change for this same request before asking for approval. Include
the keeper's email, phone and any confirmed name change in one update,
plus the narrow wrong-number fixes on other verified records. Do not ask
for the keeper's cleanup first and only then prepare the other records.
Use the [grouped cleanup procedure](references/browser-execution.md#grouped-cleanup)
for multiple targets. Do not mix callers, requests or prerequisite edits.

Show one **Contact cleanup preview** outside copy boxes. List each linked
target, what stays, exact removals, additions and primary changes. Omit
no-op edits; no edits means no approval. Use only one decision for all
displayed changes, including across profiles:

Apply all listed contact changes?

- Yes, apply all listed changes
- No, leave contacts unchanged

One explicit approval of that complete preview covers each exact listed
edit. Do not re-ask between records or for the original authorized note.
Identity, keeping-contact and login approvals are not cleanup approval.
Decline means no edits. For a partial answer, never infer consent for the
rest. Stop on stale evidence, missing approval, failed verification or
uncertainty. Preserve successes and reconcile before any further action.
Reuse unchanged preview evidence, but never transfer approval to a revised
set. If a change requires a new decision, show all remaining edits together
once, highlight the difference and omit verified work. Keep a separate
receipt per target. After verification resume the original authorized
post once, with the surviving UUID and required read-back.

**MCP contact procedure for every authorized cleanup.** Keep any Admin
pair receipt and survivor across replies. Never repeat a merge to finish
cleanup or a note. This also applies without Admin, including a single
profile, an explicitly requested repeated entry, a confirmed misassignment
and a newly supplied keeping email.

When a verified merge is followed by a cleanup blocker, keep the merge
receipt, survivor, original caller and remaining posting intent separate.
**Preview contact cleanup** continues only this survivor's MCP preparation.
Never reopen Admin, repeat a merge or submit a contact update on that
command. Reconcile any uncertain write read-only first. Reload the current
contact helpers after a source refresh, not a cached earlier function.
Use `cleanup.prepareHosted` in the contact-only procedure for consolidation;
it batches preservation checks and prepares the exact preview without UI.
If the verified survivor or original authority is unavailable, stop for
that fact. Do not infer a completed merge from the button or prose alone.

1. Reuse the complete current target snapshot, or read it once. After a
   merge, start from a fresh survivor read. Use the
   [contact-only procedure](references/browser-execution.md#connector-first-contact-only-update)
   without loading browser setup. Plan only the exact authorized changes.
   No change means no preview, write or redundant verification.
2. Describe `update-customer` once. Reuse the helper's validated preview
   when prepared; otherwise preview its exact variables via
   `opshub_execute_mutation` without `confirmed`. Show the target, retained
   contacts, precise additions/removals/primary and name changes, and pending
   work. The workflow's identity and keeping-contact choices are not approval
   of the preview. For multiple targets use the combined question above
   instead of this one. For a single target ask once:

Apply this exact contact cleanup to the selected profile?

- Yes, apply this exact cleanup
- No, leave the contacts unchanged

3. Wait for explicit approval of that preview. On decline leave contacts
   unchanged and report dependent work still pending. Recheck the original
   request, operator, target, complete saved state and exact plan. A change
   invalidates approval; resolve it and preview any revised edit anew.
   Submit the identical variables once with `confirmed: true`. Require the
   production `customerService.update.updatedCustomer.uuid` to match and
   verify the saved result per step 7 before continuing.
4. Only a verified pre-submit capability gap (missing UI-only data or an
   edit MCP cannot uniquely target) permits the scoped background editor
   under browser guidance. Never switch surfaces for denial, authentication,
   missing approval, errors, changed identity or uncertain writes. Reconcile
   uncertain outcomes read-only through MCP; no retry or dependent action
   on an unverified result. When permitted, open only the verified
   `https://opshub.apps.opendoor.com/customers/<retained-UUID>` in a separate
   unfocused task window. Check a wrong route immediately. Follow the
   [scoped editor procedure](references/browser-execution.md#contact-editor-targeting-and-same-run-recovery)
   including disabled Save diagnostics, one form-associated save and one
   fresh verification. Never edit an operator-owned form.

**Home Access Status is not identity or merge permission.** For an otherwise
authorized, qualified pair, different profile labels (e.g. Deny on an unnamed
phone-only duplicate and Unrestricted or Restricted on the keeper) do not
invalidate the confirmed destination, email or caller phone. Continue straight
to the normal warning review in this run, without a status investigation,
repeat approval, closing and reopening Admin, or a separate verification task.
Never pick a survivor by access level, change access, or claim the merge grants
access. An actual merge restriction, explicit access-changing consequence,
Trust & Safety hold, changed identity/contact or uncertain write is different:
respect that constraint and retain the original answers and receipts.

1. Send `Account merge started`. Reuse the original lookup's surviving customer UUID, supplied phone, duplicate IDs, and confirmed primary email; retain them through completion. Avoid another lookup unless evidence is missing or contradictory.
2. Open Admin in a separate **unfocused** task window using the selected browser's documented controls under `browser-navigation`. In Skill Router, use the re-enabled Agent 360 MCP connection; desktop chats may use native ChatGPT Chrome when supported. A tab group in the operator's window is insufficient. If the selected surface cannot provide the required background window, report that precise capability blocker and retain the pending workflow. Reuse an existing window belonging to this workflow if available. Never reuse the user's active tab or steal focus.
3. Open `https://admin.opendoor.com`, wait for readiness, click the visible Customers link and search the full confirmed primary email. Use **Admin access readiness** in the execution reference: allow the bounded Okta transition/recovery, not a new approval for a transient Connecting screen. A genuine password, MFA, account choice or access restriction still stops. For Agent 360 reload the current `scripts/admin_access.js` after a source refresh. Use its `io.openCustomers` → `io.search` → `io.openKeeper` sequence in the same call, including for a fresh authorized continuation. It checks the exact bound tab, not the count of active tabs across windows. After the verified Customers click and visible form it navigates that same task tab to Admin's read-only search results using the encoded query. This replaces typing and Enter **only for Agent 360 Admin**: never use browser_fill, browser_press_key, pointer clicks on Search, scripted form submission, hidden APIs or focus changes. When the exact duplicate is not suggested, use the execution reference's pair-bound io.search on the verified keeper's merge page with the retained duplicate UUID and that second profile's own saved email and phone, not a raw query. Search by the duplicate's distinct email first, otherwise its own verified phone. The caller phone is a desired final contact, not a search key unless it is actually saved on the duplicate. A loading or unverified search is not an empty result. Recheck the pair before warning review. Preserve the original target, decisions, authorization, journal and receipts. Stop on real focus or binding loss. On supported native Chrome only, fill the verified visible input and press Enter once. Never skip the Customers click, guess a record URL, use an OpsHub UUID as an Admin ID or search by name. Verify an exact primary email in the visible result row and its actual numeric Admin href, reusing a matching auto-opened record. Follow bounded search recovery in the execution reference if needed. Only use a verified alternate identifier when the primary email is unavailable or the documented newly saved email exception applies.
4. Open the primary-email record (the **keeping** customer), then reach **Links → Merge** using the tested customer-to-Merge navigation helper in the execution reference for an already-retained exact pair on Agent 360. Reuse its current sources and grouped visible-control checks instead of improvising selectors or separate click/wait turns. If already on this customer’s Links page, skip the Links click; if already on its merge page, skip navigation entirely. Select the qualifying duplicate immediately using its reviewed current descriptor; opening its details is inspection and does not submit a merge. A failed navigation click stops dependent waits/actions, never a ten-second wait for a page that was not opened. Check the displayed keeping customer and primary email, review the irreversible warning, then click **I'm sure. Merge them.** under the existing workflow authorization. The agent handles ordinary Admin confirmation. Apply the separate login warning gate above before any submission.
5. Immediately after the final click, send `Merge submitted — checking Admin result`. Inspect the automatically updated merge screen once, tied to the retained keeping/duplicate pair. **Admin completion does not require a lasting banner or empty Potential Duplicates list.** Either a new `Merged customers` success toast for this submission, an explicit completed-merge receipt, or the settled post-submit transition from the inspected duplicate details + final warning to the same verified keeping account with the removing/merging details and warning cleared establishes completion. The last state is Admin's normal completion even if the old duplicate remains in the sidebar or the toast was missed. Require a ready, non-loading merge screen and the exact pre-submit pair; a blank initial page, generic green keeping checkmark, matching contact details, click acknowledgement, spinner or timeout is not completion. Use the read-only pair-bound result probe in the execution reference to capture this transition, not repeated screenshots or demands for another success indicator. Retain the verified pair's receipt and exclude it from subsequent merge actions even if it is still suggested. Inspect only genuinely remaining distinct qualifying accounts and perform their reviewed sequence once each; never reselect a completed pair to see whether it merged. For a genuinely uncertain submission, use one bounded result wait and, only if still ambiguous, one exact-account read-only recovery from the reference; never repeat the final click. If recovery cannot establish completion, report `Merge submitted; result unverified` with the actual missing evidence/access blocker and keep dependent work pending. Verify results yourself, never ask the XA to watch Admin or certify success. Once all required pairs are verified, leave Admin and continue steps 6–8 immediately; no refresh loop, event-history audit or second completion check.
6. After an Admin merge, report `Admin merge verified, checking contact cleanup`. Use the MCP contact procedure above on the survivor. For verified-caller sole-phone recovery, preserve the complete original caller snapshot as specified above. For ordinary consolidation, keep only the confirmed primary email and, when supplied, only the original caller phone as primary; otherwise preserve the existing phone list. Include an explicitly selected name pair in that same update. Respect the narrower repeated-phone, prerequisite and unrelated-profile scopes instead of consolidating those contacts. Resolve email-format or name choices first. Preserve unknown names unless the authorized rare temporary-name fallback is required. Never send replacement lists or unrelated fields.
7. Verify once with fresh `get-customer` on the exact target. Compare both complete contact lists, primary states, typed numbers, intended names, roles and preserved preferences with the reviewed plan. Reuse the runner's verified read, or the initial fresh read for a no-op. A primary-only result, mutation receipt or Admin confirmation alone is insufficient. For an already-established UI-only gap use the scoped editor verification in the execution reference only after a known successful save. Keep an unverified result pending with the exact missing evidence. Report `Contact cleanup verified, continuing the original task` only for a nonempty verified edit; for a verified no-op say `Contacts already correct, no contact changes needed`. Do not recheck during posting.
8. After verification, including required unrelated-profile phone cleanup above, immediately resume the original authorized XA workflow, not a new draft-only task. For a retained Agent Verification request, return the confirmed same-person pair, surviving UUID, original phone, chosen email and fresh saved evidence to the agent-verification skill's post-merge check before any Alfred, credential or note step. Contact cleanup alone never proves agent verification. Follow that owner's outcome and documentation rules; do not require a post for a verification that was unnecessary. A current escalation request such as `escalate to [person/team]` authorizes sending Slack and posting the CONTACT note: complete the escalation's routing/thread/coverage gates, send once, capture its verified permalink, then post the five-field note once to the surviving caller UUID. Do not ask whether to create a draft or send/post, and do not require another `send and post it` or `Post it`. Preserve an explicit draft-only/paste-only or do-not-send/post choice instead. For an authorized note-only task, post only that note. Reuse an already-successful Slack receipt and finish only the pending note; inspect uncertain outcomes before retrying. If this is a resumed run and the note is already confirmed posted, do not post it again. Send `Account merge completed — primary email and phone verified` outside the note only after the required cleanup and note posting succeed. Close the task window/tabs when done.

## Execution detail and reuse

Before an actual browser step, read [browser execution](references/browser-execution.md)
once together with the required shared browser-navigation guidance. This reference
contains Admin/Okta access readiness, search submission/recovery, state-based Admin navigation, scoped
contact-editor recovery and browser batching procedures used by steps 2–7.
It is not a prerequisite for asking the initial missing caller/identity/email
question. Reuse its current contents and verified context; do not restart
discovery or read browser procedures while the XA answer is still missing.
An explicit “Continue merge and note” in a saved call continues only its outstanding authorized steps after checking its existing receipts and uncertain outcomes, never a new caller or a repeat of a completed action. A refreshed entry source invalidates older execution-reference reads: reload
the current reference and trusted helpers once when browser work next becomes
necessary. For **Continue unfinished work** after a pre-submit Admin navigation
blocker, resume step 4 on the same verified keeping record when still bound.
Use the reference's direct `nav.bindAgent360(tools, ...)` and `nav.open`
(through `io.openRemaining` for a subsequent pair) with
the retained pair, answers, authorization and reconciled journal. A closed
Switch tabs menu is normal: navigate through the visible controls, not just a
visibility check or a request for the XA to open Merge. A previous assistant
request for manual navigation is not a missing identity answer. Never reuse a
failed dispatch wrapper. A changed target, actual access restriction, missing
decision or uncertain submission still blocks navigation; verified actions
stay complete. Read-only checks and maintenance never run this continuation.

- **Finish posting verification once:** retain the original note body, surviving UUID and successful creation receipt. If a read-back is required by the containing workflow, prefer an available fresh authoritative current-note read or the newly rendered note card on that exact customer; compare the full intended body and available author/time evidence. If only a page refresh/revisit can expose the new note, do that once; it verifies the note, not the already-verified contacts. Once it matches, verification is done even if the UI does not expose the returned note ID as a DOM attribute. Do not search the whole page/history, inspect note HTML/ancestors or rediscover tools after that match. A receipt without the required read-back, a text fragment alone, or an unrelated old note is insufficient. If read-back cannot be established, use one focused recovery, then report `note accepted; read-back unverified` with the concrete blocker; never post again or claim failure of already-verified cleanup. Keep cleanup and posting statuses distinct so the operator can see what is actually pending.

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

## Failure and output

For a newly saved email only, the search recovery in step 3 includes the
execution reference's updated-keeper check. A normal delay is not a request
for renewed permission. If bounded recovery fails, give the exact failed
check, what was already verified, whether submission was attempted, and only
the specific missing input or intervention, if any. Do not offer a generic
continue prompt as a remedy for an actual restriction.

If an Admin merge is required, including qualified sole-phone recovery, and Admin remains blocked after the search submission and same-run recovery above, report the specific observed blocker; do not merge in OpsHub. Admin availability is not a gate for the unrelated-profile cleanup-only path. **A failed or delayed Admin search does not authorize posting the note to the chosen email profile. Keep the note pending until merge and cleanup are verified.** Recover in the current run without requiring the user to repeat the merge request. If cleanup fails after an Admin merge, report **merge succeeded; cleanup blocked**, stop before posting/completion, and never reopen or redo the Admin merge. If posting alone fails, report verified merge/cleanup and the posting blocker accurately. Never attempt to reverse a merge.

Keep merge statuses outside the OpsHub note. Internal consolidation and contact cleanup are not the caller-facing solution: omit them from the five-field note unless the XA explicitly asks to document them. Preserve the original call resolution and guidance the XA gave the caller, including any stated scheduling restriction or team-lead direction. Never replace that solution with a merge summary or claim a scheduling action merely because a merge succeeded. If the XA requests merge documentation, include it only after verification and avoid unnecessary personal data.
