# Offer-status questions on any channel

Apply the packaged entry contract and project rules before this recipe.
The full playbook remains authoritative: [Stage gates the playbook, not the customer's wording](../SKILL.md#stage-gates-the-playbook-not-the-customers-wording); [Lifecycle stage](../SKILL.md#lifecycle-stage); [Offers](../SKILL.md#offers); [Timing answers](../SKILL.md#timing-answers).

## Routine path: use this card, not four preliminary section reads

This card plus the loaded project rules is self-contained for an ordinary seller
or seller-agent asking the current offer status or timing. Do not preload all four
linked sections before inspecting the record. They remain authoritative exception
references: read only `Offers` for refresh/expiry/denial or offer-history questions;
`Timing answers` and the matching recipe for an overdue window, an old assessment
followed by a refresh, or special-program timing; `Lifecycle stage` for unresolved
process/qualification/stage conflicts; and `Stage gates the playbook, not the
customer's wording` for a stage-incompatible requested next step. A missing
record fact still needs its scoped read, not more general instructions.

Use the ticket's requester/contact and exact supplied address to batch independent
customer and property searches. A property-linked contact is not automatically
the requester. Dependent customer/flip reads wait for the verified IDs. Check
recent same-concern resolution and required related-ticket evidence; reuse
sufficient supplied ticket/comments evidence instead of fetching it again.
For agent SMS, read the requester thread early when it can supply the missing
address/token; reserve the one normalized address retry until then. Do not pull a
cross-deal profile merely to identify an already-known property, or pass a
WebCustomer UUID to sell-direct `get_customer`.

Once the timing question is known, load the shared KB skill and its matching
topic reference alongside independent record reads, not after the browser work.
Batch independent governing-source and targeted announcement checks when their
schemas/targets are known. Read the relevant source bodies/replies and resolve
scope/effective-date conflicts; saved wording alone is not a freshness check.
Refine only for a named material condition still missing, not another synonym for
an already-supported answer. This changes scheduling, not the policy standard.

Before drafting, require requester association, the exact property's current
qualified Acquisition transaction, applicable Flags/restrictions, assessment
state and the specific transaction header. Preserve both displayed badges:
`Sent · Estimated`, `Sent · Finalizing`, or `Sent · Final`; bare `Sent`,
`Offered`, an email subject or assessment completion is insufficient. The literal
header `Accepted` means final-offer available/received, not a signed contract.
Use only the missing MCP panels, then one focused page path for facts still
absent or contradictory; no duplicate browser check of sufficient MCP evidence.
A resale, unresolved qualified match, conflicting stage, unknown required Flag or
unverified association cannot use the routine answer. Preserve its specific gap
or follow the applicable exception instead of guessing. Photo/access, historical
offer, dispute and separate substantive asks retain their own recipes.

For the routine newly completed assessment with a verified Finalizing header,
answer that the final offer is being finalized, with the supported relative
assessment-completion window below. Do not redirect to a preliminary offer, ask
for another assessment, calculate calendar endpoints, or imply delivery/contract
execution. A refreshed offer uses its verified refresh clock; a possibly elapsed
window or unclear clock takes the timing exception rather than this shortcut.
Stop when these facts, current policy and the required gates support both draft
boxes. Do not add history, assessor-name or display-only reads.

- **Qualified flip selection first:** Use only the requester/property-matched
  current flip in **Qualified flips**, never **Unqualified flips**. Verify
  qualification through explicit MCP evidence or the exact property's qualified
  section before using offer/assessment/Flags facts. Newest/primary/`ACTIVE`
  alone is insufficient. Qualified expired offer plus unqualified denial follows
  the expired-offer/refresh path, not the denial stop. Missing or ambiguous
  qualification blocks a definitive status answer; do not infer denial/no offer.

- **Refresh-only exception:** Follow `Offers` → “Refresh already complete —
  current primary offer first.” Verify the current primary initial/estimated
  offer through OpsHub MCP before treating an older lead as expired or denied.
  This exception is only for explicit refresh-only trouble, not a request to
  resend an unseen or expired offer. `SENT`, a new sent date, or draft
  underwriting alone does not establish that an offer is viewable. Resend and
  visibility requests retain the normal assessment and property Flags/status
  checks below. A verified **Finalizing / Sent Finalizing Offer** status wins:
  say the final offer is being finalized; do not redirect to a preliminary offer
  or request an access-error screenshot. Assessment/Flags browser research for
  a genuine refresh-only request is conditional on a separate claim that needs it.

- **Offer-status questions on any channel:** Zendesk MCP → identify the property →
  one narrow OpsHub read of the assessment and current offer/finalization status,
  then tailor the reply to the customer's actual question. Do not default to
  “checking on the offer” when the property record provides a specific stage; do
  not force every status detail into the reply. If the assessment is complete and
  the final offer is being finalized, do not mention the preliminary offer because
  it may no longer be visible in the customer's dashboard. When the completion date
  is available, give only the relative timing of 3–5 business days after completion;
  never calculate or include a calendar-date window. Never repeat the
  agent-facing email’s stale “2–3 business days” wording; customer-facing
  timing is **3–5 business days of assessment completion**. For seller-agent
  commission questions, state that the commission comes strictly from the
  listing agreement between the seller and seller’s agent; do not describe it
  as part of Opendoor’s offer process or as a commission Opendoor pays or adds
  elsewhere.
  For a refreshed offer already being finalized, existing assessment photos may be
  reused only when the assessment was completed within the 180-day photo reuse
  window. If the window has passed, a new assessment is needed. Confirm the property
  first. For 36237 N 33rd Ave, Phoenix, no assessment completion or photo reuse
  should be claimed when OpsHub Photos & Media shows no assessment photos; ask the
  customer to clarify the property and, if it is that address, explain that a new
  assessment is needed.
  Before drafting, verify the required property tags/Flags and authoritative
  assessment status through OpsHub MCP first. Use the verified current flip's
  `get_acquisition_transaction` with only the needed `tasks`, `offer`, or
  `flip_details` panels, reusing fields already retained. Exact structured
  records satisfy these checks; do not open Chrome merely because this recipe
  names page sections. Missing or contradictory required fields justify a focused
  page fallback, not a browser search or duplicate checks of supported facts.
  An empty visit list or null inspection date does not establish an outstanding
  assessment. `SENT` lifecycle data or an offer email
  does not prove that the final offer was presented. **Sent Finalizing Offer**
  means the final offer is not ready; an assessment completion date starts the
  3–5 business-day customer-facing window. If the property page header/status
  reads **Finalizing**, use that current status in the reply and do not let a
  stale `PRELIM_OFFER_SENT` lifecycle label override it.
  If the ticket contains no property address and the customer has multiple
  associated properties, use a compact customer lookup to confirm the ambiguity
  and ask for the address before pulling property, assessment, or sent-offer
  details. Do not load the full customer event/profile history just to establish
  that clarification is needed.
  When the customer confirms a property whose prior offer is expired and asks
  what happened or what to do next, tell them the next step is to refresh the
  offer; do not frame it as starting an unrelated new offer request.
  When they ask to refresh the offer, request a new offer, or similar but the
  verified qualified record still shows a preliminary offer stage with the
  assessment not complete, tell them they are in the preliminary-offer stage
  and that completing the assessment is the next step toward the final offer.
  Do not stop at acknowledgment or pending verification when a narrow status
  read already establishes that stage and path; follow the applicable
  preliminary/assessment guidance rather than the refresh-only shortcut.
  When the customer reports that the address they enter on opendoor.com is not
  accepted for an offer request, screenshots can still help clarify a display or
  entry issue, but clearly explain that if the site will not accept the property's
  actual address, Opendoor is unable to make an offer for that property at this
  time. A courtesy acknowledgment alone is not enough; do not suggest that an
  incorrect secondary address establishes eligibility. If record activity shows
  an offer request processed under a different
  or secondary address entry, say that processing likely happened because another
  number or address variant was entered, not because the primary address is accepted
  on the site.
  If `get_assessment_visits` is stale, the linked acquisition transaction's
  `seller_full_assessment` task is load-bearing: `CLOSED` plus
  `assessment_completed` and `completedAt` confirms completion and starts the
  3–5 business-day window.
  Completed assessment photos, appointment history, or a sent final offer confirm
  that the assessment path advanced; do not recommend another assessment when
  completion is otherwise confirmed. Do not call history empty based on a narrow
  visit read that may omit relevant appointment details.
  For a home-detail dispute on an expired offer, verify assessment completion before
  using the standard pricing/tax-record wording. If the assessment is incomplete,
  tell the customer the offer has expired and that they must refresh the offer and
  complete the assessment before pricing can verify or correct the detail for the
  finalized offer and make the update accurately.
  A visible `Complete` status in the OpsHub **Assessments & Inspections** section
  is authoritative completion evidence and overrides an empty or false narrow
  `get_assessment_visits` / `isAssessmentCompleted` response.
  A `Complete` status alone does not prove that home photos exist. If photo
  presence matters, use the OpsHub MCP to inspect the Photos section and confirm
  photos explicitly labeled as coming from the assessment.
  When multiple customer leads share the address, verify every photo, offer, and
  stage fact against the ticket requester’s customer or lead; never borrow another
  customer’s final-offer or assessment evidence.
  If the property also has a separate agent-associated lead and the seller reports
  another linked account, direct the seller to the agent or brokerage to confirm
  whether a listing agreement exists. If it does, the agent can provide the related
  offer/account information; if not, the seller must work with the agent to clear
  or terminate that relationship. Do not merge profiles from a shared address alone.
