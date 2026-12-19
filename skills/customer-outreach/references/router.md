# Customer Outreach: Skill Router handoff

Design contract only. This file does not register a workflow or grant actions.

## Draft workflow

Use a dedicated Outreach selection (suggested ID `customer-outreach`), sourced
from the installed skill. A Slack permalink alone starts research in this mode.
Do not capture generic Slack links, inbound tickets or note shorthand globally.
Keep business decisions in the skill, transport and guarded state in Router.

Bind each review to its original request and version, Slack workspace/channel/
parent and source permalink, action requested, verified customer/role, property
and relevant transaction, evidence timestamps, matching ticket or booking, and
selected channel. Keep private identifiers in protected case state, not logs.
Present the operator summary, shared pending-choice controls, independent
customer and Slack editors, and supporting links. For holds, replies needing
review and completed requests,
show the reason and next step instead of action controls. Edits invalidate
affected approvals. Never overwrite unsaved edits on a background refresh.
Phase 1 offers no external actions.

## Future gates, disabled until implemented and tested

- Outbound email needs a separate creation path. Preserve the inbound reply
  guard. Confirm outbound policy, actual sending inbox, form, group, required
  tags and exact property/offer linking before enabling it. Block on missing
  requirements. Never test by creating a live ticket.
- Show the exact recipient, subject, body, routing and property to the operator
  for a distinct **Create ticket & send** approval. Recheck the original
  binding, current contact eligibility, thread, duplicate history, appointment
  and reviewed version immediately before submission. A mismatch stops the
  action. Guard against concurrent clicks. Submit once; reconcile uncertainty
  by readback, never retry blindly.
- Verify persisted ticket ID, requester, linked case, public email content
  and submission evidence. A ticket ID alone is insufficient. Do not claim
  delivery from submission. Failure or uncertainty keeps Slack locked. Calls
  need the operator's actual outcome, not an inference from opening a script.
- Only after a verified outcome, offer a factual outcome-specific preview.
  Reconcile any previous edits. Require separate **Reply in Slack** approval
  for the exact text and original parent. Recheck scope and prior replies,
  submit once, verify the matching saved reply and stop.
- A future **Waiting on Customer** item should retain the original request,
  thread, action and verified ticket. Match a newer public incoming reply
  from the verified customer, not internal notes, auto-replies or outbound
  updates. Resurface the same case with the response and remaining action.
  Opening it must not send, schedule or post. Scheduling requires its own
  authorized workflow.
