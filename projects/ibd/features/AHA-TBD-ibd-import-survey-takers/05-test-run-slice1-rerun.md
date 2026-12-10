# AHA-TBD — Fix the Excel import of survey takers — Test Run, Slice 1, re-run after DEF-01

Status: Executed in Dev. **Verdict: functionally READY for slice 1; one open MINOR (DEF-02, logging) that must be fixed before any deploy beyond Dev.**
Author: os-qa-tester. Date: 2026-12-10. Environment: Dev only. UI `CVP_ValueDiscovery` **v531** (Service Center Dev: published 2026-12-10 16:32:46, the stack of the errors below shows the private action `ReadSurveyTakersFile`), Core `CVP_ValueDiscovery_CS` v196.
First run: `05-test-run-slice1.md` (v529, DEF-01). Design `02-design.md` v0.3.1 (DC-2 test-plan delta, DC-3, R10), `07-review.md` Review 5.
Method: one login per tool, Playwright headless with the developer's own login (`config.env`, never printed), batches per study (study 44 and 45 in parallel, independent data), SELECT-only queries in the SQL Sandbox (ModuleId 424). Nothing in the model changed, nothing installed or published, Pre-prod/Prod not touched, no e-mail sent, "Send survey" never clicked, only `example.invalid` addresses. Written as I went.

Evidence (git-ignored): `projects/ibd/evidence/private/import-takers/s1/`: `rerun-log.jsonl` (one JSON per run), `rerun-batchA.out`, `rerun-batchB.out`, `R-*-2-result.png`, `R-TC22-table.png`, `R-TC25-result.png`, `R-TC26-after-import.png`, `sc-Errors.txt/.png`, `sc-General.txt/.png`, `sc-module.png`, `sc-error-detail.png`. Scripts (no secrets): `automation/` (`mkfiles2.py`, `batch.js`, `dbl.js`, `tc24b.js`, `tc26b.js`, `sclog.js`, `scver.js`, `scdetail.js`). Test files: QA scratchpad `qa-s1/files/`.
Studies: A = 44, B = 45 (both with default template 19, 12 questions). Counts are from SQL after the runs.

## 1. Summary
| Result | Count | Test cases |
|---|---|---|
| PASS | 40 cases | TC-01 (+ UAT-04 F1), TC-02 to TC-08, TC-09 (lead), TC-10, TC-10b, TC-10c, TC-10d, TC-10f, TC-11 (+11b), TC-12 to TC-18, TC-19, TC-20, TC-22, TC-23, TC-24, TC-25, TC-25b, TC-26, TC-29, TC-31, TC-32, TC-33, TC-34, TC-63, TC-64 |
| RECORDED (actual measured, no expected value) | 1 | TC-10e |
| FAIL | 1 | TC-53 (DEF-02, MINOR) |
| NOT RUN | 3 | TC-35 (needs developer build), TC-37 (not verifiable by automation), TC-40 to TC-42 (slice 2) |

Every FAIL, INCONCLUSIVE and BLOCKED case of the first run now has a real result. DEF-01 is closed.

