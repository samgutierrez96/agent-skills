---
name: xa-admin-account-merge
description: Detect and resolve duplicate customer profiles or extra contacts during an authorized OpsHub XA workflow, including named phone-only callers and incomplete seller identity on a known property. Merge same-person duplicates or qualified verified-caller sole-phone profiles in Admin, clean one profile without a merge, or remove confirmed misassigned phones; ordinary drafts and maintenance authorize no customer actions.
---

# XA Admin Account Merge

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

For a required full contact read use hosted `get-customer` with the verified
UUID. Confirm complete typed primary and secondary lists. Where the verified
delta plan applies, use the official `update-customer` action only if its
described input supports the exact reviewed delta and the shared preview
and approval gates are met. The existing local runner is not a hosted tool.
Never reissue a save, use a replacement list, bypass a denied action or
substitute contact cleanup for the separate Admin merge.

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
`otherPhoneNumbers[].number.value`. This query omits secondary emails and phone
types; that limitation alone does not trigger browser work or block a routine
post. Do not repeat a sufficient read. An activity-only `list-events-for-customers`
is not saved-contact evidence; do not scan event history or guess a query.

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
Reuse the complete snapshot during detection/cleanup, including the runner's
`before` callback; use its reader only for the fresh `after` read. Keep independent
identity/keeping-contact choices and all existing merge, cleanup and no-replay gates.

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
do not add merge/cleanup approval choices after those facts are established.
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
If it is new to this profile, use the supported scoped Customer Info editor to
replace the malformed primary and perform the confirmed name/contact cleanup in
one save; do not pass an unsaved address as an existing-contact planner target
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

Prefer the supported connector-only `UpdateCustomer` contact delta described in
the execution reference, even when names are valid. Its pure planner's
`planRepeatedPhone` path preserves all unrelated contacts and requires the
verified caller, full contacts, explicit repeated-entry cleanup request and no
account conflict. Pass `repeatedPhoneCleanupRequested: true` only for that
retained explicit request, never derive it from `cleanupAuthorized` or posting
intent. Read only that reference section/helper if execution needs it, not
browser setup. Use a background OpsHub editor only if complete saved contact
evidence is unavailable through the connector, or it cannot safely target the edit.
Use the tested `scripts/contact_cleanup.js` runner from the execution reference:
one orchestration call performs the qualified read → exact delta → fresh
verification. Its Agent 360 reader opens the scoped editor and decodes complete
contacts/preferences without another model decision. Load trusted helpers without
printing their implementation or raw profile data into the conversation. Do not
regenerate this plumbing, reconstruct contacts from memory, or return to the model
between ready deterministic steps. Return only the verified result or concrete
blocker, then finish the original authorized note/escalation once; continue posting
in that same tool call when its retained body and target are ready. Reconcile an
uncertain save before another write. Draft-only and maintenance authorize no edit.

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
without another removal, merge or posting approval question. Same-number-only
repetition does not qualify. Establish a safe nonempty edit before sending
`OpsHub profile cleanup started — no merge needed`,
skip steps 1–5 and enter steps 6–7 on the same retained customer UUID without
the Admin-verified status. Use the same supported contact-only update/scoped editor,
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

During an originally authorized post/escalation or account-cleanup task, merge
the other retained profile into the selected caller in Admin when:

- The original caller's full normalized phone and exact keeping customer UUID
  are verified, and the XA has selected the caller's identity and keeping
  contacts. Reuse prior selections; never choose a survivor by list order.
- A complete current phone list for the exact other UUID contains only that
  verified caller number. Count distinct normalized numbers, not typed rows.
  Omitted or collapsed additional phones are unknown, not proof of a sole phone.
- The XA or retained verified evidence confirms the number is incorrectly
  attached there, not legitimately shared. A retained different-person answer
  paired with wrong attachment satisfies this assignment fact.

This is Sam's standing sole-phone correction path, including a named profile
with a different email. Do not require common account ownership, another merge
approval, a replacement number or a failed removal attempt. Do not block on a
missing sole-phone removal control. The complete phone list determines merge
versus phone cleanup; a missing control does not. This is explicit correction
authority, not an assertion that both accounts belong to the same person.
Unknown phone assignment still needs its own focused incorrectly-attached versus
legitimately-shared answer. Caller verification alone does not settle shared use.
An unresolved selected caller/contact or incomplete phone list still blocks.

