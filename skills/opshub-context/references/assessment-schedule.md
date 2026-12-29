# Read an existing IWT/assessment schedule

Use when an owning workflow needs missing details for an appointment the XA
says was scheduled/rescheduled. This is read-only fact retrieval for the retained caller,
property and current qualified engagement, not permission to book, change or
repeat an appointment or note. Explicit no-new-lookups still wins. Reuse enough
same-call booking evidence without loading this reference or repeating reads.

## Resolve the slot, not just the visit-history result

Retain the verified caller UUID, property `address_token`, qualified flip/lead
token and its current offer UUID. They are different identifiers. Reuse the
required caller/property reads; never substitute the currently open record,
an unqualified/newer unrelated lead, a service agent or an address-wide search
hit for this caller's qualified engagement.

For Showami, start with `get-assessment-steps` using the verified `flipToken`,
independent of offer/task search. Inspect all relevant expert steps and nested
`showamiHandoff` status and time. A cancellation and rebooking can leave the
old step visible and create different task or handoff IDs. Match the active
replacement, not just the original task. Exclude canceled handoffs even on
open tasks. A previously saved time from before the change is not sufficient.

- If timing is missing, use `get-task-handoff-and-timing` with the active
  `taskId`. For missing handoff detail use `get-assessment-handoffs` with
  `taskHandoffId` from that assessment, never a task ID. Match returned IDs
  and state before using a scheduled time. Reserve `get-quality-control-handoff`
  for QC. Check agentContactState and `agent.name` only if needed; a generic
  assignee or token proves neither provider acceptance nor an individual agent.
- If the step lacks a usable task, use `search-acq-tasks` scoped to this
  verified OFFER source with sorting and pagination, checking matching
  assessment tasks and their timing. An empty task list is not a negative
  assessment-step check. Use `visit_search` only for related visit records;
  an empty result cannot rule out a booking.

- A task ID/label, pending status or a menu of available handoff slots alone
  does not establish provider confirmation. A current handoff's actual
  `taskTiming.scheduledStart` is still slot evidence; apply the distinction below
  rather than discarding that date/time because the task is open or pending.
- `get-assessment-slots`,
  `variables: {offerId: <current offer UUID for that same qualified flip>}`.
  Read `sellDirect.getAllExteriorAssessmentSlots.response.exteriorAssessmentSlots`.
  A nonempty `visitId` plus `currentInspectionTime` identifies the current
  legacy booking. `availableExteriorAssessmentSlots` is availability, not the
  booked time. Omit `calendarType`; do not send `IPW` or use the post-contract
  diligence calendar for a pre-contract IWT.

If the provider is unknown, read both current sources in one parallel batch;
if an authoritative provider/current booking is already known, read only the
needed source. Do not search unrelated history or request full transaction
panels. If the current offer UUID is genuinely missing, one
`get-acq-offer-by-flip-token` query with
`variables: {flipToken: <same verified qualified flip token>}` can resolve
`sellDirect.getLead.lead.latestOfferId` (or a returned `latestOffer.id`).
Check the lead token, caller and qualification; stop on conflicting IDs.
Never pass a flip/address token as
`offerId`. Reuse a sufficient offer read from this call.

The operation names above are read queries, not booking actions. Do not call
schedule/reschedule/cancel/ensure/create operations, operator lookup for draft-only
retrieval or availability menus to discover a booked time.
An access/schema/connection failure remains its concrete blocker; do not
represent it as an empty result or probe guessed operations.

## Replacement not yet visible

On a reported Showami or provider-unknown reschedule, if successful reads still show only the old booking
or no usable replacement, finish these checks in the original turn:

1. Check recent matched caller activity (`list-events-for-customers` with
   `contactIds: [uuid]`) unless already covered. Use only explicit replacement
   details tied to this property and change. For a matched SavedEmail, read
   `get-saved-email-for-activity` by id if needed. A subject, unfilled template,
   event creation time or cancellation alone supplies no replacement slot.
   Retain explicit evidence linking the original cancellation to this change;
   an unrelated historical cancellation does not establish that link.
2. Refresh `get-assessment-steps` once on the same qualified flip. Follow
   newly surfaced or changed replacement IDs for missing timing as above.
   If a matching active task previously lacked timing, refresh that timing
   once if still needed. Stop on sufficient evidence, conflict or failed access.
   No polling, waiting for an operator retry, or restarting this budget on
   an unchanged follow-up. Never retry a booking or post.

3. If still missing, check `get-sms-thread` (customerId = verified UUID)
   and `visit_search` (scope addresses, addressIds = [verified address ID])
   unless already covered. Match the exact property, caller, assessment and
   change, not just the phone or call date. Other properties' times, requests,
   reminder offsets and cancellation links are not replacement evidence.
4. For an unresolved UI-only timing gap after successful connector reads,
   use `browser-navigation` in a separate unfocused task window to read only
   the verified property's Assessment & Inspection panel for the same qualified
   transaction. Check current Showami rows and, if necessary, the linked
   read-only detail. Verify the replacement date, time/window and zone, not
   a previous visit or the time the action was made. No scheduling controls,
   customer dashboard, browser note operations or operator tabs. Never bypass
   a denial, sign-in, no-lookup instruction or uncertain operation. If no safe
   window or no matching time, return the concrete gap.

Return the reported actions separately from the slot. Unknown timing is not
“no appointment”. XA Notes must hold the post or edit for the missing timing.

## Decide and retain the evidence

Keep the scheduled slot, the XA's reported completed action and provider
confirmation separate. When the XA explicitly says they scheduled/rescheduled
the appointment, a unique matching current handoff's `taskTiming.scheduledStart`
can supply the missing slot even if its task is OPEN/PENDING or no service agent
is assigned. Use that slot with the XA's reported action and continue the
original unfinished workflow; do not require a provider-confirmed receipt merely
to document what the XA did. Do not claim provider confirmation or assignment
that the read did not establish. An explicit UTC/offset timestamp already supplies
its date, time and zone; a missing local property zone is not a reason to ask again.

Without that explicit completed-action report, an open/pending handoff supplies
only its known planned slot, not proof of a completed booking. If completion is
actually required and unresolved, ask only whether that displayed slot is the
appointment the XA scheduled, offering explicit answers such as Yes, that slot /
Different slot / Not booked. Never ask the XA to retype the displayed date/time;
request different details only after they indicate a different slot. Reuse a
same-slot answer without another unchanged read or booking action.

Reject canceled, replaced, completed/historical, unrelated or availability-only
entries as evidence for a new appointment. A requested-only slot with no XA
completed-action report stays requested. Two incompatible current slots remain
a conflict: present the known alternatives and ask which belongs to this action,
never choose by recency/provider or ask a generic date/time question. A reschedule
uses the replacement, not its canceled original. Service-agent identity is not
seller identity, and a handoff ID is not a visit ID.

Preserve an explicit full window when returned. A matched scheduled timestamp
can supply the exact date/time; do not invent a window/end time or reject that
timestamp merely because the visit-history array is empty. Preserve its explicit
zone/offset, or convert using an already-verified property IANA time zone and
the appointment date's daylight-saving offset. Never infer a zone from the
phone area code, operator location, or an unqualified property search hit.

Only if the owning workflow still requires an unresolved fact after these
checks, ask for that fact, naming the actual gap. Keep known
dates/times out of the question. Retain the original caller/property/qualified
engagement, draft, post intent, call-date anchor and completed receipts; an
answer is not new booking/post authority. An uncertain earlier write requires
read-only reconciliation, never another booking/post to discover its outcome.
