FEATURE: SBX-002 — CalculatorExport counts only analyses created by users (Backend Tools, no Aha! card)
STATUS: Done in Dev — ready for deploy

SUMMARY
In the CalculatorExport screen and Excel, "Times Used" no longer counts benefit analyses created by the automation: an analysis is left out when all its exercise sessions are Lead-generated or Automated. Published in Dev as CalculatorExport v27 (v26 was the dependency-only publish).

BUSINESS VALUE
Times Used shows real user usage of each calculator instead of usage inflated by automation (lead generation).

WHAT CHANGED
- CalculatorExport — the two Advanced SQL statements (screen table and Excel export) exclude analyses whose sessions are all Lead-generated or Automated; two typed SQL inputs bound to the static records; new producer references to ExerciseSession and ExerciseStatus (CVP_ValueProposition_CS).

BEFORE / AFTER (Dev data of 2026-12-14)
- Table, no period, switches off: 65 calculators, Times Used 20,899 -> 11,399 (-45%, 602 analyses left out).
- Excel (Salesforce-linked): 54 calculators, 2,156 -> 1,629 (-24%, 28 analyses). Lead-generated analyses are never Salesforce-linked.
- Period filter (SBX-001) and switches still apply on top.

TEST RESULTS
- Smoke on v27: 4 of 4 PASS (no period 11,399; Salesforce table and Excel 54 / 1,629; From 2025-09-01 56 / 2,151; Sep 2025 29 / 1,282).
- Mixed-session and NULL-status cases: proven with synthetic data only (Dev has none).

REVIEW
os-reviewer: APPROVED WITH COMMENTS (2026-12-14); accepted: MINOR performance (new scan of ExerciseData next to the existing one), INFO items.

DEPLOYMENT NOTES
Backend Tools application. The producer CVP_ValueProposition_CS must be in the target environment at the version that contains ExerciseStatus (it already does in Dev). Confirm the ids of LeadGenerated (10) and Automated (11) in Prod when the plan is prepared: the SQL uses the static records, not the ids.

RISKS & FOLLOW-UPS
- Performance: merge the two ExerciseData scans if the table grows; no before/after timing was taken.
- Not verified: other browsers; the Description of the two new inputs.
- Known, out of scope: no server-side role check on the data action; unused structure CalculatorDataStructure.
