# SBX-001 — Date range filter on CalculatorExport — Test Results

Tester: os-qa-tester | Date: 2026-12-11 | Environment: Dev (gcsi-dev) only, read-only, no data created or changed
Build under test: `CalculatorExport` v23 (deploy marker `From date must not be after To date.` found in `scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js` before the run: present 5 times; `visual-check --wait-deploy` also confirmed it live)
Plan: `05-test-plan.md` | Raw log: `evidence/qa/results.jsonl` (one line per case, with timestamps) | Aborted first run (harness problem, see 6): `evidence/qa/results-run1-aborted.jsonl`

## 1. Summary
| | |
|---|---|
| Cases executed (automated) | 57 PASS, 2 product FAIL (same root cause, DEF-01), 5 INFO observations |
| Harness failures re-run and fixed | 5 (E5 to E7 toast timing, X5 locale, X2 artefact) - see section 6 |
| Defects | 0 BLOCKER, 0 MAJOR, 1 MINOR functional (DEF-01), 1 MINOR visual (DEF-02), 2 INFO |
| Verdict | **Ready for the developer's manual checks; not blocked.** Every acceptance criterion passes. DEF-01 and DEF-02 are MINOR and need a developer decision (fix or accept). |

"Parallel runs": none. One browser and one cached session for the whole run; all cases sequential.

## 2. Verification per acceptance criterion
Script ids in `results.jsonl` are written without the zero (TC-A2 = TC-A02 in the plan).