## 2. Defects
| ID | Severity | Element | Description | Expected vs actual |
|---|---|---|---|---|
| DEF-01 | (closed) | `ImportSurveyTakersList` | Every file got the file error | Fixed in v531: the template-made file imports (TC-01) |
| **DEF-02** | **MINOR** (must be fixed before deploy beyond Dev, Review 4 R4-1) | `ImportSurveyTakersList.OnImportException` / `LogImportFailure` as published in v531 | The failure log is **not** the fixed text of design 7 / ADR-02 / DC-2. For every failed read, Service Center Dev shows an **Errors** entry (Log Error behaves as Yes) and a **General** entry whose message is `ImportSurveyTakersList: the import stopped on an unexpected error: <exception text>`. Examples (2026-12-10 16:41:31, 16:41:36, 16:43:06): `... Excel read error in row 2: Column 'Business Unit' has an invalid type. Expected a 'Int64' but received a 'String'.`, `... Cannot read that as a ZipFile`, `... None of the column headers match with the record attributes.` The texts seen echo column names and types only, no cell value (no name or e-mail seen); but a parser error can echo a value (R4-1). | Expected: Log Error = No, General log text `ImportSurveyTakersList: the import stopped on an unexpected error.` without the exception, nothing in the Errors log for handled file errors (TC-53, DC-2, `06-implementation.md` says `logError: false`). Actual: Errors log entries (28 rows, import entries with stack `ActionReadSurveyTakersFile`) and exception text in the General log. The published v531 seems to still hold the diagnostic handler of DC-1b (v530), or the merge kept it: please check `OnImportException` and `LogImportFailure` in the published module |
| KG-1 | MINOR, known | `SurveyTakerForm` edit | Edit to a duplicate e-mail accepted (design R7). Not re-run, unchanged | |
| OBS (R10) | INFO | Entity read | A file with text in a non-text matched column (`Business Unit`, `Access Expiration Date`) is refused as a whole with the file-error message (TC-10d, TC-10e, UAT-04 F5). Known and accepted in design R10 / SCR-9 | |

## 3. Results per test case
### Headers, rows, files (R2, BR2)
| TC | Result | What was run and seen |
|---|---|---|
| TC-01 | **PASS** | Lead: F-01 into study 44 gave `3 created, 0 skipped, 0 rejected` (ids 132, 133, 134). SQL: Name, Email, Title stored (`Operations Manager`), Active, status Registered (1), template link 19, `QuestionsTotal` 12, `AnswersTotal` 0. UAT-04 `F1-template-layout.xlsx` (copy `U-F1.xlsx`) into study 45: `3 created, 0 skipped, 0 rejected` (the original F1 afterwards: 3 skipped `Already in this study`, as expected after U-F1). 0 console errors |
| TC-02, 03, 04, 05, 06, 07, 08 | **PASS** | Lower case, upper case, only `email` lower case, title line above, empty first row, `Name` only, empty e-mail cells: each the persistent error message `The file could not be read. Use the template: ...` (error style class `survey-taker-import-message-error`), POST 200, no console error, nothing created (SQL: no row with `qa.f02` to `qa.f08` e-mails). Now they pass for the right reason, since TC-01 imports |
| TC-09 | PASS (lead) | F-09 `The file has no data rows.` Not repeated |
| TC-10 | **PASS** | F-10 (empty and space-only rows): `The file has no data rows.`, nothing created |
| TC-10b | **PASS** | F-11b (`Notes`, `Department`): `3 created`, extra columns ignored (ids 160 to 162) |
| TC-10c | **PASS** | F-11c (`Business Unit` 16, `Role Level` 1, `Access Expiration Date` date cell): `3 created`; SQL: `BusinessUnitId`, `RoleLevelId`, `AccessExpirationDate` null, not stored |
| TC-10d | **PASS** | F-11 (`Business Unit` = `Bank`): whole file refused, file-error message, nothing created. Errors log: `Column 'Business Unit' has an invalid type. Expected a 'Int64' but received a 'String'` (records R10 / SCR-9) |
| TC-10e | RECORDED | F-11e (`Access Expiration Date` = text `next week`): whole file refused, file-error message, nothing created. Log: `Column 'Access Expiration Date' has an invalid type. Expected a 'DateTime' but received a 'String'`. Same as `Business Unit`: confirms the inference of the design |
| TC-10f | **PASS** | F-11f (`Id` 999991 to 999993, `Value Discovery Id` 46, `Survey Taker Status Id` 3): `3 created` in study 44 (ids 168 to 170), status 1 Registered, new ids; SQL: no row in study 46, no id above 999990. Only Name, Email, Title copied |

