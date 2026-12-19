# Shared routing reference

Preserved from the former Fast Index. Load only the section needed for an unresolved rule;
reuse rules already in context. Detailed cards now live in `recipes/`; the compact FAST-INDEX.md selects exact
sections in ROUTING-DETAILS.md and mandatory specialist guides under `guides/`.

## First decision

**HOA dues payment fast route:** If the ticket asks Opendoor to make a payment
for HOA dues, direct the customer to `HOAAP@opendoor.com`, the team that makes
all of Opendoor's HOA payments. Do not route the request to a general HOA
contact or invent another payment path. Use this rule before the ordinary
property/retrieval ladder unless the ticket contains a separate, distinct ask.

1. Retrieve the ticket with the Zendesk MCP. For an exact ticket number, use
   `get_ticket` directly; use `search_tickets` only for a non-exact search. Add
   `get_ticket_comments` only when the full thread or newest inbound is needed.
2. For email tickets that may be a repeated complaint, search Zendesk by the
   requester email after the exact ticket read. If a solved matching ticket
   already contains the answer, use the duplicate/no-reply close path and do
   not run customer, property, activity, or offer lookups. Include the verified
   source ticket's full Zendesk URL in the internal note.
3. Let the ticket shape choose the shortest path below.
4. Run independent reads together, stop when the customer-facing answer is
   supported, and do not retrieve appendix-only context.

Routine-ticket target: finish in under 25 seconds (unverified until measured) with one Zendesk MCP read, one parallel
recipe read block, and at most one dependent read. Skip OpsHub when the inbound
already supports the reply; extract only the fields needed for the outward answer.
Avoid verbose or full connector payloads when compact fields support the answer;
extract only the needed status fields and draft without printing or re-reading large
responses.

**Customer lookup rule:** After `list_customers`, follow the selected recipe's
narrowest read. A WebCustomer UUID is not a sell-direct lead or transaction token.
Use `get_customer` only with the verified sell-direct identifier its live schema
requires, never as a trial read for any returned customer UUID. Same-concern
SMS/call/note resolution uses the recipe's narrow get_thread/get_activity read.
Use `get_customer` for verified sell-direct identity or engagement facts;
use `get_customer_profile(full:false)` only for cross-deal history or an assigned
advisor. Never broaden from a failed customer call unless the recipe requires a
specific missing field, and never dump a long-tenured agent's profile for a
same-day activity question.

## Targeted playbook reads

Read required sections together in one local execution after choosing the card.
Use the exact `##` headings linked by that card, from each heading through the
next heading of the same level; include its lower-level subsections. This avoids
line-number drift and repeated keyword searches. Examples:

- Agent verification: `Agents vs sellers`, `Access codes`, `Trust level`.
- Backup offer: `Access codes`, `Submission surfaces`.
- Buyer condition: `Public listings`; the focused card carries the existing
  condition/systems stop rule. Read the matching `Per-type recipes` passage only
  for an exception the card does not cover.
- Seller offer status: the self-contained `recipes/offer-status.md` card first.
  Do not preload four sections for routine status/timing. Its explicit exception
  triggers select `Stage gates the playbook, not the customer's wording`,
  `Lifecycle stage`, `Offers`, or `Timing answers` only when needed.
- Profile deletion, portal failure/objection, or property-only removal:
  `Privacy and deletion requests`; use the matching privacy/property-removal card
  and applicable FAQ/case thread, not a search of the whole playbook.
- Tenant occupancy policy: recipes/tenant-occupancy.md and AGENTS.md's
  `Business intent, evidence and conflicting guidance` gate; inspect current
  owner policy, not a broad Per-type recipes/Cost discipline section.
- General policy/product: `Policy and product questions` plus its focused card
  and current evidence. `Per-type recipes` and `Fast recipe index` are collections,
  not required wholesale reads. The reader rejects them without an exact entry.
- Signed documents/counteroffer follow-up: recipes/document-follow-up.md and
  guides/document-handoffs.md; preserve chronology and existing related-ticket checks.
- Specialist action, operator-feedback or Router evidence: exact matching guide
  named in FAST-INDEX.md. Do not preload all guide bodies for ordinary tickets.

