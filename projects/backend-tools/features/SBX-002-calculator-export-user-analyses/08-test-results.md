# SBX-002 — Test results (smoke-first, CalculatorExport v27, Dev, 2026-12-14)

Method (fast flow, agreed with the developer): the full QA run was stopped as too slow; instead a 4-case smoke on the real screen, with the numbers fixed beforehand by the SQL evidence (`evidence/impact`, `evidence/sql-real`). Script: `qa/smoke.js` (reuses the SBX-001 helpers). Evidence: `evidence/smoke/` (`results.json`, `S2-export.png`, the downloaded Excel). The test plan `05-test-plan.md` was written before the run was stopped and is the reference for a fuller run if ever needed.

| Case | Expected (v26 -> v27) | Result |
|---|---|---|
| S1 no period, both switches off | 65 calculators, Times Used 20,899 -> **11,399** | **PASS** (65 / 11,399) |
| S2 Salesforce switch on, table and Excel | 54 / 2,156 -> **54 / 1,629** on both | **PASS** (table 54 / 1,629; Excel 54 rows / 1,629, downloaded) |
| S3 From 2025-09-01, switches off | 56 / 11,651 -> **56 / 2,151** | **PASS** (56 / 2,151) |
| S4 2025-09-01..2025-09-30, switches off | 29 / 6,509 -> **29 / 1,282** | **PASS** (29 / 1,282) |

(My first S3 run failed because I had written the closed-period number for an open-ended period; the screen value 56 / 2,151 equals the pre-computed evidence. The expectation was corrected, S4 added, all four re-run: PASS.)

Acceptance criteria covered by the smoke: R1 lead-generated / automated excluded (S1, S3, S4: the totals drop as measured); same rule in the Excel (S2); period and Salesforce switch still apply on top (S2 to S4). Not covered on the real screen (synthetic proof only, Dev has none): mixed sessions, NULL status; and "analysis with no session counted" (959 such analyses in Dev are part of the 11,399).

Timings (single runs, not a benchmark): Excel generation 2.3 s to 2.4 s (v27). Page load 10.5 s to 17.6 s includes the cached login and reload of the harness, so it is not the table time. No "before" timing exists: the reviewer's MINOR performance comment stays a follow-up (merge the two `ExerciseData` scans if it grows).

Service Center (Dev) Errors, read-only, after the publish (19:44 UTC): no error from CalculatorExport except one "Invalid Login" at 20:02, most likely the anonymous-access check of the QA run that was stopped (not confirmed). The extract has user e-mails, so it is in `evidence/private/smoke/` (git-ignored).

Defects: none open. Not verified: other browsers, Prod ids of the two statuses (confirm when the deploy plan is prepared), the `Description` of the two new inputs (check in Studio).

## Manual test script (what automation did not cover, about 3 minutes)
1. Open the screen with both switches off: you should see 65 rows and a Times Used column that adds up to 11,399 (the biggest calculators drop the most).
2. Pick a calculator that you know is used by lead-generation and compare with the previous numbers: it must be lower.
3. Click Export with the Salesforce switch ignored (the export always uses Salesforce-linked usage): open the Excel, 54 rows.
