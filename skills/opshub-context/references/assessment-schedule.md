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

For a verified offer, use official `search-acq-tasks` scoped to its OFFER
source with the required sorting rule, then `get-task-handoff-and-timing` on
the exact matching task. Keep official `get-quality-control-handoff` for QC
only. For missing seller assessment details, use Superdojo's captured
`GetAssessmentSteps` via `call_operation` with `{flipToken: <qualified token>}`.
Match the active expert step by task and handoff IDs. Check `showamiHandoff`
status, time, agentContactState and `agent.name` when needed; a generic
Showami assignee is not the individual agent. Do not infer acceptance from
a token or use canceled, completed or replaced assignments. If not returned,
leave the agent unverified. The remaining scoped booking reads below use
Superdojo only for unresolved facts.

`get_assessment_visits(flip_token, address_token)` reads diligence, virtual,
assessment-visit and completion data. Pass both verified identifiers. It does
not read the Showami handoff tasks or the current exterior booking. Empty
`assessment_visits.trippy.searchVisits.visits` is therefore not evidence that
there is no booked IWT. A false completion flag under `completed_steps` is not a schedule.
If an earlier same-call aggregate was empty, reuse that result; do not repeat it.

When the aggregate/retained evidence has not resolved the slot, use the loaded
OpsHub `call_operation` tool for these bounded queries, once per needed source:

- `operation_name: "GetAssessmentHandoffTasks"`,
  `variables: {flipToken: <verified qualified flip token>}`.
  Read `customerFacing.tasks.tasks[]`. A current task with `status: "CONFIRMED"`,
  a nonempty `assessmentHandoff.id` or `handoff.id`, no completion, and
  `taskTiming.scheduledStart` identifies the confirmed Showami appointment.
  A task ID/label, pending status or a menu of available handoff slots alone
  does not establish provider confirmation. A current handoff's actual
  `taskTiming.scheduledStart` is still slot evidence; apply the distinction below
  rather than discarding that date/time because the task is open or pending.
- `operation_name: "GetAssessmentSlots"`,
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
`call_operation` read of `GetAcqOfferByFlipToken` with
`variables: {flipToken: <same verified qualified flip token>}` can resolve
`sellDirect.getLead.lead.latestOffer.id`. Never pass a flip/address token as
`offerId`. Reuse a sufficient offer read from this call.

The operation names above are read queries, not booking actions. Do not call
schedule/reschedule/cancel/ensure/create operations, whoami for draft-only
retrieval, availability menus or browser tools to discover a booked time.
An access/schema/connection failure remains its concrete blocker; do not
represent it as an empty result or probe guessed operations.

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

Only after the needed current sources remain empty, incomplete, conflicting
or unavailable ask for the unresolved fact, naming that actual gap. Keep known
dates/times out of the question. Retain the original caller/property/qualified
engagement, draft, post intent, call-date anchor and completed receipts; an
answer is not new booking/post authority. An uncertain earlier write requires
read-only reconciliation, never another booking/post to discover its outcome.
