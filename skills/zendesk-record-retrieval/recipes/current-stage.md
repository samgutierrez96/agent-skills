# Lifecycle stage

Acquisition wording: use **estimated offer** before assessment, **offer** after assessment and underwriting, and **final offer** only after inspection and re-signing. While underwriting is open, say the offer is being prepared. FO alone does not prove finality. Preserve literal OpsHub statuses, form choices, the directory's `Final offer call` label and actual quotes. This changes wording, not timing, eligibility, routing or completed actions.

**Qualified flips only:** Verify the exact address/unit and one current transaction
in OpsHub's **Qualified flips** before using lifecycle, offer, assessment, Flags
or assigned-role evidence. Exclude **Unqualified flips** even if newer or primary.
An unqualified denial never overrides a qualified expired offer or triggers denial.
Recency, `ACTIVE`, `is_latest_offer`, primary or `domain_state` alone cannot prove
qualification. Match `get-primary-flip-for-address` to the verified property and require
`hasQualifiedAcquisitionLead: true` in `list-flips-for-address`. Check all relevant
pages. Only a required UI-only qualification gap warrants Switch flip. Missing,
ambiguous or conflicting evidence means unresolved, not denial/no offer.
Keep selection internal across recipes and fallbacks.

For known-case no-reply checks, pair primary and qualified-list reads once
the address is verified. Inspect header, progress, match, source, check time
and gaps together. Stop at required context unless a separate ask remains.

**Separate property status from requester participation.** Check the current
property header even if the only qualified request was agent-submitted or old.
If participation is unverified, retain the verified side, stage, scope, link and
check time in the operator appendix. Start `Stage evidence` with
`Property status only. Requester not verified on this transaction.` then cite
the header. Never substitute another address, attribute another party's offer
to the requester, disclose private details or recommend refresh from that alone.
A mismatch or missing ID alone is not a website error or reason for a screenshot.
Requester-specific decisions require a verified requester/transaction match;
use verified expiry guidance without promising eligibility or a new offer.

**Current process side and exact stage:** Read status labels directly through
OpsHub MCP. Reuse current matched evidence. For broad flip status use
`flip_get` (flipStatus) or `flip_lifecycle`; match the qualified transaction
and chronology. Caller role and property characteristics are separate.
Historical listings, Sold At, terminated deals, customer claims, email subjects,
URL tabs and broad labels don't establish current stage. Retain actual hold,
renovation, completion and closing facts. History can answer historical questions.
Never default an unclear side to Acquisition.

**Resale:** Use the current Resale header and listing, buyer-offer or closing
evidence. For gaps use `mls_listing_get` or `flip_offer_history` with the verified flip, never a customer UUID or address token. Confirmed Sold
means post-purchase help, not touring. Never reuse an old Acquisition or
interpret Resale as seller final-offer availability.

**Acquisition only:** Use the current qualified Acquisition header or structured
equivalent via MCP. For missing state, check the applicable generated query
`get-acquisition-state-for-flip` with the verified sellerLeadUuid, not the
flip token. Inspect actual coverage, not the operation name. For offer detail,
`get-acq-offer-by-flip-token` takes flipToken; use the matched qualified
lead's `latestOffer.id` or legacy `latestOfferId` as offerId, never the token. Reject
conflicting IDs. Verify `GetAcqSellDirectOffer` matches that ID, address UUID,
lead token and `isLatestOffer: true`. Keep both state and progress, including
`Expired · Final` when verified. Expiry doesn't negate qualification.
`Sent · Estimated` is preliminary, `Sent · Finalizing` is still finalizing,
`Sent · Final` has final numbers ready. Neither `Offered`, bare `Sent`, a
completed assessment nor stale engagement determines progress. Keep literal
`Accepted` (final offer available/received), not a made-up `Sent · Final` pair,
seller acceptance or signature. Verify delivery and execution independently.
Record the precise header and source namespace per AGENTS.md. Never relabel a
flip header as a DIRECT_OFFER domain state or infer progress from a saved label.

