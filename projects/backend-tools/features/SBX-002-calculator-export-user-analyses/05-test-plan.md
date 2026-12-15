# SBX-002 — CalculatorExport: Times Used counts only user analyses — Test Plan & Cases

Status: Final for execution | Author: os-qa-tester | Date: 2026-12-14
Based on: `01-spec.md` v0.2, `02-design.md` v0.1, `06-implementation.md`, `07-review.md` (APPROVED WITH COMMENTS; QA asks: time the table load and export before/after; mixed/NULL-status only synthetic)
Build under test: `CalculatorExport` **v27** (Dev). Results: `08-test-results.md`.

## 1. Scope & Strategy
- **Change under test:** two Advanced SQL statements (`GetCalculatorUsageList` for the table, `GetCalculatorData.SQL1` for the Excel) now skip analyses whose every linked exercise session is Lead-generated (10) or Automated (11). No UI change, no data change, no new roles.
- **Levels / types:** system test on the deployed Dev screen (Playwright, one cached login), data verification against an independent control query in the SQL Sandbox (SELECT only), Excel content checks, regression of SBX-001 (period filter, switches, Clear, invalid range, sort, paging, anonymous), non-functional timing, Service Center Errors (read only).
- **Deploy detection:** SQL-only change, so no script marker. v27 is detected by the numbers: no period, both switches off, 65 calculators / 11,399 Times Used (v26 shows 20,899). If the run shows 20,899, stop: wrong build.
- **Expected numbers** (Dev data of 2026-12-14, from the design evidence): see the matrix in `qa/q1-main.js`. They are cross-checked against a control query written by QA with a different formulation (`qa/sql/ctl-*.sql`: `EXCEPT` of analyses with an automation session and analyses with any other session; the developer used `GROUP BY ... HAVING MIN`). Dev data is live: a difference of a few units between runs is data drift, checked against the control run of the same day.
- **Test data:** existing Dev data only; nothing is created or changed. Mixed, NULL-status and no-session cases do **not exist** in Dev (`i2-profile`), so they are covered only by the developer's synthetic runs (text of the `AutomationOnly` block over VALUES rows, 15/15, `evidence/sql-final/syn-*.csv`) which QA re-runs unchanged and does not extend with data.
- **Timing (review finding 1):** (a) before: no timings exist in the SBX-001 results, and v26 is no longer served, so the **old SQL text is run in the SQL Sandbox** (old and new texts, alternating, same wrapper, same harness, N runs, click on Execute until the grid shows); (b) after: server time of the real data action on the screen and click-to-download of the Excel on v27, N runs, median. The sandbox delta is the before/after comparison; the screen numbers are the absolute figure on v27.
- **Entry:** v27 published in Dev, developer's session available, review APPROVED. **Exit:** every `core` case PASS, no BLOCKER/MAJOR open, no new Service Center errors.
- **Execution mode:** one login, one browser, sequential; timing runs never in parallel with other load. Case priority: `core` runs on every slice, `extra` in the full regression.

## 2. Traceability Matrix
| Spec item | Cases |
|---|---|
| R1-S1 Lead-generated or Automated analysis excluded (table) | TC-01, TC-02, TC-03, TC-10 |
| R1-S2 User analysis counted (other status or no status) | TC-04 (synthetic), TC-01 |
| R1-S3 No linked session counted | TC-04 (synthetic) |
| R1-S4 Several sessions: excluded only if all are excluded | TC-04 (synthetic) |
| R1-S5 Same rule in the Excel | TC-20, TC-21, TC-22, TC-23 |
| R1-S6 Calculator used only by excluded analyses not listed | TC-05 |
| R1-S7 Period and switches apply on top, unchanged | TC-02, TC-03, TC-06, TC-21, TC-24 |
| BR1 rule definition (all sessions 10/11; NULL status counts; no session counts) | TC-04, TC-30 |
| BR2 link `ExerciseData` Label `BenefitId` -> session | TC-04, TC-30 |
| BR3 same logic in both queries | TC-23 (table with Salesforce on = Excel per calculator) |
| A1 ids 10 / 11 are Lead-generated / Automated | TC-30 (static entity table in the sandbox) |
| §8 `OPTION (RECOMPILE)`, sort whitelist, paging kept | TC-40, TC-41, TC-60 |
| §3 Roles unchanged | TC-50 |
| Review finding 1 (timing) | TC-70, TC-71 |
| Review finding 4 (no mixed data in Dev) | TC-04 (synthetic), TC-31 (direct count with real table) |
| SBX-001 regression | TC-06, TC-24, TC-25, TC-26, TC-40, TC-41, TC-50, TC-51, TC-52 |

