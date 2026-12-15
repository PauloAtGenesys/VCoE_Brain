# Backend Tools — Regression index (moved from Sandbox Paulo, 2026-12-14)

When a feature touches a module, re-run that module's scenarios (one login, one browser; run from the repo root, session cached by `node tools/browser/reactive-login.js https://gcsi-dev.outsystemsenterprise.com/CalculatorExport/`).

| Module | Scenario | Feature | Covers |
|---|---|---|---|
| CalculatorExport | features/SBX-001-calculator-export-date-filter/visual-scenario.json (`os-visual-check`, deploy marker + landing, console errors) | SBX-001 | R1 default state, deploy check |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q1-main.js (baseline numbers 54/2156, 65/20899, 57/18270, 47/1550; periods vs `qa/qa-control.sql`; Clear; invalid range; exports; sort; pagination; a11y; responsive) | SBX-001 | R1 all scenarios, BR1 to BR3 |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q3-export-empty.js (empty-period export: Info toast, no file) | SBX-001 | R1 empty result (export) |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q4-extra.js (year 9999 boundary, Tab order, keyboard entry) | SBX-001 | boundary (DEF-01), a11y |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q5-anon.js (no session: no data) | SBX-001 | roles unchanged |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q2-servicecenter.js (read-only Service Center Errors) | SBX-001 | no new errors |
| CalculatorExport | features/SBX-001-calculator-export-date-filter/qa/q6-layout.js (1280 and 375 px: label/input/Clear alignment, message once, content shift when the invalid message appears, label click focus, no `.form` ancestor, live CSS rules) | SBX-001 | DEF-02 layout, DEF-03 shift |
| CalculatorExport | features/SBX-003-calculator-export-analyses-in-period/qa/smoke.js (N on screen: default 236, switches off 1,862, Only active 1,251, Sep 2025 131 / 0 with empty message, invalid range keeps N; Excel To 2023-12-31: 43 rows, N 37 in the last column; layout at 1280 and 375 px, console errors; needs `qa-lib.js` and `xlsxread.py` in the same folder) | SBX-003 | R1 Analyses in period (screen and Excel); numbers depend on live Dev data, check with the SQL Sandbox first (`evidence/sql-final`) |

Notes: expected numbers depend on Dev data (3145 analyses on 2026-12-11); re-run `qa/qa-control.sql` in the SQL Sandbox (`node tools/browser/sqlrun.js 568 ...`) first and update the table in `qa/q1-main.js` if the data changed. Outputs go to `evidence/qa/` (`results.jsonl`); set `QA_OUT=../evidence/<folder>` to write a run elsewhere (run 2 on v24 used `evidence/qa-run2/`). Last full run: v24, 2026-12-11 (q1 harness cases E5 to E7 and X5 are covered by q3 and q4; use those two for the verdict). Deploy marker for v24: `period-clear` in `scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js`.
