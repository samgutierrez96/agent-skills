---
name: opshub-context
description: Resolve the customer and property currently in scope for an OpsHub workflow using a captured phone number, address, customer ID, property ID, or page context. Use for shared context needed by XA post-call notes, escalations, or other customer/property workflows.
---

# OpsHub Context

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

### Temporary XA routing, including Skill Router

Select **per operation**, before making a call. Use official `opendoor-opshub`
for supported work. For the gaps below use the already configured Superdojo
`opshub` connector (`mcp__opshub__*`, also called `user-opshub`) directly,
only for work independently authorized for the signed-in operator. This
temporary mapping overrides older connector preferences and UI directions
in consumers, not their permissions or evidence requirements. Don't probe a
known gap, run both versions for comparison, or open a browser for a covered
step. Warm-ups, ordinary note drafts and ticket-only routes stay tool-free
where previously specified. Honor explicit connector-only requests.

- **Official:** address, flip and listing identity, lifecycle, phone lookup,
  exact UUID and typed contacts, agent/trust status, participant and matched
  offer facts, viewing appointments, QC handoff and scoped acquisition task
  queries. Use the hosted preview and approval flow for supported contact
  changes. A blocked dedicated tool is not needed for a fact already supplied
  by a supported read. Use the narrowest current schema.
- **Superdojo:** exact email/name via `list_customers` and bounded
  `global_search` under the existing recovery rules. For qualification use
  `ListRankedFlipsByAddress(addressToken)` and explicit `isQualified`, not
  ranking alone. For SMS use `get_thread(customer_uuid=...)`; for calls,
  email and activity use scoped `ListEventsForCustomers(contactIds)` or
  `get_activity(flip_token=...)` as appropriate. A subject is not an email body.
- **Superdojo for missing detail:** registered task/ticket, visit, offer
  history, document, listing photo and seller assessment reads. Prefer
  `get_task`, `get_assessment_visits`, `get_property` or the relevant
  transaction panels. For named captured queries use `call_operation` with
  exact catalog names/variables. See the appointment and filed-record
  references only when needed. Missing data stays unknown.
- **Notes:** use Superdojo for caller CONTACT creation and note history.
  Scope `SearchAcqNotes` to the exact context and identifiers. For an
  authorized create verify the local `whoami` operator and use the owning
  workflow's `CreateCustomerNote` with that token, caller UUID and final body.
  Require a real returned note ID. Keep CONTACT, CASEY_TASK and WEB_FLIP
  separate. For a verified original use the supported hosted in-place edit
  with its required preview, or an existing independently authorized local
  update path when that capability is absent before submission. Do not
  change an edit to a create or mix provider argument formats.

If the requested field or tool is absent, the connector isn't exposed, or a
read is incomplete, use only the permitted equivalent for the missing portion.
Reuse verified identifiers and same-request receipts, check both connections
represent the same operator when combining them, and never pass credentials
between them. An explicit access, authentication, review or policy refusal
stops that operation. Never bypass it, change accounts, override dry-run,
downgrade a confirmation or substitute another transport. Stop on conflicting
targets. Once a write was submitted or its outcome is unknown, reconcile
read-only, never replay it. If neither route suffices, use only a permitted
UI-only fallback via `browser-navigation` or report the exact blocker.

Retire each exception only after the deployed hosted operation and its
required evidence work for the XA role. A PR, listed tool, preview or
connection check is insufficient. Never resume old work to test a change.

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
  distinct from legacy `get_customer` (lead token). Reuse the same record;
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

Do not use the immediate hosted `flip_note_add` to test permissions or
prepare a draft. While the XA exception applies, select the local CONTACT
path above. Hosted `update-customer-note` requires the verified retained
note ID and exact approved preview. A preview is never a saved note.

## Existing filed-record links

When a consumer needs an already-filed OpsHub ticket, task, incident or HQI/Home
Feedback reference, follow [filed-record links](references/filed-record-links.md)
on demand: reuse verified same-case receipts, then read OpsHub before Slack.
This does not trigger discovery on ordinary notes or authorize filing/posting.

## Resolution order (legacy tool names denote equivalent evidence)

1. Parse stable customer/property IDs from the supplied page URL or context.
2. Resolve the active caller independently from an explicit caller phone with
   `list_customers(phone=...)`, or from a caller customer ID. For an explicitly
   US caller, prefer ten digits without punctuation for this search tool; keep
   the original phone and normalize full numbers for identity comparisons.
   Reuse the verified surviving UUID/contacts from a merge of this same caller
   when already retained; do not rediscover them through a possibly stale index.
   If a successful
   phone search is empty, follow Empty phone lookup recovery below before
   requesting another identifier.
3. Resolve an explicitly labeled full address with `list_properties(address=...)`.
4. When a property ID/address token is available, use
   `get_customer_profile(address_token=...)` to resolve the seller/customer,
   phone, lead, and experience partner.
5. Enrich the unique customer/property with `get_customer_profile`,
   `get_customer`, or `get_property` only when the consumer needs it.
6. Use `global_search` only when no narrower lookup is possible.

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
current evidence; otherwise read `get_property(address_token=...)` using the
verified address token and the qualified-record gate above. Match the current
transaction and chronology rather than choosing an old acquisition, a convenient
search hit or the newest unrelated flip.

Inspect actual response coverage, not the tool name: a `get_property` result may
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
  An empty visit-history aggregate does not cover current Showami handoff tasks.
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
   `list_customers(phone=..., limit=5)` retry. For an explicitly US number,
   use ten digits if the initial search included `+1`, or `+1` plus ten digits
   if the initial search used ten. Search representation is tool-specific:
   Indextrious `primary_phone_number` equality still requires `+1` plus ten
   digits. Do not invent a country code for an uncertain number; normalize
   known punctuation/spacing only. Complete this bounded retry in the same
   turn, before asking for another identifier. No sleep or polling loop.
2. If still empty and no supplied customer ID, email or name offers a narrower
   lookup, make at most one `global_search(query=<normalized phone>, limit=5)`
   fallback. Search hits are candidates, not verified callers. For each customer
   candidate (at most five), use `get_customer_profile(customer_uuid=<UUID>)` to check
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
