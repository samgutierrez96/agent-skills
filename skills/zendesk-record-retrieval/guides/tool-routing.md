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

Apply the shared temporary XA routing to the read-only table below.
Use official `opendoor-opshub` for supported evidence. Use Superdojo `opshub`
directly for known gaps such as email/name lookup, CONTACT notes, customer
events, SMS history, qualified flips and seller Showami contacts. Reuse current
evidence and the selected recipe's limits. Never execute a mutation, even a
preview, for ordinary drafting.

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
| Customer by phone/email | OpsHub `list_customers`, then follow the selected recipe's narrowest read: use `get_customer` for sell-direct identity/engagement facts, `get_customer_profile(full:false)` only for cross-deal or assigned-advisor facts, and never broaden from a failed call without a recipe-required field |
| SMS, calls, notes, activity | OpsHub `get_thread` or `get_activity` |
| Existing filed OpsHub ticket/task/report reference | Reuse a verified same-case receipt, then shared `opshub-context/references/filed-record-links.md` direct OpsHub reads before Slack; preserve the type-specific read-only and case-match gates |
| Property / assessment visit | OpsHub `get_property` or `get_assessment_visits`; acquisition status/tasks via `get_acquisition_transaction` with only the needed panels |
| Buyer/resale or post-purchase stage | OpsHub `get_property` for the matched current flip; `get_resale_transaction` for missing resale/closing/participant facts using that verified flip token or listing-offer ID |
| Sent offer status | OpsHub `get_sent_offer`; never surface the amount unless the playbook explicitly permits it |
| Address ID / listing pin | OpsHub `list_properties` or `pds_search_by_address`; `resolveAddress` only when ambiguous |
| Index fallback | `search_indextrious` only when OpsHub lacks a required customer, offer, or task fact |
| Assessment status, completion, visit, or date/time | OpsHub `get_assessment_visits`, `list_properties`, `get_customer_profile`, or the exact TASK read named by the recipe |
| Exact OpsHub Flags or Assessments page section | Only for a required remaining page fact: shared `browser-navigation` selects the configured default; an explicit Zendesk Gumloop trial uses [the project handoff](gumloop-trial.md). Agent 360 remains the normal Router default; desktop native Chrome availability is separate. |
| Public listing | `web_fetch` of the verified URL |

For general buyer home-search inquiries, include `https://www.opendoor.com/buy` or `https://www.opendoor.com/homes` so the customer can search properties in their area, including when they seek a home needing work. Do not only ask for their preferred city or ZIP code or provide the support number. Do not imply that matching inventory or homes needing work are available without verification.

When a customer or agent asks for a specific listing link, open the exact Opendoor property page from the address search or a verified result and copy its full property URL. Do not substitute a general home-search page, a market page, a third-party listing, or a guessed URL.

OpsHub `get_special_flags` is property-condition metadata, not the page's
load-bearing **Flags** block; it cannot establish `Traditional listing`.

**MCP evidence before browser (November 3, 2026):** Verify the required facts,
not a particular UI surface. For routine offer/assessment status, use the verified
current flip with `get_acquisition_transaction` and only the needed `tasks`,
`offer`, or `flip_details` panels before opening the browser. Retain and inspect
the result, emitting only requester/property match, current status, relevant
assessment task state/date, applicable Flags and coverage. Exact structured
records satisfy the corresponding page check; do not repeat it in Chrome.
Nulls, missing Flags, empty visits, lifecycle labels and email subjects are not
proof of completion, noncompletion, visibility or absence. Name the specific
required fact still missing before a focused browser fallback; no browser search,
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

Never inspect the whole `user-opshub` catalog.

Address lookup budget: use one complete plaintext address query first. If it
returns no usable positive match, make one normalized retry. For a unit address,
search the house number and street without the unit suffix, then match the
returned unit number, city, state and ZIP exactly; `#`, `Unit` and `Apt` may not
match the search index interchangeably. Never select a sibling unit. Use the
verified address token with `get_property` and the matching current flip for the
property page. Required Flags and Home Access facts omitted by MCP still require
opening that page in the browser; a successful customer-page read is not a
property-page read. See `ROUTING-GATES.md` → `Address lookup budget` for the bounded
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
