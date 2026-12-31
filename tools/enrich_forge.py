#!/usr/bin/env python3
"""Add review cues to Registry Forge device_extractions.csv. English, research training only."""

import argparse
import csv
import json
import os
import re
from pathlib import Path

INPUT = (
    "patient_id", "source_kind", "source_id", "document_date", "pattern", "category",
    "value", "context_hint", "snippet", "char_offset", "description", "review_status",
)
OUTPUT = (
    "candidate_event", "subject", "setting", "temporality", "assertion",
    "cue_evidence", "review_reasons", "use_evidence", "review_required",
)

# Cues are labels for a reviewer. Actions have no precedence by apparent "strength".
EVENTS = {
    "evaluation": r"eval(?:uation|uated)?|assess(?:ment|ed)?|consult(?:ation)?|referral",
    "trial": r"trial(?:s|ed|ing)?|tried|testing|demo(?:nstrat(?:ed|ion))?",
    "recommendation": r"recommend(?:ed|s|ation)?|suggest(?:ed|s)?|candidate for",
    "order": r"order(?:ed|s)?|prescri(?:ption|be[ds]?)|requested|request",
    "authorization": r"authori[sz](?:ation|ed)|approved|insurance denial|denied by insurance",
    "delivery_pending": r"awaiting delivery|pending delivery|delivery pending|on backorder",
    "shipment": r"shipped|in transit|mailed",
    "handoff": r"received|delivered|dispensed|picked up by (?:the )?patient",
    "possession": r"owns?|has access to|available to|has (?:a|an|the|their|his|her)",
    "fitting": r"fit(?:ted|ting)|adjusted",
    "training": r"training|trained|educated|taught|instructed|reviewed",
    "placement": r"implanted|inserted|placed|implantation|insertion",
    "presence": r"in place|in situ",
    "activation": r"activated|programmed|switched on",
    "repair": r"repair(?:ed)?|broken|malfunction(?:ing)?|replaced",
    "cessation": r"stopped|discontinued|no longer|ceased|quit",
    "return": r"returned|picked up by (?:the )?supplier|sent back",
    "removal": r"removed|explanted|explantation",
    "use_language": r"uses?|using|used|wears?|wearing|wore|utili[sz](?:es|ing|ed)",
}
SETTINGS = {
    "home": r"at home|to (?:the )?home|in (?:the |their |his |her )?home|home setting",
    "school": r"at school|in (?:the )?(?:school|classroom)|school only|school-based",
    "inpatient": r"inpatient|on (?:the )?ward|in (?:the )?(?:hospital|ICU|NICU|PICU)",
    "clinic": r"clinic|outpatient|in therapy|during (?:PT|OT|SLP)",
    "community": r"in (?:the )?community|on outings|at work",
}
TIME = {
    "future": r"will|shall|going to|plan(?:s|ned|ning)?|scheduled|pending|awaiting|tomorrow|next \w+|expects? to|to be",
    "past": r"previously|formerly|prior|history of|historical(?:ly)?|last \w+|ago|yesterday|used to|in the past|once used",
    "current_wording": r"currently|now|today|daily|every (?:day|morning|night)|nightly|still|continues to",
    "date_mentioned": r"\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}(?:[-/]\d{2,4})?|(?:19|20)\d{2}",
}
CONTEXT = {
    "negation": r"no(?! longer)|never|not|none|without|denies|denied(?! by insurance)|declined|refused|cancel(?:l)?ed|cannot|can't|isn't|doesn't|didn't|won't|hasn't|has not",
    "uncertain": r"if|may|might|possibly|possible|uncertain|unclear|should|consider(?:ed|ing)?|could|would|likely|perhaps|unsure|unknown|whether|potential|needs?|wants?|eligible|discuss(?:ed|ion)?",
    "family": r"mom|dad|mother|father|parent|sibling|sister|brother|aunt|uncle|spouse|wife|husband|grandparent|grandmother|grandfather|son|daughter|family|caregiver",
    "patient": r"patient(?! lift)|child|participant|infant|adolescent|newborn",
    "report": r"reports?|reported|states?|says?|per (?:the )?(?:family|parent|caregiver|mother|father)",
    "template": r"copied|carry forward|carried forward|template|per old note|prior note|older record",
    "temporary": r"loaner|borrowed|loaned|rental|rented",
}
# Backstop only. An unlisted device can also share the text with the target.
OTHER_DEVICE = re.compile(
    r"\b(?:wheel\s*chair|w/c|PWC|transport chair|walker|rollator|cane|crutches|stander|"
    r"(?:patient|ceiling|hoyer) lift|shower chair|commode|hospital bed|mattress|"
    r"AAC|SGD|speech[- ]generating device|communication board|Tobii|TouchChat|"
    r"CPAP|BiPAP|BPAP|NIV|ventilator|cough assist|suction|oxygen|"
    r"PEG|G[- ]?tube|feeding tube|pump|CGM|pacemaker|stimulator|implant|VNS|brace|orthosis)\b", re.I)
