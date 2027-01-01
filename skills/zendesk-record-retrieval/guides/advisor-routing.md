# Stage-sensitive advisor and final-offer routing

Paths written from the project root in preserved guidance remain project-root paths. Read only for this guide's named trigger; reuse the current loaded revision.

For ordinary phone requests, apply AGENTS.md and [Callbacks](../SKILL.md#callbacks)
in both boxes. Answer the underlying question; invite a reply or an inbound call
to (888) 352-7075. Never offer an XA call, ask for availability or propose a
phone follow-up in the note. A resale agent writing an offer is not a seller
seeking a final-offer advisor. Use [agent submission](../recipes/backup-offer.md).

## Offer review calls

For offer visibility, a ready message but no visible offer, or contact with
an advisor, apply **Offer review call tasks** in `opshub-context`. Check
the matched first-call task and current release separately. A direct seller
with `Sent · Final` and an active **First Final Offer Call** may need an
advisor discussion before release. Do not say there is no offer, direct
them to numbers they cannot see, or treat this as an underwriting delay.
If a hold is verified, explain that the advisor can review the offer with
them and release it during the call. Otherwise, for a verified outstanding
review, say “I see the next step is a call with your Home Sale Advisor to
go over your offer.” Adapt to the authorized contact and actual participant.
No internal task names, hold timers, guaranteed callback or release date.

Use the scheduling path below even before release for that verified review.
On the regular link path, lead with the advisor's verified **Final Offer Call**
event URL in the customer reply. If the directory links to a homepage, open
its named event and verify the advisor and destination. Do not guess a URL
or substitute email, a homepage or a generic offer to coordinate. When the
customer saw no times, check the event's current availability, acknowledge
the difficulty and give a simple fallback: reply here for scheduling help.
Keep a working event link even when no slots show; flag unresolved coverage
internally. No visible slots alone proves neither absence nor a booking.
Check the current **Final Offer Expiration Date** for routing, not a
preliminary expiry or task due date. Resolve available checks before
assigning manual work. For a first review awaiting release or with release
uncertain, omit the expiration date and countdown from the reply, internal
note and operator summary, even if a date is displayed. This overrides date
wording below, not urgency or coverage checks. If timing is unreliable,
flag only the decision that still needs verification. Keep the verified
scheduling path and never infer a hold from the date or task alone.
Respect a later booking or completed discussion. Record the matched task
type/status and separately verified release or booking facts in the internal
note. Without a task match, omit the pending-call claim; preserve other
verified routes. An Agent lead's task does not imply a hold.

For a prepared first offer needing review or an unresolved presented offer,
compare the verified return date with the
offer deadline before choosing the usual route below. Use matched messages,
including out-of-office replies and linked history. If the assigned advisor
returns on or after expiry, seek urgent coverage now, even more than one day
out. This applies to both advisor types and to unresolved pricing or fee
questions. Do not wait, send a routine calendar link or recommend the absent
advisor alone. Unknown availability is not proof of absence; verify a material
gap. Already-expired offers keep the refresh route.

Check the verified existing escalation for a resolution or confirmed cover.
For any advisor escalation or thread follow-up, apply the Escalations HSA
coverage override. Check Slack Working Hours in the listed time zone.
Before start or at/after end, add coverage even without an OOO ping.
Off-hours alone do not establish OOO, a return date or urgency, or change
routine scheduling. Keep the assigned advisor tagged and prefer a verified
named cover, then personal coverage. For team coverage, verify the
assigned advisor's team in Slack: Agent HSA uses `@agent-acq-eps` regardless
of office; Core uses the advisor's Slack profile office, Miami `@mia-asap`
or Phoenix `@phx-asap`. Choose one. OpsHub's `Acq EP` applies to all HSAs.
If needed, cross-check the advisor in the Slack tag's current member list.
Caller type, address, calendar absence and old tags do not establish team.
Keep tags out of customer copy.
If still outstanding, recommend continuing that thread with an available
teammate or verified coverage group under the existing routing rules. Avoid
duplicate escalation; if no match exists, use the normal escalation path.
If coverage cannot be verified, flag that blocker and request team coverage,
never guess a person. In the internal note include the two dates, remaining
questions, verified prior action/link and next step. Outside both fences write
`Follow-up required: <specific next step and expiry>` and keep the issue open.
In customer copy acknowledge the outstanding concern and verified timing,
refer to the advisor team, and distinguish prior outreach from a new request.
No internal availability details, promise of contact or extension, or claim
of a completed handoff without evidence. Drafting alone authorizes no action.

<!-- preserved-rule: advisor-routing -->
- Callback routing is stage-sensitive. When an agent Home Sale Advisor is assigned and the deal is past the accepted final offer, including when contingencies are released, offer to have that advisor reach out: “Did you want us to have [assigned representative] reach out to you?” If the customer confirms, escalate internally to that advisor. For a presented-final-offer discussion, use the per-type recipe's advisor/expiry split: regular HSA listed in the HSA directory, with expiration more than one day away → include their verified Final offer call link in the reply and also offer scheduling help; book only when separately authorized; Agent HSA, including a verified assigned HSA absent from a complete successful directory check → outreach escalation to that advisor. An offer expiring today or tomorrow (one day out) takes urgent advisor escalation rather than routine scheduling; no callback/extension promise. A failed directory read or listed HSA with no usable link is not directory absence. Existing draft/send/booking permissions remain unchanged. When a customer says they have questions but does not include them, invite them to reply with the questions so Support can answer them in the ticket.
<!-- /preserved-rule -->
