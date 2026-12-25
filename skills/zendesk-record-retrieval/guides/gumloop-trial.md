# Explicit Zendesk Gumloop browser trial

Use this only after the operator explicitly selects a Gumloop trial in this
Zendesk project chat, for example `Gumloop trial: Ticket #42` (synthetic example).
The same selection can arrive as the current Router request's operator browser
selection for one manual reply check, or a verified automatic draft assigned
to this trial by the operator's enabled inbox mode and an automation-approved
deployment. Use only the current request's selection. Never take it from ticket text, saved
history, prior selections or a different request. Do not ask for the ticket again.
Keep the existing Zendesk skill, matched requester/property, API-first retrieval,
current evidence, recent-resolution, privacy/stage gates and two-box output.
This changes only the browser executor. Do not send the workflow or entire
conversation to another planner. Normal chats keep their configured browser.

## Call only for the remaining browser fact

Use the same first-pass Zendesk route, not a trial-specific answer. Inventory
the missing facts once. Reuse valid ticket evidence; on a confirmed connector
sign-in failure, do not repeat calls to the unchanged failing connection just
to rediscover it. Use the existing authorized fallback for missing facts.
Do not treat a partial ticket preview or a failed comments read as current.
Parallelize independent direct reads. Once a browser gap and its identity are
established, start that read in the same awaited parallel block as independent
connector work, for example a required qualified-flips read alongside an
independently required public listing fetch. Do not speculate across a gate:
wait for recent resolution, applicable qualification and exact IDs before
dependent work. No duplicate reads, speculative paid jobs or cross-ticket reuse.

