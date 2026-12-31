# Synthetic device records for FHIR and OMOP training

All people, devices, dates, statements and identifiers in this folder are fictional. The two JSON files are separate FHIR collection Bundles. They illustrate base resource shapes and intentionally use human-readable concepts. The example.org addresses are inert identifiers. There is no patient endpoint to contact.

## Adult wheelchair case in FHIR R4

Open [fhir-r4-wheelchair.json](fhir-r4-wheelchair.json) and identify the first date supported by each source.

| Question | Evidence | Interpretation |
| --- | --- | --- |
| When was the person referred? | ServiceRequest.authoredOn, March 20 | An evaluation was requested. |
| When was a chair tried? | Procedure.performedDateTime and note, April 2 | The clinic supplied the trial chair for the assessment. |
| When was a power chair ordered? | DeviceRequest.authoredOn, April 4 | The order identifies a type of chair. |
| When was supply recorded? | SupplyDelivery.occurrenceDateTime, May 9 | The record references a patient and a unit. The recipient remains unspecified. |
| When did the patient first use that unit at home? | DeviceUseStatement.timingPeriod.start and note, May 11 | The patient reported this start on May 16. Frequency and duration remain unknown. |

The supply and use records reference the same unit. The order and supply record lack a direct link. The 35 days between order and recorded supply describe a **candidate** delay until the supplier confirms they refer to the same order. R4 SupplyDelivery.basedOn targets SupplyRequest. Do not put DeviceRequest in that field.

## Pediatric communication case in FHIR R5

Open [fhir-r5-aac.json](fhir-r5-aac.json). A child receives temporary access to an augmentative and alternative communication (AAC) device. The parent collects it on September 10, two days after preparation. On September 17 the parent reports classroom use on September 16, denies use at home and reports that a permanent unit is pending.

For a classroom-use outcome, the first evidenced date in this extract is September 16. For a home-use outcome, retain a negative assertion with the report date and informant. For access to a permanent unit, fulfillment remains unknown. Treat these as separate outcomes for the same child. The loan program asset identifier cannot establish a product UDI.

## Map the evidence to OMOP CDM 5.4

[omop54-mapping.csv](omop54-mapping.csv) is a review worksheet. Each row represents a candidate fact. Empty target columns mean this exercise retains that evidence in staging or an accompanying study table. The file includes multiple interpretations of the same resource when a single clinical statement contains several facts. It cannot be loaded directly into OMOP.

1. Resolve the source resource and inspect its status, subject, timing and links. Read references relative to the FHIR base in each entry’s fullUrl. Use one release at a time.
2. Choose the study definition before counting. A prescription, supply record and report of use may all concern the same unit. Document whether the local transformation keeps each event or consolidates them. Make the original events traceable in either case.
3. Use your vocabulary release to resolve the standard concept, domain and provenance concept. For a device record, provide device_exposure_id, person_id, device_concept_id, device_exposure_start_date and device_type_concept_id. Record the source resource, event stage, setting, informant, certainty and linkage decision in an accompanying study table keyed to the mapped event. These last attributes are local additions.
4. Review duplicate units, missing dates, negative assertions and unresolved references. Withhold any unsupported product, period or context. The examples include no patient-level UDI, vocabulary IDs or validated billing code mappings.
5. Compare the answers obtained from prescription, supply and use definitions. A definition requiring home use will return one person in these two synthetic cases. Requiring a machine-generated usage log will leave both cases unclassified.

The examples have been checked for JSON structure, internal references and worksheet concordance. A receiving system may impose additional rules. Validate against the intended release, implementation guide and local profile before adapting them for exchange.

## Specifications

- [HL7 FHIR R4 SupplyDelivery](https://hl7.org/fhir/R4/supplydelivery.html) and [DeviceUseStatement](https://hl7.org/fhir/R4/deviceusestatement.html)
- [HL7 FHIR R5 DeviceDispense](https://hl7.org/fhir/R5/devicedispense.html) and [DeviceUsage](https://hl7.org/fhir/R5/deviceusage.html)
- [OHDSI OMOP CDM 5.4 field conventions](https://ohdsi.github.io/CommonDataModel/cdm54.html)
- [HL7 Vulcan FHIR to OMOP implementation guide](https://hl7.org/fhir/uv/omop/en/index.html)
