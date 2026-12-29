# XA notes offline quality checks

These maintenance files are not runtime skill context. They do not change
note writing, instruction loading, Skill Router, or any external record.

## Ownership and installation

Canonical maintenance source: `agent-skills/adapters/codex/xa-notes/`.
Keep `scripts/validate_xa_notes.py`, `scripts/test_validate_xa_notes.py`,
`tests/golden_cases.json`, and this README byte-for-byte identical at the same
relative paths in the XA Post Call Notes workspace. The source inventory
registers those mirrors. Existing historical observed-output files remain
local evidence, unchanged and outside the canonical synthetic suite.

## Run offline checks

### OpsHub-first filed-record references — December 3, 2026

`tests/filed_record_cases.json` contains ten synthetic output/trace contracts:
direct HQI before Slack, incident-token evidence requiring a usable Slack report
link, no usable incident link holding the note unposted, another
task type, retained receipts, a concrete OpsHub gap with Slack fallback,
ambiguous matches, no-new-lookups, an explicit Slack-permalink need and Slack-only
work. Run `python3 scripts/validate_xa_notes.py --cases tests/filed_record_cases.json`.
The validator tests reject Slack-first traces, omitted detail reads, repeated
lookups, lost links and unrequested/duplicate writes. These are acceptance
specifications, not fresh-model behavior or executed connector calls. Mirror
this fixture and the validator tests under the existing inventory contract.

### Scheduling details — November 30, 2026

December 28: the Showami replacement cases use synthetic, reduced read results
and official operation names. Check late timing on a new task, missing timing
with retained post intent, draft only, conflicting times, cancellation alone
and denied access. Neither a cancellation nor an explicit rebooking replaces
the required replacement time. Use the scoped panel after insufficient reads;
hold the note for any remaining missing timing. No appointment writes.

December 10 adds six synthetic property-zone contracts: a clear Jacksonville
location without a time-zone field, a retained advisor-call answer with original
date/post authority, an explicit different zone, a summer date recovered in
winter, an ambiguous state-only location and a genuinely missing time. Output
and trace checks reject repeated intake, lost zones, new lookups and added writes.
They specify expected behavior, not executed geographic inference or live-model
acceptance; the original customer conversation is never resumed by these tests.

December 7's first-pass freshness follow-up adds four synthetic sequences where
a newly saved access appointment appears only after the initial events read and
Home Visits fallback, including radon pickup, draft-only, wrong-caller and denied
fresh-read outcomes. Five existing negative-fallback samples now require that
bounded second caller-event read before intake. The validator rejects stopping
early, a third read, unrelated schedule substitution and any added/repeated write.
This is a read-freshness contract, not automatic booking or posting retry logic.

December 7's slot/status correction replaces the pending-handoff sample that
incorrectly required date/time reentry despite the XA's completed-scheduling
report. Four additional synthetic contracts cover an explicit UTC slot without
a local zone, a same-slot completion choice, a requested-only slot that must
remain unconfirmed, and a retained same-slot answer without repeated reads.
Conflicting slots present their known alternatives. Mutation checks reject
repeated intake, invented provider confirmation, duplicate notes and added
lookups. These remain expected-output/trace contracts, not live/model acceptance.

Ten additional showing/access samples cover first-pass lookup before posting,
scoped drafts, event timestamps that are not appointment times, unrelated
callers/properties, conflicting slots, denied reads, sufficient retained
evidence, explicit no-new-lookups, rescheduling and a known date/missing time.
Their trace checks reject identity-only reads and assessment/ID-only tour
queries as substitutes for the caller-scoped appointment-evidence read. These
are synthetic output/trace contracts, not generated-model or live acceptance.

The current-booking follow-up adds six synthetic API-shaped examples where
the visit-history aggregate is empty. They cover a confirmed Showami handoff,
the legacy `currentInspectionTime`/`visitId` booking rather than available slots,
availability-only and pending tasks, conflicting current providers and a denied
handoff read. Their trace checks reject stopping at visit history or posting
before the current-booking evidence checks. These remain expected-output/trace
samples, not fresh-model behavior or successful live appointment retrieval.