### Row validation (R3, BR3)
| TC | Result | Seen |
|---|---|---|
| TC-11 | **PASS** | F-12 into 44: `7 created, 0 skipped, 3 rejected`, rows 4 `Email is not valid.`, 5 `Name is required.`, 7 `Title is longer than 50 characters.`. SQL: 7 rows `qa.f12.%`, none of the rejected ones. Variant F-12b (row 4 e-mail empty) into 45: `7 created, 0 skipped, 3 rejected`, row 4 `Email is required.`. No `CVPUser` created for the rejected e-mails (a `not-an-email` user, Id 18, is from the old UAT-04 run) |
| TC-12 | **PASS** | F-13: `2 created, 0 skipped, 5 rejected`: 250-char e-mail accepted and stored with length 250 (SQL), 251 `Email is longer than 250 characters.`, empty `Email is required.`, `not-an-email`, `a@b`, `x@@example.invalid` `Email is not valid.`. Node does not truncate (R11) |
| TC-13 | **PASS** | F-14: `4 created, 2 rejected`: Name 256 stored in full (SQL max 256), Name 257 `Name is longer than 256 characters.`, Title 50 stored, Title 51 rejected, two rows with empty Title created, Name of 1 char created |
| TC-14 | **PASS** | F-15: `0 created, 0 skipped, 1 rejected`, reason `Email is not valid.; Name is required.; Title is longer than 50 characters.` |
| TC-15 | **PASS** | F-16: `3 created, 0 skipped, 1 rejected`; SQL: stored values trimmed (0 with spaces); the space-only and empty rows not shown; bad row reported as data row 3 (3rd non-empty row; Excel row 6), 1-based |
| TC-16 | **PASS** | F-17: `4 created, 1 rejected` (Email `4242` `Email is not valid.`); stored: Name `777`, Title `12345`, Title date `2026-12-09 00:00:00`, Title `3.5`, Title `00123` (leading zeros kept) |

### Duplicates (R4, BR4)
| TC | Result | Seen |
|---|---|---|
| TC-17 | **PASS** | F-18 into 44: `6 created`; again: `0 created, 6 skipped, 0 rejected`, each row `Already in this study` with data row and e-mail; SQL 6 rows |
| TC-18 | **PASS** | F-19: `2 created, 1 skipped`, row 2 `QA.DUP@Example.Invalid` `Duplicate in the file`; SQL 1 row for `qa.dup@example.invalid` plus the distinct one |
| TC-19 | **PASS** | F-20 with the e-mail of the inactive survey taker (Id 80): `0 created, 1 skipped`, `Already in this study`; no new row |
| TC-20 | **PASS** | F-18 into study 45: `6 created`; study 44 unchanged (6 rows) |
| TC-21, TC-21b | PASS (first run) | Form path, not re-run |

### Result, button, list (R5, BR5)
| TC | Result | Seen |
|---|---|---|
| TC-22 | **PASS** | Re-import of F-12 into 44 (`tc24b.js`): `0 created, 7 skipped, 3 rejected`; table with header row (5 `th`), columns Data row, Email, Name, Result, Reason, only skipped and rejected rows, container `role="status"` with the table inside, message class warning, result is text. Success case (TC-23) has no table |
| TC-23 | **PASS** | F-22 into 44: `3 created, 0 skipped, 0 rejected`, success style, no table |
| TC-24 | **PASS** | With the table result: still the same after 15 s, no toast, Close resets (reopen: no result, Import disabled, no file name) |
| TC-25 | **PASS** | F-21b (200 rows) into 45 with two extra forced clicks on Import (`dbl.js`): Import and Close both disabled while running, then Import stays disabled; exactly **one** POST (200); `200 created, 0 skipped, 0 rejected` in 4.6 s; SQL: 200 rows `qa.f21b.%`, no extra row; 0 console errors. (An earlier attempt, `F-21`, also created exactly 200, SQL) |
| TC-25b | **PASS** | After the table result: Import disabled, forced click gives no second POST (1 only); choosing another file clears the result and enables Import; close and reopen starts clean |
| TC-26 | **PASS** | List behind the popup refreshed without reload: study 45 from `1 to 50 of 429` to `of 629`; study 44 from page 2 (`51 to 96 of 96`) after an import of 3 rows (F-22b): `1 to 50 of 99` (start index reset), popup still open; 200 new rows reachable (8 pages read, 200 distinct names, SQL 629). 0 console errors |