Before the irreversible submit, inspect the exact retained pair under the
existing Admin target/warning checks and reconcile changed evidence. If another
distinct saved phone is found, do not use this exception: take the cleanup-only
path below and remove only the caller number. Preserve legitimate shared use.
A failed, uncertain or completed merge retains the existing no-replay guards;
never substitute another open record or repeat a final confirmation click.

Freeze the selected caller's supported first/last fields, keeping email and
original phone before merging. Keep that caller UUID as the survivor. After the
verified merge, remove other contact entries from the survivor and restore the
selected caller's name if the merge changed it. That selected caller name is
already the name decision; do not offer the discarded name as another choice
or retain it because it became primary after merging. When restoration is
needed, pass the selected exact fields as nameCorrection with
nameCorrectionConfirmed: true through the supported cleanup path. Verify the
persisted selected name and complete desired
contact lists before continuing only remaining originally authorized posting.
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
sole-phone match qualify for recovery, merge under that exception without a
same-person question. If the exact profiles are explicitly confirmed as caller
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
authority suffice; do not ask another cleanup/removal/posting approval.

Retain each exact target UUID and match its full displayed identity, not name
fragments; one multi-part name does not establish several profiles. Inspect its
full contact lists immediately before editing. Expand additional-number
disclosures and read every saved phone
row, using sufficient documented MCP evidence or the scoped Customer Info editor.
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
editor/schema before reporting removal unavailable. A real access/edit restriction
retains the exact blocker; do not merge a multi-phone profile as a workaround.

For mixed targets, complete steps 1–7 for same-person duplicates and qualified
sole-phone recovery targets, then required unrelated-profile phone cleanup
before step 8. If no required Admin merges remain, skip Admin and perform only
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
prerequisite in this same run. Use the scoped Customer Info editor procedure
in the execution reference. Add only the confirmed email to that exact UUID,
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
restart the task, close its window between stages, or retry a customer write.

**Agent details:** wait for the selected cards' Agent fields to settle using
the current navigation and merge helpers before comparing snapshots. A helper
result of `agentStatus: ""` means a stable, explicitly blank status on a
ready form, not a verification decision. Admin disables these controls during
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
Admin warning in this run. Do not change the survivor, edit a license, promise
verification transfers, or start a separate verification case. A conflicting
credential identity, explicit credential loss or access restriction, changed
target or unresolved write still blocks. Follow step 8 for an original
verification request.

**Separate login warning:** If Admin says the other account's login will
be disabled, first verify both IDs, the retained login and the exact login
at risk. Show the profile comparison and explain the actual sign-in and
registration consequences. Ask only for this new decision if not already
answered for this exact warning, before the irreversible click:

Should I disable the other login and complete this merge?

- Yes, disable that login and merge
- No, leave both accounts unchanged

Use the execution reference's bound login-loss approval. This exception
does not add a confirmation to routine merges, authorize another account,
or resolve a credential conflict, access denial or uncertain submission.

**After a verified merge:** Keep the pair receipt and surviving UUID across
replies. Never repeat the merge to finish cleanup or a note. If hosted
`update-customer` requires confirmation, preview only the planned contact
delta. Show the exact removal, retained contacts and pending note status.
Ask separately, with these choices:

Apply this contact cleanup to the surviving profile?

- Yes, apply this exact cleanup
- No, leave the contacts unchanged

