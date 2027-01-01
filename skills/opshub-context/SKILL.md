---
name: opshub-context
description: Resolve the customer and property currently in scope for an OpsHub workflow using a captured phone number, address, customer ID, property ID, or page context. Use for shared context needed by XA post-call notes, escalations, or other customer/property workflows.
---

# OpsHub Context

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

After triage submission, Follow (upper right) is optional. Check the OpsHub bell (upper left) for eligible updates and closures. Task following alone does not subscribe to creation or overdue alerts. Preferences and suppression rules apply; no guaranteed DM, repair, mandatory monitoring or callback.

When this workflow actually requires a browser, follow the shared
`browser-navigation` skill at `~/.codex/skills/browser-navigation/SKILL.md`
(packaged alongside this skill). Prefer the new ChatGPT Chrome integration;
retain direct-connector, no-browser, background-window and authorization gates.

Use this skill as the shared identity layer before a downstream workflow needs
to write a note, draft an escalation, or otherwise act on a customer/property.

## Boundary

Capture and resolve context and scoped read-only evidence only. Do not choose an escalation target, send
Slack, post a note, or invent a relationship between a customer and property.

## Official OpsHub MCP

### Official routing for all XA workflows, including Skill Router

Use only `opendoor-opshub` (`mcp__opendoor_opshub__*`) for OpsHub.
The separate Zendesk connector stays in place. This mapping supersedes
older tool names, payload examples and shortcuts in consumer recipes.
Legacy names describe the evidence needed, not callable tools. Use current
schemas, reuse sufficient reads, and keep no-tool draft and warm-up paths.
Never probe a second provider or use UI after a denial or uncertain write.

- Caller: `search-customers-by-phone` (phoneNumber); `search-customers`
  (queryString = exact email or full name). Confirm the exact UUID with
  `get-customer` (uuid); normalize and match typed primary/other contacts.
  Search order, names and fuzzy results cannot establish identity. Keep the
  existing bounded duplicate, caller versus property and survivor checks.
- Recent evidence first: `get-sms-thread` (customerId), `list-events-for-customers`
  (contactIds: [uuid]) for calls, voicemail, email and activity. Match events to
  the caller and case; a subject is not a body. Use `get-saved-email-for-activity`
  (id of the matched SavedEmail) only when needed. A truncated preview does not
  prove absence, resolution or complete history. Immediately tell the operator
  if missing context could change a decision or reply; hold the affected claim
  or action until verified. Don't chase irrelevant older history.
- Property: `property_address_lookup` (query), `property_get` (address_id),
  `get-primary-flip-for-address` and `list-flips-for-address` (input.addressId;
  follow flipsInput.after while pageInfo.hasNextPage). Match the exact property,
  caller and current flip; require `hasQualifiedAcquisitionLead === true` on that
  node. Newer denied flips cannot substitute. Multiple qualified flips still
  require a unique current match. Qualification is not offer validity.
- Use the narrowest applicable reads: `flip_lifecycle`, `get-acq-offer-by-flip-token`,
  `get-acq-sell-direct-offer`, `acq-get-flip-participants`, `mls_listing_get`,
  `flip_offer_history`, `flip_documents`, `mls_listing_photos`, `casey_search`,
  `ticket_search`, `visit_search` or scoped `flip_context`. Filter address-wide
  results by flip. Document/photo indexes are not contents.
- In OpsHub, `Acq EP` applies to all HSAs. It cannot distinguish Core from
  Agent Acquisition or select a Slack tag. For coverage, pass the verified
  advisor to the escalation workflow for profile and, if needed, Slack
  group membership checks. A context lookup alone does not require Slack.
- XA work orders (read only): for a relevant repair, completion or vendor question,
  reuse sufficient `flip_context` workOrders with status ok. Otherwise use
  `work_order_search` (flipToken). It searches the whole address: match each
  row's flipToken to the verified qualified transaction and match the exact
  repair/system. Follow nextCursor as after until resolved or exhausted before
  claiming absence. Only use matched workOrderIds for `work_order_get` (scope,
  line items and state) or `work_order_messages` (vendor and on-site threads).
  Distinguish requested, accepted, vendor-completed and validated work. Check
  the actual scope, state and vendorCompletedAt; service is not replacement.
  A message or scheduled date alone does not prove completion. Check per-ID
  results. Each thread retains at most 50 notes; threadsUnavailable, denial,
  missing, conflicting or partial data means unknown, not empty. Keep vendor
  messages, contacts and internal costs private. No work-order writes.
