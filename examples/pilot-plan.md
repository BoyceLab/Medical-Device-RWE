# A four-week medical device evidence pilot

Use synthetic examples for planning. Work with approved local teams for any source-record review. This is a planning outline. Adapt the population, thresholds, required reviews and deliverables to the study.

## Week 1. Define the question

Choose one device family, one unit of analysis and one event. Invite the people using the device, the service team and the data custodian to define what counts. Set a date range, valid evidence hierarchy and rules for conflicting statements. Complete phenotype-specification.csv and agree on the minimum precision, sensitivity, coverage and linkage quality required by the intended analysis.

**Worked question.** Among first signed orders for a new power wheelchair, what fraction have a documented handoff of the base chair by day 90? Which users report using it at home? Analyze use as a separate outcome. Record denials, death, follow-up outside the service, accessory-only claims, repairs and unresolved orders. Avoid assuming that the person was a new wheelchair user.

## Week 2. Inventory sources

Use source-inventory.csv with the care team, supplier, health information management, research warehouse and benefits team. Identify which fields can be shared, period and population covered, extract cost, legal authority, local linkage approach and who can reopen a chart. Request de-identified test formats or mock rows with vendor-request.csv. Trace a completed delivery, a cancellation, a school loaner, a repair and a claim reversal from source to extract.

Record the number of eligible orders at the source, exported, parsed, mapped, linked, matched to a device and confirmed by a reviewer. Keep person counts separate. Compare by year, site, age and funding. Ask the site to investigate the first unexpected drop.

## Week 3. Validate events

Sample eligible records with and without algorithm hits, including notes with no keywords. Cover different sites, age groups and years. Select sample sizes based on target precision and event rarity. Record selection probabilities. Have reviewers independently classify evidence and timing in chart-review.csv. Resolve disagreements and retain insufficient evidence. Ask a separate reviewer to check cases where the algorithm and final labels disagree.

A user may have an old chair at home, a trial at school and a new chair on order. Link by unit or episode only when supported. Treat reports of use, absence of use and unclear use at distinct dates or locations as separate assertions. Keep identifiable text and serials in an authorized environment.

## Week 4. Decide what can be estimated

Report denominators, missingness, unresolved events, linkage performance and validation with uncertainty. Compare results for the EHR alone, EHR plus payer, EHR plus supplier and all authorized sources. Repeat using signed handoff versus direct receipt report. Assess informative follow-up, unequal access, clustering, replacements and competing events. Include those still waiting.

- If the planned endpoint is sufficiently supported, freeze versions, logic, linkage rules and validation results.
- If a missing source explains major gaps, request a targeted correction and repeat the affected checks.
- If only orders are observed, report documented requests. Do not describe a delivery rate or use rate.

## Release checklist

- Data steward has confirmed use, retention, linkage, release terms and the disposition of local linkage keys.
- Analysts have supplied definitions, dated code lists, provenance, transformation history, tests, data flow and analysis plan.
- Clinical and participant reviewers have checked the meaning of each endpoint, age-specific issues and the handling of nonuse.
- Disclosure review covers small cells, rare products, dates, excerpts, image labels, locations and identifiers.
- Reports label synthetic exercises, uncertainty and remaining coverage limits. Revalidation is scheduled when the source or workflow changes.
