# Decisions and conventions (condensed)

Filtered from Cowork `CLAUDE.md` + `xa-brain.md`. **When this conflicts with `skills/xa-notes/SKILL.md`, the skill wins.** Do not write notes from rules that exist only here. Superseded brain lines are omitted.

**Do not @ or load this file for ordinary post-call notes** — use `skills/xa-notes/SKILL.md` only. Open this for human reference or non-note questions.

_Last condensed: 2026-09-10 for Codex transfer._

## Standing product / architecture

- **Output:** five-field OpsHub note only. Never Slack in this project.
- **Temporary disclosure advisory, December 30, 2026:** requests and clarifications
  may run behind for the owner's next 48 hours, December 30 through January 1.
  This is not a delivery/recovery promise or permanent timing rule. See the shared
  XA workflow reference and recheck the owner outside that window. Notes record
  only guidance actually given, with no automatic text, lookup or customer action.
- Holiday Home Safety: emergency services immediately for immediate danger,
  then the required incident report with actual contacts/actions and timing.
  Do not wait for Slack or promise dispatch/response. See shared
  `patrol-dispatch-2026-11.md`; no automatic note text, research or filing.
- **Showami** performs in-home walkthroughs (not homes project managers).
- **Assessment** comes after initial estimated offer and before Final Offer.
- **Final Offer clock:** 3–5 business days from assessment **completion**, not the call date.
- **Refreshed offer clock:** confirming a refresh always includes 3–5 business days **from the day the offer was refreshed** (not the call date, not assessment completion). Do not wait for the XA to restate the timeline.
- **Withdrawn offer refresh:** tell the seller the assessment has to be completed again (expired refresh does not get this line).
- **COE window:** From December 5, 2026, new closing defaults use the earliest available date in the normal window. The first 30 days are free of the late-checkout fee; it applies thereafter through the window end. The November early-date fee is not a new-offer default. Older offers can retain their terms. Never guess the calculation anchor or override a signed date. Verify the actual current offer, calendar, charges and signed terms. Keep standard 21–60 and homebuilder 21–120 day baselines distinct. Record only what was discussed.
- **Utilities:** stay on 3+ days past **move-out day**, not COE date.
- **Home must be vacant by close of escrow** (tenant questions → vacancy line, not auto-escalation).
- Rental-scam live calls use the December 16 SOP: no move-in/damage/access issue gets the Maddy callback-number referral, not a default transfer. Move-in/damage/access uses OpsHub incident intake; lock/home damage also needs Home Feedback. Narrow pushback Jira handling is separate. Notes preserve only stated actions and ordinary no-tools behavior. Trust & Safety handles patrol. See shared `rental-scam-live-calls-2026-12.md` evidence.
- **Identity / access deny:** "confirm with our trust and safety team" (XA team) — never "identity team," never an escalation by itself.
- **CNML resale dashboard, December 23:** where available, guide sellers to the
  same Seller Dashboard used for closing and share verified high-level resale
  status. Original estimates are not confirmed payments. Amount/calculation/timing
  questions stay with cashnowmorelater@opendoor.com, preferably the existing thread.
  Keep private resale details/closing dates internal; notes record actual guidance.
  See the shared CNML reference; no ordinary-note lookup or invented dashboard visit.