Only explicit approval of this preview permits confirmation. Recheck the
same survivor and saved contacts before applying it once. If the plan
changed, do not apply a stale preview. Verify the final saved contacts
before resuming the original note. Keep a denied or unverified CONTACT
operation pending with the specific blocker; never use a test write.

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
3. Follow the XA's demonstrated search sequence: **open `https://admin.opendoor.com` → wait for Admin readiness → click Customers → finish typing the full confirmed primary email → press Enter**. An Okta “Connecting to…” interstitial, including its generic “Sign in with your account” heading, is not a settled sign-in blocker. Apply **Admin access readiness** in the execution reference before asking for login: wait on that bound task tab, allow its one session recovery only before any uncertain customer write, and continue this run when Admin is ready. A real password/MFA/account-selection prompt, access denial or exhausted readiness recovery keeps the original workflow pending with its precise blocker, not another verification/merge decision or an ephemeral browser approval dialog. Use the visible Customers link; `a[ui-sref="customers"]:not(.nav-list-item)` worked in the October 22 checks, while the generic text selector selected a covered duplicate navigation link. Wait for `input[placeholder="Search"]` to exist before filling; a successful click does not mean the destination has finished loading. Keep that field focused with the cursor at the end. Use the selected surface's documented Enter control, then wait for and verify the actual matching result. If it does not appear, complete **Search submission and same-run recovery** in the execution reference before declaring a blocker; repeating Enter is not that recovery. Admin result links use numeric Admin IDs, not OpsHub UUIDs: wait for a result row containing the confirmed full email, read its actual href, and retain that Admin ID. Never wait for an OpsHub UUID substring in an Admin href; this wasted 15 seconds on October 26. Do not bypass the Customers click with direct navigation or scripted form submission. Do not search by name. Use a verified phone or other confirmed identifier only when the primary email is unavailable, except for the single verified-phone recovery after a newly saved email described in the execution reference.
4. Open the primary-email record (the **keeping** customer), then reach **Links → Merge** using the tested customer-to-Merge navigation helper in the execution reference for an already-retained exact pair on Agent 360. Reuse its current sources and grouped visible-control checks instead of improvising selectors or separate click/wait turns. If already on this customer’s Links page, skip the Links click; if already on its merge page, skip navigation entirely. Select the qualifying duplicate immediately using its reviewed current descriptor; opening its details is inspection and does not submit a merge. A failed navigation click stops dependent waits/actions, never a ten-second wait for a page that was not opened. Check the displayed keeping customer and primary email, review the irreversible warning, then click **I'm sure. Merge them.** under the existing workflow authorization. The agent handles ordinary Admin confirmation. Apply the separate login warning gate above before any submission.
5. Immediately after the final click, send `Merge submitted — checking Admin result`. Inspect the automatically updated merge screen once, tied to the retained keeping/duplicate pair. **Admin completion does not require a lasting banner or empty Potential Duplicates list.** Either a new `Merged customers` success toast for this submission, an explicit completed-merge receipt, or the settled post-submit transition from the inspected duplicate details + final warning to the same verified keeping account with the removing/merging details and warning cleared establishes completion. The last state is Admin's normal completion even if the old duplicate remains in the sidebar or the toast was missed. Require a ready, non-loading merge screen and the exact pre-submit pair; a blank initial page, generic green keeping checkmark, matching contact details, click acknowledgement, spinner or timeout is not completion. Use the read-only pair-bound result probe in the execution reference to capture this transition, not repeated screenshots or demands for another success indicator. Retain the verified pair's receipt and exclude it from subsequent merge actions even if it is still suggested. Inspect only genuinely remaining distinct qualifying accounts and perform their reviewed sequence once each; never reselect a completed pair to see whether it merged. For a genuinely uncertain submission, use one bounded result wait and, only if still ambiguous, one exact-account read-only recovery from the reference; never repeat the final click. If recovery cannot establish completion, report `Merge submitted; result unverified` with the actual missing evidence/access blocker and keep dependent work pending. Verify results yourself, never ask the XA to watch Admin or certify success. Once all required pairs are verified, leave Admin and continue steps 6–8 immediately; no refresh loop, event-history audit or second completion check.
6. After verifying the Admin merge, send `Admin merge verified — checking contact cleanup`. Read the surviving contact through the official MCP first; use a page only for a missing UI-only fact. For that fallback open the surviving OpsHub customer at `https://opshub.apps.opendoor.com/customers/<retained-UUID>` (plural `customers`, never `/customer/`) and inspect the **full email and phone lists**. Prefer an already-verified exact customer URL when retained. A 404 is a wrong route, not evidence that the customer disappeared: inspect the current URL immediately rather than waiting for Customer Info or returning through Admin. Keep only the confirmed primary email. If the XA lookup supplied a phone, keep that exact number as the sole primary phone and remove all others; otherwise preserve the existing phone list. Use the official delta path above first. Only for a pre-submit capability gap use the source-verified `UpdateCustomer` delta runner in the execution reference for qualified consolidation, including an explicitly selected first/last pair. Resolve any email-format review above before another write; then the runner preserves unchanged unknown-name fields without silently dropping a confirmed name correction. An unresolved name choice still blocks. Preserve unknown names unless the rare fallback is actually required. It requires complete saved contact evidence, exact number/type targeting, and fresh verification; deltas are not replacement lists. Otherwise use the scoped customer editor, remove extra contacts in one pass, and save once with its exact form-associated Save. A generic `edit_customer.fields` object does not establish list support; never guess keys or try speculative writes. If Save is disabled, use the read-only full-form probe and the supported contact-only path before reporting the precise blocker, not another request to do the same edit manually. Preserve unrelated fields and communication preferences. If already correct, skip the write.
7. Perform **one fresh read** of the surviving OpsHub profile after cleanup; verify the complete lists show only the primary email and, when supplied, only the original phone with the same number. If a corrected name was selected, or the rare authorized temporary-name fallback was required, save its exact first/last fields with the contact cleanup in step 6 and verify those fields in this same read, preserving roles and all unrelated fields. If the fresh complete step-6 read already proves every desired field is correct and no write is needed, it satisfies this check. A fresh authoritative read tool suffices only if it exposes the full saved lists; otherwise reopen the scoped editor once after the save, not once per field. This is persisted-save verification, not another edit. Use `get_customer_profile(customer_uuid=...)` only if its documented response supplies the missing fields; `get_customer` takes a lead/address token, not a customer UUID. Extract only the relevant fields from a large response, never dump event history. Compact `list_customers` results, a primary-email-only response, and Admin's merge confirmation are insufficient. Retain the successful read and immediately continue the original task. Say `Contact cleanup verified — continuing the original task` only after a nonempty edit was verified; when the fresh complete read already showed the desired contacts, say `Contacts already correct — no contact changes needed` instead. Do not recheck contacts during posting. An unchanged verification editor may stay open while a connector posts the note; do not cancel it and probe Customer Info again just to post. If UI posting requires it closed, use the observed Cancel once only when there are no unsaved changes. Note read-back never requires reopening contact editing. If the editor/read fails, allow one state-based recovery with a readiness wait up to 10 seconds; if still unavailable, report the exact unverified fields and stop rather than cycle through selectors, reloads and alternate tools.
8. After verification, including required unrelated-profile phone cleanup above, immediately resume the original authorized XA workflow, not a new draft-only task. For a retained Agent Verification request, return the confirmed same-person pair, surviving UUID, original phone, chosen email and fresh saved evidence to the agent-verification skill's post-merge check before any Alfred, credential or note step. Contact cleanup alone never proves agent verification. Follow that owner's outcome and documentation rules; do not require a post for a verification that was unnecessary. A current escalation request such as `escalate to [person/team]` authorizes sending Slack and posting the CONTACT note: complete the escalation's routing/thread/coverage gates, send once, capture its verified permalink, then post the five-field note once to the surviving caller UUID. Do not ask whether to create a draft or send/post, and do not require another `send and post it` or `Post it`. Preserve an explicit draft-only/paste-only or do-not-send/post choice instead. For an authorized note-only task, post only that note. Reuse an already-successful Slack receipt and finish only the pending note; inspect uncertain outcomes before retrying. If this is a resumed run and the note is already confirmed posted, do not post it again. Send `Account merge completed — primary email and phone verified` outside the note only after the required cleanup and note posting succeed. Close the task window/tabs when done.

## Execution detail and reuse

Before an actual browser step, read [browser execution](references/browser-execution.md)
once together with the required shared browser-navigation guidance. This reference
contains Admin/Okta access readiness, search submission/recovery, state-based Admin navigation, scoped
contact-editor recovery and browser batching procedures used by steps 2–7.
It is not a prerequisite for asking the initial missing caller/identity/email
question. Reuse its current contents and verified context; do not restart
discovery or read browser procedures while the XA answer is still missing.
A refreshed entry source invalidates older execution-reference reads: reload
the current reference and trusted helpers once when browser work next becomes
necessary. For **Continue unfinished work** after a pre-submit Admin navigation
blocker, resume step 4 on the same verified keeping record when still bound.
Use the reference's direct `nav.bindAgent360(tools, ...)` and `nav.open` with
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