BOUNDARY = re.compile(r"[.;!?\n]|\b(?:but|however|whereas)\b", re.I)
AMBIGUOUS = re.compile(r"(?:PEG|RIG|PRG|PRC|LOX|AAC|MI-E|Trilogy|Astral|Vivo|Luisa|Kangaroo|eye[- ](?:gaze|tracking)|w/c|PWC)", re.I)
COMPONENT = re.compile(r"\s+(?:blade|mask|cushion|accessor\w*|mount|battery|attachment|strap|seat|headrest|charger|supplies|part|cover|bag|tubing|filter|circuit)\b", re.I)
# Only a small, directly linked phrase can receive the explicit wording flag.
DIRECT = re.compile(
    r"\b(?:patient|child|participant|infant|adolescent|newborn)\s+"
    r"(?:(?:now|currently|still|also|regularly|routinely|usually)\s+)?"
    r"(?:uses|wears|is (?:using|wearing))\s+(?:(?:a|an|the|his|her|their)\s+)?"
    r"(?:(?:new|manual|electric|power|motorized|portable)\s+)?$", re.I)


def enrich(row):
    """Return one input row plus non-adjudicated cue fields. Never creates an event date."""
    reasons, cues = [], {}

    def result(event="unresolved", subject="unknown", setting="unspecified",
               time="unspecified", assertion="unresolved", explicit=False):
        added = (event, subject, setting, time, assertion, json.dumps(cues, ensure_ascii=False),
                 "|".join(dict.fromkeys(reasons)) or "check_full_document",
                 "explicit_wording_only" if explicit else "withheld", "yes")
        return {**row, **dict(zip(OUTPUT, added))}

    snippet = re.sub(r"\s+", " ", row["snippet"]).strip()
    value = re.sub(r"\s+", " ", row["value"]).strip()
    # char_offset indexes the original document, not this whitespace-collapsed window.
    if not value or not snippet:
        reasons.append("missing_text")
        return result()
    matches = list(re.finditer(r"(?<!\w)" + re.escape(value) + r"(?!\w)", snippet, re.I))
    if len(matches) != 1:
        reasons.append("repeated_target" if matches else "target_missing")
        return result()
    a, b = matches[0].span()
    if BOUNDARY.search(snippet[a:b]):
        reasons.append("target_crosses_boundary")
        return result()
    start = max((m.end() for m in BOUNDARY.finditer(snippet[:a])), default=0)
    end = BOUNDARY.search(snippet, b)
    stop = end.start() if end else len(snippet)
    scope = snippet[start:stop]
    before, after = snippet[start:a], snippet[b:stop]
    cues["target_span"] = [a, b]
    cues["scope_span"] = [start, stop]
    if (snippet.startswith("...") and start <= 3) or (snippet.endswith("...") and stop >= len(snippet)-3):
        reasons.append("truncated_scope")
    if (end and end.group() == "?") or re.search(r"\b(?:does|did|is|are|can) (?:the )?(?:patient|child)\b", before, re.I):
        reasons.append("question")
    if OTHER_DEVICE.search(before + " " + after):
        reasons.append("multiple_device_terms")
    if AMBIGUOUS.fullmatch(value):
        reasons.append("ambiguous_term")
    if COMPONENT.match(after):
        reasons.append("component_reference")
    if row["pattern"] == "wheelchair_general" and re.search(
            r"\b(?:manual|power|electric|motorized)\s+$", before, re.I):
        reasons.append("possible_nested_match")
    if row["category"] == "referral":
        reasons.append("referral_pattern")
    if re.search(r"\b(?:but|whereas|however)\b", snippet, re.I) or re.search(r",\s*(?:no|not|except|unless)\b", scope, re.I):
        reasons.append("contrast_clause")

    def detect(patterns):
        found = []
        for label, pattern in patterns.items():
            match = re.search(r"\b(?:" + pattern + r")\b", scope, re.I)
            if match:
                cues[label] = match.group()
                found.append(label)
        return found

    events, settings, times, context = map(detect, (EVENTS, SETTINGS, TIME, CONTEXT))
    hint = row["context_hint"].strip()
    if hint and hint != "unspecified":
        reasons.append("check_forge_hint")

    if "family" in context and "patient" in context:
        subject = "possible_proxy" if "report" in context else "mixed"
    elif "family" in context or hint == "family_history_possible":
        subject = "possible_other"
    elif "patient" in context:
        subject = "patient_cue"
    else:
        subject = "unknown"
    if subject != "patient_cue":
        reasons.append("verify_subject")
    if "template" in context:
        reasons.append("possible_copy_forward")
    if "temporary" in context:
        reasons.append("verify_temporary_access")
    if "report" in context:
        reasons.append("reported_statement")

    if "negation" in context or hint == "negated_possible":
        assertion = "possible_negation"
    elif "uncertain" in context or hint == "uncertain_possible" or "question" in reasons:
        assertion = "uncertain"
    else:
        assertion = "no_assertion_cue"
    if assertion != "no_assertion_cue":
        reasons.append(assertion)
    if hint == "historical_possible" and "past" not in times:
        times.append("past")

    def label(values):
        return values[0] if len(values) == 1 else ("mixed" if values else "unspecified")

    time, setting = label(times), label(settings)
    if time not in ("unspecified", "current_wording"):
        reasons.append("verify_time")
    if setting == "mixed":
        reasons.append("multiple_settings")
    if "multiple_device_terms" in reasons or "ambiguous_term" in reasons or "component_reference" in reasons:
        event = "unresolved"
    elif set(events) == {"cessation", "use_language"}:
        event = "cessation"
    elif len(events) > 1:
        reasons.append("multiple_event_cues")
        event = "mixed"
    elif not events:
        reasons.append("no_event_cue")
        event = "mention"
    else:
        event = events[0]
    if event == "use_language" and not DIRECT.search(before):
        reasons.append("indirect_use_language")
    if event == "use_language" and after.strip() and not re.match(
            r"\s+(?:in|at|on|during|for|regularly|now|nightly|daily|every|when)\b", after, re.I):
        reasons.append("check_following_words")
    return result(event, subject, setting, time, assertion,
                  explicit=event == "use_language" and not reasons)


