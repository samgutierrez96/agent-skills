# Tool routing and focused fallbacks

Paths written from the project root in preserved guidance remain project-root paths. Read only for this guide's named trigger; reuse the current loaded revision.

## Choose the identifier type before the call

Check the exact live schema and returned record type. list_customers establishes
a WebCustomer, not a sell-direct lead. Do not call get_customer with that UUID as
a speculative test or broaden its failure into an unrestricted cross-deal profile.
For same-day concern handling, use only the required thread/activity evidence.
Use get_customer_profile(full:false) only when its specific missing fields are
required. A failed read remains an evidence gap, not absence or resolution.
Reuse a verified record URL. Construct a canonical link only from a verified ID
and the documented route supplied by the owning source. Do not repeatedly search
the playbook for guessed hosts, singular/plural paths or arbitrary URL patterns.
If the route itself is missing, use the owning OpsHub routing reference once;
never invent a link or fetch unrelated records just to fill the appendix.

Use only the shared official OpsHub route. Treat older tool names anywhere
in this playbook as evidence labels and use the live official schema instead.
Prioritize relevant recent evidence and flag material truncation immediately.
Never run a mutation or preview for ordinary drafting.

**Read by need, not by screen.** Describe just the required generated queries
together once per chat and current schema. Reuse them; search only an unknown
or changed operation. A description isn't record evidence. Match the requester
and property independently. After qualification, group independent calls and
inspect the retained results once for IDs, actual values, times, gaps and
conflicts. Fetch only missing decision fields. Keep mandatory checks.

- If multiple required sections overlap, reuse sufficient `flip_context`
  sections on the matched transaction. For a single fact prefer its direct
  read. Unavailable or unauthorized sections are not empty.
- For assigned tags use `flip-tags-query` (input.flipTokens), not the catalog.
  Check actual scope, label and coverage. `get-special-flags-for-flip` covers
  condition metadata, not proof of the required Flags block. Don't infer a
  restriction is absent or use a tag as offer progress.
