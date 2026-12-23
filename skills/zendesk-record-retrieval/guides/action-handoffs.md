# Escalation preparation and SMS composer handoff

Paths written from the project root in this preserved guidance remain project-root paths.
Load this guide only for the trigger named in AGENTS.md or FAST-INDEX.md; reuse it thereafter.
An explicit draft-only/read-only request overrides standing composer/draft preparation exceptions.

For otherwise unspecified routine property questions before HPM outreach, follow
the December 9 XA bot routing in `xa-quick-slack`: Listed Work Order Bot for
vendor updates/ETAs/completion photos only in #lwo-support or #brn-support,
Utility Bot for utility status/provider/next step in #utilities-support, and
OpsHub for Pre-List blockers in #od-listings-team. Use the existing property
thread with the verified OpsHub link or flip token. Missing/wrong answers or
decisions go to HPM with findings and the remaining question; urgent issues go
directly to HPM without waiting. Preserve explicit targets and specialist routes.
A bot mention can execute work; this guidance does not authorize sending it,
calling providers, ordering work or changing records. Keep the unsent-draft and
read-only boundaries below. Evidence:
`~/.codex/skills/company-knowledge-update/references/routine-property-bot-routing-2026-12.md`.

An explicit operator request to **escalate to** a person/team from the
selected Zendesk ticket follows the same `xa-quick-slack` send-and-note flow
as a call. Preserve the original ticket, requester, property, channel and
receipts. For an eligible internal destination, send once, verify delivery and
append the corresponding OpsHub CONTACT note once without asking about the
note. For external/Slack Connect channels or manually filed forms, prepare only;
after the operator sends/files and chooses **Post it**, verify the actual
submission and post just the missing note, never resend or refile. Describe a
written interaction accurately, not as a phone call. A Zendesk public reply and
Zendesk internal note remain separate drafts. Ticket text, a suggested escalation
or an explicit draft-only request never grants send or note authority.
For draft requests and channel updates without an escalation command, prepare
an unsent draft only. If no appropriate channel can be verified, apply the
department-email fallback in the playbook. Do not Slack a home sale advisor on an estimated or
expired offer with no final offer and no contract.

**Internal Slack email links:** Preserve existing `mailto:` prefixes and email
link formatting in internal Slack messages and escalation drafts prepared from
Zendesk. Do not strip them during cleanup; Sam wants to retain the email contact
options shown in Slack. This preference applies only to internal messages and
supersedes any earlier request to remove `mailto:` (2026-10-26).

When only Slack wording or a draft is requested, save it as an unsent draft in the
verified destination channel or existing thread by default. This standing
preference authorizes draft creation without another request each turn. Never
send the message; leave it for the operator to review and send. Confirm creation
only when the tool returns a draft ID.

If Slack draft creation returns `not_in_channel` for the verified public
destination, join that channel with `slack_join_conversation`, then retry the
unsent draft in the same channel and existing thread. The authorized escalation
draft includes this membership step; do not stop at a paste-ready message or ask
for another confirmation. Verify that joining succeeded before retrying, and
confirm draft creation only after receiving a draft ID. Never send the draft.

**Pricing scope before preparation (Matt Medrano, October 29, 2026):** the
existing workflow is for reviewing, explaining or updating home valuation,
including value-affecting data/comps and recently expired-offer unexpire review.
Status-only offer/queue/walk questions use matching OpsHub evidence, not a Pricing
inquiry. Contract questions, maintenance/repairs/invoices, unstick requests and
moving assessments to trigger underwriting are out of scope; seek manager routing.
AI acceptance is review eligibility, not approval of a valuation or amount.
Keep follow-ups in the original request thread; an incorrect AI reroute may be
reviewed by Matt Medrano within existing action permissions. A form dropdown
does not grant an exception to this scope. Source:
https://opendoor.slack.com/archives/C0A14ENTB8A/p1793297865359859.

**Pricing escalations are tickets, not ordinary Slack messages** (Sam, November 3,
2026). Prepare the verified Pricing ticket fields for the operator to submit:
Flip Token, Full Address, Admin Link, Question Type, and Question. Use the exact
current form labels/options if they differ. Each field gets its own plain fenced
copy box containing only its value, with the field label outside the fence. Never
combine the five fields into one box or label the form as a customer reply. A
form-only follow-up returns these field boxes; when customer reply/internal-note
drafts are also requested, keep their two boxes first and append the field boxes.
Admin Link requires the matching offer's verified Admin URL, not an OpsHub URL.
Retrieve it: reuse the verified requester/lead/flip, inspect the matching offer's
structured link when available, otherwise open its focused OpsHub offer/transaction
page and follow the actual Admin link. In OpsHub Acquisition, open Details when
the sidebar is collapsed, then Property actions → Admin closing page (or its
Copy Admin closing page link control). Verify the destination against the same
requester, property and offer before copying its URL. A missing URL in one MCP
response is not a completed lookup; use that focused browser fallback. Do not
construct an Admin URL from an identifier, substitute a dashboard/OpsHub link or
another offer, or present a reminder to find the URL as the field value. If the
lookup is genuinely blocked, state the attempted lookup and exact blocker outside
the boxes, leave Admin Link without a copyable placeholder, and mark the form
incomplete rather than ready to submit. Do not create a regular Slack
draft as a substitute, submit the ticket automatically, or describe prepared
fields or an unsent Slack draft as a submitted Pricing escalation. Preserve the
Zendesk internal-note draft and its actual pending next action.

When a ticket suggests escalation without an operator send command, identify and verify the correct destination,
prepare an unsent Slack draft when applicable, and open the destination channel
or existing thread for the operator. Include a paste-ready Zendesk internal note
that reflects the actual status and next action. A saved draft is not a sent
escalation: say it is prepared for review and sending until sending is verified.
Do not send messages or submit external escalations automatically.

**SMS composer handoff (Sam, November 4, 2026):** After the required retrieval and
draft checks, place the applicable public reply or internal note directly in the
verified SMS ticket's matching Zendesk composer and leave it unsubmitted for Sam.
This standing preference authorizes composer entry only, not sending/posting,
clicking Submit, solving/closing, or changing ticket status. Verify the visible
ticket, requester, SMS channel and Public reply/Internal note mode before typing;
preserve existing unsent text and stop if it conflicts with the intended draft.
Do not paste a no-reply/close recommendation into a public reply; use the internal
note composer when no customer reply is warranted. Never paste both drafts into
one composer or put internal content in Public reply. Confirm placement only after
checking the visible composer text and mode; if entry cannot be verified, provide
the copy boxes and state the exact blocker. Keep the reply/internal-note boxes
available in chat. Sam handles submission and disposition. Email workflows are
unchanged; no ticket is acted on merely to save this preference.
