# SBX-003 — QA report (smoke, Dev v28)
Run: 2026-12-15, `qa/smoke.js`, one login, sequential (no parallel runs). Raw: `qa/evidence/results.json`; screenshots and the Excel in `qa/evidence/` (Excel has no e-mails; `evidence/private` unused).

## Result: smoke PASS (9/9 steps), 0 defects

| TC | Result | Observed |
|---|---|---|
| TC-01 default | PASS | N 236, 54 rows, 1,629, switches SF on / Active off |
| TC-02 both off | PASS | N 1,862, 65 rows, 11,399 |
| TC-03 Only active | PASS | N 1,251 (57 rows, 8,813) |
| TC-04 Sep 2025 | PASS | N 131, 29 rows, 1,282 |
| TC-05 Sep 2025 + SF | PASS | N 0, 0 rows, message shown |
| TC-06 invalid range | PASS | Valid 09-02..09-30 gave N 92; then To 09-01: N 92 and table unchanged, "From date must not be after To date." |
| TC-07 Excel | PASS | 43 rows, all 37, `Analyses In Period` is the last (10th) header; screen SF on same period: 37 |
| TC-08 layout 1280 and 375 | PASS | Line "Analyses in period: 236" under the note, number bold, space after colon (screenshot), note margin 0 and line margin-bottom 16 px, `role=status`, `aria-live=polite`, no inline style, no horizontal scroll, 0 console errors; matches preview g1 and g4 |

## Acceptance criteria
| AC / BR | Status | Evidence |
|---|---|---|
| R1 period chosen / no period | PASS | TC-01, 02, 04 |
| R1 same rules as Times Used (SBX-002) | PASS (indirect) | N values equal the independent count from the design |
| R1 follows the filter | PASS | N changes with each switch and date step in the same run |
| R1 invalid period | PASS | TC-06 |
| R1 Excel | PASS | TC-07 |
| R1 empty period (screen) | PASS | TC-05 |
| R1 empty period (export: no file) | NOT RUN | TC-12 |
| BR1 to BR3 | PASS for the numbers above | TC-01 to 07 |

## Notes
- Excel header is shown as `Analyses In Period` (the Excel node spaces every attribute name, as in `Calculator Is Vertical`); spec says column `AnalysesInPeriod`. Consistent with the other columns, not a defect; the spec wording could say "column Analyses In Period". Cell values are the string "37" in my reader (shared string vs number not checked, TC-12).
- Two harness slips fixed during the run, not product defects: TC-06 first compared with the wrong baseline (From 09-02 is itself a valid period), and the first header check expected the unspaced name.
- The gap number to colon measured 0 only because the range rect includes the trailing space; the screenshot shows the space.

## NOT run
TC-09 to TC-13 (Clear, From-only, sort/page 2, Excel with no period and cell type, one-day empty export, SBX-001/002 regression `q1-main` etc.; q1-main numbers 54/2156 are superseded). No Service Center log check, no keyboard/screen-reader test, no Pre-prod/Prod reads. Manual script for the developer: look at the line at 375 px on a real phone and open the downloaded Excel once in Excel (column width, number format).

## Exit assessment
Smoke passed; ready for the extra cases and regression before "Done".

## Observed conventions
none new