## 3. Test Cases
Mode: A = automated (script), M = manual (developer, section 4b), S = SQL Sandbox. Prio: core / extra.

| TC-ID | Title | Type | Prio | Mode | Steps / data | Expected result |
|---|---|---|---|---|---|---|
| TC-00 | Build is v27 | Deploy | core | A | Open the screen, no period, both switches off | 65 calculators / 11,399 (v26: 20,899) |
| TC-01 | No period, 4 switch combinations | Functional | core | A | Switches (off/off, active, Salesforce, both); read all pages | 65 / 11,399; 57 / 8,813; 54 / 1,629; 47 / 1,024; each per calculator equal to the control (`qa/sql/ctl-pairs.sql`) |
| TC-02 | Period after the automation started (Sep 2025; From 2025-09-01), 4 combinations | Functional | core | A | Set the period, 4 switch combinations | Sep 2025: 29 / 1,282; 25 / 1,272; 0; 0. From 2025-09-01: 56 / 2,151; 55 / 1,998; 29 / 236; 28 / 234. Equal to control matrix |
| TC-03 | Periods before the automation existed unchanged | Regression | core | A | To 2023-12-31; 2024-01-01..2025-08-31; day 2026-12-09 | 51 / 1,867, 0, 43 / 200, 0; 46 / 7,381, 46 / 6,815, 46 / 1,193, 46 / 790; 6 / 6, 6 / 6, 0, 0. Identical to v26 numbers (SBX-001 results) |
| TC-04 | Mixed / NULL / no session / several sessions | Boundary (BR1) | core | S | Re-run the developer's synthetic runs `evidence/sql-final/syn-ul.sql` and `syn-s1.sql` unchanged | 15/15 OK in both; results identical in the table and the Excel text. Not extended: no data may be created |
| TC-05 | Calculator used only by automation analyses not listed | Functional | core | A + S | Compare calculators listed on v27 (65) with the v26 list (65 in SBX-001) and the control; control query: calculators with usage only from excluded analyses | If any exists it is missing on screen; Dev: record how many calculators drop out (expected 0 from the 65 -> 65 numbers) |
| TC-06 | Empty period message | Regression | core | A | From 2026-12-10 | 0 rows, "No results for the selected period." |
| TC-10 | Total on the first page header equals the sum of rows | Functional | extra | A | Read "x of N items" and the sum over all pages | N = number of calculators, sum = 11,399 |
| TC-20 | Excel, no period | Functional | core | A | Export with default switches (Salesforce on is ignored by Excel: it is always Salesforce-linked) | File, 54 data rows, sum Times Used 1,629, equal per calculator to the table with Salesforce on and to control (`p01 none`, SF 1) |
| TC-21 | Excel with a period | Functional | core | A | From 2025-09-01 (29 / 236); To 2023-12-31 (43 / 200); 2024-01-01..2025-08-31 (46 / 1,193) | Rows and sums as listed, equal to the table with Salesforce on |
| TC-22 | Excel with an empty period | Negative | core | A | Sep 2025 (no Salesforce-linked user analyses after the rule); From 2026-12-10 | Info toast "No results for the selected period.", no file, exactly one server call |
| TC-23 | Table and Excel use the same rule (BR3) | Consistency | core | A | Per-calculator comparison in TC-20/21 | No difference in any calculator |
| TC-24 | Excel ignores the "Only active" switch (design of SBX-001) | Regression | extra | A | From 2025-09-01, Salesforce off, active on | Same file content as TC-21 (29 / 236) |
| TC-25 | Invalid range blocks Export | Negative | core | A | From = To + 1 day, click Export | Error toast "From date must not be after To date.", no call, no file |
| TC-26 | Clear resets and refreshes with the new rule | Regression | core | A | Period, Clear | Both inputs empty, 65 / 11,399 |
| TC-30 | Static entity ids and names | Data | core | S | `SELECT Id, Label ... ExerciseStatus` in the sandbox (evidence `t5-status-table.csv` re-read) | 10 = Lead-generated, 11 = Automated |
| TC-31 | Direct count for three calculators with the real `{ExerciseSession}` | Data | core | S | QA control (`ctl-percalc`) for the 3 calculators with the biggest drop; compare with the screen | Equal |
| TC-40 | Sort by each column and default sort | Regression | core | A | Click Times Used (twice), Calculator Name | Orders correctly both ways, default Times Used descending |
| TC-41 | Paging (65 items = 25 + 25 + 15) | Regression | core | A | Page 2 | "26 to 50 of 65 items" |
| TC-50 | Anonymous: no data, direct POST 403 | Security | core | A | No session, screen and data action | No data; 403 Invalid Login |
| TC-51 | To = 9999-12-31 (SBX-001 DEF-01 fixed in v24) | Boundary | core | A | `qa/q4-extra.js` | 65 rows, no error, no console error; Export works |
| TC-52 | Layout of the filter row (SBX-001 DEF-02/03) | Regression | extra | A | `qa/q6-layout.js` (1280 and 375 px) | As in v24 results |
| TC-60 | Service Center Errors (Dev, read only) | Non-functional | core | A | `qa/q2-servicecenter.js` after the run | No new "Error executing query" or exception from `CalculatorExport` in the run window |
| TC-61 | Console errors during the run | Non-functional | core | A | Page error capture of the whole run | 0 |
| TC-70 | Timing: table load, old vs new SQL (sandbox) and v27 on the screen | Performance | core | A | `qa/q7-timing-sql.js 5` (old/new alternating), `qa/q8-timing-ui.js 5` | Median new within a reasonable margin of old (review finding 1: one more scan of `ExerciseData`); report numbers, no hard threshold in the spec. Judgement: not slower than about +50% and under about 3 s on screen |
| TC-71 | Timing: Excel generation | Performance | core | A | Same scripts (export text in the sandbox; click to download on the screen) | As TC-70 |
| TC-80 | Visual check of the numbers and layout | Usability | extra | M | Section 4b | Developer's eye |

