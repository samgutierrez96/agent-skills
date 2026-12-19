# Already-filed OpsHub records: direct lookup before Slack

Use on demand when the owning workflow needs an existing OpsHub ticket, task,
incident, HQI/Home Feedback or other filed-record reference. This is shared
read-only retrieval, not report intake. Ordinary notes without a filed item keep
their zero-tool path. Explicit no-new-lookups instructions still win.

## Reuse and scope

Reuse verified same-request receipts and case-matched links first. A supplied
unverified URL needs only its exact supported record read, not another search.
Retain the original request/ticket, caller CONTACT, property/address UUID,
applicable flip, issue and filing window. Resolve only a missing identifier under
the consumer's identity rules; never borrow the open record or property seller.

For OpsHub-filed records, **OpsHub MCP is first, Slack is fallback**. This also
covers OpsHub-managed reports with known automatic Slack notification channels.
Do not start Slack in parallel merely to replace a sufficient direct reference,
or wait for Slack/search indexing after verifying the OpsHub record. An explicit
Slack-permalink request still requires Slack evidence; a report URL does not
prove a Slack send. Work stated only as a Slack message/workflow keeps its Slack
lookup unless evidence identifies an OpsHub record; not every form creates one.

## Direct connector reads

Use the shared temporary XA routing. Reuse bound schemas and any matching
official task, participant or report data. For a known hosted coverage gap
select the scoped Superdojo task or ticket read below directly, including
`get_task` for an exact ID or `SearchAcqTickets` for a supported acquisition
ticket search with verified identifiers. No alternate call after a denial.
Do not enumerate unrelated tools or repeat sufficient reads.

- Known task ID: `get_task(task_id=...)`; verify its property/flip and issue,
  following only the source/detail needed to confirm the filed record.
- HQI/Home Feedback or another Casey task without an ID: captured `SearchTasks`
  through `call_operation`, scoped to the verified address UUID and filing window.
  The current `list_tasks` wrapper has no address argument; it is not a substitute.
- Incident report: captured `ListIncidentReportsByFlip` with `{"flipToken":
  "<verified flip>"}`. Match token, description, property and filing time. If the
  operator's informal "incident" is actually stored as Home Feedback, use its
  matching task instead; preserve the stored type and never reclassify/refile it.
  If an informally named "home incident" has no matching incident entry, perform
  the scoped Home Feedback/task search before Slack; an empty incident list does
  not cover the other OpsHub report store.
- Other support tickets/records: use their current documented property-scoped
  read or known-ID detail. `SearchTickets` is distinct from Casey `SearchTasks`.
  Use only supported arguments, not guessed filters or an all-operators queue
  scan. An unsupported record type takes the bounded fallback with that actual gap.

The verified local `SearchTasks` variables are:

```json
{
  "searchFilters": [{
    "addressIds": ["<verified address UUID>"],
    "minActivatedAt": "<filing-window start, ISO-8601 UTC>",
    "maxActivatedAt": "<filing-window end, ISO-8601 UTC>",
    "sorting": {"primarySortingRule": {
      "field": "ACTIVATED_AT", "direction": "DESCENDING"
    }}
  }],
  "pagination": {"first": 20, "after": "", "last": 0, "before": ""}
}
```

Use actual supplied/retained filing-time evidence. For "just filed" with no exact
time, start 30 minutes before the original request through the read time, not
midnight or another call's clock. Use a stated older date/window when applicable.
Do not filter to the current operator, open statuses or one guessed task type:
filed work can be bot-owned, closed or stored under a different informal label.

Inspect `tasksV1.search.tasks`, candidate `addresss`, `sources`, type and activation
time, and `paginationResponse.hasNextPage`. A page/truncated result is not full
coverage. Permit one scoped search page and one targeted refinement/page if needed,
plus at most two candidate detail reads. With no known window, scope to the known
case/date and newest records; retain incomplete coverage rather than calling an
old batch "latest". No repeated unchanged searches, sleeps or polling.

A Home Feedback task can have a blank description. Read its captured
`GetIncidentReportTriageProcessByTaskId` with
`{"input":{"taskId":"<candidate task UUID>"}}` despite that historical name.
Verify `homework.getTriageProcessByTaskId.flipToken` and `feedbackMessage` against
this case. Alternatively, a single verified `triage_process` source permits
`HqiActionGetTriageProcess` with `{"input":{"triageProcessId":"<source ID>"}}`.
Use one sufficient detail read, not both. Newest/address-only is not a match.

## Verified reference and fallback

Prefer the actual returned usable URL. For a verified Casey task, the supported
generic route is `https://opshub.apps.opendoor.com/tasks/{taskId}`, using only its
verified returned ID. Do not put a report token into a task route or invent other
deep links. Other records use their actual returned/documented route. If an
incident read exposes only a verified report token and no usable report URL,
retain the token internally for matching and use the bounded Slack fallback to
find the same report's verified notification/thread permalink. A token plus a
property URL is matching evidence, not a usable supporting-report link. Never
paste the token into the caller note as a replacement for that link or invent a
report deep link. If no matching usable URL is verified within the bound, retain
the concrete gap and honor the consumer's supporting-link posting hold.

Return the matched type, internal ID/token, verified usable supporting URL,
issue and original evidence/check time needed by the consumer. Retain these on
same-case continuations/revisions and preserve separate existing Slack receipts.
Include links once under the owning output rules; internal links stay out of
public replies. A filed record proves neither resolution/dispatch, Slack delivery
nor caller-note posting. Existing verified references skip repeat lookups.

If direct reads fail, lack necessary capability/fields, leave multiple plausible
matches or remain incomplete within the bound, retain that concrete gap and use
the consumer's bounded Slack fallback: one initial content lookup and one targeted
refinement/current-channel read. For recent work use its filing window, inspect
pagination and include bot messages; a midnight page or indexed search alone may
miss it. Respect access controls and explicit Slack-link requests. No browser is
needed solely to retrieve a link. Ask for an existing link/ID only after these
scoped alternatives leave a concrete gap; an empty search never proves no report.

Preserve the draft, original caller/property, independent questions, posting
intent and receipts. Keep the consumer's unresolved-reference posting hold. This
procedure authorizes no report creation, refile, Slack draft/send, note post/edit,
status change, reassignment or uncertain-write retry. Maintenance/tests never
resume a saved customer conversation.

## Verification limits

The local connector's captured read schemas above were inspected December 3,
2026; a scoped read-only task search and detail read confirmed the direct Home
Feedback path. This does not prove all record types' live permissions, instant
search visibility, incident deep links or a universal latency guarantee.
