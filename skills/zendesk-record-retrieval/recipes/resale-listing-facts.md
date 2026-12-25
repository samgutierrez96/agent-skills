# Resale listing facts, FHA eligibility or active offers

Apply AGENTS.md and the packaged entry contract. This is the existing full-playbook
`Fast recipe index` → `Named resale listing asking about FHA eligibility or active
offers` branch. Keep this separate from seller acquisition offer-status questions.

1. Verify ticket/requester/channel/newest question. Read comments only for needed
   thread facts. Resolve the exact address and obtain the verified resale flip
   token; never guess a token or use an acquisition flip as the resale transaction.
2. Preserve the recent-notes/activity check for the same requester/property/concern.
   Do not substitute the former seller's acquisition activity for the buyer or
   agent's resolution history. Stop on a later verified resolution.
3. For an original builder or other named listing fact, use SKILL.md → Public
   listings, including the exact listing and MLS evidence and assigned-agent
   check when unresolved. Do not apply the buyer inspection stop to a builder
   question. Preserve the current-stage card; verify qualification before using
   transaction details. Skip unrelated eligibility and offer checks.
4. For FHA or active offers, use `get_resale_transaction_full` with the verified address token and resale
   flip token. Extract only requested `fhaEligibleDate`, `listingState`, and/or
   `numActiveOffers` from the matching resale listing, preserving contradictions
   and timestamps. Do not print the whole payload just to search it again.
5. Report a verified FHA date or active-offer count directly when requested and
   present, as the existing resale recipe permits. Missing/failed fields are
   unknown, not zero. This does not permit disclosure of multiple internal
   acquisition offer records or restricted amounts. Do not volunteer listing price.
6. If directing a licensed agent to submit, `https://makeoffer.opendoor.com`
   is the shorter option announced December 10, 2026;
   `https://www.opendoor.com/make-offer` remains supported. Enter the address
   and follow the prompts. Submit backup offers directly at
   `makeoffer.opendoor.com` or `opendoor.com/makeoffer`, not by email, even
   with an active offer. The announcement covers submission only.
   The offer portal is for licensed agents only. Buyers use the listing at
   opendoor.com/buy or opendoor.com/homes. Do not give buyers a portal link
   or email route, assume representation or promise a backup submission option.
   A separate viewing request must first pass listing stage/Flags/access checks;
   under-contract homes allow no new viewings, even for backup offers. Honor a
   viewing scheduled or confirmed before the home went under contract; do not
   honor one booked afterward. Verify unknown timing before deciding and preserve
   required identity/access safeguards.

For an assigned Opendoor listing agent's contact, use OpsHub per
[Listing agent contact](../SKILL.md#listing-agent-contact), not an MLS lookup.
For separate MLS listing, MLS agent-of-record and general home-fact lookups, use
`https://investments.apps.opendoor.com/properties`, not deprecated Wally
(official XA announcement, December 10, 2026). The corrected host is plural
`investments`, with `/properties`. This does not authorize property edits,
replace the required OpsHub transaction/stage or public-listing checks, or make
internal fields shareable. If sources conflict, retain the discrepancy internally.

Stop when requested listing facts and required resolution checks are supported.
No broad seller-profile or trust research solely for an appendix. Use the two
required copy boxes and keep unsupported fields in the operator gap note.