- Listing evidence (read only, as needed): `mls_listing_get` and
  `mls_disclosure_get` take flipTokens. Internal questions, notes and reports
  do not prove disclosure delivery or a public download. For readiness use
  `mls_listing_readiness` with matched listingUuids or listingTaskIds; verify
  the returned flip and address. Readiness is not live listing status.
  `pre_list_monitor_flips` (flipTokens) covers the latest complete run only:
  notFound means outside that snapshot, not missing or ready. Reserve
  `pre_list_monitor_summary` for explicit aggregate requests. For Seller Listing
  workflows only, use `seller_listings_for_address` (addressUuid), then a
  uniquely matched listingUuid for `seller_listing_workflow_get` or
  `seller_listing_property_data_snapshot_get` if permitted. Never substitute an
  MLS ID. A null snapshot is not evidence about the home's condition.
  `opshub_get_link` builds routes from verified IDs; a link grants no access.
- Seller assessment: `get-assessment-steps` (flipToken); QC only:
  `get-quality-control-handoff` (taskId). Match current task and handoff;
  distinguish the confirmed Showami agent from the internal assignee.
- CONTACT history: `search-acq-notes` with contextType CONTACT and
  contextIdentifiers [verified caller UUID]. Check note IDs, bodies, timing,
  pagination and context, especially after a merge or uncertain result.
- Browser exceptions: Admin merges, required Alfred/agent verification and
  external scheduling. For another genuinely UI-only required fact, use the
  shared browser skill only if permitted by the workflow. Preserve Agent 360
  and the explicit, isolated read-only Gumloop pilot; no browser for sufficient
  MCP evidence, credential failures, access denials or mutation retries.

### Authorized note and contact operations

These instructions apply only under a write-authorized owning workflow.
For an explicitly requested **new** caller note (including “Post it”), use
official `flip_note_add` once after the existing target, content, permission,
duplicate, link and merge gates. This is an immediate write: no preview,
operator-token lookup or second confirmation. Pass contextType "CONTACT",
contextIdentifier = verified surviving caller UUID string (never flip token),
body = final plain text and idempotencyKey = stable opaque 8–200 character
key unique to this request, target and version. Keep the same key for the
same logical post. A separately authorized intentional repost is a new request.
Verify production data.id and any returned target/body; retain the receipt.
Never use a real append to test access. If denied, incomplete, ambiguous or
uncertain, stop; do not switch actions, repost or bypass required review.
Drafting alone never authorizes posting. WEB_FLIP Bot Tasks remain separate.

**Edit or delete an existing note (all consumers, including Skill Router).**
Use the official MCP, not a browser. Only an explicit operator request for
that posted note starts this flow. A request to remove words is an edit;
removing a draft, a chat or an account is not deleting an OpsHub note.
A capability question, quoted text, status check, recovery or source change
never starts a write. A new-note approval does not approve an edit or deletion.

1. Retain the original request, caller/property, workflow and exact note
   receipt. Match the current ID, context, target and full prior body via
   `search-acq-notes` for that CONTACT or `flip_note_search` for that WEB_FLIP.
   Page as needed. Don't select by recency or address. Stop on a mismatch,
   missing evidence or multiple possible targets. Ask which note if needed.
2. Describe the exact action with `opshub_describe_action`. CONTACT uses
   `update-customer-note` or `delete-customer-note`. For an authorized Bot Task
   WEB_FLIP note use `update-flip-note` or `delete-flip-note` only for a matching
   notes-service record, never a webNote, task or lead-status artifact.
   Variables: original note `id` (not the customer UUID or flip token) and
   original `contextType`; include the full corrected `body` only for edits.
