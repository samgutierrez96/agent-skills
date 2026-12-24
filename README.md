# Agent Skills

Public canonical distribution repository for Sam's reusable agent skills.

Each skill lives in its own folder under `skills/`. The repository is the
versioned source of truth; agent-specific folders under `adapters/` contain
small compatibility notes or wrappers when a host needs them.

## Current scope

Use the [official OpsHub connection](skills/opshub-context/SKILL.md) first
for supported reads. Keep no-lookup drafts local. Only use a browser for
an explicitly permitted UI gap, never as a substitute for a denied request
or to retry an uncertain write. New CONTACT notes, edits and deletions have
distinct authorization and receipt requirements. See the [manifest](MANIFEST.md)
for XA Live 1.2, its three workspaces and separate setup instructions.

For relevant repair or listing questions, use the shared OpsHub skill's
read-only work-order, vendor thread, disclosure, readiness and pre-list
guidance. Match the transaction, protect internal details and flag incomplete
evidence. These reads do not authorize a work order or listing change.

`toolkit-maintenance` checks the Experience toolkit against its local baseline,
flags affected lessons, and stages verified local packages, release notes and
an unsent announcement. Run `python3 scripts/toolkit.py audit` from the skill
folder. See the skill for review and acceptance boundaries. The release helper
uses the Python standard library and expects the separate local toolkit workspace.
The offline lifecycle test uses fictional data and does not certify the private
training baseline or authorize a release.

`customer-outreach` prepares proactive contact from a Slack request. It checks
the current customer, property, prior outreach and relevant case status before
offering a call script or Zendesk email and a separate locked Slack preview.
It is draft-only. See the [Router handoff](skills/customer-outreach/references/router.md)
for future integration boundaries. No app registration or sending is included.

`schedule-ticket-appointment` was added November 23, 2026 from Sam's recorded
workflow. Its first supported provider is Showami: reuse verified Zendesk context,
perform an authorized booking, verify the saved appointment, then prepare the
same-ticket reply and internal-note drafts. Sending, disposition changes and
the recorded send-error recovery are excluded. Other appointment types await
their own procedures; this desktop package does not change Skill Router.

The repository contains reviewed custom skills. The October 27, 2026 audit reconciles
the original seven with their active Codex or project runtime sources, including
required project rules and references. Bot Task notes was added November 2, 2026.
The shared business-wide `kb-answer-for-callers` skill was imported from Claude
and adapted November 4, 2026, with its unchanged upstream text retained for provenance.
The shared `browser-navigation` skill was added November 12, 2026: prefer the
connected ChatGPT Chrome integration when browser work is required and record
private timings. After the Chrome-only test, Sam explicitly re-enabled Agent 360
later that day for required browser work in Skill Router. Keep sufficient direct
connectors first; restoration never resumes or replays a customer action.
See [MANIFEST.md](MANIFEST.md) for provenance and
[Codex adapters](adapters/codex/README.md) for installation constraints.

`caller-follow-up` was added November 13, 2026 for thread-based callback briefs:
current case status, drafted talking points, requested information, suggested
questions and commitment boundaries. It complements KB retrieval and does not
send messages or perform outreach.

`zendesk-ticket-merge` was added November 19, 2026 for focused merge review and
verified duplicate resolution. Its installed desktop copy is discoverable;
the Zendesk project's existing merge recipe retains Router's manual guide and
the same no-public-reply resolution branch. The separately owned Zendesk connector
now has locally tested preview/merge/status support; existing processes must
refresh before exposing new tools. One separately authorized connector merge has
been verified; the Router review control's validation remains synthetic.

This repository intentionally does not copy the full `superdojo` repository or
every `SKILL.md` found in the Obsidian vault. Those sources include shared
company material, archived skills, project-specific skills, and one-off
scheduled tasks. They are tracked as upstream/reference sources and will be
added selectively after review.

## Working model

- `main` is the stable, shareable branch.
- Changes are prepared on focused branches such as
  `consolidate-canonical-skills` and merged after review.
- Releases should use version tags such as `v0.1.0`.
- Sam explicitly authorized keeping this repository public and publishing the
  reviewed skill updates on 2026-10-27. Preserve public visibility. Continue to
  exclude secrets, credentials, standalone customer records and generated output.

## Layout

```text
agent-skills/
├── README.md
├── MANIFEST.md
├── skills/
├── shared/
└── adapters/
```

## End-of-day integration

Daytime work is saved locally immediately. Publication validation, focused
commits and pushes are batched in the existing end-of-day task; routine edits
do not require immediate GitHub publication.
The daily task integrates reviewed work into `main` at 7 p.m. America/New_York,
after validation and required checks. It also handles the separate public
[Skill Router application](https://github.com/samgutierrez96/skill-router).
An uploaded working branch remains pending until its integration succeeds.
