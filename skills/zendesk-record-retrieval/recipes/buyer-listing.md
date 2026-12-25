# General buyer interest in a named listing

If a seller or agent did not request an assessment, gather details and route to #unsolicited-assessments, not a routine reschedule. For a resale buyer or agent unable to advance an offer because the listing agent is unresponsive, verify prior outreach. If already escalated without response, use the XA manager and retain the original thread through handoff or resolution. No invented wait or callback. The escalation cheat sheet is supplemental; when unsure on a call use #xa-team-floor-support's Tier2 Support Workflow. Keep specialist rules, verified targets and action permissions.

Apply the packaged entry contract and project rules before this recipe.
This self-contained card covers ordinary buyer/investor interest and first-offer
inquiries. Do not also load all of `Public listings` or `guides/case-wording.md`
for this branch. For disclosures, condition/systems, prior submitted offers,
access/touring, stage-sensitive, ambiguous or multi-record asks, read the matching
authoritative [Public listings](../SKILL.md#public-listings) section/recipe instead.

## Shortest sufficient read

- Reuse fresh supplied ticket evidence; a latest-reply check still requires current
  comments with enough prior exchange to identify the ask and any later resolution.
  Discover only the next required tool, once; batch independent source/schema reads.
- Use one exact address lookup (`property_address_lookup` or `pds_search_by_address`) and
  retain its exact address and address token. Skip `property_get`, customer history,
  private flips and Flags when answering only ordinary interest with public listing
  information; access/availability/record-specific claims retain their own checks.
- Open the verified Opendoor property URL once. If a URL is not returned, construct
  `https://www.opendoor.com/properties/{Street-City-ST-Zip}/aid_{address_id}` from
  verified address data, then confirm the page's exact address. Do not web-search
  a second copy after the first fetch provides sufficient evidence.
- Use `web_fetch` when actually available. Otherwise run the bundled standard-library
  reader once: `python3 skills/zendesk-record-retrieval/scripts/read_public_listing.py --url '<verified-property-URL>'`.
  It emits bounded visible text with coverage;
  inspect identity and the needed facts. No guessed tool names, dependency installs,
  repeated downloads for button HTML, or ad-hoc parsers. A failure/truncation keeps
  missing facts unknown; use a focused remaining check only if it can change the reply.
- For Texas expanded-search listing actions or an incentive question, also read
  the shared `buy-with-opendoor-texas-2026-12.md` reference/current announcement.
  Apply its scoped request path, surface and rebate versus list-price treatment;
  do not promise mobile availability or reuse a dated incentive by assumption.
  Keep internal launch details out of the reply. Other-market buyer-offer rules,
  no-unsolicited-incentive wording and access checks remain separate.
- For an offer-process/eligibility claim, read the shared KB's mapped buyer-offer
  reference and make its required targeted governing-source/announcement check.
  Name the unresolved condition before another search; do not repeat broad policy
  searches once the required answer and exceptions are supported. A public button
  alone is not a complete eligible-state list or an accepted offer.
- Once the exact home/link, requested next step and applicable exceptions are
  supported, draft both boxes and stop. No extra price, incentive, photo inventory,
  contact lookup, raw-page output or process explanation when not asked. No promise
  of offer acceptance, negotiated terms or a closing timeline. If a live disposition
  catalog is supplied, answer its tagged side-output in this same turn, not another
  research pass. No send, post, offer submission or record change is authorized.

- **General buyer interest in a named listing:** Zendesk MCP → one property/listing
  lookup. Do not pull customer history unless access or record history is asked for.
  Include the verified exact Opendoor listing URL in the first reply. Name only
  public facts actually read; do not volunteer price or the incentive price.
  When the buyer asks about availability or touring, verify whether the property's
  Flags include **`Traditional listing`**. A traditional listing is still an
  Opendoor-owned home; the flag describes the buyer-access path, not ownership.
  Only when that flag is present, tell a buyer that a licensed agent must schedule
  and attend the viewing appointment; this does not mean the home is unavailable
  to view. Without the flag, use the normal verified touring path. A verified
  buyer's agent may view the property through the agent path.

- **Buyer asks how to place an offer:** Georgia requires a licensed agent; direct
  the buyer to work with one. Where direct buyer submission is available, use
  the listing at `opendoor.com/buy` or `opendoor.com/homes`. The offer portal is for licensed agents only.
  Never include portal links or email submission instructions for buyers, even
  for backups or status. Do not assume representation or a direct offer option.
  Confirm the location's path when unknown. Touring rules are unchanged.