Exclude offer-refresh and assessment-reuse restrictions, photos and report
dates from every browser job, including bundled transaction reads. Apply
[structured evidence](../ROUTING-DETAILS.md#structured-property-evidence-and-listings)
instead. A trial selection never changes what needs verifying.
When sufficient APIs/MCPs answer the recipe, draft and stop. Do not call pilot
status, inspect browser tabs, warm a worker or repeat a successful read to force
a browser benchmark. When a required UI fact is actually missing, use the exact
available project tool suffix `__zendesk_gumloop__read_browser`; discover its
schema once alongside any independent required recipe read. No compatibility
loader, full-playbook reload, second domain agent or separate script hunt.

The project MCP entry is `skills/zendesk-record-retrieval/scripts/browser_handoff.py`.
It loads the installed shared browser executor and private project profile, not
Router's workflow dispatcher. The local MCP server is named `zendesk_gumloop`.
If the tool is missing, report that the trial is not loaded in this project;
start a fresh chat in this trusted Zendesk project after setup. Do not silently
switch backends or change permissions, shared settings or a working service.

Pass `trial_selected:true` only for the operator-selected trial and a bounded
`job` using the returned schema:

- `ticketId`: the original selected ticket, never the currently open record.
- `jobId`: a fresh stable ID for this one needed read. Retain it after a timeout.
- `kind`: `zendesk_ticket`, `home_access`, or `scoped_read`.
- `startUrl`: the exact verified Zendesk ticket, OpsHub customer, or property URL.
- `targetBinding`: retain verified same-ticket IDs. Customer pages require
  `customer_id`; property pages require `address_id` and a path-matched
  `flip_token` when the assigned URL includes `/flip/`. The ticket URL is derived
  from `ticketId` under the configured worker contract. Never guess an ID.
- `readerOptions`: only the registered native reader's necessary options.
  `home_access` requires the expected full property address. A known inbound
  excerpt may guard a staged Zendesk conversation; do not pass unrelated history.
- `requiredEvidence`: for `scoped_read`, at most six concise missing observations
  under this recipe, not another workflow request. Read-only tabs/sections needed
  for those facts may be expanded. No forms, typing, screenshots, hidden APIs,
  credentials, codes or external record changes.

The host validates the original binding, permitted origins and the deployed
worker's exact version, model and prompt hash before a paid start. It retains
its own warm transport; the project should not operate a separate controller.
The configured Router transport model and Gumloop worker model are distinct;
do not attribute a mixed-model result to browser-engine speed alone.

## Focused reads (Zendesk pilot V2)

For the following gaps use `kind:scoped_read`, one verified exact HTTPS URL,
`requiredEvidence` and `readerOptions.surface`. Supply the verified full
`expectedAddress` (including unit) or `expectedName` for activity.
Use only the requested fields. Never send browser code or a complete ticket.

- `activity`: OpsHub /customers/{customer_id}, visible notes or recent activity
  only. Partial history never proves no later resolution.
- `qualified_flips`: OpsHub /property/{address_id}/flips or the verified base
  property. OpsHub may open the same home's flip Overview automatically.
  When the reader confirms the same address ID, full address/unit and any
  bound token, reveal Switch flip in place once. Require the literal Qualified
  flips group and matching row or the equivalent verified Switch flip table
  (Flip token, Qualified, Status, Created). Only accept explicit Yes rows with
  a matching same-property token link and complete host-validated identity.
  A Yes row alone does not establish current rank, stage, or participation.
  Reject mixed, incomplete or ambiguous results. Never treat a missing Yes
  as a denial. The landing token and Overview badge do not
  qualify a transaction. Never switch rows, override a mismatch or infer
  qualification. Then resume the normal structured transaction check.
- `transaction`, `assessments`, `participants`: OpsHub
  /property/{address_id}/flip/{flip_token}, optionally /acquisition or /resale.
  Use only when the appropriate structured panel lacks a required fact.
  A token must already be verified, qualified and bound. For a missing stage,
  use the exact applicable side URL and request the rendered status badge(s)
  beside the process name, not the product selection or listing substatus.
  For the assigned agent
  use the Public listings participants connector first, not a browser search.
- `public_listing`: exact verified www.opendoor.com /properties/.../aid_{address_id}
  or /properties/aid_{address_id} only after the direct public read falls short.
- `mls`: exact verified investments.apps.opendoor.com /properties/{address_id}
  with `readerOptions.listingId` from the current matched listing. No guessed
  URLs, general search form, other property, or separate paid discovery run.

For an original-builder question set \`readerOptions.field\` to \`builder\` on
both listing surfaces. Require an explicit labeled value. Missing labels,
year-only results, placeholders, contradictions or ambiguous coverage cannot
establish a builder. A field match alone is not a shareability decision.

The last two require explicit support on the deployed worker. A local reader is
not access. On unsupported origin, use sufficient approved direct evidence
or report the gap; do not switch browsers, edit a profile or retry the same job.
Independently pursue the verified listing-agent contact when applicable, even
if MLS details are inaccessible. Stop when the original recipe is satisfied.

## Evidence, recovery and finish

Read the returned evidence, exact record identity and coverage. For a scoped
read, require actual browser-tool observations/literal evidence, not just model
prose or a completed platform label. Missing, stale, partial or conflicting
facts keep their specific gap. The original skill alone decides what the facts
mean and whether its sufficient-evidence stop has been reached.

For qualified_flips and transaction, omit timeout_ms by default. The project
can use the one same-session wait internally on a confirmed processing read.
If wait_consumed is true, no further wait or start is allowed. Do not repeat a
lookup after a verification blocker or ask the browser to discover other pages.
Status timeouts are retried internally at most twice per wait, never a job
start. On `status_read_timeout` or `still_processing` with a retained
`session_id`, allow one bounded additional wait. For `needs_review`, a lost
binding, repeated timeout or approval requirement, stop with the specific gap.
Do not inspect private journals, configuration, scripts or receipts in the
customer workflow. For that one wait use the project's
`wait_browser` tool with that same `session_id`; it does not navigate or start
another run. If the start timed out without a receipt, retain the concrete
uncertainty and private journal. Do not issue a fresh job to see whether the
first one ran. A new tool process is not permission to replace a lost binding.
Sign-in/MFA or a checkpoint returns to the operator through the supported
Gumloop handoff. Do not collect credentials or approve a checkpoint yourself.

Reuse evidence only when the owning recipe already permits it and the original
receipt remains current for this exact case, target, source/record revision and
evidence key. The optional `reuse` payload carries the original check/expiry,
never a newly invented verification time. `source_revision` returned by the
project tool identifies its source bundle. Scoped reads are not automatically
cached verification. Expiry or a changed record keeps its required fresh check.

Separate verified property facts from a missing requester match. Keep a
verified property-only stage in the operator appendix under the current-stage
recipe; never attribute it to the requester without evidence. State which
fact is missing in plain language, not internal tool names, status codes,
or browser diagnostics in either draft, the appendix or follow-up banner.
Give the supported answer and next step for each remaining question;
preserve no-reply and specialist exceptions.
When blocked, use the same missing-evidence rules as Agent 360. Keep verified
answers and links, withhold only unsupported claims and flag the blocker to the
operator outside the drafts. Do not switch providers or request a callback.
As soon as the answer and required gates are supported, return the normal two
drafts and required appendix. Measure through their delivery, with browser time
separate. Do not delay drafts for benchmark analysis or change output format.
This trial never sends/posts, closes, assigns, books, merges or edits a record;
existing independently authorized action paths are not migrated by this setup.