Equivalence classes and boundaries used: period none / before automation / after automation / empty; switches 2x2; exports with data / empty / invalid; roles registered / anonymous; calculators with usage only from excluded analyses / mixed; sessions 0 / 1 / several, status NULL / other / 10 / 11 (synthetic).

## 4. Automation
Folder `qa/` (adapted from SBX-001 `qa-lib.js`, `xlsxread.py`, `q2`, `q4`, `q5`, `q6`):
| Script | Cases |
|---|---|
| `qa/q1-main.js` | TC-00..03, 06, 20..26, 40, 41, 61 (one browser, one login) |
| `qa/sql/ctl-matrix.sql`, `ctl-pairs.sql` (run with `sqlrun.js 568`) | independent control for TC-01..03, 20, 21, 31 |
| `qa/q7-timing-sql.js`, `qa/q8-timing-ui.js` | TC-70, TC-71 |
| `qa/q4-extra.js`, `q5-anon.js`, `q6-layout.js`, `q2-servicecenter.js` | TC-51, TC-50, TC-52, TC-60 |
| `evidence/sql-final/syn-*.sql` (developer's) | TC-04 re-run |
Output: `evidence/qa/results.jsonl` (one line per case, appended as it runs).
BDD Framework: not used (SQL-only change; suggested only if the rule becomes more complex).

## 4b. Manual test script (for the developer, about 5 minutes)
1. **M1 Numbers:** open the screen, switches off, no period: the footer says 65 items and the top calculator "Reduced Volume of Interactions" (id 165) shows about 849 (v26 showed more). Reload twice: same numbers.
2. **M2 Excel in Excel:** click Export with no period and open the file: no repair prompt, 54 rows, Times Used equals the table with only the Salesforce switch on.
3. **M3 Real automation analysis:** pick one analysis you know was generated by the lead-generation automation and check in the Value Proposition app that it is not counted for its calculator (before/after numbers differ by one). Not testable by QA without creating data.
4. **M4 Feeling of speed:** the table refresh after toggling a switch and the Excel generation should feel the same as before (QA measured them, see 08).
5. **M5 Report users:** tell the people who read the Times Used column that the numbers dropped about 45% (table) and 24% (Excel) in Dev because of the new rule (Aha! card text).

## 4c. Regression
Read `projects/backend-tools/regression.md`. Touch list: only `CalculatorExport`. Re-run: SBX-001 `q1-main` (adapted in this feature: new numbers), `q3` (empty export, covered by TC-22 and TC-25), `q4` (9999 boundary), `q5` (anonymous), `q2` (Service Center), `q6` (layout, extra). Result in `08-test-results.md` section 4.

## 5-7. See `08-test-results.md` (verification results, defects, exit assessment)

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none | none | | | none new |