### Default template (R6, BR6)
| TC | Result | Seen |
|---|---|---|
| TC-29 | **PASS** | SQL on every imported survey taker of 44 and 45 (675 rows): 0 without `QuestionTemplateSurveyTaker` link, all with `QuestionsTotal` 12, all Active and status Registered |
| TC-27, TC-28, TC-30 | PASS (first run) | Not re-run (check before the file read); TC-30 file-first order unchanged |

### Unreadable files, row cap (R7)
| TC | Result | Seen |
|---|---|---|
| TC-31 | **PASS** | F-23 (text renamed `.xlsx`): file-error message, nothing created, Import usable with a new file (tc24b) |
| TC-32 | **PASS** | F-25 (zip header + garbage): file-error message. F-24 (0 bytes): not re-run, the button stays disabled (first run). Log: `Cannot read that as a ZipFile` |
| TC-33 | **PASS** | F-26 (csv renamed `.xlsx`): file-error message, nothing created |
| TC-34 | **PASS** | F-28 (201 rows) into 45: `The file has 201 data rows; the maximum is 200.`, nothing created; F-29 (198 + 3 empty lines): `198 created, 0 skipped, 0 rejected`, 200 accepted (TC-25/F-21: 200 created). Site property value not checked (static) |
| TC-35 | NOT RUN | Needs the developer build (Title 60). Unchanged |
| TC-37 | NOT VERIFIABLE | Unchanged |

### Security, logs (S1)
| TC | Result | Seen |
|---|---|---|
| TC-53 | **FAIL (DEF-02)** | Service Center Dev, Monitoring > Errors and General read after the run (login from `config.env` `SC_*`, not printed). **Import errors in the Errors log** (Log Error should be No): one per failed read, e.g. 16:41:49 `Excel read error in row 2: Column 'Business Unit' has an invalid type...`, stack `ActionReadSurveyTakersFile` called by `ActionImportSurveyTakersList` (confirms v531 runs the new private action). **General log** `ImportSurveyTakersList: the import stopped on an unexpected error: <exception text>`: the exception text is appended. The texts seen contain only column names, type names and the platform sentences; no name, e-mail or cell value. No other unexpected error: 12 import entries between 16:40:51 and 16:43:06 match my 12 deliberate failure runs that make the node throw (6 `None of the column headers match`: F-02, F-03, F-05, F-06, F2a, F2b; 3 text in a non-text column: F-11, F-11e, UAT-04 F5; 3 not an xlsx: F-23, F-25, F-26; F-04, F-07, F-08 are refused by the e-mail checks, without a throw); nothing for any run that was supposed to succeed. Other entries in the window: `Registered role required` (16:33:57, 16:35:46, 16:37:10 lead runs, 16:46:21 my expired session before I logged in again), `Session fixation mismatch` (SQL Sandbox tool login 16:45:37), both unrelated to the import |
| TC-51 | (not re-run) | First run: response of the file-error path holds only summary and items |

### Regression (4c)
| TC | Result | Seen |
|---|---|---|
| TC-63 | **PASS** | After all runs: study 42 = 45 survey takers, study 43 = 3, as before; studies 46, 47, 48 = 0. No write to 42 or 43 |
| TC-64 | **PASS** | UAT-04 files into study 45 under the new behaviour: F1 3 created (via `U-F1`; original skipped after); F2a lowercase headers: file error; F2b descriptive headers: file error; F2c (`E-mail` header): **1 created** (observed, not promised); F3 `2 created, 1 skipped` (`Duplicate in the file`); F4 `2 created, 3 rejected` (blank e-mail, invalid e-mail, name too long); F4a `2 created, 2 rejected`; F4b `2 created, 1 rejected`; F4c `2 created, 1 rejected`; F5 (extra columns with text in `Business Unit`, `Role Level`, `Role Type`, `Status`): **file error** (R10, same cause as TC-10d); F5b (extra numeric): `1 created`; F6: `2 created`. F-31 (accents in header `Título`, in study 44): `1 created` (unmatched column ignored). 0 console errors in all |

