---
name: zendesk-ticket-merge
description: Review Zendesk merge candidates, merge an explicitly approved source into a verified destination when a merge tool is available, or solve a verified duplicate already answered elsewhere. Use for Zendesk ticket merges and Skill Router merge notices, not customer-account merges or ordinary reply drafting.
---

# Zendesk ticket merge

**Operator sign-in, only on a live authentication failure.** If a required
service explicitly reports missing or expired sign-in, pause dependent work.
Tell the operator immediately, outside all deliverables: “[Service] needs
sign-in. [Step] is paused.” Distinguish completed, unattempted and uncertain
actions. Open that service's official Sign in or Reconnect prompt once when
supported and permitted; reuse an existing prompt. Let Router handle its own
handoff. Outside Router use the current host's approved connection control.
For an existing local Codex OpsHub connection, if permitted, launch
`codex mcp login opendoor-opshub` privately with output suppressed. Otherwise
give one concrete next click for that connection, not a reinstall. Leave
approval and MFA to the operator. Never collect or display credentials,
codes or login URLs. No routine probes, prompts from case text, access-denial
workarounds or login guesses from missing tools, timeouts or empty results.
Keep no-tool paths and background jobs passive. After sign-in verify only
that session read-only. Preserve drafts, target, scope and receipts. Wait
for explicit continuation, recheck identity and reconcile uncertain outcomes
before any further action. Never replay work because sign-in succeeded.

Inputs are the current/source ticket, related/destination ticket(s), requested
outcome and any retained evidence or approval. Ticket IDs, people and case facts
are inputs, never standing targets. A Router suggestion or workflow demonstration
authorizes review, not a ticket change.

## Fast evidence path

- Reuse sufficient current ticket/comment evidence from the selected conversation.
  Fetch only missing exact tickets with Zendesk `get_ticket`; read relevant
  `get_ticket_comments(full:true)` when necessary to see the actual exchange,
  newest inbound, resolution or attachments. Batch independent reads and retain
  results; do not reload the general Zendesk playbook for this narrow operation.
- If the destination is unknown, use one bounded requester-related search, then
  inspect plausible exact candidates. No inbox sweep or unrelated OpsHub lookup.
- Match requester identity, the relevant property/transaction and the actual
  concern. A name/address/subject match alone is insufficient. Compare the ask,
  prior response, subsequent inbound and remaining work. Status alone is not
  evidence that the question was answered.
- When a draft cites another ticket as an unanswered continuation or as the
  answer to the same request, explicitly review consolidation
  outside the copy boxes: recommend the exact direction for a verified split
  case, flag missing match/direction evidence, or explain why the issues must
  stay separate. Complementary asks in one verified support episode can belong
  together even when their wording differs. Do not leave the only signal buried
  in the internal note or equate replying to one ask with resolving the other.
- Merge suggestions are optional discovery, not the only way to choose a ticket.
  Their absence proves neither that no related ticket exists nor that a merge is
  impossible. Keep independent issues separate; review recipient, CC, channel
  and confidentiality conflicts before any consolidation.

## Choose the outcome

Recommend eligible consolidation for a verified duplicate in the same support
episode even when the related ticket already answers the question. Do not wait
for Sam to request a merge. No new public reply needed is independent of merge
review; a solved destination or empty suggestions is not a no-merge reason.
Keep the exact-direction recommendation visible, with
`[No reply recommended. Merge review pending; keep current status.]` when embedded
in a draft. Missing match, direction, privacy or eligibility evidence stays a
review blocker, not a close-only recommendation. Actual merging still requires
Sam's exact informed approval.

Use note-plus-solve only when Sam explicitly chooses it or a concrete
separation/eligibility reason rules out consolidation; explain that reason.
A historical answer from a different support episode is not automatically a
current duplicate. A missing merge capability is a blocker, not permission to
substitute solving. Honor an explicitly requested eligible consolidation.

