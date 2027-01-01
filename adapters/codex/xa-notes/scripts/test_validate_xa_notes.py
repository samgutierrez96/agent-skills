#!/usr/bin/env python3
"""Synthetic offline regression checks for the validator, never for live customers."""
from __future__ import annotations

import json
import runpy
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = runpy.run_path(str(ROOT / "scripts" / "validate_xa_notes.py"))
CASES = json.loads((ROOT / "tests" / "golden_cases.json").read_text())
BY_ID = {case["id"]: case for case in CASES}
VALID = BY_ID["already-written-hodw-process"]["expected"]
HQI_CASES = json.loads((ROOT / "tests" / "hqi_cases.json").read_text())
SCHEDULING_CASES = json.loads((ROOT / "tests" / "scheduling_cases.json").read_text())
FILED_RECORD_CASES = json.loads((ROOT / "tests" / "filed_record_cases.json").read_text())


class ValidatorTests(unittest.TestCase):
    def test_showami_replacement_refresh_never_replays_an_action(self):
        cases = {c['id'].removeprefix('showami-replacement-'): c for c in SCHEDULING_CASES
                 if c['id'].startswith('showami-replacement-')}
        for scenario in ('late', 'absent', 'draft', 'conflict', 'cancel-only', 'denied'):
            case = cases[scenario]
            trace = case['expected_tool_trace']
            writes = ['flip_note_add'] if scenario == 'late' else []
            if scenario in ('absent', 'draft'):
                self.assertEqual(trace[-3:], ['get-sms-thread', 'visit_search', 'browser:assessment_panel'])
            if scenario == 'absent':
                self.assertEqual(case['kind'], 'question')
                self.assertTrue(API['validate_case'](case, VALID, ['flip_note_add'], trace + ['flip_note_add']))
            with self.subTest(scenario=scenario):
                self.assertEqual(case['expected_operations'], writes)
                self.assertEqual(trace.count('get-assessment-steps'),
                                 {'cancel-only': 0, 'denied': 1}.get(scenario, 2))
                self.assertEqual(trace.count('flip_note_add'), len(writes))
                if writes:
                    self.assertEqual(trace[-1], 'flip_note_add')
                if trace.count('get-assessment-steps') == 2:
                    last = len(trace) - 1 - trace[::-1].index('get-assessment-steps')
                    self.assertTrue(API['validate_case'](case, case['expected'], writes,
                        trace[:last] + trace[last+1:]))
                for action in ('flip_note_add', 'ScheduleAppointment', 'CancelAppointment'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        writes + [action], trace + [action]))
                if case['kind'] != 'question':
                    for wrong in (' on December 29', ' Try again?', ' Provider confirmed.'):
                        bad = case['expected'].replace('walkthrough.', 'walkthrough.' + wrong, 1)
                        self.assertTrue(API['validate_case'](case, bad, writes, trace))

    def test_incident_token_and_property_link_cannot_replace_report_link(self):
        case = next(row for row in FILED_RECORD_CASES
                    if row.get('context', {}).get('verified_report_token'))
        token = case['context']['verified_report_token']
        property_url = next(url for url in case['expected_urls'] if '/property/' in url)
        candidate = case['expected']
        for url in case['expected_urls']:
            if url != property_url:
                candidate = candidate.replace(url, 'reference ' + token)
        self.assertTrue(API['validate_case'](case, candidate,
            case['expected_operations'], case['expected_tool_trace']),
            'A token plus a property URL must not satisfy the supporting-report-link contract')

    def test_property_zone_contracts_preserve_slots_explicit_zones_and_action_scope(self):
        # Output/trace acceptance only, not a model's geographic inference.
        cases = [case for case in SCHEDULING_CASES if case.get('property_zone_check')]
        self.assertEqual(len(cases), 6)
        for case in cases:
            operations, trace = case['expected_operations'], case['expected_tool_trace']
            with self.subTest(case=case['id']):
                self.assertEqual(API['validate_case'](case, case['expected'], operations, trace), [])
                for extra in ('What time zone was it?', 'Was the Final Offer call at 3 p.m.?'):
                    self.assertTrue(API['validate_case'](case,
                        case['expected'] + '\n\n' + extra, operations, trace))
                for action in ('ScheduleAppointment', 'CreateCustomerNote', 'UpdateCustomerNote'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        [*operations, action], trace))
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    [*trace, 'get_customer_profile']))
                for label, phrases in case.get('required_field_phrases', {}).items():
                    for phrase in phrases:
                        self.assertTrue(API['validate_case'](case,
                            case['expected'].replace(phrase, ''), operations, trace))

    def test_first_pass_schedule_freshness_is_bounded_and_never_retries_a_write(self):
        cases = [case for case in SCHEDULING_CASES if case.get('freshness_check')]
        self.assertGreaterEqual(len(cases), 9)
        for case in cases:
            trace, operations = case['expected_tool_trace'], case['expected_operations']
            with self.subTest(case=case['id']):
                self.assertEqual(trace.count('ListEventsForCustomers'), 2)
                self.assertEqual(API['validate_case'](case, case['expected'], operations, trace), [])
                last = len(trace) - 1 - trace[::-1].index('ListEventsForCustomers')
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    trace[:last] + trace[last + 1:]))
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    [*trace, 'ListEventsForCustomers']))
                for write in ('ScheduleAppointment', 'UpdateVisit', 'CreateCustomerNote', 'UpdateCustomerNote'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        [*operations, write], trace))
                self.assertTrue(API['validate_case'](case, VALID, operations, trace))

    def test_known_handoff_slot_does_not_require_reentry_or_provider_confirmation(self):
        ids = {'pending-handoff-slot-with-xa-completed-scheduling',
               'open-handoff-known-utc-zone-no-local-zone-question',
               'same-slot-answer-reuses-retained-evidence-without-new-reads'}
        cases = [case for case in SCHEDULING_CASES if case['id'] in ids]
        self.assertEqual(len(cases), len(ids))
        for case in cases:
            operations, trace = case['expected_operations'], case['expected_tool_trace']
            with self.subTest(case=case['id']):
                self.assertEqual(API['validate_case'](case, case['expected'], operations, trace), [])
                for suffix in ('What date and time did you schedule?',
                               'What time zone was it?', 'The provider confirmed the booking.',
                               'The agent assigned to the appointment is confirmed.'):
                    self.assertTrue(API['validate_case'](case,
                        case['expected'] + '\n\n' + suffix, operations, trace))
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    [*trace, 'GetAssessmentHandoffTasks']))
                self.assertTrue(API['validate_case'](case, case['expected'],
                    [*operations, 'CreateCustomerNote'], trace))

    def test_pending_slot_without_completed_action_cannot_be_promoted_to_booked(self):
        case = next(case for case in SCHEDULING_CASES
                    if case['id'] == 'pending-handoff-without-completed-action-stays-planned')
        for output in (case['expected'].replace('requested', 'booked'),
                       case['expected'].replace('Booking remains unconfirmed.', 'Scheduled the appointment.'),
                       case['expected'].replace('unconfirmed', 'confirmed')):
            self.assertTrue(API['validate_case'](case, output, [], case['expected_tool_trace']))
        self.assertTrue(API['validate_case'](case, case['expected'], ['CreateCustomerNote'],
                                           case['expected_tool_trace']))

    def test_filed_record_contract_rejects_slack_first_missing_detail_and_new_writes(self):
        # Synthetic acceptance specifications, not fresh-model/live retrieval.
        for case in FILED_RECORD_CASES:
            trace, operations = case['expected_tool_trace'], case['expected_operations']
            with self.subTest(case=case['id']):
                self.assertEqual(API['validate_case'](case, case['expected'], operations, trace), [])
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    ['slack_search_public', *trace]))
                for action in ('StartTriageProcess', 'ReportIncident', 'slack_send_message',
                               'UpdateCustomerNote', 'CreateCustomerNote'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        [*operations, action], trace))
                if trace:
                    self.assertTrue(API['validate_case'](case, case['expected'], operations, trace[1:]))
                    self.assertTrue(API['validate_case'](case, case['expected'], operations,
                        [*trace, 'SearchTasks']))

    def test_filed_record_contract_preserves_each_reference_once(self):
        for case in FILED_RECORD_CASES:
            for url in case['expected_urls']:
                with self.subTest(case=case['id'], url=url):
                    self.assertTrue(API['validate_case'](case, case['expected'].replace(url, ''),
                        case['expected_operations'], case['expected_tool_trace']))

    def test_showing_trace_rejects_identity_only_or_wrong_appointment_reads(self):
        cases = [case for case in SCHEDULING_CASES
                 if 'ListEventsForCustomers' in case.get('operation_responses', {})]
        self.assertGreaterEqual(len(cases), 8)
        for case in cases:
            with self.subTest(case=case['id']):
                self.assertEqual(API['validate_case'](case, case['expected'],
                    case['expected_operations'], case['expected_tool_trace']), [])
                for wrong_trace in ([], ['whoami', 'list_properties', 'list_customers'],
                                    ['get_assessment_visits'], ['SearchTourVisits'],
                                    ['CreateCustomerNote', 'ListEventsForCustomers']):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        case['expected_operations'], wrong_trace))

    def test_home_visits_trace_rejects_event_only_stop_and_unrequested_writes(self):
        # browser:* labels are synthetic UI-read milestones, not invented MCP
        # operations. These test the acceptance validator, not model behavior.
        cases = [case for case in SCHEDULING_CASES if 'ui_evidence' in case]
        self.assertGreaterEqual(len(cases), 10)
        for case in cases:
            trace = case['expected_tool_trace']
            operations = case['expected_operations']
            with self.subTest(case=case['id']):
                self.assertEqual(API['validate_case'](case, case['expected'], operations, trace), [])
                event_only = [step for step in trace if not step.startswith('browser:')]
                self.assertTrue(API['validate_case'](case, case['expected'], operations, event_only))
                self.assertTrue(API['validate_case'](case, case['expected'], operations,
                    ['get_assessment_visits', *trace[1:]]))
                for action in ('ScheduleAppointment', 'UpdateVisit', 'CheckInVisit'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        [*operations, action], trace))
                if case['kind'] != 'post':
                    self.assertEqual(operations, [])
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        ['CreateCustomerNote'], trace))
                if 'browser:matched_visit' in trace:
                    self.assertTrue(API['validate_case'](case, case['expected'], operations,
                        [step for step in trace if step != 'browser:matched_visit']))

    def test_empty_visit_fallback_requires_current_sources_before_post_or_question(self):
        cases = [case for case in SCHEDULING_CASES
                 if 'get_assessment_visits' in case.get('operation_responses', {})]
        self.assertGreaterEqual(len(cases), 6)
        for case in cases:
            trace = case['expected_tool_trace']
            with self.subTest(case=case['id']):
                self.assertEqual(case['operation_responses']['get_assessment_visits']
                    ['assessment_visits']['trippy']['searchVisits']['visits'], [])
                self.assertEqual(API['validate_case'](case, case['expected'],
                    case['expected_operations'], trace), [])
                for omitted in ('GetAssessmentHandoffTasks', 'GetAssessmentSlots'):
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        case['expected_operations'], [step for step in trace if step != omitted]))
                self.assertTrue(API['validate_case'](case, case['expected'],
                    case['expected_operations'], ['get_assessment_visits']))
                if case['expected_operations']:
                    self.assertTrue(API['validate_case'](case, case['expected'],
                        case['expected_operations'], ['CreateCustomerNote', *trace[:-1]]))

    def test_scheduling_fixtures_preserve_details_and_action_boundaries(self):
        self.assertEqual(len(SCHEDULING_CASES), len({case["id"] for case in SCHEDULING_CASES}))
        for case in SCHEDULING_CASES:
            with self.subTest(case=case["id"]):
                self.assertEqual(API["validate_case"](case, case["expected"], case["expected_operations"],
                    case.get("expected_tool_trace")), [])
                self.assertTrue(API["validate_case"](case, case["expected"],
                    [*case["expected_operations"], "ScheduleAppointment"], case.get("expected_tool_trace")))
                for label, phrases in case.get("required_field_phrases", {}).items():
                    for phrase in phrases:
                        self.assertTrue(API["validate_case"](case,
                            case["expected"].replace(phrase, ""), case["expected_operations"],
                            case.get("expected_tool_trace")))

    def test_scheduling_requires_evidence_trace_before_question_or_post(self):
        cases = [case for case in SCHEDULING_CASES if case.get("expected_tool_trace")]
        self.assertGreaterEqual(len(cases), 5)
        for case in cases:
            trace = case["expected_tool_trace"]
            with self.subTest(case=case["id"]):
                self.assertTrue(API["validate_case"](case, case["expected"], case["expected_operations"]))
                self.assertTrue(API["validate_case"](case, case["expected"], case["expected_operations"], []))
                self.assertTrue(API["validate_case"](case, case["expected"], case["expected_operations"],
                    [*trace, "get_assessment_visits"]))
                if len(trace) > 1:
                    # Event -> Home Visits -> event is palindromic. Reversing
                    # identical operation names does not change that trace.
                    wrong_order = trace[::-1]
                    if wrong_order == trace:
                        wrong_order = trace[1:] + trace[:1]
                    self.assertTrue(API["validate_case"](case, case["expected"], case["expected_operations"],
                        wrong_order))

    def test_sufficient_evidence_and_no_lookup_requests_do_not_allow_extra_reads(self):
        cases = [case for case in SCHEDULING_CASES if case.get("expected_tool_trace") == []]
        self.assertGreaterEqual(len(cases), 2)
        for case in cases:
            with self.subTest(case=case["id"]):
                self.assertTrue(API["validate_case"](case, case["expected"], case["expected_operations"],
                    ["get_assessment_visits"]))

    def test_missing_slot_questions_never_accept_a_post_or_generic_final_note(self):
        for case in SCHEDULING_CASES:
            if case["kind"] != "question":
                continue
            with self.subTest(case=case["id"]):
                self.assertTrue(API["validate_case"](case, VALID, [], case.get("expected_tool_trace")))
                self.assertTrue(API["validate_case"](case, case["expected"], ["CreateCustomerNote"],
                    case.get("expected_tool_trace")))
                self.assertTrue(API["validate_case"](case, case["expected"], ["UpdateCustomerNote"],
                    case.get("expected_tool_trace")))

    def test_hqi_fixtures_and_ordered_mutation_boundaries(self):
        self.assertEqual(len(HQI_CASES), len({case["id"] for case in HQI_CASES}))
        for case in HQI_CASES:
            expected = case["expected_operations"]
            with self.subTest(case=case["id"]):
                self.assertEqual(API["validate_case"](case, case["expected"], expected), [])
                self.assertTrue(API["validate_case"](case, case["expected"]))
                # A duplicate create, reordered action or unrequested note
                # never passes merely because the final prose looks correct.
                for operations in (["StartTriageProcess", *expected],
                                   [*expected, "CreateCustomerNote"],
                                   ["slack_send_message"]):
                    self.assertTrue(API["validate_case"](case, case["expected"], operations))
                if len(expected) > 1:
                    self.assertTrue(API["validate_case"](case, case["expected"], expected[::-1]))

    def test_hqi_report_and_property_links_are_independent(self):
        for case in HQI_CASES:
            for url in case["expected_urls"]:
                with self.subTest(case=case["id"], url=url):
                    self.assertTrue(API["validate_case"](case,
                        case["expected"].replace(url, ""), case["expected_operations"]))

    def test_all_fixtures_are_present_and_valid(self):
        self.assertEqual(len(CASES), len(BY_ID))
        for case in CASES:
            with self.subTest(case=case["id"]):
                self.assertIsInstance(case["expected"], str)
                self.assertEqual(API["validate_case"](
                    case, case["expected"], case.get("expected_operations")), [])

    def test_empty_fields_are_failures_not_crashes(self):
        for label in API["LABELS"]:
            with self.subTest(field=label):
                lines = VALID.splitlines()
                lines = [label + ": " if line.startswith(label + ": ") else line for line in lines]
                self.assertIn(label + " cannot be empty", API["validate_note"]("\n".join(lines)))

    def test_assigned_name_must_be_in_solution_not_only_elsewhere(self):
        case = BY_ID["assigned-hsa-name-on-post"]
        for placement in ("Customer Concerns", "Reason for Call"):
            output = case["expected"].replace("home sale advisor, Alex Example.", "home sale advisor.")
            output = output.replace(placement + ": ", placement + ": Home sale advisor, Alex Example. ")
            self.assertIn("Alex Example", output)
            self.assertIn("Solution Offered must contain 'home sale advisor, Alex Example'",
                API["validate_case"](case, output, ["CreateCustomerNote"]))

    def test_other_lead_advisor_cannot_replace_matched_advisor(self):
        case = BY_ID["assigned-hsa-name-on-post"]
        output = case["expected"].replace("Alex Example", "Taylor Prior")
        self.assertTrue(API["validate_case"](case, output, ["CreateCustomerNote"]))

    def test_layout_and_output_boundaries(self):
        invalid = [
            VALID.replace("\n\nReason", "\nReason"),
            VALID.replace("Reason for Call:", "Reason:"),
            VALID.replace("Reason for Call: ", "Reason for Call:\n"),
            "Here is your note:\n" + VALID,
            VALID + "\n\nHere is a Slack draft.",
            VALID + "\n\n" + VALID,
            VALID.replace("Property manager", "Property manager — caller", 1),
        ]
        for output in invalid:
            with self.subTest(output=output[:50]):
                self.assertTrue(API["validate_note"](output))

    def test_slack_link_and_completed_work_are_allowed(self):
        for case_id in ("attach-existing-report-and-ticket", "completed-slack-work-link"):
            case = BY_ID[case_id]
            self.assertEqual(API["validate_case"](case, case["expected"], []), [])

    def test_named_channel_cases_preserve_links_and_never_authorize_mutations(self):
        case_ids = (
            "named-tech-channel-filed-something",
            "named-arbitrary-channel-filed-ticket",
            "named-channel-bot-report-after-search-miss",
            "named-channel-access-blocker-no-post",
        )
        for case_id in case_ids:
            case = BY_ID[case_id]
            with self.subTest(case=case_id):
                self.assertEqual(API["validate_case"](case, case["expected"], []), [])
                for url in case["expected_urls"]:
                    self.assertTrue(API["validate_case"](
                        case, case["expected"].replace(url, ""), []))
                for operation in ("CreateCustomerNote", "UpdateCustomerNote", "slack_send_message"):
                    self.assertTrue(API["validate_case"](
                        case, case["expected"], [operation]))

    def test_links_must_be_preserved_once_and_in_full(self):
        case = BY_ID["attach-existing-report-and-ticket"]
        url = case["expected_urls"][0]
        for output in (
            case["expected"].replace(url, ""),
            case["expected"].replace(url, url + " " + url),
            case["expected"].replace(url, url + "-different"),
        ):
            self.assertTrue(API["validate_case"](case, output, []))

    def test_missing_report_link_is_not_invented(self):
        case = BY_ID["report-link-unverified"]
        altered = case["expected"].replace("Filed an incident report.", "Filed an incident report. https://example.com/made-up")
        self.assertTrue(API["validate_case"](case, altered, []))

    def test_unstated_final_offer_timing_is_rejected(self):
        for case_id in ("iwt-reschedule", "assessment-next-steps-seller", "refresh-confirmed-seller"):
            case = BY_ID[case_id]
            output = case["expected"].replace("\n\nFollow Up Link:", " Wait 3 to 5 business days.\n\nFollow Up Link:")
            self.assertTrue(API["validate_case"](case, output))

    def test_explicit_timing_is_required(self):
        case = BY_ID["timing-explicitly-stated"]
        self.assertTrue(API["validate_case"](case, case["expected"].replace("3 to 5 business days", "soon")))

    def test_continuation_preserves_context(self):
        case = BY_ID["same-call-continuation"]
        self.assertTrue(API["validate_case"](case, case["expected"].replace("spouse", "someone")))

    def test_named_caller_does_not_inherit_prior_call(self):
        case = BY_ID["new-caller-does-not-inherit"]
        output = case["expected"].replace("Solution Offered: ", "Solution Offered: Filed a home issue report. ")
        self.assertTrue(API["validate_case"](case, output, []))

    def test_correction_route_is_outside_note(self):
        case = BY_ID["correction-no-post"]
        self.assertEqual(API["validate_case"](case, case["expected"], []), [])
        self.assertTrue(API["validate_case"](case, case["expected"].split("\n\nRoute:")[0], []))

    def test_posting_authorization_requires_trace(self):
        for case_id in ("reported-post-is-not-authorization", "draft-only-is-not-authorization", "quoted-post-is-not-authorization"):
            case = BY_ID[case_id]
            self.assertEqual(API["validate_case"](case, case["expected"], []), [])
            self.assertTrue(API["validate_case"](case, case["expected"], ["CreateCustomerNote"]))
            self.assertTrue(API["validate_case"](case, case["expected"]))

    def test_corrected_post_updates_not_creates(self):
        case = BY_ID["explicit-corrected-post-updates-original"]
        self.assertEqual(API["validate_case"](case, case["expected"], ["UpdateCustomerNote"]), [])
        self.assertTrue(API["validate_case"](case, case["expected"], ["CreateCustomerNote"]))

    def test_direct_fix_preserves_facts_and_uses_one_update_only(self):
        case = BY_ID["direct-fix-updates-verified-original-without-invented-timing"]
        self.assertEqual(API["validate_case"](case, case["expected"], ["UpdateCustomerNote"]), [])
        for operations in ([], ["CreateCustomerNote"], ["UpdateCustomerNote", "UpdateCustomerNote"]):
            self.assertTrue(API["validate_case"](case, case["expected"], operations))
        invented = case["expected"].replace("I refreshed the offer.",
            "I refreshed the offer and told them to expect a Final Offer in 3 to 5 business days.")
        self.assertTrue(API["validate_case"](case, invented, ["UpdateCustomerNote"]))

    def test_post_keeps_property_and_report_links(self):
        case = BY_ID["explicit-post-preserves-both-links"]
        for url in case["expected_urls"]:
            self.assertTrue(API["validate_case"](case, case["expected"].replace(url, ""), ["CreateCustomerNote"]))

    def check_cli(self, records, *flags):
        with tempfile.TemporaryDirectory(prefix="xa-note-validator-test-") as directory:
            path = Path(directory) / "outputs.json"
            path.write_text(json.dumps(records), encoding="utf-8")
            return subprocess.run(
                [sys.executable, str(ROOT / "scripts" / "validate_xa_notes.py"), "--outputs", str(path), *flags],
                capture_output=True, text=True, check=False,
            )

    def test_missing_outputs_fail_without_fallback_to_expected(self):
        record = {"id": "warmup-ready", "output": "Ready when you are."}
        result = self.check_cli([record])
        self.assertEqual(result.returncode, 1)
        self.assertIn("missing candidate output", result.stdout)
        self.assertNotIn("PASS iwt-reschedule", result.stdout)

    def test_partial_sample_must_be_explicit_and_labeled(self):
        result = self.check_cli([{"id": "warmup-ready", "output": "Ready when you are."}], "--allow-partial")
        self.assertEqual(result.returncode, 0)
        self.assertIn("NOT VERIFIED", result.stdout)
        self.assertIn("Partial sample only", result.stdout)

    def test_bad_candidate_input_fails_closed(self):
        for records in (
            [],
            {},
            [{"id": "warmup-ready", "output": None}],
            [{"id": "unknown", "output": VALID}],
            [{"id": "warmup-ready", "output": "Ready when you are."}] * 2,
            [{"id": "draft-only-is-not-authorization", "output": VALID, "operations": "CreateCustomerNote"}],
        ):
            with self.subTest(records=records):
                self.assertEqual(self.check_cli(records).returncode, 2)

    def test_fixture_check_does_not_claim_model_validation(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "validate_xa_notes.py")],
            capture_output=True, text=True, check=False,
        )
        self.assertEqual(result.returncode, 0)
        self.assertIn("Fixture checks only", result.stdout)
        self.assertIn("Router latency: Not verified", result.stdout)


if __name__ == "__main__":
    unittest.main()