3. Follow the generated preview gate below. Show the action, record link,
   note ID and current full text, plus replacement text for edits. Ask
   “Confirm this edit?” or “Confirm deletion of this note?” with separate
   confirm and cancel options. Stop there. A generic Post it, proceed,
   earlier approval or automatic continuation cannot confirm either action.
   On approval recheck the same request, operator, target, ID and current
   version before submission. Cancel or changed evidence invalidates approval.
4. For edits require the matching returned note ID and check returned content.
   For deletion the result may return only `notes.deleteNote.success`: require
   literal true from the confirmed production operation bound to that exact ID,
   reject conflicts/errors, and verify removal with a complete scoped read
   covering the original note. An empty page or search miss alone is not proof.
   Keep the original receipt as history and record deletion separately.
   Never count a deleted ID as a current post or silently replace it.
   Report an uncertain outcome as unconfirmed; reconcile read-only, never retry
   automatically, change surfaces, or repeat related work.

For `update-customer` preview only the planned contact delta and verify the
fresh saved contacts on the intended UUID.

For generated mutations only, use `opshub_execute_mutation` first without confirmed. Display the exact
target and full proposed change even if the tool abbreviates it. Wait for
explicit operator approval **after** this preview; a draft, initial request,
old approval or different payload cannot authorize execution. Recheck binding,
then call once with the same id and variables and confirmed: true. New target,
body, operator, links or delta requires a new preview. Require a successful
production result with the matching saved ID or the deletion proof above. Keep separate
receipts, verify as required and reconcile uncertain outcomes read-only.
Stop on denial, missing sign-in, human review or incomplete required evidence.
Do not switch tools, replay a write, or resume pending work during maintenance.

### Hosted operations

- Use the narrow dedicated read when available: `property_address_lookup`,
  `property_get`, `flip_get`, `opshub_get_link` or `flip_lifecycle`. Check live input types, returned
  production record, qualification, time window, pagination and coverage.
- For a missing UI fact, use `opshub_search_actions` with a focused operation
  or domain and kind `query`, then `opshub_describe_action` by returned id.
  Reuse known current descriptions. Use `opshub_execute_action` only for an
  enabled query with its exact id and validated variables. Read the result's
  `data`; previews, truncation, errors or absent fields cannot prove absence.
- For caller phone search, `search-customers-by-phone` takes `phoneNumber`.
  Results are candidates, not verified numbers. Confirm the full normalized
  number on the returned UUID using `get-customer` with `uuid`, checking
  primary and other phones, emails and types as required. This action is
  different from a lead lookup. Reuse the same record;
  do not duplicate reads or broaden an ambiguous match. For appointments,
  check `get-viewing-appointments-by-customer` with `customerUUID` when applicable.

This skill stays read-only. For an independently authorized write, the owning
workflow must verify the original action, target, current evidence and payload
at submission. Use only a matching role-permitted tool. Generated mutations
require description, preview via `opshub_execute_mutation` without confirmation,
then explicit operator approval of that exact preview before `confirmed: true`.
Never route excluded, blocked, irreversible, UI-guarded or attestation steps
through an alternate tool. Leave required human actions to the operator.
Preserve separate Admin, Alfred, Slack and booking procedures.

## Existing filed-record links

When a consumer needs an already-filed OpsHub ticket, task, incident or HQI/Home
Feedback reference, follow [filed-record links](references/filed-record-links.md)
on demand: reuse verified same-case receipts, then read OpsHub before Slack.
This does not trigger discovery on ordinary notes or authorize filing/posting.

## Resolution order

1. Parse stable customer/property IDs from the supplied page URL or context.
2. Resolve the active caller independently from an explicit caller phone with
   `search-customers-by-phone` (phoneNumber), or from a caller customer ID. For an explicitly
   US caller, prefer ten digits without punctuation for this search tool; keep
   the original phone and normalize full numbers for identity comparisons.
   Reuse the verified surviving UUID/contacts from a merge of this same caller
   when already retained; do not rediscover them through a possibly stale index.
   If a successful
   phone search is empty, follow Empty phone lookup recovery below before
   requesting another identifier.