| AC / BR | Status | Result and evidence |
|---|---|---|
| R1 No dates (default), table | **PASS** | Default load 54 / 2156 (Salesforce on); switches off 65 / 20899; only active 57 / 18270; both 47 / 1550 - all equal to the v22 baseline. `evidence/qa/a1-default-load.png`, `a2-no-period-switches-off.png`. **The real platform NullDate() behaviour is proven:** the screen sends `FromDate/ToDate/AppliedFromDate/AppliedToDate = "1900-01-01"` (request body captured, TC-A0) and the result equals the baseline, so the no-period path works with the real value |
| R1 No dates, export | **PASS** | Excel with 54 data rows, sum Times Used 2156, per-calculator equal to the table (Salesforce on): `evidence/qa/TC-E1_export_no_period.xlsx`; after Clear the same (TC-E9) |
| R1 Both dates filled (BR1, BR2) | **PASS** | 2025-09-01..2025-09-30: 29 / 6509; 2025-11-01..30: 26 / 67; 2026-11-01..2026-12-31: 19 / 82; 2024-01-01..2025-08-31: 46 / 7381 (Salesforce on 46 / 1193). All equal to the independent control `evidence/qa/sql-control.csv`. Screens: `b-p03-sf-off.png` and others `b-*.png` |
| R1 From = To (one day, BR2 inclusive) | **PASS** | 2026-12-09 to 2026-12-09: 6 / 6 = control (`b-p06-sf-off.png`) |
| R1 Only From | **PASS** | From 2025-09-01: 56 / 11651 (Salesforce 29 / 763); From 2026-12-09: 6 / 6 |
| R1 Only To | **PASS** | To 2023-12-31: 51 / 1867 (Salesforce 43 / 200) |
| R1 Period narrows Times Used | **PASS** | Same calculators drop from 20899 uses to 6509 (Sep 2025), see above; calculators with no usage in the period are not listed (65 -> 29) |
| R1 Export follows the filter | **PASS** | Per-calculator Times Used in the Excel equals the table with "Only Salesforce-linked" on and "Only active" off, for To 2023-12-31 (43 rows / 200), From 2025-09-01 (29 / 763) and 2024-01-01..2025-08-31 (46 / 1193). Export ignores the switches (TC-E8: Salesforce off + active on gives the same 43 / 200). Files in `evidence/qa/TC-E*.xlsx` (Dev ids, names, counts only) |
| BR3 same rule in table and export | **PASS** | Equality above holds for 4 different periods and for no period; table SQL and export SQL return identical (id, count) pairs |
| R1 Clear | **PASS** | Both inputs empty, 65 / 20899 again (`c-clear.png`); Clear with a period then Export gives the full 54 / 2156 Excel (TC-E9). Clear with nothing chosen: no error (1 harmless refresh) |
| R1 Invalid period | **PASS** | From 2025-10-01 with To 2025-09-30 (boundary: From = To + 1 day): message "From date must not be after To date." under To, input marked `not-valid` (`d1-invalid-range.png`); table identical; the invalid change made no data action call (the two calls counted are the test's own paging reads; the switch toggle while invalid made 0 calls); Export: no `GetCalculatorData` call, no file, Error toast with the same text (`d3-export-invalid-toast.png`); fixing the range clears the message and refreshes (29 / 6509); Clear while invalid resets everything (65 / 20899) |
| R1 Empty result, table | **PASS** | From 2026-12-10: 0 rows and text "No results for the selected period." (not "No items to show..."); same with Salesforce on for 2025-09, 2025-11, 2026-12-09 and 2026-11..12 (`b-p09-sf-off.png`, `b-p03-sf-on.png`) |
| R1 Empty result, export | **PASS** | Sep 2025, Nov 2025, one day 2026-12-09, From 2026-12-10: Info toast "No results for the selected period.", no file, exactly one server call (`e-TC-E5-empty-toast.png` and E6, E7, E10). Note "Preparing file..." appears first in 2 of 4 runs (known INFO 3 of the review) |
| No period + no data keeps headers-only Excel (design Q2) | NOT VERIFIABLE | Dev has no case with no data at all; covered by the review (the empty If needs a filled date) |
| BR1 UpdatedOn else CreatedOn (null / 1900-01-01) | PASS (SQL) / NOT VERIFIABLE on screen | No analysis in Dev has a null UpdatedOn; proven with the developer's synthetic rows (`evidence/sql-final`) and by the screen reading at the table level with the reference-date rule agreeing with my independent `COALESCE(NULLIF(UpdatedOn,'19000101'),CreatedOn)` control for 10 periods |
| Sorting and pagination with a period | **PASS** | 29 items: 25 + 4, "26 to 29 of 29 items" (`f1-page2-with-period.png`); changing the period while on page 2 resets to page 1; sort by Times Used both ways and by Name keep the period (total stays 29) (`f2-sort-times-used.png`) |
| Roles unchanged (Registered) | **PASS** | No session: redirected to the login page, no data; direct POST to the data action without a session returns 403 "Invalid Login" (`g01-anonymous.png`). No other roles exist for this screen |
| Spec 8: two native Input Date fields, labels, no inline style | **PASS** | `input[type=date]` x2, `label for` bound ("From", "To"), no `CustomStyle` seen on the new widgets (the Playwright DOM `style=""` attributes are runtime-generated); keyboard: Tab goes switch -> From (3 segments) -> To (3 segments) -> Clear; typing a date with the keyboard applies the filter (browser locale pt-PT: dd/mm/yyyy) |
| Console / page errors | **PASS with DEF-01** | 0 errors for all normal flows (landing check 0 errors; empty-export run 0). The only errors are the DEF-01 cases |
| Service Center Errors (Dev, read only) | **PASS with notes** | In the run window (12:57 to 13:12): "Error executing query" x4 table + x2 export = only from To = 9999-12-31 (DEF-01), with the SQL text in `GetCalculatorUsageList` and `SQL1` in `GetCalculatorData` (`evidence/qa/service-center-errors.txt/.png`); "Invalid Login" 13:11:58 = my anonymous test (expected); "Registered role required" at 13:02:48 and 13:04:04: my sessions lost their login (the first made the aborted run 1 fail, see 6), not a product error; `window.reloadOTBanner is not a function` in GenesysGlobalWeb_TH: unrelated, pre-existing theme error |
| Responsive (375 px) | **PASS** | Filters visible, no horizontal overflow (`g1-phone-375.png`) |

## 3. Defects
| ID | Severity | Element | Description | Expected vs actual |
|---|---|---|---|---|
| DEF-01 | MINOR | `GetCalculatorUsageList` and `GetCalculatorData.SQL1` (`DATEADD(DAY,1,CAST(@ToDate AS DATE))`) | A To date of **9999-12-31** makes the SQL overflow (the date type cannot hold 10000-01-01). The table shows "Error executing query." (a `DataBaseException`) and the Export shows the same text as an error toast; 6 entries in Service Center Errors. 9999-12-30, 9998-12-31 and 2999-12-31 work. A user can type 9999-12-31 as "no end", and it is also the natural value an integration or a person would use | Expected: all data (like any far-future date) or a validation message. Actual: database error. Suggested fix (developer decides): compare `Ref.RefDate <= CAST(@ToDate AS DATE)` instead of `< DATEADD(...)`, in both SQLs (same result for every other date, removes the overflow); or clamp/validate the year. Evidence: `evidence/qa/x-to-9999-12-31.png`, `x-export-to-9999-toast.png`, `service-center-errors.txt` |
| DEF-02 | MINOR (visual) | Screen layout, `Filters` row | In the real theme the From and To labels are far from their own inputs (From label at about x=453, input at x=674; To label at x=860, input at x=1075), so "From" reads as belonging to the "Only active records" switch. When the message is shown it wraps to two lines and pushes the To field up, so the two inputs are no longer aligned (`d1-invalid-range.png`). The approved preview (a-e) shows the label next to the input and the message on one line, but the preview uses its own generic theme | Expected: label adjacent to input, inputs aligned (preview `c-invalid-period.png`). Actual: see screenshot. Needs the developer's eye (see manual script M1); a CSS class fix, no inline style |
| INFO-1 | INFO | Export button | Double click on Export with no period starts two downloads (two server calls). Same as v22 behaviour (read-only, design 4.6 "same as today") | Accept |
| INFO-2 | INFO | Known limitation | While the range is invalid, toggling a switch does nothing (0 calls), as in design 4.2 | Accept |

## 4. Not covered / skipped (honest list)
- BR1 with real null `UpdatedOn` rows on the screen: no such data in Dev (only the developer's synthetic SQL proves it).
- Empty-data export without a period (headers only): no such data.
- Other roles and Pre-prod/Prod: not applicable / not asked.
- Time zones other than the server's (spec A2), other browsers than Chromium, real mobile devices, screen reader.
- The review's INFO 3 wording ("Preparing file..." before the "No results" toast): seen, not a defect.
- `xlsxsummary.js` cannot run on this machine (no `unzip`): I used `qa/xlsxread.py` (Python zipfile) instead. Tooling gap for the Windows setup, not fixed here.

## 5. Manual test script (for the developer, about 10 minutes)
1. **M1 Layout (DEF-02):** open the screen at normal width. Is each "From"/"To" label clearly attached to its field? Set From later than To: does the red message break the alignment of the row? Compare with `preview/c-invalid-period.png`.
2. **M2 Calendar popup:** use the calendar icon to pick From and To with the mouse; the table must refresh once per pick and the page must go back to page 1.
3. **M3 Date format:** the field shows dd/mm/yyyy (browser language). Check that 1 Sep 2025 gives the "Sep 2025" numbers (29 calculators / 6509 uses with both switches off).
4. **M4 Excel:** pick To = 31/12/2023, click Export, open the file in Excel: no repair prompt, 43 rows, Times Used values readable, the header row as before.
5. **M5 Toast look:** pick a period with no data (for example September 2025 with the Salesforce switch on) and click Export: the blue Info toast and the table text "No results for the selected period.", no file.
6. **M6 DEF-01:** type To = 31/12/9999 and see the error; decide fix or accept.
7. **M7 Tablet/phone width:** shrink the window; the filter row must stay usable.

## 6. Test run notes (what went wrong in my own harness)
- Run 1 was aborted at the Clear step: the session had expired (Service Center shows "Registered role required" at 13:02:48) and the Clear button was not on the page. Its partial results (A and B groups, all PASS) are kept in `results-run1-aborted.jsonl`; the whole suite was re-run from the start in run 2 (`results.jsonl`) with a fresh login.
- In run 2, E5 to E7 failed only because my script waited 15 s for a download and the toast was already gone: re-run with fast toast capture (`qa/q3-export-empty.js`), all PASS. X5 failed because I typed the date in the wrong locale (the browser is pt-PT); re-run in `qa/q4-extra.js` PASS. The X2 numbers 75 / 29496 are an artefact (the list stayed stale after the DEF-01 error and my paging read it repeatedly); not a product result. The "TC-CONSOLE" failure of run 2 is the DEF-01 error.

## 7. Exit assessment
**Ready**, with two MINOR open items for the developer (DEF-01 to fix or accept, DEF-02 to look at). No BLOCKER or MAJOR. Every AC and BR is verified against an independent control, except the two items marked NOT VERIFIABLE (no such data in Dev). Regression of the unchanged behaviour (baseline numbers, sort, pagination, switches) equals v22. Nothing was committed, published or changed in Dev.

## 8. Run 2 on v24 (fix slice for DEF-01 and DEF-02) - 2026-12-11 about 14:00 UTC
Tester: os-qa-tester | Dev only, read-only, no data created or changed (the only change is client-side filter input in the browser).
Build under test: `CalculatorExport` **v24**. Deploy marker: `period-clear`, `period-field`, `period-message`, `filter-switch` present in the live compiled screen script `scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js` (v23 had none; there is no separate `.mvc.css`, it returns 404). The live style sheet contains the 7 rules (`.flex-wrap`, `.align-items-flex-start`, `.gap-base`, `.filter-switch`, `.period-field`, `.period-message`, `.period-clear`), read from `document.styleSheets` in `evidence/qa-run2/layout-measure.json`.
Raw log: `evidence/qa-run2/results.jsonl` (+ `q1.log`); screenshots and files in `evidence/qa-run2/`. Scripts: `qa/q1..q5` as in v23 (output folder via `QA_OUT=../evidence/qa-run2`, one small change in `qa-lib.js` and `q2`), new `qa/q6-layout.js` (measurements at 1280 and 375 px).
Parallel runs: `q1-main.js` ran in the background while `q4`, `q5`, `q6` (read-only, own browsers, same cached session, no records changed) ran at the same time; `q3` and `q2` ran after.

### 8.1 Result per acceptance criterion (regression of the whole v23 suite)
| AC / BR | Run 2 (v24) | Evidence |
|---|---|---|
| R1 no period, table: 54/2156 (Salesforce on), 65/20899, 57/18270, 47/1550 | **PASS**, identical to v22/v23 | `q1.log` TC-A2..A5 |
| Periods vs independent SQL control (p02..p09, p11, switches off and Salesforce on, 9 periods x 2) | **PASS** 18/18 equal to `evidence/qa/sql-control.csv` (e.g. Sep 2025 29/6509; 2025-09-01.. 56/11651 and SF 29/763; To 2023-12-31 51/1867 and SF 43/200; one day 2026-12-09 6/6; 2026-12-10.. empty with "No results for the selected period.") | `q1.log` TC-B-* |
| BR1, BR2 (inclusive one day), BR3 export = table | **PASS** | TC-B-p06, TC-E2..E4, E8, E9: per-calculator Excel equals table for To 2023-12-31 (43/200), From 2025-09-01 (29/763), 2024-01-01..2025-08-31 (46/1193); Export ignores the switches (E8); after Clear the full 54/2156 Excel |
| Clear | **PASS** | TC-C1 (both inputs empty, 65/20899); Clear with nothing chosen: no error |
| Invalid range | **PASS** | TC-D1..D5: message once under To, table unchanged, Export gives no server call, no file, Error toast; fixing refreshes (29/6509); Clear while invalid resets |
| Empty period, table and export | **PASS** | Table text OK. Export: `q3` TC-E5, E6, E7, E10 PASS (Info toast, no file, one server call). In `q1` E5 to E7 FAIL again for the same harness reason as in v23 (15 s wait, toast already gone), covered by `q3` |
| Sort / paging with a period | **PASS** | TC-F1..F4 (25 + 4, reset to page 1, sort keeps 29 items) |
| Roles | **PASS** | `q5`: no session goes to login, direct POST of the data action returns 403 |
| Labels bound, Tab order, keyboard entry | **PASS** | TC-X3; `q4` TC-X4 (switch, From x3 segments, To x3 segments, Clear); `q4` TC-X5 (pt-PT, 01092025 gives 2025-09-01, 56 calculators). `q1` TC-X5 FAIL = locale typo in the old script (typed mm/dd in a pt-PT browser), known from v23, covered by `q4` |
| Console errors | **PASS** | 0 errors in `q1`, `q3`, `q4`, `q6` |
| Phone 375 | **PASS** | no horizontal overflow (scrollWidth 375), all filters visible (TC-X6; measurements in 8.3) |
Totals run 2: `q1` 44 PASS + 4 harness FAIL (E5, E6, E7, X5, all re-run PASS in q3/q4) + 4 INFO; q3 4 PASS; q4 7 PASS; q5 1 PASS; q6 measured.

### 8.2 DEF-01 (To = 31/12/9999): **CLOSED, passes**
| Case | Result |
|---|---|
| Table, To = 2999-12-31, 9998-12-31, 9999-12-30, 9999-12-31 (switches off) | all "1 to 25 of 65 items", no error text, 0 console errors (`x-to-*.png`); `q1` TC-X2 To = 9999-12-31: 65 calculators / 20899 uses = the no-period number |
| Export with To = 9999-12-31 | file downloaded, 54 rows, Times Used 2156 = the no-period Export (`evidence/qa-run2/x-export-to-9999.xlsx`); toast only "Preparing file...", no error |
| Service Center Errors (read only, after the 13:55 deploy) | **no "Error executing query"**. The only new entry is 13:59:06 "Invalid Login" = my anonymous test (expected). The older "Error executing query" lines (13:09 to 13:11) are the v23 DEF-01 run; the 13:24 "SQL Sandbox" overflow lines are the developer's test of the old SQL. `evidence/qa-run2/service-center-errors.txt` |

### 8.3 DEF-02 (layout) - measurements from the real page (`layout-measure.json`, px)
| Check | 1280 px | 375 px |
|---|---|---|
| Label above its input, left aligned | From label y=221 / input y=250; To label y=221 / input y=250 (same x as input) | From 325/354; To 438/467 |
| Inputs aligned on one line | From and To both y=250, h=40 | Stacked, each 220 px on its own row (as reviewer INFO 3 and `f4`) |
| Clear on the inputs' line | Clear y=249 h=40 beside To (inputs 250 to 290): 1 px up, visually aligned | Clear y=466 beside To (input 467): same |
| Distance label to its own input | 29 px (label 21 px + 8) instead of 220+ px horizontally in v23 | same |
| Switches row | two switches on one line (y=168), then the Period row 16 px below | switches stacked, one per line |
| Message text | **once** ("From date must not be after To date."), 1 line, 194 px wide inside the 220 px field, no wrap, red, `not-valid` on To, `position: static` | once, 1 line |
| **Shift when the message appears** | **21 px down**: ExportNote y 318 to 339, table y 355 to 376, Period row height 89 to 110; the inputs and Clear do not move | **21 px down**: note 543 to 564, table 601 to 622 |
| Reserved `period-message` line | stays as an empty 20 px strip under the message (To field 110 px high, From field 89) | same |
| Label click focuses the input | **PASS** From and To (activeElement id = `FromDateInput` / `ToDateInput`) | PASS |
| `.form` ancestor of the inputs | none (list empty), so the message is a normal in-flow span (parent `div.input-date`) | none |
| `style=` attributes in the new widgets | none from the app; the only ones are `user-select: auto` on the two `<input>`, generated by the platform runtime | same |
| Responsive, overflow | scrollWidth = 1280 | scrollWidth = 375 |
After Clear the geometry returns exactly to the default (table y=355, 318 note). Screenshots: `evidence/qa-run2/r2-1280-1-default.png`, `-2-period.png`, `-3-invalid.png`, `-3-invalid-viewport.png` and the same at `r2-375-*`.

**Comparison with `preview-v2` (honest):** f1 (default) and f2 (period applied) match: labels above inputs, From / To / Clear on one line, switches on their own row. f4 (375) matches in structure (stacked fields, Clear beside To, 36 px gap between From input and To label as accepted). **Difference to f3:** the preview shows the message in the reserved line with the table not moving; the real page puts the platform message above the reserved line, so the table moves down 21 px and an empty 20 px strip stays under the message. This is exactly the reviewer's finding 1 (and the developer's open risk 3), now measured. Other visible differences are from the real theme and not defects: Export button full width and above the switches on 375 px, the table renders larger in the real theme.

DEF-02 as logged in v23 (labels far from inputs, inputs misaligned, wrapped message pushing To up): **fixed**, **CLOSED**. The residual shift is logged as DEF-03.

### 8.4 Defects after run 2
| ID | Severity | Status | Note |
|---|---|---|---|
| DEF-01 | MINOR | **Closed** (v24) | 8.2 |
| DEF-02 | MINOR (visual) | **Closed** (v24) | 8.3; layout, alignment, label proximity pass |
| DEF-03 (new) | MINOR (visual) | **Accepted by Paulo Resende, 2026-12-11** (cosmetic, no functional effect; a CSS-only follow-up stays optional) | When the invalid-period message appears, the content below the Period row (ExportNote, table) moves down 21 px (1280 and 375) and an empty 20 px reserved strip stays under the message. Expected by preview f3: no movement. Cosmetic, no functional effect. Suggested fix in review 2, finding 1 (CSS only, design note first) |
| INFO-1, INFO-2 | INFO | unchanged | double-click Export gives 2 downloads (q3 TC-E11: 2 downloads, observed again); switch while invalid does nothing (0 calls) |
Not covered in run 2 (as before): null `UpdatedOn` rows on screen (no data), headers-only export, real devices, screen reader, other time zones/browsers. Nothing published, committed or changed in Dev.

### 8.5 Exit assessment run 2
**Ready.** All acceptance criteria and the regression numbers pass on v24; DEF-01 and DEF-02 closed; one new MINOR cosmetic item (DEF-03) for the developer to accept or schedule. No BLOCKER, no MAJOR, no new Service Center errors.

### 8.6 Manual test script for v24 (developer, about 5 minutes, what automation cannot judge)
1. **M1 Look at the filter area (1280 px):** switches on one row, then From and To with the label above each input, Clear on the same line. Does it look tidy and consistent with the rest of the app? (Measured: aligned within 1 px.)
2. **M2 DEF-03 by eye:** set From later than To. The red message appears under To and the Export note and the table jump down about 21 px, with a blank strip under the message. Accept as cosmetic, or ask for the CSS follow-up.
3. **M3 Phone (375 px or device):** From and To stacked, Clear beside To, a visible gap between the From input and the To label (accepted, 20 px reserved line). Is it acceptable with a thumb?
4. **M4 Calendar popup and dd/mm/yyyy:** pick dates with the calendar icon; one refresh per pick, back to page 1 (as in v23 M2, M3).
5. **M5 Excel (DEF-01):** type To = 31/12/9999, Export, open the file in Excel: no repair prompt, 54 rows as without a period.
6. **M6 Tab / screen reader:** Tab order switch, switch, From, To, Clear; the validation message is not linked to the field with aria-describedby (review INFO 7, not changed).
7. **M7 Clear button colour:** after a click the Clear button looks grey (focus/hover state of the theme). Check it is the intended look.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | | | | none new |

Note (2026-12-11, closing): the Service Center error extracts (`service-center-errors.txt`, run 1 and run 2) contain user e-mail addresses, so they were moved to `evidence/private/qa/` and `evidence/private/qa-run2/` (git-ignored) and are not in the commit.
