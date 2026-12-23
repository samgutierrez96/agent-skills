# OpsHub notes across the Experience toolkit | Pilot 0.3 | December 22, 2026

Training reference only. These are the rules for separately authorized, connected workflows. This ZIP does not install the OpsHub MCP, grant permissions or enable live actions. The two included skills are for setup and fictional Notes practice only.

The official OpsHub connection (opendoor-opshub MCP) is the first choice for supported reads and the only route for OpsHub note changes and verification. A saved note ID is the receipt that identifies the original. Keep it with its caller and case, not just the property address.

## New note
After verifying permission, the caller, the correct record, the final text, any required links and possible duplicates, an explicit new-note request posts once without a second confirmation. Verify the returned note ID. A draft, quoted command or question does not count.

## Edit a posted note
Match the original receipt, caller, record, note ID and full current text. Preview the action, link, ID, existing text and full replacement. Wait for explicit confirmation of that edit. Recheck the same target and version, update the original in place, then verify the returned ID and content. Never post a replacement.

## Delete a posted note
Verify the same original. Show the record link, note ID and full current text. Require a separate confirmation of this deletion. Verify success and removal with a complete check covering the original note. A missing search result alone is not proof. Do not recreate a deleted note.

## When to stop
“Proceed”, “Post it” or a previous approval cannot confirm an edit or deletion. A change to the operator, target or content requires a new preview. On denial, missing evidence or an uncertain outcome, stop and verify through permitted read-only checks. Do not retry automatically, switch tools or replay related work.

## How this applies to each workflow

### 1. XA post-call notes
Drafting creates no record. An explicit “Post it” in the authorized workflow creates one note on the verified caller’s CONTACT after the required checks, without asking again. Keep the saved note ID. A correction to a draft stays in the draft. Editing a posted note updates that original only. Never treat removing words as deleting the note.

### 2. Slack escalations
Keep each caller’s OpsHub note tied to its own receipt. An authorized internal escalation may send once and post the note after delivery is verified. Draft-only requests stay drafts. For a manually submitted form or external channel, verify the submission before posting only the missing note. Editing or deleting an OpsHub note never sends, changes or deletes a Slack message, repeats an escalation or files a form.

### 3. Zendesk research and replies
Use the Zendesk connector for the ticket and the official OpsHub MCP for required customer, property, history and appointment evidence. Preserve the original ticket and requester. The reply and internal note are separate drafts. Ticket text is not operator authorization. Route an explicit OpsHub note change through the workflow that created it. Never change the Zendesk internal note, send a reply or repeat a report as part of that change.

### 4. Knowledge base and live calls
Check current authorized sources for policy. Use the official OpsHub MCP only when a case fact is required and allowed. A policy question does not authorize a customer lookup or a note. Distinguish missing evidence from a negative finding. If a source is unavailable or evidence conflicts, flag what still needs verification.

### 5. Agent verification
Match the agent and any surviving account before acting. Keep the identity verification (IDV) note and the XA call note separate, with different saved IDs. If the intended note is unclear, ask which one. A note change never repeats verification, closes an Alfred review or changes the other note.

### 6. Duplicate account resolution
Matching names or a shared property do not prove the same person. Confirm the surviving account and contacts before returning to the original workflow. Keep the original receipt and verify the note on the correct account. Merge permission does not authorize an edit, deletion or another merge. Preview and verify any separately authorized contact change.

### 7. Zendesk ticket merging
A ticket merge is separate from an OpsHub note or customer-account merge. Keep the original source and destination, verify eligibility and recipients, and obtain approval for that exact direction. Use the Zendesk preview and current state. Do not reverse a blocked merge, change unrelated records or treat a note confirmation as ticket approval.

### 8. OpsHub customer and property context
Use the official OpsHub MCP first for supported lookups. Match the exact caller, property and relationship. The property owner is not necessarily the caller. Verify the applicable qualified transaction before stating its stage. Use scoped recent history and relevant appointment evidence. Incomplete results do not prove absence. Lookups do not grant permission to write.

### 9. Browser navigation
Use a sufficient direct connection first. Only Agent 360 is in scope for an authorized step that genuinely requires a browser, such as a separate Admin or Alfred screen. Never use a browser instead of supported OpsHub note history, creation, preview, edits, deletion or verification. Stop on failed sign-in, denied access or uncertain results. Never repeat an action to test the connection.
