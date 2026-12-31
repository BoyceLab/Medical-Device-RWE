# Teaching session · 60 minutes

Use only the synthetic content in the site. Pair an analyst with a clinician or registry designer. Switch roles midway. The instructor can open the same HTML offline.

| Minutes | Exercise | What the pair hands in |
| --- | --- | --- |
| 0–8 | In Overview, compare the wheelchair, AAC and implant timelines. | A one-sentence definition of access, receipt and use for each setting. |
| 8–18 | Open Training, Cohort lab. Compare all sources with EHR only at 90 days, then change to 30 days. Inspect SIM-04, SIM-07, SIM-09 and SIM-12. | A table of denominators and a brief explanation for differences. |
| 18–30 | Use Note extraction. Review a family member, a negated statement, a loaner, a PEG ambiguity and an implicit reference. | A proposed label, evidence span and unresolved question for each. |
| 30–40 | Compare FHIR R4 and R5 in FHIR to OMOP. Trace an order through the corresponding source and study table. | The date field and inference supported for three separate events. |
| 40–48 | Run the Vendor file review. Select only the issues that would prevent measuring daily minutes. | A follow-up request with specific corrections and a reason for each. |
| 48–55 | In Validation, change missed positives from 10 to 20. Explain what happens to sensitivity and precision. | A one-paragraph validation plan including unflagged cases and a second site. |
| 55–60 | Use the Knowledge check to review one topic together. Complete remaining questions individually. | One definition or workflow to change in a future study. |

## Instructor notes

The all-source 90-day example contains 12 orders, 5 people with a paid base claim, 7 with a documented receipt and 7 with documented use. The latter two sets differ. The EHR alone contains 1 receipt and 3 documented uses. SIM-04 explicitly reports nonuse. SIM-07 used equipment obtained outside the original payer path. SIM-09 returned the item. SIM-12 has repeated rental billing. Do not sum the four event counts.

In the R4 example, home use reported on May 16 began on May 11. R5 school use on September 16 does not imply home use or acquisition of the permanent unit. The vendor file contains a repeated row, an assignment conflict, missing units, a sync event, excessive minutes and a missing UTC offset. At 32 true positives and 8 false positives, precision remains 80% when false negatives rise from 10 to 20. Sensitivity falls from 76.2% to 61.5%.

Give one point for each of five criteria. The learner distinguishes item and service, uses the correct time, states the evidence source, retains uncertainty and proposes an independent validation step. If the case is ambiguous, a supported decision to leave it unresolved earns full credit.
