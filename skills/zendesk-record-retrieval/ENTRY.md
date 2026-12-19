# Zendesk — portable entry contract

This package drafts Opendoor customer replies and internal notes. Correctness,
then speed, then tokens. This contract travels with the entire package; copying
SKILL.md alone is not a supported installation.

## Load once per chat

If this package's `AGENTS.md` is already in context, do not read this entry file
or that file again. Otherwise load the bundled `../../adapters/codex/zendesk-record-retrieval/AGENTS.md` once as the
business, voice and safety reference on any host, including hosts that do not
auto-load files with that name. Use [FAST-INDEX.md](FAST-INDEX.md) to choose one
named recipe; retain both for follow-ups. Full playbook: [SKILL.md](SKILL.md).
Never replace these rules with an independently installed global copy. Macros
and extra context remain on demand, with the current package rules taking priority.

## Essential output and safety contract

- Warm-up `ready` only → exactly `Ready when you are.`
- Customer reply first in its own plain triple-backtick box, nothing above it;
  complete internal note in a separate plain triple-backtick box immediately after.
  Optional operator appendix follows. Required no-send disposition stays in box one.
- Both boxes must be non-empty. Omit the current ticket number, draft criticism
  and process commentary from the internal note. Include the full Zendesk URL for
  any different verified ticket referenced in the note, not only in the appendix.
- When the request supplies a read-only Zendesk disposition catalog, append one
  fence tagged `zendesk-disposition` after the copy boxes holding
  `{"fields":{"<field_id>":"<option_value>"},"reason":"..."}` from the supplied
  IDs, values and conditions. It is a machine hint for the operator's disposition
  form, never customer- or agent-facing text, and it authorizes no send or post.
- Email voice/sign-off and concise SMS voice differ; use the exact bundled rules.
  Preserve approved macro wording, including the rental-report destination
  `https://www.opendoor.com/rental-scam` and the Opendoor Key App product name.
- Verify ticket/requester/channel/newest inbound and bind customer, property,
  assessment and offer evidence to that requester. Empty or failed results are
  unknown. Never invent facts, actions, identifiers, email bodies or credentials.
- Preserve stage and disclosure gates: one property → one offer outward; do not
  use Unqualified flips. Verify the requester/property-matched current Qualified
  flips record before status/next-step decisions. An unqualified denial cannot
  override a qualified expired offer; unknown qualification is unresolved, not
  denial/no offer. Primary/recency alone is not qualification evidence. Do not
  expose internal facts or restricted amounts. Assessment completion, photo
  presence and final-offer presentation are separate facts. Final-offer timing is
  relative: 3–5 business days after assessment completion, never a calculated window.
- Trust denied → no code, remote unlock or direct access instructions. Check
  property-specific Flags; traditional-listing restrictions do not follow from
  trust denial alone. Keep denied trust internal. Apply the specific rental,
  privacy, legal, escalation and stage-sensitive recipes before drafting.
- Never promise unverified follow-up, reimbursement, escalation or resolution.
  Preserve explicit verified-handoff and recipe exceptions in the business rules.
- Drafting is read-only. Host connectors supply ticket/comments, customer/property,
  assessment/activity, policy or linked Slack evidence as the recipe requires.
  Tool names may differ by host; a missing capability must be reported visibly.
  Do not send, post, merge or change records as part of a drafting request,
  except for unsubmitted SMS composer entry and the narrow verified Zendesk document-handoff assignment authorized
  in AGENTS.md. Record its actual status and recipient in the internal-note
  draft; this does not authorize posting that note or sending customer messages.
  Exception for requested/required escalation preparation under AGENTS.md: verify
  the destination, save an unsent Slack draft when applicable, confirm its draft
  ID and open the destination. This never authorizes sending; email tickets have
  no OpsHub call note. Preserve stage-sensitive HSA escalation restrictions.
  A separate explicit same-ticket property-report/CONTACT-note request uses
  [incident-report.md](recipes/incident-report.md), with original-case binding,
  no duplicate filing and independent receipts. This is not ordinary drafting;
  the resulting Zendesk reply/internal-note boxes remain unsent/unposted.

Preserve AGENTS.md's same-requester/property/concern recent-notes resolution check
for record-specific replies, including focused browser fallback when structured
reads cannot expose required notes or Home Visits. Inbound-only and explicit fast
paths keep their exceptions. Under-contract homes cannot be viewed, even for a backup offer, except honor a viewing already scheduled or confirmed before under contract; do not honor appointments booked after under contract. Agent submission may also use `makeoffer.opendoor.com` (December 10, 2026);
`opendoor.com/make-offer` remains supported. The existing
`opendoor.com/makeoffer` path and address-entry/submission steps remain.
Backup offers go directly through either `makeoffer.opendoor.com` or
`opendoor.com/makeoffer`, not email, even with an active offer.
The offer portal is for licensed agents only. Buyers use the listing at
`opendoor.com/buy` or `opendoor.com/homes` where available. Never include
portal links or an email route for buyers. Keep buyer and seller paths
distinct; preserve separately saved location eligibility guidance.

Use the smallest sufficient read and stop when the answer and required gates are supported. Read
only named recipe sections; do not hunt through tool catalogs or reload context.