Use `python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --section
"Public listings"` with the exact required heading(s), repeating `--section` when
needed. It emits one combined packet (4,000 characters by default, hard ceiling
6,000), its source revision and an explicit completion flag. Follow the returned
`continue_with` command for every required continuation; never print all pages in
one tool output. A missing/ambiguous heading fails closed. For a named top-level
bold recipe bullet, use `--entry` with its exact label and one section; this keeps
the governing preamble and nested conditions but excludes unrelated sibling recipes.
No repository search, global loader or preliminary heading-discovery call is needed.
Do not batch a source packet with raw connector payloads or tool catalogs; the
combined output can truncate even when each individual chunk is small. Retain
connector responses and emit the relevant fields, contradictions and coverage in
the same call. Missing, partial or truncated evidence remains Not verified.
Reuse loaded sections on follow-ups. Independent reads may run together; record
lookups needing a returned identifier must wait. Inspect every result and preserve
newer resolutions, contradictions and pagination when compacting evidence.

### Exact source-reader commands

Use these maintained IDs instead of guessing a bold recipe label. Each retains
the governing section preamble and its complete matching entry. Do not select
an alternative-upload rule solely because an unrelated app error mentions photos.

    python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --recipe home-loans-application
    python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --recipe assessment-alternative-upload
    python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --recipe assessment-incomplete-sections
    python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --recipe assessment-wrong-sections
    python3 skills/zendesk-record-retrieval/scripts/read_playbook.py --recipe dashboard-access

For another exact entry, supply one --section and one --entry. A separate general
policy/stage section is a separate independent call, not another --section combined
with that --entry. Use the returned continue_with verbatim until complete:true.
The 4,000-character default, 6,000-character ceiling, revision and line bounds
remain unchanged. Missing entries fail closed; do not broaden the read to hide an error.
Read recipes/current-stage.md directly once for the complete ordinary stage rule;
the old Lifecycle stage section read still resolves to that same authoritative text.

## Four fast routing cards

Use these cards to choose the first lookup block. The full playbook remains the
authority for disclosure and stage rules.

| Ticket shape | First lookup block | Stop condition |
|---|---|---|
| Assessment, photos, or square footage | Zendesk ticket/comments if needed → resolve customer and property together → read only the relevant assessment/property evidence | The assessment status, photo evidence, and requested property fact are supported |
| Final offer or dashboard access | Zendesk ticket/comments if needed → customer and property lookup together → read stage/offer status only if visibility or timing is not already established | The reply can state the verified access or next step without surfacing restricted offer data |
| Post-closing bills or reimbursement request | Zendesk ticket/requester and property lookup together → verify identity and relevant close/activity facts only when needed | The reply can request the missing documents or relationship proof without promising an outcome |
| Ambiguous showing versus appraisal/inspection | Read the ticket/comments → ask which type of visit is intended and request the address or listing link | Do not open customer/property history until the visit type and property are clear |

**Recipe-before-draft guardrail:** If the ticket mentions photos, videos, an app,
virtual assessment, walkthrough, upload, or assessment completion, read the matching
section of the workspace `SKILL.md` before drafting. For the narrow agent
existing-photo branch, the complete `recipes/agent-assessment-photos.md` card
satisfies this read; do not load the broad playbook section as well. Generic Glean or Help Center
wording is supporting evidence only and must not override a workspace recipe or
operator correction. Preserve exact customer-facing product names and required paths
from the recipe (for example, **Opendoor Key App** for live assessment photos).

## Draft assembly check

Before sending any draft, assemble exactly this shape:

1. A plain triple-backtick customer-reply fence, first, with nothing above it.
2. A separate plain triple-backtick internal-note fence immediately after it.
3. An optional short appendix only after both fences.

Keep the current ticket number, drafting mistakes, apologies about the draft, and
process commentary out of the internal note. Include full Zendesk URLs for any
different verified tickets referenced so the threads can be connected. For no-send cases, put the approved
`[No reply recommended. ...]` disposition in the first fence.

Before emitting the draft, verify both fences are present and non-empty: the first
must contain the complete customer reply and the second the complete internal note.
Never emit a closing fence without its opening fence or place reply text outside
the first fence.

**No-outbound fast lane:** After the Zendesk MCP ticket read, explicit STOP/
unsubscribe requests and unsolicited listing emails can go directly to the
required close/no-reply disposition and internal note. Do not run customer,
property, activity, or offer lookups. Privacy-owned requests, directed escalation
guidance, and separate support questions remain exceptions and use their specific
recipe.

