---
name: xa-notes-core
description: Optional compatibility summary for XA post-call notes; full skill required before Ready.
---

# XA Notes — optional compatibility summary

The complete note workflow, templates, standing wording, shorthand index, and
OpsHub posting procedure remain authoritative in `skills/xa-notes/SKILL.md`.
The full skill is the warm-up entry. This compatibility summary is not a
separate preparation requirement and cannot replace the full source. If the full
skill is present, do not read this summary; the first caller reuses that source.

## Output contract

- Warm-up (`ready`, skill attachment, path-only message, or a new chat with no
  call shorthand): load the complete authoritative skill first, then reply exactly
  `Ready when you are.` Preparation uses file reads only, with no OpsHub actions.
- A routine note is only one fenced five-field note, in fixed order:
  `Property Address`, `Reason for Call`, `Customer Concerns`, `Solution
  Offered`, `Follow Up Link`.
- Put each label and its content on the same line, with one blank line between
  fields. Use `N/A` for missing address or follow-up-link values on ordinary
  notes.
- Do not add explanations, Slack drafts, tool notices, or routing commentary.

## Fast routing

- Treat each new named caller as a new call. A follow-up with no caller keeps
  the prior caller and updates the prior note.
- Match shorthand against the full skill's index and use its exact template or
  standing wording. Already-written prose stays prose; do not replace it with
  a generic template.
- Cover every distinct ask, but do not turn scheduling context into a second
  call type.
- Do not invent facts, escalations, contacts, URLs, or future actions.
- New/rescheduled appointments of any type include the confirmed calendar date,
  time/window and known time zone under the full skill's Part 2 scheduling rule.
  Infer an unstated zone from this call's clear property city/state, including
  advisor calls; preserve explicit zones and appointment-date daylight-saving
  rules. Ask only for genuine ambiguity, not a missing time-zone field or an
  already-known date/time. An address never proves booking or action authority.
  `scheduled iwt` and `scheduled appt` both qualify; generic `appt` is not an IWT
  by default. For missing showing/access slots, including `verified info`
  expansions, reuse same-call evidence or perform the caller/property-matched
  read in `reference/viewing-schedule.md` before asking, even for scoped drafts.
  Its negative Home Visits path includes one final caller-event refresh in the
  original turn, not a wait for `check again` or any repeated booking/post.
  Identity-only reads do not check a schedule; an IWT is not showing evidence.
  For a missing IWT/assessment slot, reuse same-call evidence or
  perform Part 2's required bounded OpsHub appointment read before asking, even
  for a draft with scoped identifiers. An empty visit aggregate still needs its
  scoped current booking/Showami checks in `reference/assessment-schedule.md`;
  availability is not a booked slot. A reported completed scheduling action and
  its unique matched handoff timestamp resolve the slot despite open/pending
  provider status; never ask for that known date/time/zone again or invent
  provider confirmation. For a reported Showami cancellation and rebooking,
  follow Part 2's same-turn replacement check, including its focused panel
  fallback. Both actions and the replacement date, time/window and zone belong
  in Solution Offered before posting or previewing an edit. Hold for missing
  timing, not a retry command. Explicit no-new-lookups still wins. Ask
  only about unresolved details and name the concrete gap. Retain this caller
  and existing authority without booking/reposting. Preserve existing-appointment
  wording and known details without claiming a new booking.
- Property facts from authorized lookups use only the current applicable
  **Qualified flips** record, never **Unqualified flips**. A newer unqualified
  denial cannot override a qualified expired offer; missing qualification is
  unresolved, not denial/no offer. Ordinary drafts keep only the full skill's
  explicit read-only exceptions.

## Tool boundary

- An explicit request to file an HQI/Home Feedback report follows the full
  skill's optional-action entry and on-demand report procedure. It submits one
  complete five-field report, verifies its link and posts the normal caller note
  only when requested. This is not triggered by past-tense filed-work wording
  or `Post it` alone. Reuse confirmed reports when only note posting remains.

- Ordinary notes use zero tools, except the full skill's bounded read-only
  scheduling check, silent listing-type check and completed-work link lookup. When the XA reports
  completed work in their own words, reuse its verified URL or retrieve the
  matching Slack, ticket, report or document link under Part 11 and include it
  once. For OpsHub-filed records, including incidents and HQI, use the shared
  `opshub-context/references/filed-record-links.md` procedure before Slack;
  a verified usable report/task URL needs no Slack notification. A report token
  without a usable report URL takes the bounded Slack fallback, not a token in
  the note. A token plus a property link cannot satisfy the supporting-link gate.
  Slack-only work or a concrete direct-record gap in a named Slack channel uses that
  channel's bounded current-message read before asking for a link; this is not
  limited to HQI or tech support. Preserve Part 11's case-match, access and lookup
  limits. An unresolved required link keeps the draft unposted with a concrete
  blocker; never invent a link or broaden the search. This authorizes no new
  report, escalation, file upload/share, Slack send or OpsHub post.
- A direct command to post the selected note, such as `Post it` or
  `post the corrected note please`, authorizes OpsHub lookup and posting for
  that retained caller and draft. Direct fix/correct/update/edit commands for
  this call's verified already-posted note start Part 11's edit preview.
  Explicit deletion uses `delete-customer-note` for the same verified original.
  Both require separate approval after preview. No browser or replacement post.
  Without its receipt, revise drafts only. Source saves, draft-only
  requests and quoted or reported commands do not authorize a write.
- On a post, use the caller's customer page, not merely the property owner;
  use one parallel lookup batch, then append via `flip_note_add` with the verified CONTACT
  and stable request key. No redundant approval for requested new notes.
  An explicitly posted correction instead updates the verified original
  same-call note using `update-customer-note` under Part 11; reuse its receipt,
  avoid repeated unchanged-context lookups, and never fall back to create/delete
  or automatically retry an unconfirmed update. Empty
  phone results must take the full skill's bounded shared-context recovery
  before requesting another identifier.
- Use callable OpsHub tools directly. Missing deferred tools follow the full
  skill’s exact-name, bind-once rule before lookup; never enumerate unrelated
  tools, retry uncertain mutations, browse, or search files for routine notes.

## Loading rule

A full source-text attachment of the authoritative skill satisfies loading; reuse it
without rereading CORE or SKILL.md. Otherwise load only the complete
`skills/xa-notes/SKILL.md` on warm-up, in bounded
chunks that retain the full contents without truncation. Do not reply Ready
after loading only CORE. Reuse the full skill for the first note and later
notes in the same chat. If a note arrives without preparation, load the full
skill before drafting. If exact content is unavailable or truncated, reload
the needed authoritative section before drafting.