def process(source, destination):
    """Keep source columns in input order. Refuse to overwrite existing output."""
    with Path(source).open("r", encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream, strict=True)
        fields = reader.fieldnames or []
        if len(fields) != len(set(fields)) or not set(INPUT) <= set(fields) or set(OUTPUT) & set(fields):
            raise ValueError("Expected Registry Forge device_extractions.csv with unique original headers")
        path = Path(destination)
        # Create owner-readable output on POSIX systems. Never replace input or an existing file.
        output = open(path, "x", encoding="utf-8", newline="",
                           opener=lambda name, flags: os.open(name, flags, 0o600))
        count = 0
        try:
            with output:
                writer = csv.DictWriter(output, fieldnames=fields + list(OUTPUT), lineterminator="\n")
                writer.writeheader()
                for row in reader:
                    if None in row or None in row.values():
                        raise ValueError(f"Malformed CSV record ending at line {reader.line_num}")
                    writer.writerow(enrich(row))
                    count += 1
        except BaseException:
            path.unlink(missing_ok=True)
            raise
        return count


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", help="Registry Forge device_extractions.csv")
    parser.add_argument("destination", help="New review CSV path")
    args = parser.parse_args()
    try:
        count = process(args.source, args.destination)
    except (OSError, ValueError, csv.Error) as exc:
        parser.exit(2, f"Could not prepare review CSV: {exc}\n")
    print(f"{count} candidate rows written. All require review.")


if __name__ == "__main__":
    main()
