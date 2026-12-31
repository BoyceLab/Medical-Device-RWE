"""Offline checks of cue handling, using synthetic text only."""

import csv
import json
import tempfile
import unittest
from pathlib import Path

from tools.enrich_forge import INPUT, OUTPUT, enrich, process

EXAMPLE = Path(__file__).resolve().parents[1] / "examples" / "forge-candidates.csv"


def candidate(text, target="wheelchair", **changes):
    row = dict.fromkeys(INPUT, "")
    row.update(pattern="wheelchair_general", category="wheelchair", snippet=text,
               value=target, review_status="needs_review", context_hint="unspecified",
               document_date="2025-07-18", char_offset="438")
    row.update(changes)
    return enrich(row)


class InterpretationTests(unittest.TestCase):
    def test_direct_use_is_still_only_wording(self):
        r = candidate("Patient currently uses a wheelchair at school.")
        self.assertEqual(r["candidate_event"], "use_language")
        self.assertEqual(r["temporality"], "current_wording")
        self.assertEqual(r["setting"], "school")
        self.assertEqual(r["subject"], "patient_cue")
        self.assertEqual(r["use_evidence"], "explicit_wording_only")
        self.assertEqual(r["review_required"], "yes")
        evidence = json.loads(r["cue_evidence"])
        self.assertEqual(evidence["use_language"], "uses")
        a, b = evidence["target_span"]
        self.assertEqual(r["snippet"][a:b], r["value"])
        self.assertNotIn("event_date", r)

    def test_device_lifecycle_does_not_imply_use(self):
        for text, event in [
            ("PT evaluation for wheelchair.", "evaluation"),
            ("Wheelchair trial at clinic.", "trial"),
            ("Wheelchair recommended.", "recommendation"),
            ("Wheelchair ordered.", "order"),
            ("Wheelchair authorized.", "authorization"),
            ("Awaiting delivery of wheelchair.", "delivery_pending"),
            ("Wheelchair shipped.", "shipment"),
            ("Patient received wheelchair.", "handoff"),
            ("Patient owns a wheelchair.", "possession"),
            ("Wheelchair fitted.", "fitting"),
            ("Wheelchair training.", "training"),
            ("Wheelchair broken.", "repair"),
            ("Patient no longer uses a wheelchair.", "cessation"),
            ("Wheelchair returned.", "return"),
        ]:
            with self.subTest(text=text):
                r = candidate(text)
                self.assertEqual(r["candidate_event"], event)
                self.assertEqual(r["use_evidence"], "withheld")

    def test_placement_presence_activation_and_removal(self):
        for phrase, event in [("implanted", "placement"), ("in place", "presence"),
                              ("activated", "activation"), ("removed", "removal")]:
            r = candidate("VNS " + phrase, "VNS", pattern="custom", category="implant")
            self.assertEqual(r["candidate_event"], event)
            self.assertEqual(r["use_evidence"], "withheld")

    def test_future_negated_and_uncertain_status(self):
        for text, key, value in [
            ("Patient will use a wheelchair.", "temporality", "future"),
            ("Patient used a wheelchair last week.", "temporality", "past"),
            ("Patient used wheelchair on 2024-01-23.", "temporality", "date_mentioned"),
            ("Patient doesn't use a wheelchair.", "assertion", "possible_negation"),
            ("Patient does not use a wheelchair.", "assertion", "possible_negation"),
            ("Patient may use a wheelchair.", "assertion", "uncertain"),
            ("Patient uses a wheelchair?", "assertion", "uncertain"),
            ("Mother uses wheelchair.", "subject", "possible_other"),
            ("Father reports patient uses a wheelchair.", "subject", "possible_proxy"),
            ("Patient uses a wheelchair at school and at home.", "setting", "mixed"),
        ]:
            with self.subTest(text=text):
                r = candidate(text)
                self.assertEqual(r[key], value)
                self.assertEqual(r["use_evidence"], "withheld")

    def test_previous_context_cues_preserved(self):
        for hint in ("family_history_possible", "negated_possible",
                     "historical_possible", "uncertain_possible", "new_upstream_hint"):
            r = candidate("Patient uses a wheelchair.", context_hint=hint)
            self.assertEqual(r["context_hint"], hint)
            self.assertIn("check_forge_hint", r["review_reasons"])
            self.assertEqual(r["use_evidence"], "withheld")

    def test_multiple_devices_and_separate_sentences(self):
        together = candidate("Patient uses wheelchair and walker.")
        self.assertEqual(together["candidate_event"], "unresolved")
        self.assertIn("multiple_device_terms", together["review_reasons"])
        apart = candidate("Patient uses a walker. Wheelchair ordered.")
        self.assertEqual(apart["candidate_event"], "order")
        self.assertEqual(apart["use_evidence"], "withheld")
        self.assertNotIn("uses", apart["cue_evidence"])

    def test_ambiguous_terms_and_repeated_targets(self):
        for text, target, reason in [
            ("Patient uses PEG 3350 daily.", "PEG", "ambiguous_term"),
            ("Patient uses PRC daily.", "PRC", "ambiguous_term"),
            ("Patient uses a wheelchair cushion.", "wheelchair", "component_reference"),
            ("Patient uses a wheelchair seat.", "wheelchair", "component_reference"),
            ("Patient uses a wheelchair. Wheelchair returned.", "wheelchair", "repeated_target"),
            ("Patient uses a walker.", "wheelchair", "target_missing"),
            ("", "wheelchair", "missing_text"),
            ("...Patient uses a wheelchair.", "wheelchair", "truncated_scope"),
            ("Patient uses a wheelchair...", "wheelchair", "truncated_scope"),
            ("Patient uses a wheelchair according to copied note.", "wheelchair", "possible_copy_forward"),
            ("Patient uses a manual wheelchair.", "wheelchair", "possible_nested_match"),
            ("Patient uses a wheelchair during trial.", "wheelchair", "multiple_event_cues"),
            ("Patient uses a wheelchair but stopped yesterday.", "wheelchair", "contrast_clause"),
        ]:
            with self.subTest(text=text):
                r = candidate(text, target)
                self.assertIn(reason, r["review_reasons"])
                self.assertEqual(r["use_evidence"], "withheld")

    def test_home_in_device_name_is_not_location(self):
        r = candidate("Home ventilator ordered.", "Home ventilator")
        self.assertEqual(r["setting"], "unspecified")

    def test_collapse_whitespace_only_for_matching(self):
        r = candidate("Patient uses a communication board at home.", "communication\nboard")
        self.assertEqual(r["use_evidence"], "explicit_wording_only")
        self.assertEqual(r["value"], "communication\nboard")

    def test_referral_only(self):
        r = candidate("PT eval for gait.", "PT eval for gait", category="referral")
        self.assertIn("referral_pattern", r["review_reasons"])
        self.assertEqual(r["candidate_event"], "evaluation")
        self.assertEqual(r["use_evidence"], "withheld")


class CsvTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.out = Path(self.folder.name) / "review.csv"
        self.source = Path(self.folder.name) / "sample.csv"

    def test_whole_example_exact_row_preservation(self):
        with EXAMPLE.open(encoding="utf-8", newline="") as stream:
            reader = csv.DictReader(stream)
            self.assertEqual(tuple(reader.fieldnames), INPUT)
            original = list(reader)
        self.assertEqual(process(EXAMPLE, self.out), len(original))
        with self.out.open(encoding="utf-8", newline="") as stream:
            reader = csv.DictReader(stream)
            self.assertEqual(tuple(reader.fieldnames), INPUT + OUTPUT)
            enriched = list(reader)
        self.assertEqual(len(enriched), 57)
        for before, after in zip(original, enriched):
            self.assertEqual(before, {field: after[field] for field in INPUT})
            self.assertEqual(after["review_required"], "yes")
            self.assertIn(after["use_evidence"], {"withheld", "explicit_wording_only"})
            json.loads(after["cue_evidence"])
        explicit = [row["patient_id"] for row in enriched if row["use_evidence"] == "explicit_wording_only"]
        self.assertCountEqual(explicit, ["SYN-008", "SYN-017", "SYN-026", "SYN-034",
                                         "SYN-037", "SYN-038", "SYN-041", "SYN-042",
                                         "SYN-042", "SYN-043"])

    def test_bom_and_unknown_columns(self):
        self.source.write_text(",".join(INPUT) + ",annotation\n" +
                               "," * len(INPUT) + "extra\n", encoding="utf-8-sig")
        self.assertEqual(process(self.source, self.out), 1)
        with self.out.open(encoding="utf-8", newline="") as stream:
            self.assertEqual(next(csv.DictReader(stream))["annotation"], "extra")

    def test_reject_coded_and_malformed_inputs(self):
        for data in ("patient_id,code\n", ",".join(INPUT) + ",value\n",
                     ",".join(INPUT + OUTPUT) + "\n", ",".join(INPUT) + "\nshort,row\n"):
            self.source.write_text(data, encoding="utf-8")
            with self.assertRaises(ValueError):
                process(self.source, self.out)
            self.assertFalse(self.out.exists())

    def test_existing_output_protected(self):
        self.out.write_text("unchanged", encoding="utf-8")
        with self.assertRaises(FileExistsError):
            process(EXAMPLE, self.out)
        self.assertEqual(self.out.read_text(encoding="utf-8"), "unchanged")


if __name__ == "__main__":
    unittest.main()
