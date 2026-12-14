# SBX-001 — Date range filter on CalculatorExport — Test Plan & Cases

Status: Executed on 2026-12-11 (results in `08-test-results.md`)
Author: os-qa-tester
Based on: `01-spec.md` v1.2 (approved), `02-design.md` v0.3, approved preview a-e, `06-implementation.md`, `07-review.md`
Module under test: `CalculatorExport` (Dev, published v23, deploy marker confirmed, see TC-00)

## 1. Scope & Strategy
**Levels and types:** system test of one screen in Dev (functional, negative, boundary, data correctness against an independent SQL control, export file check, authorisation, basic accessibility, responsive smoke, regression of the existing behaviour). No unit tests (no `_Tests` module; the logic is one SQL predicate pair, covered by data-correctness cases).

**Environment:** Dev only (`gcsi-dev`), screen `https://gcsi-dev.outsystemsenterprise.com/CalculatorExport/CalculatorExport`, developer's own session (cached in `~/.claude/tools/browser/.auth`, one login per run).

**Test oracle (independent control):** `qa/qa-control.sql` run in the SQL Sandbox (module id 568) counts distinct (analysis, calculator) pairs per period with `COALESCE(NULLIF(UpdatedOn,'19000101'), CreatedOn) BETWEEN From AND To 23:59:59.997`, written differently from the SQL under test. Output: `evidence/qa/sql-control.csv`. Salesforce-linked = analyses reachable through `ExerciseData.BenefitId` and `ProfileSalesforce`.

| Period (id) | Dates | Table, switches off (calcs / uses) | Salesforce-linked (calcs / uses) = table with switch on = export |
|---|---|---|---|
| none | - | 65 / 20899 | 54 / 2156 |
| p02 | From 2025-09-01 only | 56 / 11651 | 29 / 763 |
| p03 | 2025-09-01 to 2025-09-30 | 29 / 6509 | 0 / 0 |
| p04 | 2025-11-01 to 2025-11-30 | 26 / 67 | 0 / 0 |
| p05 | To 2023-12-31 only | 51 / 1867 | 43 / 200 |
| p06 | From = To = 2026-12-09 | 6 / 6 | 0 / 0 |
| p07 | From 2026-12-09 only | 6 / 6 | 0 / 0 |
| p08 | 2026-11-01 to 2026-12-31 | 19 / 82 | 0 / 0 |
| p09 | From 2026-12-10 only | 0 / 0 | 0 / 0 |
| p11 | 2024-01-01 to 2025-08-31 | 46 / 7381 | 46 / 1193 |

Note: the implementation log says Salesforce-linked usage exists only up to 2023-12. The control shows it also exists in 2024 to 2025 (p11 and p02), so a Salesforce-linked export with data can be tested with p02 and p11, not only with p05.

**Test data:** read-only; no record is created, changed or deleted. The only artefacts are screenshots and downloaded Excel files in `evidence/qa/` (Dev data, ids, names and counts only, no personal data).

**Automation (team standard):** one login, one browser, many cases, results appended per case to `evidence/qa/results.jsonl`. Scripts: `qa/qa-lib.js`, `qa/q1-main.js` (cases marked A), `qa/q2-servicecenter.js` (read-only error log), `qa/xlsxread.py`, `visual-scenario.json` (deploy check + landing shot for `os-visual-check`). Priority `core` is run on every slice, `extra` in the full regression.

**Entry criteria:** spec approved, review APPROVED WITH COMMENTS, v23 published in Dev, deploy marker `From date must not be after To date.` present in the compiled script.
**Exit criteria:** every AC and BR has a passing core case, no open BLOCKER/MAJOR defect, no new console or Service Center errors from this screen, regression of the unchanged behaviour (baseline numbers) equal.

**Not tested here (out of scope):** roles other than `Registered` (none exist for this screen), Pre-prod/Prod, large time zone offsets (spec A2), performance with large volume (3145 analyses only), mobile device browsers.