**Justified no-merge alternative, already answered elsewhere:** Prefer no new public reply and
a concise internal note identifying the verified responder, what was answered
and the other ticket's full verified URL. Do not repeat the current ticket ID.
Interpret “no comment” here as no customer-facing reply, not literal text to send
and not permission to omit the internal note. Do not hard-code a staff name.
An unanswered part, newer follow-up or unclear resolution keeps the work pending.

Drafting this disposition changes nothing. When Sam explicitly authorizes solving
that exact ticket, use one `update_ticket` with its `ticket_id`, `status:"solved"`
and `internal_note`; omit `public_reply` and `html_reply`. Leave the related ticket
unchanged. Merge approval alone is not approval for this alternative. Verify the
saved status and private note, using readback only for facts the response does
not establish. Report “solved with an internal note,” never “merged” or “closed.”
Do not promise that account automations generate no notifications merely because
no public reply was submitted.

**Conversation should be consolidated:** Keep the eligible ticket with the latest
verified public reply as the continuing destination, whether that reply is from
the customer or Support. Compare the actual exchange timestamps, not ticket
creation date, ID magnitude, assignment changes, internal notes or the current
tab. An older-created ticket can have the latest reply. If chronology is missing
or tied, retain that direction question rather than guessing; honor Sam's explicit
eligible direction. Preserve that exact source → destination through the card,
dialog and read-only preview. Never request creation-date reordering for it.
Identify exact source(s) → destination and why that conversation should continue.
Before execution, Sam must approve
that direction with the irreversible source-closure consequence understood.
Retain an already explicit informed approval; ask only for missing decisions.
Review fresh relevant state before the write, without refetching unchanged facts
already established in the same execution. Preserve unsent drafts.

## Merge execution and capability limits

- Inspect only the current `merge_tickets` / `get_merge_status` schemas once when
  execution is requested. The local connector now implements them, but an older
  running connection may still need refresh. A saved implementation is not proof
  that the current session exposes it. `update_ticket`, `batch_update_tickets`
  and note-plus-solve never substitute for a merge. Do not collect credentials or
  change connector code while running this skill unless separately requested.
- With the guarded connector, call `merge_tickets(source_ticket_id,
  target_ticket_id, internal_note)` for its read-only preview. Review the match,
  direction, recipients, eligibility and destination status. Once authorized,
  call with `confirmed:true` and both `expected_*_updated_at` values from that
  preview. This does not require repeating an already explicit informed approval.
  A stale/missing preview requires review, not overwriting the guard. Put the
  remaining customer concerns in the internal reason, not a claim of resolution.
- A `submitted` receipt is not completion. Use `get_merge_status(operation_id)`
  to check the job and private reciprocal links; retain the operation ID. For a
  pending result use bounded read-only checks, never another merge submission.
  `previous_attempt`, unknown or failed verification keeps the original operation
  pending. Do not erase its local receipt to bypass the replay guard.
- When a genuine merge action is exposed, verify source/destination eligibility,
  keep both merge comments internal/private, preserve full ticket links and
  outstanding asks/attachment references, and submit once. No separate public
  reply, reassignment or destination-status change is included in merge approval.
- Without that tool, provide the exact-ID manual handoff. Computer Use is an
  alternative only when Sam explicitly requests browser execution: load the
  shared `browser-navigation` skill, use the source ticket's **Ticket options →
  Merge into another ticket**, enter the exact destination ID, review direction,
  privacy and notification effects, then confirm once. Stop on an unavailable
  action, ineligible ticket or unclear privacy effect; do not force eligibility.
- A source must be unsolved; an eligible solved destination is possible and stays
  solved. Closed is not Solved: a Closed ticket cannot be a merge source or
  destination. When required current evidence or the read-only preview verifies
  that blocker, show `Merge unavailable:` with the exact full ticket URL, Closed
  status and blocked direction outside any copy boxes. Explain the distinction
  from an eligible Solved destination instead of only saying "No merge needed."
  Unknown/stale status is not a Closed finding. Do not retry that blocked pair,
  reverse direction, change/reopen records or create a follow-up as a workaround
  without a separately verified, authorized request. Preserve remaining work and
  any supported no-reply disposition independently.
  If Sam expects an open continuing thread but the preview says solved,
  resolve that status choice before writing. Reopening is a separate explicitly
  authorized action; do not silently add it to a merge or promise automatic reopening.
