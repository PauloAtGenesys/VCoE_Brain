# SBX-003 CalculatorExport, Analyses in period — Test Plan

Spec: `01-spec.md` v0.2. Design: `02-design.md` section 15. Env: Dev (v28). Style: smoke-first (fast-flow rules); one login, one browser, results written as they happen.
Script: `qa/smoke.js` (helpers `qa/qa-lib.js`, `qa/xlsxread.py`, copied from SBX-001). Numbers come from `evidence/sql-final` and `evidence/impact/n3-independent`; Dev data is live, so a small difference is first re-checked in the SQL Sandbox.

## Traceability and cases
| TC | Covers | Case | Expected | Prio | Run |
|---|---|---|---|---|---|
| TC-01 | R1 no period, BR3 | Default load (SF on, Active off) | Line N 236, 54 rows, Times Used 1,629 | core | SMOKE |
| TC-02 | R1 no period, BR1/BR2 | Both switches off | N 1,862, 65 rows, 11,399 | core | SMOKE |
| TC-03 | A3, BR3 | Only active on, SF off | N 1,251 | core | SMOKE |
| TC-04 | R1 period, BR1 | Sep 2025, switches off | N 131, 29 rows, 1,282 | core | SMOKE |
| TC-05 | R1 empty period | Sep 2025 + SF on | N 0, "No results for the selected period." | core | SMOKE |
| TC-06 | R1 invalid period | From after To | N and table keep the last applied state, inline message | core | SMOKE |
| TC-07 | R1 Excel, BR3 | Export with To = 2023-12-31 | 43 rows, every row 37, column last; screen SF on = 37 | core | SMOKE |
| TC-08 | Layout (preview g1/g4, F3/F5) | Line under ExportNote at 1280 and 375 px, space after colon, margin, no inline style, no console errors | As preview | core | SMOKE |
| TC-09 | R1 follows filter | Clear returns to 236 | 236 | extra | not run |
| TC-10 | R1 period | From only 2025-09-01 | 22 (SF on), 331 (both off) | extra | not run |
| TC-11 | R1 | Sort and page 2 keep N | N constant | extra | not run |
| TC-12 | R1 Excel | Excel without period (236, 54 rows); number type not text; one-day 2026-12-09 gives no file | as design | extra | not run |
| TC-13 | Regression | Earlier SBX-001/002 scenarios (q1-main etc., numbers 54/1,629) | pass | extra | not run |
| TC-14 | a11y | `role=status` announced | present | extra | attribute only checked (TC-08) |

Exit for the smoke: TC-01 to TC-08 pass. Extras before "Done".