- **Cash Now, More Later second half:** **advise** seller to email `cashnowmorelater@opendoor.com` — never "Escalated to."
- **Closed CNML home, previous owner wants in:** they are no longer the owner; Opendoor is. Treat as a **buyer**, go through access guidelines, **never give the lockbox code**. Thank them for feedback; we own the home now and are selling it. Not the CNML inbox, not closed-homes.
- **Buyer's agent commission (resale):** negotiated in the offer. Standing line: "Let the agent know the buyer's agent commission on the resale side is negotiated in the offer."
- **Seller's agent commission:** through their agreement with the seller, paid from the seller's proceeds at closing; refer to `opendoor.com/agents`.
- **Opendoor Home Loans (Sam, October 31, 2026):** in-house lender, no lender/origination fees, and up to 2% toward a rate buydown on Opendoor homes, not a guaranteed incentive or no closing costs. Applications/contact: `opendoor.com/mortgage`, `947-600-5891`, `mortgage@opendoor.com`. See Part 6 of the skill for source attribution, eligibility, affiliate and post-close servicing limits. Knowledge may be paraphrased; notes record only guidance actually given.
- **Placing an offer (2026-10-22):** Some locations require a licensed agent to submit a buyer’s offer. Georgia is one: direct the buyer to work with a licensed agent to place the offer. Where direct buyer submission is available, find the property listing at `https://www.opendoor.com/buy` and submit the offer from that listing. Do not assume every other state allows direct submission; confirm the location’s path when unknown. Buyers use `opendoor.com/buy` or `opendoor.com/homes`. The offer portal is for licensed agents only. Do not give buyers portal links or email submission instructions. Do not assume representation or direct submission availability. This offer-submission rule does not change touring/access rules. Agents submit backup offers directly through `makeoffer.opendoor.com` or `opendoor.com/makeoffer`, not email, even with an active offer (Sam, December 17, 2026).
- **Buyer offer guidance reaffirmed (2026-10-23):** Direct buyers to `opendoor.com/buy`, find the home, and submit an offer from its listing where direct submission is available. The buyer note example uses this direction; preserve location eligibility and do not infer an email alternative. `opendoor.com/makeoffer` is for agents.
- **Lennar partner ≠ listing agent** for assessment next steps — seller options apply (Key app or Showami IWT). Listing agents get Key app only (no Showami scheduling for the agent).
- **Agent submission short link (December 10, 2026):** Licensed agents may also use `makeoffer.opendoor.com` for offer submission; `opendoor.com/make-offer` remains supported. Preserve the actual-advice-only/no-tools note path. This does not independently verify short-link status/contact lookup. Evidence: shared `buyer-offer-submission-2026-10.md` reference.
- **Agent offer status / listing-agent contacts (Sam, November 2, 2026):** Agents can check offer status and find the listing agent's contact details at `opendoor.com/makeoffer`. Notes record only guidance actually given, not an invented lookup, submission, or contact; list the website only once.
- **Shorthand vs already written:** tokens with no stated solution → templates. Full sentences that already name the problem and what was done → format those; do not swap in a standing line they did not use. Do not assume a dictation tool. Required contacts still win: listing agreement not on file is `support@opendoor.com`, even if they said "through email."
- **Same-message post:** `post` / `post it` on the first paste still posts that note. Strip those words from Solution Offered. "They said they would post it" after an email ask means they would send it, then post.
- **Return with a licensed agent is traditional listings only.** Opendoor inventory listings do not get that line unless the XA used it. Silent `list_properties` when a street is on a buyer access paste.

## Note format conventions

| Rule | Detail |
|------|--------|
| Blank fields | Property Address + Follow Up Link always blank |
| Layout | Label + content same line; blank line between fields |
| Reason for Call | Full sentence, not a category label (`IWT Reschedule`) |
| Caller | First word from XA sets type; never assume |
| Direction | Only if XA stated it |
| Solution Offered | Stated actions only; never restate Reason |
| Access "verified info" | Copy expansion table by caller type; every non-vendor row includes "scheduled the appointment" |
| Verification wording | Access calls only — not assessment/FO/commission |
| Em dashes | Banned; compound hyphens OK |
| Acronyms | Spell out in the note |
| Two threads | Cover both if shorthand had two |

## Escalation conventions

- Only when XA said they escalated; put name in Solution Offered.
- Named person → `Escalated to [Name] to [action]` (drop redundant "corresponding home sale advisor").
- FO/queue/walk status → OpsHub, not a status-only Pricing inquiry. Pricing is for eligible valuation/unexpire review, not technical unstick/assessment moves; other routing needs manager guidance (October 29 scope update). FO already issued discussion → HSA; closing-side → sales support. Notes still record actions actually stated, without new lookup/escalation.
- No default HSA fallback.
- Core HSA coverage follows the advisor's Slack office (phx-asap or mia-asap); Agent HSA coverage uses agent-acq-eps regardless of office. Record only actual tags and reasons. See Part 7 for separate sales-support and manager routing.
- Listing agreement in place + seller calls (including for offer or file info) → standing line about speaking with their agent to respect the listing agreement. Do not stop at "have their agent call us."

## Contacts (stable)

| Need | Where |
|------|--------|
| Trust and safety | trust@opendoor.com |
| Prorated tax redirects | support@opendoor.com |
| Listing agreement not yet on file | support@opendoor.com |
| CNML closed-home / second-half offer/process questions | cashnowmorelater@opendoor.com |
| Other escalated seller issues | executive.experience@opendoor.com |
| Commission info | opendoor.com/agents |
| Vendor asking to work with Opendoor | opendoor.com/vendor-partnerships and vendoronboarding@opendoor.com (see skill Part 6 — not partnerships@ or the 1-833 line) |

## Outdated / do not use here

- Skills: `xa-post-call-note`, `xa-quick`, `xa-quick-slack`
- Retired phrases: "identity team," "provided access information," "directed them accordingly," reassurance Sam did not say ("on track"). Rental-scam report completion is stated only when the XA actually filed the applicable report, never inferred.
- Do not auto-load full session history from the old brain; skill is source of truth

## Open / expect correction

- Buyer's agent access wording not distinctly confirmed — use closest type
- Proof of funds / net proceeds document — no standing template yet (often HSA)
- Some OpsHub lookup / Gumloop automation threads are Cowork-era and out of scope for this Codex notes package
