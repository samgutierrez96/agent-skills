# Read an existing showing/access schedule

Use for missing details on a newly scheduled/rescheduled showing
or buyer/agent/appraiser/inspector visit, including `verified info` shorthand.
Reuse sufficient same-call evidence without another read. This permits a
bounded read for a draft with scoped identifiers, not a booking, note post,
customer edit, contact audit or continuation of a live conversation.

## Caller-scoped direct evidence first

Resolve only the caller and property already in scope with the shared context skill's identity
reads, reusing returned identifiers. Missing/ambiguous identity needs that
identifying question; never use the currently open record or substitute the
seller/listing agent for the caller. Explicit no-new-lookups still wins.
For drafts, do not call `whoami`.

Reuse already-returned caller events when sufficient. Otherwise call the
loaded OpsHub `call_operation` once with:

- `operation_name: "ListEventsForCustomers"`
- `variables: {contactIds: [<verified caller UUID>]}`

Read `webCustomerEvent.listForCustomers.customerEvents[]`: `customerV2.uuid`,
`eventType`, `eventableId`, `eventableType`, `metadata`, `content` and
`timestamp`. These are documented fields of the configured connector's captured
read query, not a guarantee that every appointment is present in its event feed.
Reuse an equivalent sufficient `get_customer_profile(customer_uuid)` events
result; do not repeat it or add property-wide/customer-wide history scans.
An event's recorded `timestamp` is not its appointment time.

Accept only explicit confirmed booking evidence that matches this caller,
verified property, appointment type and stated action. An access-code message,
identity/license verification, a requested slot, availability, event label or
address-only match is not enough. If event metadata/content does not establish
that match and the needed appointment details, continue to Home Visits below
in this same turn, before asking the XA. An empty or incomplete event feed is
not an exhausted schedule lookup.
An IWT/Showami assessment record cannot fill a showing/appraisal/inspection
slot. `SearchTourVisits` in this connector returns visit IDs only; its IDs
are not times or caller matches, and `get_visit` is a diligence/assessment
reader, not a documented showing-detail fallback. Do not probe guessed queries.

## Focused Home Visits fallback before operator intake

When the direct read returns no sufficient matched slot, or that read tool is
unavailable/schema-limited, inspect **Home Visits** for the retained property.
Do not wait for the XA to say "check Home Visits" or repeat a posting command.
This applies to scoped drafts and escalations as well as explicitly authorized
notes. Sufficient same-call evidence skips this fallback. A genuine permission,
authentication or tool-policy restriction remains a blocker; do not evade it
through another surface. An explicit no-new-lookups instruction still wins.

Use the shared `browser-navigation` skill's configured runtime, separate
background window, focus protection and timing rules. Open the already-verified
OpsHub property link, not the operator's current tab. Read only its Home Visits
section and, when needed, the linked candidate visit detail. Follow an actual
returned visit link; do not guess a visit ID or substitute `get_visit` for this
UI read. A missing/unsupported background browser is its concrete access blocker,
not proof there is no appointment. Never inspect unrelated cases or use the
user's active working composer.

Match the verified property and the retained caller/participant against the
visit's displayed identity or stable contact link. A property's seller, another
visitor, a shared business name, or an address-only match is not the caller.
Read the status and actual scheduled date/time or full window; open the linked
visit only for missing match/status/slot evidence. A broad **Tour** label does
not by itself exclude an appraisal/inspection: use the matched participant and
visit context to establish the appointment type. It does not establish that
type on its own either. Reject canceled, replaced, historical, requested-only
and unrelated visits; multiple incompatible current matches need clarification.
Do not create a booking, check in/out, edit a visit or contact, or click an action
to discover the schedule.

Preserve the explicit zone or convert an offset timestamp using the verified
property time zone and the appointment date's daylight-saving offset. A **Due**
date alone does not supply an appointment time; an event-created timestamp is
not the slot. Retain any already-known date/window/zone and ask only for what
remains unresolved after this bounded check. Reuse sufficient list evidence;
do not open every visit or repeat unchanged lookups on the XA's answer.

## Decide once, then keep the result with this call

Reject canceled, superseded, historical or unrelated bookings. For a reschedule,
use the confirmed replacement, not the canceled original. Multiple incompatible
matches require clarification, not the newest record by default. Preserve an
explicit date, full time/window and zone; use the original call-date anchor
for relative dates and never infer a zone from a phone number/operator location.
Do not use the event's occurrence time as the slot.

Only after sufficient direct evidence, the required Home Visits fallback, or a
real ambiguity/access restriction establishes what remains unresolved, name
the actual gap and ask only for that fact. Do not ask for a schedule merely
because events omitted it. Failed/empty reads do not prove no booking exists.
Stop after this bounded check; never book/rebook or post merely to discover
the schedule. A matched visit is schedule evidence, not a note-post receipt.

Retain this caller, property, original call date, current draft, original post
intent and independent completed receipts. An answer supplies missing facts,
not new authority or permission to replay a completed action. Source maintenance
never resumes a saved caller or changes an existing note.