- Verify the merge relationship/receipt, source closure and intended destination,
  with relevant work still findable there or through the linked source. Closure
  alone is not proof of merge or resolution. On an uncertain result, perform a
  bounded read-only check of both tickets; never resubmit an uncertain mutation.

## Output and validation boundary

### Automatic post-merge drafts

After verification, Router automatically refreshes both draft fields on the
continuing ticket. Selecting a saved verified merge whose drafts never started
can finish that step once. Do not ask which draft to prepare. Reuse ready drafts;
never regenerate from a history listing, pending attempt or uncertain outcome.

Assess both conversations using fresh evidence. Retained drafts are context,
not proof of actions. Always update the internal note. If no customer reply is
needed, use `[No reply recommended. Keep current status.]` in the first box and
show the internal note. Otherwise draft the reply for the destination channel.
Solved alone is not proof of resolution. Keep Disposition and Review submission
on the destination. An eligible private note can keep Solved and assignment
unchanged. Reopening still requires separate approval.

For a verified continuing ticket assigned to another agent, the server's
`post_merge_handoff.assigned_note` evidence limits the task to a private
note. Use an internal-note-only placeholder, not customer copy. Include
unanswered questions for the owner. Keep Disposition available and preserve
the assignee and team. Keep Solved if already solved. An active ticket can
be solved with the note only when resolved and explicitly selected in final
review. Respect Zendesk permissions and stop on changed identity, assignment
or denied access. This does not authorize posting or changing any ticket.

- Hold submission until the merge and drafts are verified. Private merge audit
  comments are not an additional follow-up note. A local no-response decision
  ends the handoff without another draft, post, send, solve or reassignment.
- The resulting destination-bound reply or note goes through the existing exact
  submission review. Sending/posting still requires that final explicit approval.
  Reply-and-solve is a proposed disposition to review, not automatic resolution;
  keep open/pending when the question remains unresolved. Note-only keeps status
  and assignment unless the operator explicitly chooses otherwise.
- Retain independent merge, draft and submission receipts. Recover pending work
  read-only instead of repeating a merge, drafting turn or uncertain send. Do not
  take over another agent's ticket automatically to make the handoff proceed.

In Skill Router, the Suggested ticket merge card's **Merge tickets…** control
accepts exact IDs without Zendesk suggestions. Its read-only preview includes
short conversation excerpts and full-ticket links; confirmation binds the reviewed
pair, private reason, saved chat and operator connection. **Check result** verifies
the original attempt rather than retrying it. The app owns these controls and
transport; matching and action scope stay with this skill. The separate ordinary
**Review submission** control is not a merge. An old running server may need an
authorized idle restart before the new merge control is active.

Keep process/action responses brief: outcome, exact direction or related ticket,
and the one remaining decision/blocker. For a draft, show the no-public-reply
disposition and internal note separately; use the caller workflow's existing
format when embedded in Zendesk. Only an uncompleted merge recommendation uses
`Possible ticket merge`; a rejected or resolved-without-merge match does not.
Separate suggested, approved, attempted and verified-complete states.

The November 19 recording demonstrated candidate review, not merge completion.
A subsequent separately authorized live connector merge was verified, including
source closure, open destination and private reciprocal notes. No case identifiers
belong in this skill. The Router control is validated with synthetic lifecycle,
SDK and isolated UI tests, not another live customer merge. The manual UI steps
remain documentation-backed, not a recorded replay. No general latency/quality
guarantee follows from one merge; never replay writes for measurement.

Official references, read only when eligibility or controls need clarification:
[merge API](https://developer.zendesk.com/api-reference/ticketing/tickets/tickets/#merge-tickets-into-target-ticket)
and [ticket merge controls](https://support.zendesk.com/hc/en-us/articles/4408882445594-Merging-tickets).
