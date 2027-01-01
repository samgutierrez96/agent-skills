# APPENDIX C — Process detail

Back-office process an XA follows. Load this when the shorthand touches one of
these workflows and the note needs to reflect what was actually done.

Named individuals are deliberately left out. Where this file says "the Associate
Broker" or "the XA point of contact," check your team's current roster.

---

## In-home walkthrough

An on-site visit to assess home condition and major systems such as HVAC and
plumbing. Takes up to 45 minutes. Required for Sell Direct leads unless the
dashboard shows otherwise. **The dashboard is the source of truth.**

**Performed by Showami**, a network of third-party licensed real estate agents.
Homes project managers no longer perform these. Never write a homes project
manager into a walkthrough note.

Agents use the Key app handoff feature, where the seller hands the app to the
agent to complete the visit.

### Scheduling

- Time windows: 8 to 12, or 12 to 4.
- Scheduled through the Assessments tab, then Add, then In-person Walkthrough.
- Up to 7 days out.
- Notes for the visiting agent go in the notes section.

### Rules that come up on calls

- **Utilities must be on** for every walkthrough.
- **180-day rule:** a seller who completed a walkthrough within the last 180 days
  does not need another.
- **Agents do not need to be present** if the property is completely vacant, with
  no tenants and no furnishings. Update the visit notes if this is confirmed.
- Access instructions **cannot be updated in the seller's dashboard** after
  scheduling. Update the notes in OpsHub under the Assessments tab instead.
- If the seller cannot provide any access at all: "We're unable to move forward
  without an in-person walkthrough." The visit can be scheduled further out, and
  access instructions collected if they will not be home.

### When a walkthrough cannot be completed

The visiting party submits an escalation and the XA team is auto-tagged. The XA
proactively calls the customer to reschedule.

A Showami agent who was denied access or whose seller did not show is advised to
leave a comment in the Showami showing so they are compensated. Not an escalation.

---

## Holiday Home Safety and emergency incidents

Holiday Home Safety, December 31, 2026: on-call covers active break-ins,
immediate safety threats and serious damage in progress, including flooding.
For immediate danger, an active break-in, fire, suspected gas leak, serious
injury or death, tell the caller/reporter to contact local emergency services
immediately. Do not wait for Slack. An incident report is still required;
record actual steps, who was contacted and when. Slack or a UXA message is not
a report or emergency-services substitute. Home Safety retains dispatch;
never promise continuous monitoring, a response time or resolution. See the
shared `patrol-dispatch-2026-11.md` evidence. Preserve report-type, identity,
authorization and duplicate-report checks. Notes record only advice/actions
actually reported, with no automatic text, research, filing, send or dispatch.

## Rental scams

### Live-call intake, December 16 SOP

Provide 1-888-352-7075 for Maddy intake only when there is no move-in,
damage or access issue. Explain what to ask Maddy to do; do not default to
transferring. Move-in, damage or access issues use OpsHub incident intake.
Lock/home damage also needs a separate Home Feedback issue. Pushback can be
taken on the call with Jira limited to non-move-in/no-damage cases; the OpsHub
access-issue route still controls access. Preserve empathy and stated actions.

XAs do not dispatch patrol; Trust & Safety does. Active safety concerns retain
their safety/lead route. Do not turn conditional follow-up into guaranteed
contact or resolution. Notes record actual completed actions only, with no
ordinary-note research or filing. Source and exact scope:
`~/.codex/skills/company-knowledge-update/references/rental-scam-live-calls-2026-12.md`.

### Deny profile notes

XAs are authorized to set profiles to Deny and unsubscribe them from written
communications without waiting for trust and safety. Set in Admin, as standalone
notes rather than buried inside other notes.

- Rental scam victim: `RSV Tracking - Deny Access`
- Rental scam suspect: `DENY ACCESS - RELATED TO A RENTAL SCAM REPORT`

A Deny status on its own is not unusual and does not by itself block a vendor.

### Vendor access

Vendors no longer get access through the support line. Going forward they get
access instructions from the buyer's agent.

An XA can still provide access only if **all three** are true:

1. The property is in Resale — In Contract status.
2. The vendor can verify a name on the contract: buyer, buyer's agent, or lender.
3. No trust and safety manual deny notes, no non-negotiable flags, no rental scam
   link, and fewer than three red flags.

Confirmed wording: "I'm happy to help you get access today, but going forward
vendors will need to get access instructions directly from the buyer's agent."

### Previous owner on a closed Cash Now, More Later home

Once the acquisition closes, the previous owner is not the property owner.
Opendoor is. They agreed to that when they signed. If they try to enter, treat
them as a buyer and go through buyer access guidelines. **Do not provide the
lockbox code.** Appreciate their feedback; we own the home now and we are doing
our best to sell it. This is not a vendor closed-home issue and not a second-
half offer/process call.

---

## Prorated tax reimbursement

All customer-facing communication about prorated tax reimbursement goes through
the XA.

1. Buyer requests a refund. The XA creates a new Zendesk ticket and applies the
   "Pro-Rated Tax" macro.
2. The XA sets the subject line to the full property address and includes: a link
   to the originating outreach, the Admin link, a copy of the new tax bill, and
   the buyer's mailing address for the check.
3. Submitted as New, which routes to the transaction coordinator view.
4. Transaction coordinator leads reassign to the Associate Broker for review.
5. The Associate Broker approves with check details, or asks for more information.
6. The XA relays that response to the customer and solves the ticket.

Refunds are always by check. Wire transfers only with Associate Broker approval,
with accounting working directly with the customer.

Requests arriving from other teams are redirected to the XA team at the support
inbox.