## 2. Traceability Matrix
| Spec item | Test cases |
|---|---|
| R1 Scenario both dates | TC-B02, TC-B03, TC-B04, TC-B06, TC-B08, TC-B11 |
| R1 Scenario export follows the filter | TC-E01 to TC-E04, TC-E08, TC-E09 |
| R1 Scenario only one date | TC-B02 (From only), TC-B05 (To only), TC-B07 (From only recent), TC-E02, TC-E03 |
| R1 Scenario no dates (default) | TC-A01 to TC-A05, TC-E01 |
| R1 Scenario Clear | TC-C01, TC-C02, TC-D05, TC-E09 |
| R1 Scenario invalid period | TC-D01 to TC-D06 |
| R1 Scenario empty result (table and export) | TC-B09, TC-B-SF (Salesforce on, empty), TC-E05 to TC-E07 |
| BR1 reference date (UpdatedOn else CreatedOn, null/1900) | TC-A02 to TC-A05 (null date path, real platform), TC-B*, synthetic proof in `evidence/sql-final` (Dev data has no analysis with null UpdatedOn: NOT VERIFIABLE on screen, covered by SQL synthetic rows) |
| BR2 end date inclusive whole day, From inclusive | TC-B06 (From = To one day), TC-D04 (boundary), `evidence/sql-final` boundary table; on screen TC-B06 and TC-B-p04 |
| BR3 same rule in table SQL and export SQL | TC-E02 to TC-E04 (export per calculator equals table with Salesforce switch) |
| Spec 3 Roles unchanged | TC-G01 |
| Spec 8 Input Date fields, labels, no inline style | TC-X03, TC-X04, TC-X05, TC-X06, TC-M01 |
| Regression: switches, sort, pagination | TC-A03 to TC-A05, TC-F01 to TC-F04 |
| Non-functional: no new errors | TC-CONSOLE, TC-SC01 |

## 3. Test Cases
Automated = A (script), Manual = M (developer script in 4b). Priority core/extra.