Never browse to reconfirm an MCP label, fill display-only gaps or get colors.
Keep supported facts and mark unsupported stage detail unverified. Only if
the missing or conflicting fact matters to the answer or a required safeguard
and MCP cannot resolve it, name the gap and use the permitted UI fallback. Verify
address/unit, qualification and requester association separately. Overview
redirects aren't a stage check. Wait for the badge beside the matched process
name, not a product selection (`Selected: CNML`), seller listing substatus or
customer engagement. Example: `Transaction side: Acquisition`,
`Current stage: In Contract`, `Stage tag scope: acquisition-header`. Report remaining identity,
access or evidence gaps. Never guess or ask for a stage OpsHub can supply.
Keep actual check time/source; reopening and wording edits aren't fresh checks.
Respect no-new-lookups and no-research paths. No code disclosure, access,
send/post or record change is authorized by a check.

For **seller/acquisition** work, `property_engagements.domain_state` describes
a CUSTOMER engagement, not necessarily the current transaction. For needed
engagement history use OpsHub `get-customer` and matched customer engagement actions, then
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
the customer has a current estimated offer and the offer is being
finalized. Treat this as a load-bearing stage signal even when the engagement still
displays `PRELIM_OFFER_SENT`. Do not force a fixed phrase into every reply: read
the customer's actual question and describe only the status details that answer
it. Never reduce a record-backed status to “we are checking on the offer” when
OpsHub shows a more specific stage.

For every offer-status ticket, verify the required property tags/Flags and
assessment status before drafting. Prefer exact OpsHub MCP records from the
verified current flip; reuse the relevant official task, offer and flip
queries above, not a legacy panel name. These
checks require facts, not browser visits: structured records satisfying them
must not trigger duplicate browser verification. For offer refresh and
assessment reuse, restrictions, photos and report dates stay MCP-only per
[structured evidence](../ROUTING-DETAILS.md#structured-property-evidence-and-listings).
For other material UI-only gaps, name the missing fact before one permitted
focused page fallback. Never infer an absent restriction from an
omitted field. A lifecycle record
reading `SENT` or an email event saying an offer was sent does not establish that
the offer was presented. If the property page reads **Sent Finalizing
Offer**, the offer is not ready and must not be described as sent or
available to view. If Assessments & Inspections says the assessment was
completed, use that recorded completion date as the start of the 3–5 business-day
window. When the property page header or status reads **Finalizing**, treat that
as the load-bearing current status: the offer is being finalized. A
confirmed assessment-completion date and the property-page **Finalizing** status
take precedence over a stale `PRELIM_OFFER_SENT` lifecycle label; do not
downgrade the reply to “estimated offer stage.”

If the ticket contains no property address and the customer has multiple
associated properties, use a compact customer lookup to confirm the ambiguity
and ask for the address before pulling property, assessment, or sent-offer
details. Do not load the full customer event/profile history just to establish
that clarification is needed.

When the requester's own current offer is verified expired and they ask what
happened or what to do next, tell them the next step is to refresh the offer; do
not frame it as starting an unrelated new offer request.

When the assessment is completed and the offer is actively being finalized,
do not mention the estimated offer in the customer reply. The estimated offer
may no longer be visible in the customer's internal dashboard; say only that the
offer is being finalized and will be shared when ready, unless the customer
specifically asks about the earlier offer. When OpsHub shows the assessment complete
and the acquisition header is finalizing, do not ask whether the customer still
wants to redo or replace the recording or pursue a reset; acknowledge finalization
and, when Support is not requesting specific missing information now, tell them
Opendoor will let them know if anything further is needed.
Helpful access guidance may still be included when appropriate, such as directing
the customer to check their email for updates or call (888) 352-7075 for help
accessing the offer.
When the assessment completion date is available, tell the customer the offer
should be ready **3–5 business days after the assessment is completed**. Always use
that relative wording in the customer reply; never calculate or include a calendar-date
window. If the date is not available, retain the same relative wording without
inventing a date.

When current presentation is verified, `FINAL_OFFER_SENT` is safe to reference
as "your offer has been presented". Unlike the Acquisition header,
the Transactions table reading **Accepted**, and any "Offer was
accepted" FlipEvent, are flip-side and stay internal.