## 4. Acceptance criteria (spec v0.5), slice 1
| AC / BR | Status | Evidence |
|---|---|---|
| R2 template-made file read | **PASS** | TC-01, TC-64 |
| R2 wrong headers, no readable e-mails, no data rows | **PASS** | TC-02 to TC-10 |
| R3 row validation | **PASS** | TC-11 to TC-16 |
| R4 duplicates (file twice, in file, inactive, other study, form) | **PASS** | TC-17 to TC-21b |
| R5 result popup, one import per file, list refreshed, 50 per page | **PASS** | TC-22 to TC-26 |
| R6 default template | **PASS** | TC-27 to TC-30 |
| R7 unreadable file, row cap | **PASS**; unexpected error on one row: NOT RUN (TC-35, developer build) | TC-31 to TC-34 |
| BR2 "other headers ignored" | **PASS with limit R10**: ignored if they match no attribute or hold a value of the right type; text in a matched non-text column refuses the whole file | TC-10b to TC-10e, UAT-04 F5 |
| BR1 template | slice 2, not run | |
| BR3, BR4, BR5, BR6 | **PASS** | as above |
| Non-functional: no PII / no exception text in logs (design 7, TC-53) | **FAIL, MINOR** (DEF-02) | Service Center |

## 5. Test data created in Dev (nothing deleted; for the developer to clean up)
| Kind | Record |
|---|---|
| Survey takers, study 44 | 47 rows with Id from 132 to 806 in study 44 (132 to 134 are the lead's F-01 run; `qa.f01.%`, F-11b/c/f, F-12, F-13 (2), F-14 (4), F-16 (3), F-17 (4), F-18 (6), F-19 (2), F-22 (3), F-22b (3), F-31 (1)). Together with the 52 from the first run: 99 rows |
| Survey takers, study 45 | 628 rows with Id from 135 to 803 (U-F1 3, F-12b 7, F-18 6, F-21 200, F-21b 200, F-29 198, UAT-04 files 14: F2c 1, F3 2, F4 2, F4a 2, F4b 2, F4c 2, F5b 1, F6 2) plus Id 82 from the first run. Total 629 |
| Others | No row in studies 46 to 48, none in 42 or 43. `CVPUser` / `CVPUserResource` rows for the new `example.invalid` addresses: created by the platform actions (inferred, not checked row by row). Studies 44 to 48 and question template 23 from the first run are still there. 48 is the accidental duplicate of D |
Files with personal data: none. Local files: QA scratchpad `qa-s1/files/`. The session file `auth.json` is in the scratchpad `qa-s1/`, not in the repo.

## 6. Limits of this run
- DEF-02: I read only what Service Center shows; I did not pull the published model (no Studio session used), so the cause (merge kept v530 handler?) is a hypothesis.
- TC-35 and TC-37 not run; slice 2 (TC-40 to TC-42) not run; MT items (look of the result colours, phone width) stay manual.
- TC-26 pagination of the 200 new rows: first 8 of 13 pages read (200 distinct names), the full 629 matches SQL.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

## Addendum: DEF-02 closed (2026-12-10 17:09, UI v532)
- Published v532 equals the reviewed h5 (`oml review` h5 to v532: 0 changes); `OnImportException` has `logError: false` and `LogImportFailure` has the fixed text without `ExceptionMessage` (checked with `oml export` of the pulled published copy).
- Runtime check by the lead: import of `F-02.xlsx` (wrong headers) in study 44 gives the BR2 file-error message; Service Center Dev, Errors: no new entry for the run (latest entry 16:46:21, before the publish); General: one line `ImportSurveyTakersList: the import stopped on an unexpected error.` with no exception text. **TC-53 now PASS.**
- Import of `F-01.xlsx` again in study 44: `0 created, 3 skipped, 0 rejected` ("Already in this study"), as expected after the earlier run.
- Slice 1 verdict: functionally READY. Open before "Done": SCR-9 decision (R5-1, spec v0.6 or accept R10), TC-35 (needs the developer build), KB and regression updates, `aha-card.md`.