3. Resolve an explicitly labeled full address with `property_address_lookup` (query).
4. When a property ID/address token is available, use
   `list-leads-by-address` (addressUuid) to resolve the associated seller/customer,
   phone, lead, and experience partner.
5. Enrich the unique customer/property with `get-customer`,
   scoped engagement reads or `property_get` only when the consumer needs it.
6. Use `global-search` only when no narrower lookup is possible.

Run independent phone and address lookups in parallel when both are present.
Keep the raw captured values and source URL in the result.

For authorized posting/escalation or account cleanup, a verified caller with a
known full name and confirmed blank primary email takes the account-merge owner's
[bounded name discovery](../xa-admin-account-merge/SKILL.md#named-phone-only-caller-bounded-split-profile-discovery)
before treating one phone-search result as the only relevant account. This applies
across caller roles, without a required property. Pass retained facts/results to
that owner once; do not duplicate its lookup or replace the caller with a name hit.
Omitted email, ordinary tool-free drafts, maintenance and status-only checks do not
trigger this path. The merge owner retains identity, contact-choice and action gates.

## Qualified flip selection — all consumers

When a downstream workflow needs property lifecycle, offer, assessment, assigned
role, routing or next-step facts, select only the requester/property-matched
current flip in OpsHub **Qualified flips**. Exclude **Unqualified flips** even
if newer or marked primary/current. Verify qualification explicitly in structured
evidence; if omitted, inspect the exact property's Qualified flips section before
following its transaction link. Recency, `ACTIVE`, `is_latest_offer`, a primary
banner or a `domain_state` value alone does not prove membership in that set.
Qualification is not offer validity: a qualified flip can have an expired offer.
An unqualified denial cannot override it or justify a denial/no-next-steps reply.
Use the qualified offer's verified expiry/refresh guidance without promising a
new offer. If no qualified record can be verified, or multiple qualified matches
remain ambiguous, return unresolved engagement/status with the specific warning;
never substitute an unqualified record or infer denial/no offer. Preserve the
verified customer/property identity separately. Keep selection details internal.

This is a record-reading gate, not permission to perform lookups for an ordinary
note draft or to send, post, book or change records. Source: Sam's November 5,
2026 operational correction; no independent policy-change claim is made.

## Current process side and exact property stage

When the consuming workflow needs property status, lifecycle or stage-based next
steps, resolve both the property's current process side and its exact OpsHub
stage. Keep these separate from the caller's role: being a seller, buyer or agent
does not establish Acquisition, Resale or a stage. Reuse sufficient same-property
current evidence; otherwise read `property_get(address_id=...)` using the
verified address token and the qualified-record gate above. Match the current
transaction and chronology rather than choosing an old acquisition, a convenient
search hit or the newest unrelated flip.

Inspect actual response coverage, not the tool name: a `property_get` result may
contain only physical home characteristics and cannot then establish lifecycle,
flips, qualification or absence of an offer. Reuse verified transaction IDs for
the needed narrow read below, or follow the existing focused page fallback when
qualification/current-state evidence is missing. Properties search can match a
previous flip or an old indexed domain state; retain its process/PE type and
distinguish `Now ...`, `Index out of date` and `Previous flip` markers. Search
filter text or a `Go to ...` candidate is not proof of the current stage. Verify
the matched current record rather than copying a stale row into case context.

For missing acquisition detail use `get_acquisition_transaction` with the verified
flip token and only required panels; for missing resale/closing detail use
`get_resale_transaction` with the verified flip token or listing-offer ID. Preserve
the exact supported stage, including any renovation/hold or completed-sale state
OpsHub actually shows, rather than forcing it into an offer/touring label.
`ACTIVE`, a URL tab, caller wording and a historical Sold At alone do not establish
the current process/stage. If the records omit or contradict a required fact,
use the owning workflow's focused page fallback or return that concrete gap;
do not ask the operator for a stage the available records can supply.

After determining the current side, use that side's transaction header or
structured equivalent, not only the property's broad flip status. For Resale
use the current Resale record and applicable listing, buyer offer or closing
evidence. Never carry over a past Acquisition stage or link. A Resale label
such as `Accepted` does not establish seller final-offer availability.

**Acquisition only:** A requester match establishes
whose offer it is, not whether it represents the current transaction. An
individual offer's expiry or customer engagement `EXPIRED` cannot establish
or override the current Acquisition header. Use that header for stage and
next steps; keep historical expiry separate. If only offer history or Overview
is available, complete the scoped transaction check above or return the gap,
not an expired stage or refresh recommendation. In acquisition, `Offered`
does not distinguish `Sent · Estimated`, `Sent · Finalizing` or `Sent · Final`.
Retain both displayed offer-state/progress badges and their source namespace;
reuse sufficient structured equivalents before the focused page fallback.
Per Sam's December 2, 2026 clarification, Acquisition `Accepted` is the
final-offer available/received stage, not evidence of seller contract acceptance
or signature. Do not invent a missing progress badge, a delivery receipt or an
executed contract. A broad flip-header label is not a DIRECT_OFFER domain state.
Unknown detail stays unknown; this does not add decorative lookups or authorize
changing saved cases or repeating actions.

Retain process side, exact stage, matched record/source and actual check time in
the engagement context, with unavailable facts null. A historical transaction
may answer the caller's question but is not the property's current stage. A
saved/reopened draft is not a fresh check, and wording-only edits retain original
evidence/time. This requirement applies when lifecycle is needed, not as extra
research for a no-lookup note draft or every banner render. Preserve explicit
no-new-lookups limits, caller identity and all downstream action permissions.

## Offer review call tasks (read only)

Before advising on visibility of a prepared Acquisition offer, a missing offer
after a ready notice, or an offer review call, check Acquisition > Tasks
via OpsHub MCP. Reuse current matched
evidence or use `casey_get` with known taskIds. Otherwise call `casey_search`
across assignees with one filter, substituting the verified address UUID:

```json
{"scope":"all","searchFilters":[{"addressIds":["<verified address UUID>"],"types":["first_final_offer_call","final_offer_call","hot_final_offer_call","eng_refreshed_final_offer_call"]}],"pagination":{"first":20}}
```

Use `casey_task_type_list` if the type map changes. Check returned tasks,
page with `pagination.after` as needed and use `casey_get` for missing detail.
Match sources to the requester's current qualified flip or its exact current
offer, including the current offer cycle after a refresh. Address alone is
insufficient. Verify the purpose is a call to review the offer, not a reminder
or other outreach. To describe a pending review,
require an activated `OPEN` or `IN_PROGRESS` item with no conflicting completion,
cancellation or replacement. Check later same-case activity for a booking,
completed discussion or resolution before suggesting a call is outstanding.
Closed or canceled is not pending; closure alone does not prove a conversation.
Ambiguous, partial or failed reads mean unknown. No match is not proof no one
will call. Omit unsupported claims; do not turn this into a manual prerequisite.

**First Final Offer Call** (`first_final_offer_call`) is first per lead/flip,
not per person or home. Distinguish it from ordinary, hot and refreshed calls.
On a direct seller's current `Sent · Final` with this active first-call task,
check for a possible pre-release review. Numbers prepared is not dashboard
access. Compare the matched latest offer state (including explicit
`FINAL_OFFER_UNRELEASED`), release/view evidence and later communications.
The task also occurs without a hold, including Agent leads, and can outlast
release. A ready notification alone proves neither visibility nor a hold.
Respect MSRE no-call restrictions even if an old task remains.
Keep the exact header. If release is uncertain, report only the supported
review step. Never infer no offer. For a verified hold the advisor can
release during discussion; never mark a task complete to check or release it.

Mention the review only to the verified seller or authorized contact, using
“with you” only for the intended participant. Keep task details internal.
Due and activation times are not appointments or callback promises. A task
does not prove readiness, finality, assigned advisor, outreach or escalation.
Preserve separate stage, expiry, advisor and booking checks. No new lookups
for ordinary note drafts or display refreshes; no task changes or contact.

## Selected ticket property display

The [transaction status vocabulary](references/transaction-status.json) is for
the read-only property banner. On the selected saved ticket only, refresh the
exact linked property independently of the saved draft. Require an explicitly
qualified, uniquely current transaction. For Acquisition use the matched lead's
latest offer and the same state and progress fields as the Acquisition header.
For Resale use the current listing/closing or resale transaction state. Never
reuse a prior side or a historical offer to resolve missing current evidence.
An address identifies the property, not the requester. Where customer IDs do
not establish participation, label the property's status as property-only,
keep the requester mismatch visible and do not attribute the offer to them.
This display is not evidence for a customer reply, action or account change.
Keep saved drafts and original check times intact. No agent turn, live browser
interaction or record change is authorized by the automatic display check.

## Appointment evidence before operator intake

When an owning workflow needs the date, time/window, zone or provider status of
an appointment the XA says was scheduled/rescheduled, reuse sufficient verified
same-call evidence first. Otherwise perform the supported bounded OpsHub read
for the retained caller/property before asking the XA, including scoped drafts
and escalations. Identity/participant reads alone are not a schedule check.

- IWT/assessment or Showami: follow [assessment schedule](references/assessment-schedule.md).
  For a replacement, check the qualified flip's assessment steps directly,
  even if visits and offer tasks are empty. Apply the same-turn refresh there
  and scoped assessment panel fallback before returning a missing slot.
  XA Notes requires replacement timing even when both actions are known.
- Showing or buyer/agent/appraiser/inspector access visit: follow
  [viewing schedule](references/viewing-schedule.md): insufficient caller events
  require the focused Home Visits fallback and its one final caller-event refresh
  after a successful but insufficient fallback, in the original turn before
  operator intake. This catches newly saved schedule evidence without waiting
  for `check again`; it never retries a write or bypasses an access blocker. Reuse a
  sufficient matched record without browsing; assessment evidence cannot
  substitute for a different appointment type.
- Other appointments: reuse their actual booking receipt or a documented,
  caller/property-matched connector read when available. If no supported read
  exists, state that limitation and ask only for the remaining required fact;
  do not invent an operation or claim that every calendar is exposed by MCP.

Use the original request's identity and call-date anchor, not the currently
open record or operator time zone. Reject canceled/replaced/unrelated bookings
and availability. Keep slot evidence separate from provider status: an explicit
XA report of scheduling plus a unique matching current handoff timestamp can
resolve the slot even while the provider task is open/pending. Without that
completed-action report, a requested-only slot stays requested. Preserve known
dates/windows/zones; do not ask for them again merely because provider confirmation
or assignment is missing. Distinguish a confirmed provider handoff from an
assigned agent. A failed read is an access/evidence gap, not proof that no
appointment exists. Explicit
no-new-lookups still wins. These reads override tool-budget shortcuts only for
needed facts; they never book/rebook, send, post or resume a completed case.

After a read resolves the missing fact, retain it and continue only the original
authorized unfinished workflow. Do not ask for the slot or send/post permission
again. If a different blocker remains, state it and ask an explicit actionable
question, listing finite answers separately while unknown values retain text
entry. An explicitly lookup-only or verification-only turn remains read-only;
offer the owning workflow's continuation choices instead of resuming writes.
A lookup result is not a delivery/post receipt, and maintenance never continues
live work.

## Empty phone lookup recovery

A successful empty search is not proof that the customer record does not exist:
recently saved contact data may not yet appear in search. Do not assume an
index delay is confirmed, and do not treat a tool error as an empty result.

1. Preserve the captured phone and make one fresh
   `search-customers-by-phone` retry. For an explicitly US number,
   use ten digits if the initial search included `+1`, or `+1` plus ten digits
   if the initial search used ten. Search representation is tool-specific:
   Indextrious `primary_phone_number` equality still requires `+1` plus ten
   digits. Do not invent a country code for an uncertain number; normalize
   known punctuation/spacing only. Complete this bounded retry in the same
   turn, before asking for another identifier. No sleep or polling loop.
2. If still empty and no supplied customer ID, email or name offers a narrower
   lookup, make at most one `search-customers` (queryString = normalized phone, review at most five)
   fallback. Search hits are candidates, not verified callers. For each customer
   candidate (at most five), use `get-customer` (uuid) to check
   its complete normalized current phone, including associated/other phone
   fields when returned. A title, suffix, property owner, or historical event
   alone is not an exact current-phone match. Incomplete/truncated results do
   not establish uniqueness.
3. One exact, non-conflicting customer match is resolved even with a blank
   name or missing email. Return that UUID to the original workflow without
   requesting a name, email or customer-page link. Multiple plausible matches
   remain ambiguous; preserve the consumer's duplicate-profile/identity gates.
   If recovery fails or a tool is unavailable, retain the note/draft and state
   the actual lookup blocker. A lookup miss is not contact cleanup, a
   primary-email decision or evidence of two accounts. Ask at most once for
   an available alternative, not for each field in turn.

The initial search, one retry and one fallback are the recovery budget for an
unchanged caller record, not a new budget for every follow-up. On a later
operator continuation of the same unresolved authorized request, use one
fresh phone lookup before requesting more information, unless a stable ID,
verified target or explicit no-lookup limit supersedes it. This includes a
button reporting no name or email, or an older email-only unavailable answer
to a combined caller lookup. Retain exactly the unavailable fields reported.
If the fresh search still misses, return the lookup blocker without another
name/email question or repeating the menu. Keep the original draft pending
for a stable record link or changed evidence. No polling or automatic replay.

When the operator explicitly says they have since created the account or saved
the relevant contact change, or reports a missed account-creation/contact-save
step while asking to try again, treat the earlier empty lookups as stale for
this bounded recheck. The report does not itself prove that a save succeeded.
Restart the bounded lookup recovery above once for that changed record: a fresh
phone search, one alternate-format retry if empty, then one fallback if needed.
Do not count a fallback performed before the change as a check of the new record.
Reuse a supplied stable customer URL/ID directly instead. Keep the same caller,
original request, draft, action limits and successful receipts; a reported
account change is not proof of identity or permission to repeat a completed
action. An unchanged repeat message does not restart the recovery budget.

If fresh recovery is still empty, say the updated account is not yet returned
by the available lookup, not that it does not exist. Preserve the pending work
and actual blocker, and ask once for an available stable record link/ID. A search
visibility delay is possible, not confirmed. Do not sleep, poll autonomously,
create a customer, guess a UUID, or replay a completed note/post to recover a lookup.
Resolution supplies identity only; the consumer still owns action permission
and duplicate-write protection.

Maintenance-only decision fixtures are in
`references/phone-lookup-recovery-cases.json`; never load them during customer
work or test recovery with live writes.

## Ambiguity and relationship

Return `ambiguous` instead of selecting a candidate when a lookup returns more
than one plausible customer or property. Do not treat an unassociated caller
and property as a mismatch. Represent that relationship explicitly as
`interested_contact`, `buyer`, `agent`, `inspector`, `appraiser`, `vendor`, or
`unknown`. Return `mismatch` only when a downstream workflow requires the
caller and property to belong to the same engagement. Return
`missing_identifier` when the page provides neither a stable ID nor a clearly
labeled phone/address.

For unresolved or ambiguous identity, do not proceed to a write or draft until
the user selects a candidate or supplies a better identifier. A unique verified
match does not require an additional identity-confirmation question.

## Result shape

Return a compact object with `status`, `source`, `customer`, `property`,
`engagement`, and `warnings`. Preserve `null` for unavailable fields; never
fill them with guesses.

## Consumers

Pass the resolved object into the existing XA post-call note or escalation
workflow. The consumer remains responsible for its own note format, routing,
confirmation, and write/send rules.

## Caller versus property context

Property context can resolve the seller/customer attached to the address, but
that person is not automatically the caller. For agent, inspector, appraiser,
vendor, or other non-seller calls, prefer the current customer page or an
explicit caller phone/name. If both property and caller context are present,
keep them as separate fields and do not replace the caller with the property
owner.

For a buyer interested in a property, the active call phone resolves the buyer
and the current property URL resolves the property. The buyer does not need to
appear on the property page.