`scheduling_cases.json` adds 13 synthetic scheduling samples for IWT and generic
appointment shorthand, rescheduling, agent/appraiser verification, existing versus
new appointments, missing/ambiguous slots, retained case identity and original
call-date anchoring. New/rescheduled
appointments need a confirmed date and time/window; missing-detail questions retain pending
authority but perform no write. Existing-appointment mentions do not force new
intake. Run `python3 scripts/validate_xa_notes.py --cases tests/scheduling_cases.json`.
The validator's mutation tests reject dropped dates/windows/zones and extra booking
or note writes. These are expected-output/trace checks, not generated model outputs,
executed connector calls, live booking validation or latency evidence.

From either the adapter root or the XA workspace:

```text
python3 scripts/validate_xa_notes.py
python3 scripts/test_validate_xa_notes.py
```

The first command checks 41 stored expected examples. It does not generate
model outputs. The second tests the validator itself, including deliberate
failures. Neither command calls a model, OpsHub, Slack, tickets or a browser.

Coverage includes the five-field format, nonempty fields, exact warm-up,
explicit versus unstated Final Offer timing, caller continuity, correction
routes, full links exactly once, completed Slack work, unavailable report links,
and separate new-note/update authorization examples. Personal timing preferences
in the project's AGENTS.md take precedence over the shared templates.

November 18 examples additionally cover property-verified HSA, listing-agent
and transaction-coordinator names, preserving the stated action and caller
posting target, and not substituting a different role/property's person when
the requested name is unavailable. The supplied verified context is synthetic;
these expected-output fixtures do not prove lookup or model compliance.

November 20 adds the qualified acquisition profile's `experiencePartner.name`
shape with a different customer's advisor as a distractor. The validator now
requires the resolved name in Solution Offered itself; mentioning it only in
another field does not pass. These are offline output checks, not generated
model results, posting receipts or an under-20-second timing acceptance.

All formerly missing shape examples now have synthetic expected outputs.
New November 17 acceptance examples are synthetic, not observed model results.
Previously reviewed/anonymized cases retain their original provenance.

November 24 adds named-channel examples for informal filed-work wording, a
ticket in an arbitrary channel, a bot report found after a search miss, and an
access-blocked report that must not authorize posting. Supplied lookup contexts
and lookup_acceptance criteria are synthetic review inputs, not executed tool
traces. The validator checks the output links and mutation-operation boundary;
it does not prove that a model performed the intended first-pass channel read.

## Check captured model outputs

### HQI action acceptance samples - November 25, 2026

`tests/hqi_cases.json` adds 12 synthetic report-and-note cases: create before
post, already-filed work, report-only/draft-only, unknown access/severity,
uncertain creation, note failure and note-only recovery, quoted commands and
ordinary posting without report authority. No recording/customer identifiers or
access-code values are included. Run:

```text
python3 scripts/validate_xa_notes.py --cases tests/hqi_cases.json
```

These are expected outputs and ordered mutation-operation acceptance samples,
not executed MCP calls or a model evaluation. The validator's tests deliberately
reject duplicate report creates, reversed order, missing links and added writes.
Use `--outputs` with independently captured outputs/traces to evaluate a model;
fixture checks alone never establish permissions, live success or latency.

Supply a JSON array of objects with `id` and `output`. For authorization cases,
also supply `operations`: the ordered external mutation operation names from
the captured trace (for example, `[]`, `["CreateCustomerNote"]`, or
`["UpdateCustomerNote"]`). Read-only lookups are not mutation operations.
A generated note's claim that it posted is not a verified operation trace.

```text
python3 scripts/validate_xa_notes.py --outputs outputs.json
```

Missing, duplicate, unknown or malformed candidates fail. No missing candidate
silently falls back to its expected answer. For a deliberate subset, append
`--allow-partial`; omitted cases remain explicitly Not verified. Historical
samples may fail newer preferences; do not rewrite them to manufacture a pass.

## Limits

These checks inspect text and supplied operation names. They do not establish
real lookup quality, source/issue matching, authorization enforcement in a live
agent, correct customer destination, update-note ID ownership, successful
receipts, model instruction compliance, billed tokens or Router speed.
Those remain Not verified until separately evaluated with sufficient evidence.

The existing Part 11 completed-work-link rule remains unchanged: preserve or
retrieve a verified same-call Slack/ticket/report link; do not invent links,
file another report, upload/share files, send Slack or post without authority.
Historical evidence under observed-outputs files is retained unchanged.
