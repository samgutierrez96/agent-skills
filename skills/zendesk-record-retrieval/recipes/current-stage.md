# Lifecycle stage

**Qualified flips only (Sam, November 5, 2026):** Before reading lifecycle,
offer, assessment, Flags or assigned-role evidence, verify that the flip belongs
to OpsHub's **Qualified flips** set and matches the requester and exact property.
Exclude **Unqualified flips** from status and next-step decisions, even if newer
or marked primary/current. Then choose the current applicable qualified flip;
recency, `ACTIVE`, `is_latest_offer`, a primary banner or an isolated
`domain_state` value does not independently prove qualification. Qualification
is separate from offer expiry: a qualified flip may show an expired offer.
An unqualified denial must never override that expired status or trigger the
denial stop. Use the qualified offer's verified refresh/expiry guidance instead,
without promising eligibility or a new offer. If structured reads do not expose
qualification, inspect the exact property's Qualified flips section before
following a transaction link. Missing/empty qualified results, ambiguous qualified
matches or unavailable qualification are unresolved, not denial/no offer; report
the specific gap and do not substitute an unqualified record. Keep flip-selection
details internal. This applies to all property-specific recipes and fallbacks.

**Current process side and exact stage (Sam, December 1, 2026):** For
record-grounded property work, establish both which process the property is in
(Acquisition or Resale, as supported by OpsHub) and its exact current stage before
choosing the reply. Retain the verified caller's role separately; a buyer,
seller or agent label does not establish process side. Reuse sufficient current
same-property evidence; otherwise read `get_property(address_token=...)` using
the verified address token. Match the applicable qualified current transaction
and chronology, not the former seller's acquisition, the caller's unrelated
sell-direct record or the newest unrelated flip. A relevant historical deal can
answer a historical question without becoming the property's current stage.

When the property summary lacks needed details, use the verified current flip
with `get_acquisition_transaction` and only required panels for acquisition,
or `get_resale_transaction` with the verified `flip_token` or `listing_offer_id`
for resale/closing. Do not pass a customer UUID or address token as either
transaction identifier. Preserve the exact supported stage and relevant
completion/closing evidence rather than stopping at `ACTIVE`, an email subject,
a URL tab or a broad offer/touring label. Retain an intervening renovation/hold
state when that is what OpsHub actually shows. Confirmed Sold/closed resale is
Sold for post-purchase help, not an active tour or seller offer. A bare historical
listing state, old Sold At, terminated acquisition or customer claim alone does
not establish the current stage.

**Specific transaction header:** Select the current process side first. For
Resale, use the matched Resale tab or equivalent and applicable listing,
buyer-offer or closing facts. Never use an old acquisition or interpret a
Resale status as a seller final offer. If the side is unclear, resolve that
gap before choosing either path. Do not default to Acquisition.

**Acquisition only:** A broad property flip status such as `Offered` does not
distinguish preliminary from final. Use the matched qualified transaction's
Acquisition tab for the exact stage. Reuse structured evidence exposing those same
header facts; otherwise retrieve the missing acquisition offer/finalization
fields with the verified flip and required panels, then use the focused tab
fallback only if the required facts remain absent. This is stage verification,
not an extra browser visit to collect colors. Retain every displayed header
badge: `Sent · Estimated` is a preliminary estimated offer; `Sent · Finalizing`
is still finalizing; `Sent · Final` has final numbers ready. Neither broad
`Offered`, bare `Sent`, completed assessment nor a stale engagement determines
offer progress. Per Sam's operational clarification, the Acquisition header's
`Accepted` identifies the final-offer available/received stage, not the seller
accepting or signing the purchase agreement. Keep the literal `Accepted` state;
do not require a progress badge OpsHub does not display for it or invent a
`Sent · Final` pair. Actual message delivery and contract execution retain their
independent evidence requirements. Record these precise header facts/source in
the operator appendix using the namespace contract in AGENTS.md; never label a
flip-header value as a DIRECT_OFFER domain state or promote a saved broad label
to preliminary/final without a matching transaction check. Preserve unknowns,
explicit no-new-lookups and all action boundaries.

If structured evidence still omits or contradicts a required process/stage fact,
name the gap and inspect the exact property's applicable status/transaction
header through the configured browser fallback. An automatic redirect from
the property link to its same-address Overview is not a stage check. Verify
address/unit, requester and the applicable Qualified flips row (Switch flip),
then use the matched side's tab if the structured check still lacks the stage.
Wait for the badge beside the process name; the address and product selection
can render first. For example, Acquisition showing `In Contract` means
`Transaction side: Acquisition`, `Current stage: In Contract` and
`Stage tag scope: acquisition-header`. A separate seller listing substatus
or `Selected: CNML` is not the stage; a customer engagement alone cannot
confirm it. Preserve true identity, access or conflicting-evidence blockers.
Do not ask the operator for a
stage OpsHub can supply or infer a value to fill the banner. Keep the actual
check time/source; reopening or a wording-only revision is not a fresh check.
Preserve explicit no-new-lookups and documented no-research fast paths. This
check grants no code disclosure, access, send/post or record change.

For **seller/acquisition** work, `property_engagements.domain_state` describes
a CUSTOMER engagement, not necessarily the current transaction. For needed
engagement history use OpsHub `get_customer` / `get_customer_profile`, then
the CUSTOMER index filtered on `id` with the customer UUID if missing.