If the operator asks to “check the reply” or “check the latest reply,” use
Zendesk MCP `get_ticket_comments` first and use the newest inbound message. Use
the live Zendesk ticket only when MCP omits the needed comment or a live-page
check is explicitly requested. Do not ask the operator to paste a reply that is
readable there.

Before drafting from any live Zendesk fallback, verify the visible ticket number,
requester, channel, and newest inbound message. An existing Zendesk workspace tab
may show stale or another-ticket content even when its URL was changed; the URL
alone is not sufficient.

## Tool boundaries

- Apply the shared OpsHub context rules: official `opendoor-opshub` reads
  for supported facts and Superdojo `opshub` for the remaining gaps. A page-only fallback requires a genuine remaining UI-only fact,
  not a denied action or sign-in problem.
- Treat `get_property` as a tabbed OpsHub record, not a single assessment check.
  For Showami or assessment questions, use appointment/visit status, attendance,
  activity, photos, and assessment artifacts as available. For other asks, inspect
  the relevant tab, such as checkout, close of escrow, pricing, or Offer Workflow.
  Do not inspect unrelated tabs, but do not conclude “no visit” from one missing
  assessment field when neighboring property evidence can answer it.
- Use Zendesk MCP for ticket and reply checks. Use the live Zendesk browser only
  when the MCP omits the needed comment or a live-page check is explicitly needed;
  use browser for required page-only Flags, Assessments & Inspections, recent
  customer notes or Home Visits facts that structured reads cannot expose.
- Preserve AGENTS.md's recent-notes/activity resolution check for record-specific
  replies, with its inbound-only and explicit fast-path exceptions. Do not
  classify that required check as appendix-only retrieval.
- Escalation preparation follows AGENTS.md and `xa-quick-slack`: verify the
  destination, save an unsent Slack draft when applicable, confirm its draft ID
  and open the destination. Never send automatically; email tickets have no
  OpsHub call note, and estimated/expired offers without a final offer or contract
  do not trigger HSA escalation.
- Never use OpsHub write tools in this project.
- Never invent names, UUIDs, offer amounts, access paths, or email bodies.
- Keep the reply paste-ready first, then the internal note and short appendix.

## Address lookup budget

For an email/account correction, merge profiles only when the same verified
customer name and phone number match on both records and the email is the field
being corrected. A shared phone alone or different names is not a duplicate
signal. For a property-specific correction, get the property address or exact
record identifier first, resolve the property-to-profile relationship, and
leave profiles unchanged until identity and scope are verified.

Treat a street-only address as sufficient for the first lookup attempt. Use the
complete plaintext address provided (for example, `207 Spruce Street`) with
`list_properties` or an available `pds_search_by_address`. If it returns no usable
positive match, make one normalized retry. For unit addresses, use the house
number and street without the unit suffix, then compare returned unit number,
city, state and ZIP against the supplied address. Search indexing can distinguish
`#`, `Unit` and `Apt`; changing one full-address suffix to another is not a reliable
retry. Never treat the base building or a sibling unit as the requested property.

Retain the exact matching `addressToken` and current engagement/flip identifiers.
Call `get_property(address_token: ...)`; do not pass an address string, customer
UUID or flip token as the address token. Select the current listing engagement
for buyer access rather than an old acquisition engagement. If MCP omits required
Flags or Home Access, open the matching property page and its **Details** panel;
read **Flags** and **Home Access** there. Use the observed property-result href,
or the documented `/property/{addressToken}/flip/{flipToken}` route with verified
identifiers, and verify the displayed address/unit and listing stage after load.
An opened customer page does not satisfy this property-page check.

If both structured queries fail and the complete address is already known,
permit one focused browser search at the OpsHub `/search?q=` route using the
same normalized house-number/street query. Inspect only matching property rows
and follow the exact unit's observed href. Do not repeat suffix guesses, search
unrelated records or use unavailable legacy tools. If that bounded fallback
also fails, report the specific lookup/permission gap; do not claim OpsHub itself
is inaccessible or ask for information already supplied. Request only a genuinely
missing unit/location detail or the exact property-page link when needed.

## Escalate to the full playbook when

The ticket is ambiguous, multi-record, attachment-heavy, privacy-related,
stage-sensitive, or the selected recipe requires a rule not summarized above.
For hard tickets needing the complete playbook, use labeled bounded chunks of
at most 200 lines and 12,000 characters each. Read every required continuation;
independent chunks may run together within the tool output budget. Never use an
unbounded remainder or treat truncated output as a complete read.
