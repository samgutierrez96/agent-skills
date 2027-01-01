# Offer-status questions on any channel

Acquisition wording: use **estimated offer** before assessment, **offer** after assessment and underwriting, and **final offer** only after inspection and re-signing. While underwriting is open, say the offer is being prepared. FO alone does not prove finality. Preserve literal OpsHub statuses, form choices, the directory's `Final offer call` label and actual quotes. This changes wording, not timing, eligibility, routing or completed actions.

Apply the packaged entry contract and project rules before this recipe.
The full playbook remains authoritative: [Stage gates the playbook, not the customer's wording](../SKILL.md#stage-gates-the-playbook-not-the-customers-wording); [Lifecycle stage](../SKILL.md#lifecycle-stage); [Offers](../SKILL.md#offers); [Timing answers](../SKILL.md#timing-answers).

## Routine path: use this card, not four preliminary section reads

Use this card and project rules for routine seller/agent status and timing.
Read exceptions only as needed: `Offers` for refresh, expiry, denial or history;
`Timing answers` and the matching recipe for overdue, refreshed after an old
assessment or special-program timing; `Stage gates the playbook` for a
stage-incompatible request. For missing progress or a qualification/process
conflict, use the [stage card](current-stage.md) now. Read the latest qualified
offer's underwriting via OpsHub MCP before drafting, not a manual badge task.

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
Use that header for draft and operator stage even if all requester-matched
offers say `EXPIRED`. Only verified current expiry warrants refresh.
Read only missing MCP panels; use one focused page fallback only for absent
or contradictory facts. Resale, ambiguous qualification, stage conflict,
unknown required Flags or unverified association require the applicable
exception or explicit gap. Photo/access, history, disputes and separate
substantive asks retain their own recipes.

Before claiming dashboard availability or answering “I got a ready message
but can't see it,” apply shared **Offer review call tasks** via OpsHub MCP.
For a prepared offer with an outstanding review, including a possible
pre-release **First Final Offer Call**, use [advisor routing](../guides/advisor-routing.md)
and the usual verified scheduling path. Keep the actual header. Neither
the task nor a ready notification proves release, a hold or a booking.

For a new assessment completion with verified Finalizing, give the relative
window below. No estimated-offer redirect, repeat assessment, calendar dates
or implied delivery/signature. Use verified refresh timing for refreshed offers;
unclear or elapsed windows take the timing exception. Stop when current policy
and required facts support both boxes. Skip extra history, assessor names and
display-only reads.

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
  say the offer is being finalized; do not redirect to an estimated offer
  or request an access-error screenshot. Assessment/Flags research for
  a genuine refresh-only request is unnecessary. For a separate reuse question,
  apply [structured evidence](../ROUTING-DETAILS.md#structured-property-evidence-and-listings):
  OpsHub MCP only for restrictions, photos and report dates. A request to
  refresh is not a completed refresh; age alone does not establish reuse.

- **Offer-status questions on any channel:** Zendesk MCP → identify the property →
  one narrow OpsHub read of the assessment and current offer/finalization status,
  then tailor the reply to the customer's actual question. Do not default to
  “checking on the offer” when the property record provides a specific stage; do
  not force every status detail into the reply. If the assessment is complete and
  the offer is being finalized, do not mention the estimated offer because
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
  Verify required Flags and assessment status on the qualified flip via
  official offer, task and assessment reads. Reuse exact evidence. Only a
  missing required UI fact permits a focused page check, never after denial.
  An empty visit list or null inspection date does not establish an outstanding
  assessment. `SENT` lifecycle data or an offer email
  does not prove that the final offer was presented. **Sent Finalizing Offer**
  means the offer is not ready; an assessment completion date starts the
  3–5 business-day customer-facing window. If the property page header/status
  reads **Finalizing**, use that current status in the reply and do not let a
  stale `PRELIM_OFFER_SENT` lifecycle label override it.
  If the ticket contains no property address and the customer has multiple
  associated properties, use a compact customer lookup to confirm the ambiguity
  and ask for the address before pulling property, assessment, or sent-offer
  details. Do not load the full customer event/profile history just to establish
  that clarification is needed.
  When the customer confirms a property whose current offer is verified expired and asks
  what happened or what to do next, tell them the next step is to refresh the
  offer; do not frame it as starting an unrelated new offer request.
  When they ask to refresh the offer, request a new offer, or similar but the
  verified qualified record still shows an estimated offer stage with the
  assessment not complete, tell them they are in the preliminary-offer stage
  and that completing the assessment is the next step toward the offer.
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
  If `visit_search` is stale, the linked acquisition transaction's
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
  `visit_search` / `isAssessmentCompleted` response.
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
