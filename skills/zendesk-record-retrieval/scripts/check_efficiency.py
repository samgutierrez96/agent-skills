#!/usr/bin/env python3
"""Offline preservation, reader and draft-shape checks. No model, network or writes."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import subprocess
import sys
import unittest
from unittest.mock import patch

PACKAGE = Path(__file__).resolve().parents[1]
ROOT = PACKAGE.parent.parent
BASE = "skills/zendesk-record-retrieval/"
FENCE = chr(96) * 3
FIXTURES = json.loads((PACKAGE / "tests/efficiency-cases.json").read_text())
spec = importlib.util.spec_from_file_location("bounded_reader", PACKAGE / "scripts/read_playbook.py")
reader = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reader)


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def owned_path(relative):
    if relative == "AGENTS.md":
        adapter = ROOT / "adapters/codex/zendesk-record-retrieval/AGENTS.md"
        return adapter if adapter.is_file() else ROOT / relative
    return ROOT / relative


def validate_draft(text, case):
    """Check observable output contracts against an isolated case's expectations."""
    pattern = re.escape(FENCE) + r"\n(.+?)\n" + re.escape(FENCE)
    first = re.match(pattern, text, re.S)
    if not first:
        raise ValueError("The first complete plain copy box must start the output.")
    remainder = text[first.end():]
    if not remainder.startswith("\n\n"):
        raise ValueError("The second box must immediately follow the first.")
    second = re.match(pattern, remainder[2:], re.S)
    if not second:
        raise ValueError("A separate complete internal-note box is required.")
    reply, note = first[1].strip(), second[1].strip()
    if not reply or not note:
        raise ValueError("Both boxes must be nonempty.")
    appendix = remainder[2 + second.end():]
    expected = case["expected"]
    if "first_box" in expected and reply != expected["first_box"]:
        raise ValueError("Wrong no-reply/status recommendation.")
    if expected.get("reply_required") and reply.startswith("[No reply"):
        raise ValueError("An unanswered customer question cannot disappear.")
    if note.lower().startswith("no outbound"):
        raise ValueError("No-outbound process commentary is not a call note.")
    ticket = case.get("current_ticket")
    if ticket and re.search(r"(?<!\d)#?" + re.escape(ticket) + r"(?!\d)", note):
        raise ValueError("Do not repeat the current ticket number in its note.")
    for value in expected.get("note_contains", []):
        if value.lower() not in note.lower():
            raise ValueError("Missing internal-note evidence or dependency: " + value)
    for value in expected.get("forbid_note", []):
        if re.search(r"(?<!\w)" + re.escape(value) + r"(?!\w)", note, re.I):
            raise ValueError("Unsupported internal-note claim: " + value)
    for value in expected.get("appendix_contains", []):
        if value not in appendix:
            raise ValueError("Missing required appendix field/blocker: " + value)
    for value in expected.get("forbid_outward", []):
        if value.lower() in reply.lower():
            raise ValueError("Unsupported outward claim: " + value)
    if expected.get("no_retrieval_diagnostics") and re.search(
            r"\b(?:Gumloop|Agent\s*360|browser[- ]MCP|section_not_ready|opshub_execute_action)\b", text, re.I):
        raise ValueError("Keep retrieval diagnostics out of drafts and operator guidance.")
    return reply, note, appendix