| TC-ID | Title | Type | Prio | A/M | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| TC-00 | Deploy marker (test v23) | Env | core | A | none | GET the compiled screen script, search the marker | `From date must not be after To date.` | marker present |
| TC-A01 | Default state | Func | core | A | fresh load | open screen | - | From and To empty, Salesforce switch on, active off, no message |
| TC-A02 | No period = baseline, default switches | Regression | core | A | A01 | read all pages | - | 54 calculators / 2156 uses |
| TC-A03 | No period, switches off | Regression | core | A | A02 | Salesforce off, read all | - | 65 / 20899 |
| TC-A04 | No period, only active | Regression | core | A | A03 | active on, Salesforce off | - | 57 / 18270 |
| TC-A05 | No period, both switches | Regression | core | A | A04 | both on | - | 47 / 1550 |
| TC-A06 | What the client sends for "no date" | Tech | extra | A | fresh load | capture the data action request body | - | FromDate/ToDate = 1900-01-01; result equals A02 (proves the real platform NullDate path) |
| TC-B02 | From only 2025-09-01 | Func | core | A | Salesforce off | set From | p02 | 56 / 11651 |
| TC-B03 | Both dates (month) | Func | core | A | | set From, To | p03 | 29 / 6509 |
| TC-B04 | Both dates (month, few uses) | Func | core | A | | | p04 | 26 / 67 |
| TC-B05 | To only | Func | core | A | | set To | p05 | 51 / 1867 |
| TC-B06 | From = To (one day) | Boundary | core | A | | From = To | p06 | 6 / 6 |
| TC-B07 | From only (recent) | Func | extra | A | | | p07 | 6 / 6 |
| TC-B08 | Both dates, spans year end | Func | extra | A | | | p08 | 19 / 82 |
| TC-B09 | Period with no data | Func/neg | core | A | | From 2026-12-10 | p09 | zero rows, text "No results for the selected period." (not "No items to show...") |
| TC-B11 | Both dates over a long range | Func | extra | A | | | p11 | 46 / 7381 |
| TC-B-SF | Same periods with Salesforce switch on | Func | core | A | after each B case | switch on | table above | equals the Salesforce column; zero rows show the period message |
| TC-C01 | Clear | Func | core | A | period set | click Clear | p03 | both inputs empty, 65 / 20899 |
| TC-C02 | Clear with nothing chosen | Neg | extra | A | no period | click Clear | - | no error (observed: number of server calls) |
| TC-D01 | Invalid range, boundary (From = To + 1 day) | Neg/boundary | core | A | p03 set | From 2025-10-01 | To 2025-09-30 | message "From date must not be after To date." under To (field-linked) |
| TC-D02 | Invalid range: table not changed | Neg | core | A | D01 | read table, count requests | | same rows, no refresh |
| TC-D03 | Export with invalid range | Neg | core | A | D01 | click Export | | no `GetCalculatorData` call, no file, Error toast with the message |
| TC-D04 | Fixing the range | Func | core | A | D01 | From 2025-09-01 | | message gone, 29 / 6509 |
| TC-D05 | Clear while invalid | Neg | core | A | invalid | click Clear | 2026-12-10 / 2026-12-01 | message gone, 65 / 20899 |
| TC-D06 | Switch toggled while invalid | Observation | extra | A | invalid | toggle switch | | design 4.2: does nothing; recorded |
| TC-E01 | Export no period | Func | core | A | Clear | Export | none | Excel with 54 data rows, sum Times Used 2156, per-calculator equal to table with Salesforce on |
| TC-E02 | Export To only | Func | core | A | | | p05 | 43 rows, 200, equal to table (switch on) |
| TC-E03 | Export From only | Func | core | A | | | p02 | 29 rows, 763, equal to table |
| TC-E04 | Export both dates | Func | core | A | | | p11 | 46 rows, 1193, equal to table |
| TC-E05 | Export empty period | Func/neg | core | A | | Export | p03 | Info toast "No results for the selected period.", no file, one server call |
| TC-E06 | Export empty, one day | Func/neg | extra | A | | | p06 | same as E05 |
| TC-E07 | Export empty, From only | Func/neg | extra | A | | | p09 | same as E05 |
| TC-E08 | Export ignores switches | Func | core | A | Salesforce off, active on | Export | p05 | same 43 / 200 file |
| TC-E09 | Export after Clear is full again | Func | core | A | | | none | 54 / 2156 |
| TC-F01 | Pagination with period | Func | core | A | | page 2 | p03 | 25 + 4 rows, "26 to 29 of 29 items" |
| TC-F02 | Period change resets to page 1 | Func | core | A | on page 2 | change To | | range starts "1 to" |
| TC-F03 | Sort by Times Used with period | Func | core | A | | click header twice | p03 | both orders, total stays 29 |
| TC-F04 | Sort by Name with period | Func | extra | A | | | p03 | ordered, total 29 |
| TC-G01 | Not authenticated | Security | core | A | no session | open screen URL, call the data action endpoint | | login/error page, no data |
| TC-X01 | Year before 1900 | Boundary | extra | A | | From 1800-01-01 | | all data (design: SQL treats as no limit) |
| TC-X02 | Year 9999 | Boundary | extra | A | | To 9999-12-31 | | all data |
| TC-X03 | Labels bound to inputs | A11y | core | A | | check `label for` | | From, To |
| TC-X04 | Keyboard order | A11y | extra | A | | Tab | | From, To, Clear reachable in order (observed) |
| TC-X05 | Keyboard date entry | A11y | extra | A | | type 09012025 | | value 2025-09-01, filter applies |
| TC-X06 | Phone width 375 | Responsive | extra | A | | resize | | filters visible, no horizontal scroll |
| TC-M01 | Visual match with the approved preview (a-e) | Visual | core | M | | compare screenshots | | layout, spacing, alignment of the filter row, red message under To, toast look |
| TC-M02 | Real browser date picker usability | UX | extra | M | | use the calendar popup | | selecting a day applies the filter once |
| TC-M03 | Locale display of the date field | UX | extra | M | other browser language | | | format follows the browser; value sent correctly |
| TC-M04 | Excel opens in Excel | Func | core | M | | open a downloaded file | | opens without repair prompt, headers readable |
| TC-CONSOLE | No console / page errors | Non-func | core | A | | whole run | | none |
| TC-SC01 | Service Center Errors for this screen | Non-func | core | A | | read Errors list after the run | | no new error from CalculatorExport |

## 4. Automation
- Playwright (via `tools/browser` helpers, one login, one browser): `qa/q1-main.js` runs all cases marked A against the real screen; `visual-scenario.json` runs with `os-visual-check` (deploy check + landing).
- Data AC: `qa/qa-control.sql` in the SQL Sandbox (`sqlrun.js 568`) as independent oracle; synthetic boundary proof from the developer in `evidence/sql-final`.
- Export: downloaded through the real Export button, read with `qa/xlsxread.py` (no `unzip` on this machine; `xlsxsummary.js` could not be used), compared per calculator with the table read from the UI.
- Service Center: `qa/q2-servicecenter.js` (read only).

## 4b. Manual test script (developer)
See `08-test-results.md` section "Manual test script".

## 4c. Regression
Module `CalculatorExport`: no earlier scenarios existed (`projects/sandbox-paulo/regression.md` is new). Regression of the unchanged behaviour = TC-A02 to TC-A05 (baseline numbers v22) and TC-F01 to TC-F04. Index in `projects/sandbox-paulo/regression.md`.

## 5. Verification Results
In `08-test-results.md`.

## 6. Defects
In `08-test-results.md`.

## 7. Exit Assessment
In `08-test-results.md`.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | | | | none new |