**Offer stage precedence:** Matching the requester confirms whose offer was
found, not that it is current. Even if the only matching offer says `EXPIRED`
and Overview says `Offered`, check the same qualified transaction's Acquisition
header as above. Neither is a stopping point. If that header reads `Accepted`,
use Accepted (final-offer stage) throughout; do not advise refresh. Keep past
expiry separate. An actual current Expired header remains Expired. If the
header cannot be established or current sources genuinely conflict, report
the gap, not an offer-only stage. Never borrow another lead's header.

Each engagement carries `property_engagement_type` (`DIRECT_OFFER`, `DIRECT_LEAD`),
`state` (`ACTIVE`, `TERMINATED_FAILURE`, `TERMINATED_SUCCESS`), `domain_state`
(`PRELIM_OFFER_SENT`, `FINAL_OFFER_SENT`, `QUALIFIED`, `EXPIRED`), start and
terminate timestamps, and the address.

A phone-only CUSTOMER lookup can return a record with **no engagement blocks at
all**, especially on a freshly created or freshly cleaned-up agent record. That is
unknown, not absent. Do not read it as "no offer" or "nothing open", and do not
assert any stage. Either read the property page or say nothing about stage.

Do **not** infer stage from `Listing State`. `SELL_REQUEST_ACTIVE` reads active on
homes still in renovation, and a `SELL_REQUEST_CLOSED` record can refer to a sale
from years earlier. Check `Listed At` and `Sold At` before reading any listing
state as current.

A customer with several `EXPIRED` engagements and one `ACTIVE` has an offer that
keeps auto-regenerating, typically monthly. That is usually why they are getting
repeat emails.

All engagements reading `EXPIRED` / `TERMINATED_FAILURE` does **not** mean nothing
is happening. A live scheduled assessment can sit on a customer whose engagements
have all lapsed, because the regeneration cycle keeps opening and closing them.
Never tell a customer their file is closed on the strength of engagement state
alone.

`PRELIM_OFFER_SENT` can persist on the engagement after the assessment has been
received and underwriting has started. The stage is not a completion check. Read
Assessments & Inspections for that.

When the OpsHub assessment/status section or page tag reads **Sent Finalizing**,
the customer has a current preliminary offer and the final offer is being
finalized. Treat this as a load-bearing stage signal even when the engagement still
displays `PRELIM_OFFER_SENT`. Do not force a fixed phrase into every reply: read
the customer's actual question and describe only the status details that answer
it. Never reduce a record-backed status to “we are checking on the offer” when
OpsHub shows a more specific stage.

For every offer-status ticket, verify the required property tags/Flags and
assessment status before drafting. Prefer exact OpsHub MCP records from the
verified current flip; use `get_acquisition_transaction` with only the needed
`tasks`, `offer`, or `flip_details` panels, reusing retained evidence. These
checks require facts, not browser visits: structured records satisfying them
must not trigger duplicate browser verification. If a required Flag, current
status or assessment fact is missing or contradictory, name the specific gap
before one focused page fallback. Never infer an absent restriction from an
omitted field. A lifecycle record
reading `SENT` or an email event saying an offer was sent does not establish that
the final offer was presented. If the property page reads **Sent Finalizing
Offer**, the final offer is not ready and must not be described as sent or
available to view. If Assessments & Inspections says the assessment was
completed, use that recorded completion date as the start of the 3–5 business-day
window. When the property page header or status reads **Finalizing**, treat that
as the load-bearing current status: the final offer is being finalized. A
confirmed assessment-completion date and the property-page **Finalizing** status
take precedence over a stale `PRELIM_OFFER_SENT` lifecycle label; do not
downgrade the reply to “preliminary offer stage.”

If the ticket contains no property address and the customer has multiple
associated properties, use a compact customer lookup to confirm the ambiguity
and ask for the address before pulling property, assessment, or sent-offer
details. Do not load the full customer event/profile history just to establish
that clarification is needed.

When the customer confirms a property whose current offer is verified expired and asks what
happened or what to do next, tell them the next step is to refresh the offer; do
not frame it as starting an unrelated new offer request.

When the assessment is completed and the final offer is actively being finalized,
do not mention the preliminary offer in the customer reply. The preliminary offer
may no longer be visible in the customer's internal dashboard; say only that the
final offer is being finalized and will be shared when ready, unless the customer
specifically asks about the earlier offer. When OpsHub shows the assessment complete
and the acquisition header is finalizing, do not ask whether the customer still
wants to redo or replace the recording or pursue a reset; acknowledge finalization
and, when Support is not requesting specific missing information now, tell them
Opendoor will let them know if anything further is needed.
Helpful access guidance may still be included when appropriate, such as directing
the customer to check their email for updates or call (888) 352-7075 for help
accessing the offer.
When the assessment completion date is available, tell the customer the final offer
should be ready **3–5 business days after the assessment is completed**. Always use
that relative wording in the customer reply; never calculate or include a calendar-date
window. If the date is not available, retain the same relative wording without
inventing a date.

When current presentation is verified, `FINAL_OFFER_SENT` is safe to reference
as "your final offer has been presented". Unlike the Acquisition header,
the Transactions table reading **Accepted**, and any "Offer was
accepted" FlipEvent, are flip-side and stay internal.