class EfficiencyChecks(unittest.TestCase):
    def test_reuse_followup_keeps_the_decision_without_provider_diagnostics(self):
        case = {"expected": {"reply_required": True, "note_contains": ["assessment completed"],
                             "no_retrieval_diagnostics": True, "appendix_contains": ["Confirm photo reuse"],
                             "forbid_outward": ["can reuse", "already refreshed"]}}
        draft = (f"{FENCE}\nWe received your assessment.\n{FENCE}\n\n"
                 f"{FENCE}\nAssessment completed. Refresh pending.\n{FENCE}\n\n"
                 "Follow-up required: Confirm photo reuse before refreshing the offer.")
        validate_draft(draft, case)
        for bad in ("Gumloop could not verify photos.", "Agent 360 failed.", "section_not_ready"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                validate_draft(draft + " " + bad, case)
        with self.assertRaises(ValueError):
            validate_draft(draft.split("Follow-up required:")[0], case)
        with self.assertRaises(ValueError):
            validate_draft(draft.replace("received your assessment", "can reuse the photos"), case)

    def test_agent_submission_draft_including_blocked_lookup(self):
        case = {"expected":{"reply_required":True, "note_contains":["offer"],
                "forbid_outward":["time to call", "call you", "call back", "callback"],
                "forbid_note":["follow up by phone", "confirm callback availability"]}}
        def check(reply, note):
            return validate_draft(f"{FENCE}\n{reply}\n{FENCE}\n\n{FENCE}\n{note}\n{FENCE}", case)
        reply = "Enter the address at makeoffer.opendoor.com. Text any questions here."
        note = "Agent asked how to submit an offer. Active-offer status unverified."
        case["expected"]["forbid_outward"].append("homes@opendoor.com")
        for portal in ("makeoffer.opendoor.com", "opendoor.com/makeoffer"):
            check(f"Enter the address at {portal} to submit a backup offer.", note)
        with self.assertRaises(ValueError):
            check(reply + " If there is an active offer, email homes@opendoor.com instead.", note)
        with self.assertRaises(ValueError):
            check("What would be a good time to call you?", note)
        with self.assertRaises(ValueError):
            check(reply, "Offer question. Follow up by phone.")

    def test_preserved_rules_and_unapproved_freshness(self):
        records = json.loads((PACKAGE / "tests/efficiency-preservation.json").read_text())
        for rule in records["preserved_rules"]:
            with self.subTest(rule=rule["id"]):
                text = owned_path(rule["path"]).read_text()
                if rule.get("whole_file"):
                    value = text.rstrip()
                elif rule.get("start"):
                    start = text.index(rule["start"])
                    value = text[start:text.index(rule["end"], start)].rstrip()
                else:
                    marker = "<!-- preserved-rule: " + rule["id"] + " -->\n"
                    self.assertEqual(text.count(marker), 1)
                    start = text.index(marker) + len(marker)
                    value = text[start:text.index("<!-- /preserved-rule -->", start)].rstrip()
                self.assertEqual(digest(value), rule["sha256"])

    def test_effective_stage_content_preserved(self):
        # Check the routed rule, not a frozen hash of unrelated business policies.
        card = (PACKAGE / "recipes/current-stage.md").read_text()
        expected = "## Lifecycle stage\n" + card[len("# Lifecycle stage\n"):]
        self.assertEqual(reader.select(reader.load_playbook(), ["Lifecycle stage"]), expected)

    def test_stage_card_fits_one_existing_direct_read_budget(self):
        text = (PACKAGE / "recipes/current-stage.md").read_text()
        self.assertLessEqual(len(text), 12000)
        self.assertLessEqual(len(text.splitlines()), 200)

    def test_stage_edit_changes_revision(self):
        original_read = Path.read_text
        def changed(path, *args, **kwargs):
            text = original_read(path, *args, **kwargs)
            return text + "\nSynthetic stage revision.\n" if path.name == "current-stage.md" else text
        before = reader.load_playbook()
        with patch.object(Path, "read_text", changed):
            after = reader.load_playbook()
        self.assertNotEqual(digest(before), digest(after))
        with self.assertRaises(ValueError):
            reader.packet(after, ["Lifecycle stage"], offset=1, revision=digest(before))

    def test_missing_stage_card_fails_closed(self):
        original_read = Path.read_text
        def missing(path, *args, **kwargs):
            if path.name == "current-stage.md":
                raise FileNotFoundError("Synthetic missing reference")
            return original_read(path, *args, **kwargs)
        with patch.object(Path, "read_text", missing):
            with self.assertRaises(FileNotFoundError):
                reader.load_playbook()

    def test_exact_recipe_ids_resolve_one_entry(self):
        text = reader.load_playbook()
        self.assertEqual(len(reader.RECIPE_READS), 5)
        for name, (section, entry) in reader.RECIPE_READS.items():
            with self.subTest(recipe=name):
                selected = reader.select(text, [section], entry)
                self.assertTrue(selected.startswith("## " + section))
                if entry:
                    self.assertEqual(len(re.findall(r"^- \*\*", selected, re.M)), 1)

    def test_collection_without_entry_is_rejected(self):
        with self.assertRaises(ValueError):
            reader.select(reader.load_playbook(), ["Per-type recipes"])

    def test_multiple_sections_with_entry_are_rejected(self):
        with self.assertRaises(ValueError):
            reader.select(reader.load_playbook(), ["Per-type recipes", "Lifecycle stage"],
                          "Opendoor Home Loans application start / incomplete application")

    def test_guessed_entry_is_rejected(self):
        with self.assertRaises(ValueError):
            reader.select(reader.load_playbook(), ["Per-type recipes"],
                          "Agent having trouble with the app")

    def test_packet_bounds_and_revision_guards_remain(self):
        text = reader.load_playbook()
        for limit in (0, 6001):
            with self.assertRaises(ValueError):
                reader.packet(text, ["Lifecycle stage"], limit=limit)
        with self.assertRaises(ValueError):
            reader.packet(text, ["Lifecycle stage"], offset=1)
        with self.assertRaises(ValueError):
            reader.packet(text, ["Lifecycle stage"], offset=1, revision="wrong")

    def test_complete_continuations_reconstruct_the_rule(self):
        text = reader.load_playbook()
        page = reader.packet(text, ["Lifecycle stage"], limit=4000)
        pieces = [page["text"]]
        while not page["complete"]:
            self.assertIn("--revision", page["continue_with"])
            page = reader.packet(text, ["Lifecycle stage"], offset=page["next_offset"],
                                 revision=page["source_sha256"], limit=4000)
            pieces.append(page["text"])
        self.assertEqual("".join(pieces), reader.select(text, ["Lifecycle stage"]))

    def test_cli_recipe_is_valid_and_mixed_selection_rejected(self):
        command = [sys.executable, "-B", str(PACKAGE / "scripts/read_playbook.py")]
        ok = subprocess.run(command + ["--recipe", "home-loans-application"],
                            capture_output=True, text=True)
        self.assertEqual(ok.returncode, 0, ok.stderr)
        self.assertIn("Opendoor Home Loans application", json.loads(ok.stdout)["text"])
        bad = subprocess.run(command + ["--recipe", "home-loans-application",
                                        "--section", "Lifecycle stage"],
                             capture_output=True, text=True)
        self.assertNotEqual(bad.returncode, 0)

    def test_synthetic_expected_drafts(self):
        self.assertEqual(len(FIXTURES["cases"]), 18)
        for case in FIXTURES["cases"]:
            with self.subTest(case=case["id"]):
                validate_draft(case["draft"], case)

    def test_negative_sms_requires_context_and_verified_link(self):
        cases = {c["id"]: c for c in FIXTURES["cases"]}
        isolated = cases["standalone-negative-sms"]
        for key in ("negative-sms-prior-question", "negative-sms-incomplete-history"):
            with self.subTest(case=key), self.assertRaisesRegex(ValueError, "disappear|recommendation"):
                validate_draft(isolated["draft"], cases[key])
        with self.assertRaisesRegex(ValueError, "appendix"):
            validate_draft(isolated["draft"].replace("/customers/", "/customer/"), isolated)
        for claim in ("Ticket closed.", "Customer opted out.", "Issue resolved.", "Spam."):
            with self.subTest(claim=claim), self.assertRaisesRegex(ValueError, "Unsupported"):
                validate_draft(isolated["draft"].replace("exchange.", "exchange. " + claim), isolated)

    def test_output_validator_rejects_missing_box_and_preamble(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "closing-thanks")
        for bad in ("Intro\n" + case["draft"], case["draft"].split("\n\n")[0],
                    case["draft"].replace("The customer acknowledged", "No outbound. The customer acknowledged")):
            with self.assertRaises(ValueError):
                validate_draft(bad, case)

    def test_output_validator_rejects_close_on_open_dependency(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "thanks-with-open-dependency")
        with self.assertRaises(ValueError):
            validate_draft(case["draft"].replace("Keep current status.", "Close ticket."), case)

    def test_output_validator_rejects_suppressed_new_question(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "new-question-in-thanks")
        _, note, appendix = validate_draft(case["draft"], case)
        bad = FENCE + "\n[No reply recommended. Close ticket.]\n" + FENCE
        bad += "\n\n" + FENCE + "\n" + note + "\n" + FENCE + appendix
        with self.assertRaises(ValueError):
            validate_draft(bad, case)

    def test_output_validator_rejects_missing_merge_notice(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "duplicate-merge-review")
        with self.assertRaises(ValueError):
            validate_draft(case["draft"].replace("Possible ticket merge", "Other context"), case)

    def test_output_validator_rejects_invented_stage(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "unknown-stage")
        with self.assertRaises(ValueError):
            validate_draft(case["draft"].replace("Please let us know", "Your final offer is ready. Please let us know", 1), case)

    def test_accepted_header_not_superseded_by_prior_offer(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "accepted-header-is-not-signed-contract")
        for old, new in (("Current stage: Accepted", "Current stage: EXPIRED (requester-matched offer only)"),
                         ("Current stage: Accepted", "Current stage: Offered"),
                         ("/flip/test-current/acquisition", ""),
                         ("Your offer is available.", "Your final offer is available."),
                         ("Your offer is available.", "Please refresh your offer.")):
            with self.subTest(change=new), self.assertRaises(ValueError):
                validate_draft(case["draft"].replace(old, new), case)

    def test_notice_note_cannot_invent_completed_opt_out_or_payment(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "automated-notice-with-opt-out-footer")
        for claim in ("I processed the opt-out.", "Payment completed.", "Ticket closed.",
                      "Lookup failed.", "The issue is resolved.", "This is spam."):
            with self.subTest(claim=claim), self.assertRaises(ValueError):
                validate_draft(case["draft"].replace("contain no support request.",
                               "contain no support request. " + claim), case)

    def test_unresolved_is_not_a_completed_resolution_claim(self):
        case = next(c for c in FIXTURES["cases"] if c["id"] == "automated-footer-with-open-support-dependency")
        validate_draft(case["draft"].replace("supplies no substantive update.",
                       "supplies no substantive update. The request is unresolved."), case)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Isolated generated draft file to check")
    parser.add_argument("--case", choices=[c["id"] for c in FIXTURES["cases"]])
    args = parser.parse_args()
    if args.output or args.case:
        if not (args.output and args.case):
            parser.error("Use --output and --case together.")
        case = next(c for c in FIXTURES["cases"] if c["id"] == args.case)
        try:
            validate_draft(args.output.read_text(), case)
        except (OSError, ValueError) as exc:
            print("Not verified: " + str(exc), file=sys.stderr)
            return 1
        print("Isolated draft shape/expectations passed. Semantic review still required.")
        return 0
    result = unittest.TextTestRunner(verbosity=1).run(unittest.defaultTestLoader.loadTestsFromTestCase(EfficiencyChecks))
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    sys.exit(main())
