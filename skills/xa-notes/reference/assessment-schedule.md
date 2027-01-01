# Shared appointment lookup

The maintained read procedure now belongs to the shared `opshub-context` skill,
not a Notes-only copy. For this Part 2 check, read
`~/.codex/skills/opshub-context/references/assessment-schedule.md` and follow its
bounded caller/property-matched read. Reuse sufficient same-call evidence and
preserve explicit no-new-lookups, the original action scope and completed
receipts. This reference never books, posts or resumes a saved case.

For a completed reschedule, the replacement date, time or window and zone
are required in Solution Offered. The Router hint below selects that shared
reference and checks output shape only. It cannot establish a booking.

<!-- note-requirements-v1
{
  "attach_on": ["showami", "showmai", "walkthrough", "walk through", "iwt", "assessment"],
  "shared_reference": "skills/opshub-context/references/assessment-schedule.md",
  "field": "Solution Offered",
  "completed": ["rescheduled", "rebooked", "scheduled a new", "scheduled the new", "scheduled a replacement", "scheduled the replacement"],
  "exclude": ["not rescheduled", "not rebooked", "not yet rescheduled", "not yet rebooked", "already rescheduled", "already rebooked", "could not be rescheduled", "could not be rebooked"],
  "required": ["date", "time", "zone"],
  "message": "The replacement walkthrough needs its scheduled date, time or window and time zone in Solution Offered."
}
-->
