# Read an existing showing/access schedule

Use for missing details on a newly scheduled/rescheduled showing
or buyer/agent/appraiser/inspector visit, including `verified info` shorthand.
Reuse sufficient same-call evidence without another read. This permits a
bounded read for a draft with scoped identifiers, not a booking, note post,
customer edit, contact audit or continuation of a live conversation.

## One caller-scoped schedule-evidence check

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
that match and an actual appointment slot, the schedule remains unresolved.
An IWT/Showami assessment record cannot fill a showing/appraisal/inspection
slot. `SearchTourVisits` in this connector returns visit IDs only; its IDs
are not times or caller matches, and `get_visit` is a diligence/assessment
reader, not a documented showing-detail fallback. Do not probe guessed queries.

## Decide once, then keep the result with this call

Reject canceled, superseded, historical or unrelated bookings. For a reschedule,
use the confirmed replacement, not the canceled original. Multiple incompatible
matches require clarification, not the newest record by default. Preserve an
explicit date, full time/window and zone; use the original call-date anchor
for relative dates and never infer a zone from a phone number/operator location.
Do not use the event's occurrence time as the slot.

Only after this evidence check leaves a required fact missing, conflicting or
unavailable, name the actual gap and ask only for the unresolved fact. An empty
feed means no matching evidence was returned, not that no booking exists.
Denied/unavailable/schema-limited access stays that concrete blocker. Stop at
this bounded check; do not repeat unchanged reads when the XA answers, browse,
book/rebook, or post just to discover the schedule.

Retain this caller, property, original call date, current draft, original post
intent and independent completed receipts. An answer supplies missing facts,
not new authority or permission to replay a completed action. Source maintenance
never resumes a saved caller or changes an existing note.