- For an assessment status gap, `get-assessment-status` (addressToken) is
  address-level. Match the current task and transaction via `get-assessment-steps`
  (flipToken). Use [structured evidence](../ROUTING-DETAILS.md#structured-property-evidence-and-listings)
  for reports and assets. A visit, photo receipt and completion are distinct.
- For disclosures, batch independent current creation-task and document reads
  once their keys are verified. Check all owners and pages before concluding
  neither exists. Match the current resale; distinguish historical requests,
  active requests, shareable files and delivery. Use the disclosure rule below
  for pending status, gaps and action. No repeat filing or outreach for waiting.

<!-- preserved-rule: tool-map -->
## Tool map (this Codex setup)

Use this read-only whitelist for retrieval. A separately authorized ticket merge
uses the narrow workflow below, not an ordinary update/close call.
Do not hunt for Claude-era tools (`browser_batch`,
`get_page_text`, `ToolSearch`, `mcp__claude-in-chrome__*`) or inspect unrelated
connector catalogs. The explicit same-ticket report/note exception above has
its own narrowly scoped operation and verification reads.

| Need | Tool |
|------|------|
| Ticket / comments | Zendesk MCP `get_ticket` for an exact ID; add `get_ticket_comments` only when the full thread or newest inbound is needed; use `search_tickets` only for non-exact searches |
| Help Center / #xa-announcements | Glean `search` (`num_results: 3`) |
| Linked Slack thread / policy context | Slack MCP search/read tools first; browser only if the connector cannot retrieve the needed thread |
| Customer by phone/email | `search-customers-by-phone` or `search-customers` with queryString, verify `get-customer` by uuid |
| SMS, calls, notes, activity | `get-sms-thread`, `list-events-for-customers`, `search-acq-notes`, matched `get-saved-email-for-activity` |
| Existing filed OpsHub ticket/task/report reference | Reuse a verified same-case receipt, then shared `opshub-context/references/filed-record-links.md` direct OpsHub reads before Slack; preserve the type-specific read-only and case-match gates |
| Property / assessment visit | `property_get`, `list-flips-for-address`, `visit_search`, `casey_search`, `get-assessment-steps` or QC `get-quality-control-handoff` |
| Buyer/resale or post-purchase stage | `flip_lifecycle`, `mls_listing_get`, `flip_offer_history` on verified qualified flip |
| Repair history, completion or vendor follow-up | Shared `opshub-context` XA work orders: reuse sufficient `flip_context` or page `work_order_search` by exact flip; use only matching IDs for `work_order_get` or `work_order_messages`. Unavailable is not empty. No writes or raw vendor details in replies. |
| Assigned listing agent | [Listing agent contact](../SKILL.md#listing-agent-contact): `acq-get-flip-participants` then `get-operators-by-tokens` (or token-matched `operator_search`) and `get-agent-phone-numbers` for that participant. No MLS detour. |
| Seller's disclosure | [Seller's disclosure requests](../SKILL.md#sellers-disclosure-requests): check the current creation task via `casey_search` (all owners) or `casey_get`; separately check `flip_documents`, `mls_disclosure_get`, `resale-listing-documents-query` as needed. Missing coverage is unknown. No task creation. |
| Listing evidence when relevant | `mls_listing_readiness` or `pre_list_monitor_flips` per shared context. Internal records are not public attachments, delivery receipts or proof of current stage. Use `opshub_get_link` only for a needed internal route. |
| Sent offer status | `get-acq-offer-by-flip-token` and `get-acq-sell-direct-offer`; withhold amounts unless explicitly permitted |
| Address ID / listing pin | `property_address_lookup` then verify exact unit and property |
| Index fallback | Only scoped official `global-search` for a missing read, never after denial |
| Assessment status, completion, visit, or date/time | Shared assessment procedure; distinguish assignment, confirmation and completion |
| Status label, Flags or Assessments | Use [current stage](../recipes/current-stage.md) and official MCP queries for the actual fields. For a required UI-only gap use shared `browser-navigation` or the explicitly selected [project browser handoff](gumloop-trial.md). |
| Public listing | `web_fetch` of the verified URL |

For general buyer home-search inquiries, include `https://www.opendoor.com/buy` or `https://www.opendoor.com/homes` so the customer can search properties in their area, including when they seek a home needing work. Do not only ask for their preferred city or ZIP code or provide the support number. Do not imply that matching inventory or homes needing work are available without verification.

When a customer or agent asks for a specific listing link, open the exact Opendoor property page from the address search or a verified result and copy its full property URL. Do not substitute a general home-search page, a market page, a third-party listing, or a guessed URL.

OpsHub `get_special_flags` is property-condition metadata, not the page's
load-bearing **Flags** block; it cannot establish `Traditional listing`.

**OpsHub MCP across all ticket types:** Verify facts, not screens. Reuse the
matched MCP result first. For missing fields use the narrow dedicated read or
the matching generated query under shared `opshub-context`. Reuse known action
IDs and current schemas; describe known IDs directly, search only unknown ones.
Batch independent reads, never dependent IDs. Use `flip_get` for flipStatus,
the current-stage card for transaction state/progress, and `get-assessment-steps`
for assessment steps. These are alternatives by need, not a checklist.
Legacy panel names do not establish a capability gap. Retain and inspect
the result, emitting only requester/property match, current status, relevant
assessment task state/date, applicable Flags and coverage. Exact structured
records satisfy the corresponding page check; do not repeat it in Chrome.
Nulls, missing Flags, empty visits, lifecycle labels and email subjects are not
proof of completion, noncompletion, visibility or absence. Name the specific
required fact, why the decision depends on it and why MCP cannot resolve it
before one permitted focused UI fallback. No browser for an appendix-only
omission, denial, sign-in failure or uncertain write. No browser search,
tab inventory, navigation or duplicate page verification when MCP already supplies
it. Preserve recent-resolution, identity, submitted-photo and access restrictions.
Aim for 20–30 seconds on routine tickets by batching independent reads and stopping
at sufficient evidence; this is a target, not a verified latency guarantee.

Use `FAST-INDEX.md` for recipe selection and the lookup ladder. It defines the
shortest ticket-first path, when comments or OpsHub reads are needed, which
independent reads can run together, and when to stop. Reuse loaded schemas and
do not re-inspect them in the same chat. Keep the safety boundaries here: do not
inspect unrelated tools speculatively, and never use OpsHub write tools
(`send_sms`, complete/cancel task, status note, or record edits) from this
drafting project outside the explicit report/CONTACT-note exception above.

Never inspect the whole `opendoor-opshub` catalog.

Address lookup budget: use one complete plaintext address query first. If it
returns no usable positive match, make one normalized retry. For a unit address,
search the house number and street without the unit suffix, then match the
returned unit number, city, state and ZIP exactly; `#`, `Unit` and `Apt` may not
match the search index interchangeably. Never select a sibling unit. Use the
verified address token with `property_get` and the matching current flip for the
property record. For refresh and assessment reuse, [structured evidence](../ROUTING-DETAILS.md#structured-property-evidence-and-listings)
keeps restrictions, photos and report dates MCP-only. For buyer access, a
required UI-only Flag or Home Access fact still needs the matched property
page, not a customer page. See `ROUTING-GATES.md` → `Address lookup budget` for the bounded
browser fallback. Do not declare OpsHub inaccessible from an empty search or
ask for address details already supplied.
<!-- /preserved-rule -->

## Browser timing without retry loops

Only after a required browser step, follow the shared browser-navigation timing
guide. A Router worker uses runtime router, not app-server; desktop and CLI are
distinct runtime values. Use the logger's supported enums and measured browser
duration for success, never guessed flags or a fabricated zero duration.
If the current timing invocation fails, preserve its exact error and mark that
measurement Not verified. Do not replay a browser/customer action or start a
command-guessing loop before delivering the completed draft. Resolve logger
maintenance here in Codex or an isolated fixture. This does not change the
shared browser package, browser choice or workflow action permissions.
