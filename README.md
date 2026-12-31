# Medical Device RWE

**[Open the Medical Device RWE website](https://boycelab.github.io/Medical-Device-RWE/)** · [Compare device events](https://boycelab.github.io/Medical-Device-RWE/#crosswalk) · [Try the training lab](https://boycelab.github.io/Medical-Device-RWE/#training)

**Medical device informatics and real-world evidence** is a field guide for clinicians, informaticians, registry teams, analysts and educators.

A physical therapy visit, a wheelchair evaluation, an order, a paid claim, a signed delivery and a report of home use can describe the same person. Each answers a different research question. The guide follows those distinctions across clinical, supplier, payer, school, participant and device records.

**[Download the offline guide](https://github.com/BoyceLab/Medical-Device-RWE/raw/refs/heads/main/index.html)** and open the saved HTML file in a browser. If GitHub displays the source, open [index.html](index.html) and choose **Download raw file**. All exercises, illustrations, references and 19 downloadable files are embedded. External references need internet access.

## Start with a research question

| Question | First place to look | What to check next |
| --- | --- | --- |
| Was a person assessed for a power chair? | Seating evaluation and therapy documentation | Distinguish a generic PT visit from device-specific evaluation and training. |
| Did they receive the requested chair? | Item-level supplier handoff and recipient | Separate the base chair from a cushion, loaner, rental, repair or replacement. |
| Does a child use an AAC device at home? | Child or caregiver report with setting and dates | School use, access at home, ownership and communication method are separate facts. |
| Is an implanted system still operating? | Implant log, operative report, programming and device checks | Track activation, retained leads, replacements, removals and gaps by component. |
| Is a device absent from the EHR? | Source inventory, permissions, export manifest and transformation rules | Determine whether a supplier, school, app, bedside gateway or archive holds the missing record. |

## Research guide

The December 2026 edition has 146 searchable entries. Each includes practical interpretation and links to supporting sources.

| Section | Entries | Editable source |
| --- | ---: | --- |
| Where to look | 13 | [Clinical, external, payer and system records](data/sources.json) |
| Device field guide | 25 | [Pediatric and adult considerations by device family](data/devices.json) |
| Codes and identifiers | 33 | [US coding examples, modifiers, product and vocabulary lookups](data/codes.json) |
| Standards | 26 | [HL7 v2, CDA, FHIR R4/R5, USCDI, US Core, IHE, IEEE, DICOM, OMOP, CDISC and Phenopackets](data/standards.json) |
| RWE methods | 15 | [Design, evidence definitions, access, bias, validation and clinical NLP](data/methods.json) |
| Research resources | 34 | [Data sets, registries, product and safety resources, studies and tools](data/resources.json) |

Start with the [16-event crosswalk](data/crosswalk.json) or the interactive overview. Use the search icon to search across sections. Individual sections support filtering, expandable entries, source links and CSV export. Copying a link from the offline file creates a local path. To share the offline guide, send the complete HTML file.

## Training

All clinical examples and exercise data are synthetic. The exercises are independent cases.

- **Cohort lab.** Start with [12 signed wheelchair orders](examples/events.csv). Change data availability and follow-up. At day 90, the EHR alone documents three people using the new chair. With all sources, seven have evidence of use and seven have a receipt. Those groups include different people.
- **Note extraction.** Practice with [15 synthetic note examples](data/notes.json). Compare event cues, negative statements, timing, other family members and implicit references. The browser demonstration uses a small independent dictionary.
- **Registry Forge extension.** The [Python utility](tools/enrich_forge.py) adds review cues to the original text-candidate CSV from [Registry Forge](https://github.com/ALSTDI/RegistryForgeALS). Read the [input contract and limitations](tools/README.md). It leaves every match for review. The upstream project is unchanged.
- **FHIR to OMOP.** Inspect [R4 wheelchair](examples/fhir-r4-wheelchair.json) and [R5 AAC](examples/fhir-r5-aac.json) examples, a [mapping worksheet](examples/omop54-mapping.csv) and [answer key](examples/README.md). Resource references and dates were checked. These are base examples without formal profile validation. The worksheet requires local terminology and transformation decisions.
- **Vendor review.** Identify six data quality issues in an invented therapy extract. Generate an editable follow-up request. The app sends no messages.
- **Validation and knowledge check.** Calculate classification metrics, track unresolved cases and complete a 12-question self-assessment with explanations.

Use the [one-hour instructor guide](examples/teaching.md), [four-week site pilot](examples/pilot-plan.md), [draft participant question bank](examples/question-bank.csv), [chart review form](examples/chart-review.csv), [vendor request](examples/vendor-request.csv) and [source inventory](examples/source-inventory.csv). The prompts have not been validated as a questionnaire.

## Reproduce and maintain

Use Python 3.9 or later. The build, cohort runner, enrichment script and core tests use the standard library. Run these commands from the repository root.

```sh
python3 build.py
python3 -B -m unittest discover -s tests -v
python3 tools/cohort.py --window 90
python3 tools/cohort.py --window 90 --no-claims --no-supplier --no-report
python3 tools/enrich_forge.py examples/forge-candidates.csv forge-review.csv
```

Choose a new output filename for each enrichment run. The optional [browser check](tests/browser_check.py) uses Python Playwright and Chromium. Run `python3 -B tests/browser_check.py` with those installed. Set `CHROMIUM_PATH` to use an existing executable.

Edit the JSON in [data](data), the shell, JavaScript, SVG and CSS in [src](src), and the [exercise files](examples). Append new records to preserve positional entry links or update the references in data/crosswalk.json and src/app.js. Rebuild index.html and repeat the tests. The static entry point can be served from the repository root. No server, keys, cookies or analytics are needed.

## Scope, source review and privacy

This independent BoyceLab educational resource was drafted with AI assistance. It awaits subject-matter review. The links provide background and source specifications. The proposed evidence rules, examples and code lists have not been validated for clinical use, billing or regulatory submissions. Consult the original specifications, release dates, coding licenses, payer policies and local workflows. CPT is maintained and copyrighted by the American Medical Association. Inclusion implies no organizational endorsement or affiliation.

Use synthetic data in the browser. Search terms can appear in the URL. Keep identifiable records, device serial numbers, link keys, screenshots of charts and private excerpts out of this repository and issue reports. Any use of the scripts with real records requires a suitably authorized environment. To propose a correction, provide the section, title, source URL, effective version and proposed wording.
