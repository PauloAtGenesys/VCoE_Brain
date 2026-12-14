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
| CalculatorExport | features/SBX-002-calculator-export-user-analyses/qa/q1-main.js (no period x 4 switch combinations, 6 periods x 4 combinations, Clear, invalid range, Excel with and without period, sort, paging; per-calculator control from `qa/sql/ctl-pairs.sql` -> `evidence/qa/ctl-pairs.csv`, matrix `ctl-matrix.sql` -> `ctl-matrix.csv`) | SBX-002 | R1 (Times Used excludes Lead-generated / Automated analyses), BR1 to BR3; supersedes the numbers of SBX-001 q1 (20,899 / 2,156 are no longer valid) |
| CalculatorExport | features/SBX-002-calculator-export-user-analyses/qa/q3-export-empty.js, q9-recheck-p11.js (empty-period Excel with fast toast capture; both switches on re-read) | SBX-002 | R1 Excel empty result |
| CalculatorExport | features/SBX-002-calculator-export-user-analyses/qa/q7-timing-sql.js and q8-timing-ui.js (table and Excel timing: old vs new SQL in the SQL Sandbox, v27 on the screen) | SBX-002 | non-functional (timing) |
| CalculatorExport | features/SBX-002-calculator-export-user-analyses/qa/q4-extra.js, q5-anon.js, q6-layout.js, q2-servicecenter.js (copies of the SBX-001 scripts, run on v27) | SBX-002 | DEF-01 boundary, roles, layout, no new errors |

Notes: expected numbers depend on Dev data (3145 analyses on 2026-12-11); re-run `qa/qa-control.sql` in the SQL Sandbox (`node tools/browser/sqlrun.js 568 ...`) first and update the table in `qa/q1-main.js` if the data changed. Outputs go to `evidence/qa/` (`results.jsonl`); set `QA_OUT=../evidence/<folder>` to write a run elsewhere (run 2 on v24 used `evidence/qa-run2/`). Last full run: v24, 2026-12-11 (q1 harness cases E5 to E7 and X5 are covered by q3 and q4; use those two for the verdict). Deploy marker for v24: `period-clear` in `scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js`.

SBX-002 (v27, 2026-12-14): the Dev numbers changed with the new rule (no period, switches off 65 / 11,399; active 57 / 8,813; Salesforce 54 / 1,629; both 47 / 1,024). The SBX-001 table above lists the old baseline: use the SBX-002 `q1-main.js` numbers from now on; periods before the automation started (before about Sep 2025) are unchanged. Dev data is live: re-run `qa/sql/ctl-matrix.sql` and `ctl-pairs.sql` in the SQL Sandbox first (about 1 minute each) and refresh `evidence/qa/ctl-*.csv` plus the `P` table in `q1-main.js` if they differ. There is no script marker for v27: detect it by the numbers.
