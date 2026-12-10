# AHA-TBD — Fix the Excel import of survey takers — Test Run, Slice 1

Status: Executed in Dev. **Verdict: NOT READY.** One BLOCKER (DEF-01): every `.xlsx` file, valid or not, is answered with the file-error message and nothing is imported.
Author: os-qa-tester. Date: 2026-12-10. Environment: Dev only (`gcsi-dev.outsystemsenterprise.com`). UI `CVP_ValueDiscovery` v529, Core `CVP_ValueDiscovery_CS` v196 (as stated by the developer; I did not re-check the versions, the new popup and the new form message were seen at runtime).
Plan: `05-test-plan.md` v0.2 (slice 1). Spec `01-spec.md` v0.5, design `02-design.md` v0.2 + DC-1. Run with the developer's own login (`config.env`, never printed), Playwright (headless) and SELECT-only queries in the SQL Sandbox (module `CVP_ValueDiscovery_CS`, ModuleId 424). Nothing in the model was changed, nothing installed or published, Pre-prod and Prod not touched, no e-mail sent, "Send survey" never clicked.

Evidence (git-ignored, personal data free anyway: only `example.invalid`): `projects/ibd/evidence/private/import-takers/s1/`
- `run-log.jsonl`: one JSON line per import or form run (result text, button states, console errors, HTTP status).
- `<label>-2-result.png`, `<label>-form.png`, `TC24-reopen.png`, `TC25b-newfile.png`, `TC26-page1.png`, `TC26-page2.png`, `TC60-*.png`, `TC62-*.png`, `TC50-anon.png`; `TC01-response.json` (server response of the first import).
- `sql-*.csv/png/json`: SQL results (`sql-t1`, `t3`, `t4`, `t6`, `t7`, `t8`, `t10`, `t11`).
- Scripts (no secrets): `projects/ibd/features/AHA-TBD-ibd-import-survey-takers/automation/` (`mkfiles.py` builds the 30 test files, `batch.js`, `form.js`, `tc24.js`, `tc26.js`, `tc61.js`, `pagi.js`, ...). Files built under the QA scratchpad `qa-s1/files/`.

## 1. Summary
| Result | Count | Test cases |
|---|---|---|
| PASS | 17 | TC-20 (form path), TC-21, TC-21b, TC-24 (with the error result), TC-25b (with the error result), TC-26 (pagination part), TC-27, TC-28, TC-30, TC-36 (static), TC-50, TC-52 (form path), TC-60, TC-61, TC-62, TC-63, TC-51 (error path only, see note) |
| FAIL | 3 | TC-01 (DEF-01), TC-09, TC-10 (both expect "The file has no data rows." and get the file-error message; same cause) |
| INCONCLUSIVE (vacuous) | 11 | TC-02, TC-03, TC-04, TC-05, TC-06, TC-07, TC-08, TC-31, TC-32b, TC-33, TC-32a (see below) |
| BLOCKED by DEF-01 | 17 | TC-10b, TC-11 (and 11b), TC-12, TC-13, TC-14, TC-15, TC-16, TC-17, TC-18, TC-19 (import part), TC-20 (import part), TC-22, TC-23, TC-25 (200 rows), TC-29, TC-34, TC-64 |
| NOT RUN | 5 | TC-35 (needs developer build), TC-37 (not verifiable by automation), TC-53 (logs: developer; IDOR known gap), TC-40 to TC-42 (slice 2) |

Why "INCONCLUSIVE": the expected text of those tests is the same file-error message that the build now returns for **every** file, including a correct one (DEF-01). The test "passes" for the wrong reason, so I do not count it as proof of R2/BR2. They must be re-run once DEF-01 is fixed.
TC-32a (0-byte file): the platform does not register an empty file, the Import button stays disabled, so no import is possible (observed; no message).

## 2. Defects
| ID | Severity | Element | Description | Expected vs actual |
|---|---|---|---|---|
| **DEF-01** | **BLOCKER** | `ImportSurveyTakersList` (UI v529), step "read the Excel" | Every `.xlsx` is answered with `The file could not be read. Use the template: ...`, even a file made exactly like the template (headers `Name`, `Email`, `Title` in row 1, valid rows). Header-only files and files with only empty rows get the same text (design 4.2 asks for "The file has no data rows."). 36 runs on files with different content (incl. 0 valid-file successes), same result each time; the POST `ActionImportSurveyTakersList` returns 200 in about 0.5 to 0.9 s, the response has `HasFileError: true` and zero counts, and no row is created (SQL counts unchanged). The BR6 checks before the read work (TC-27, TC-28, TC-30 pass), and the file reaches the server (request size matches the file). | Expected: R2 scenario 1, a template-made file is read and 3 rows are created. Actual: file error, nothing created. The old UAT-04 file `F1-template-layout.xlsx` (accepted by v528) is rejected too. Where it breaks: because header-only (F-09) ends in the "headers" message and not in "no data rows", the Excel read itself seems to throw (the only handler is `OnImportException` with `IsFileRead = False`); it is also possible that the flow reaches `File Error Headers` for another reason. I cannot see the exception: the Service Center error log of Dev for `ImportSurveyTakersList` at the time of the runs below will show it. The old version read the same files into the entity `SurveyTaker`; the new one reads into the structure `SurveyTakerImportRow` (`Name`, `Email`, `Title`, Text 2000), which is the main difference to check. |
| KG-1 (known gap, not a new defect) | MINOR | `SurveyTakerForm` edit path | Editing an existing survey taker and changing its e-mail to one already in the study is accepted and saved (design 12 R7 "known gap", test plan TC-61: record only). Evidence: survey taker Id 81 now has the e-mail of Id 79 in Study A (`sql-t7`). Spec BR4 says the e-mail is unique per study. | Expected by BR4: refused. Actual: saved. Out of scope per design, recorded. |
| OBS-1 | INFO | Form create | A survey taker created with the form is saved with Is_Active = False and status "Invited" by default (the switch is off in the form); the import code sets Active = True and status "Registered". Not part of this feature; noted because the TC-19 precondition ("deactivate through the Active switch") is already true for any new form-made row. | none |
| OBS-2 | INFO | List page | The "Add Survey Taker" and "Import Survey Takers" button texts wrap and overlap at 1440 px. The same look is in the UAT-04 screenshot taken before the change (`uat04/05-st-tab-empty.png`), so it is not caused by this feature. | none |

## 3. Results per test case
Study A = Id 44, B = 45, C = 46, D = 47 (see section 6). Counts below come from `sql-*`.

### Headers, rows, duplicates (R2 to R4), import path
| TC | Result | What was run and seen | Evidence |
|---|---|---|---|
| TC-01 | **FAIL** | F-01 (3 valid rows) into Study A, and again at the end into Study A and B; also the UAT-04 file F1. File error shown, 0 rows created | `TC01-2-result.png`, `TC01-response.json`, `run-log.jsonl` (TC01, TC01-u1, TC01-repeat-A/B) |
| TC-02, 03, 04, 05, 06, 07, 08 | INCONCLUSIVE | File error shown, nothing created (SQL unchanged). Valid-looking text, but see DEF-01 | `TC02..08-2-result.png` |
| TC-09, TC-10 | **FAIL** | Header-only file and file with only empty / space-only rows: file-error message instead of "The file has no data rows." | `TC09`, `TC10`, `TC-probe-F-09/F-10` |
| TC-10b, 11, 11b, 12, 13, 14, 15, 16 | BLOCKED | F-11, F-12 (both variants), F-13 to F-17 all answered with the file error: no row-level rules, trimming, row numbering or numeric cells could be tested | `run-log.jsonl` |
| TC-17, TC-18 | BLOCKED | F-18 (twice) and F-19: file error both times | `TC17a/b`, `TC18` |
| TC-19 | partly | Precondition done (inactive survey taker `qa.inactive.1@example.invalid`, Id 80, inactive). Import of F-20 blocked (file error). Form path: see TC-21b | |
| TC-20 | PASS (form) / BLOCKED (import) | Form: the same e-mail `qa.form.1@example.invalid` was created in Study A (Id 79) and in Study B (Id 82); Study A unchanged. Import of F-18 into Study B: file error | `TC20-form-otherstudy-form.png`, `sql-t3` |
| TC-21 | **PASS** | Study A has an **active** survey taker (Id 79, switch turned on through the form). Add with the form, same e-mail: `Email is already in this study.` shown inside the popup (class `survey-taker-form-message`, `role="alert"`), popup stays open, no toast, no console error, POST 200. Same with `QA.Form.1@EXAMPLE.invalid` and with spaces around the address. SQL: no new row (Study A has exactly the expected rows, `sql-t3`). New e-mail through the form still works (Id 81 created, with template link and 12 questions) | `TC21-active-same-form.png`, `TC21-active-case`, `TC21-active-spaces`, `TC21-new` |
| TC-21b | **PASS** | Same against the **inactive** survey taker (Id 80): same message in the popup, for same case and upper case | `TC21b-inactive-same-form.png`, `TC21b-inactive-case` |

Note on TC-21: the first runs (before the survey taker was made active) also hit an inactive row; the runs listed above are the proof for both cases.

### Result, button, list (R5, BR5)
| TC | Result | Seen | Evidence |
|---|---|---|---|
| TC-22, TC-23 | BLOCKED | No result with totals and table is ever produced (DEF-01) | |
| TC-24 | PASS (limited) | With the file-error result: the message stays 15 s, no fading toast, still there after the forced click; after Close the popup closes and, on reopening, no file name, no result, Import disabled. Not tested with a totals + table result | `TC24-reopen.png`, `tc24.js` output |
| TC-25 | BLOCKED | 200-row file F-21: file error | |
| TC-25b | PASS (limited) | After a result Import is disabled; a forced click sends no second request (1 POST only); choosing another file clears the result and enables Import | `TC25b-newfile.png` |
| TC-26 | PASS (pagination only) | Study A with 52 survey takers (3 by form, 49 by a form loop `QA Page n`): page 1 shows 50 rows, "1 to 50 of 52 items", next page shows the 2 others, 52 distinct names across the pages, SQL count 52, no console error. "List refreshes after an import" and "start index reset after an import" are BLOCKED | `TC26-page1.png`, `TC26-page2.png`, `sql-t6` |

### Default template (R6, BR6)
| TC | Result | Seen | Evidence |
|---|---|---|---|
| TC-27 | **PASS** | Study C (no default template): `This study has no default template. Set a default template in Study Configuration and import again.` (error style, 0.5 s, nothing created) | `TC27-2-result.png` |
| TC-28 | **PASS** | Study D (default = empty template `ZZ-QA-AHA-TBD-empty-template (delete me)`, Id 23): `The default template has no questions. Add questions to the template and import again.` | `TC28-2-result.png` |
| TC-29 | BLOCKED | Import blocked. Form path (not the import code): new survey takers get the template link and `QuestionsTotal` = 12 (`sql-t3`) | |
| TC-30 | **PASS** | Study C with F-02 (bad headers): the no-default-template message comes first | `TC30-2-result.png` |

### Unreadable files, row cap (R7)
| TC | Result | Seen |
|---|---|---|
| TC-31 | INCONCLUSIVE | Renamed text file: file-error message, nothing created, Import disabled after, no console error. Same text as for a valid file |
| TC-32 | INCONCLUSIVE / observed | F-25 (zip header + garbage): file error. F-24 (0 bytes): Import stays disabled, cannot be submitted |
| TC-33 | INCONCLUSIVE | `.csv` renamed `.xlsx`: file error (not imported: good, but not distinguishable) |
| TC-34 | BLOCKED | F-28 (201) and F-29 (198 + 3 empty): file error instead of the row-cap message / acceptance |
| TC-35 | **needs developer build** | Not run, as instructed |
| TC-36 | PASS (static) | `oml export` / `describe` of the merged UI file (`r3/CVP_ValueDiscovery.merged.oml`, identical to what was published according to Review 3b) and the published CS: aggregates only before the loops (`GetValueDiscoveryById`, `GetDefaultTemplateLink`, `GetTemplateQuestions` max 1, `GetSurveyTakersByValueDiscoveryId` max 10000); loops call only `SurveyTaker_NormalizeEmail`, `SurveyTaker_Validate`, `ListAppend` and `ImportSurveyTakerRow`; both `LogMessage` calls use fixed texts; handlers `abortTransaction: true`, `logError: false`; `SurveyTaker_Validate` and `SurveyTaker_NormalizeEmail` are public pure actions. Not a proof about the published v529 itself (file-based), see limits |
| TC-37 | NOT VERIFIABLE | Needs a working import first, and cannot be forced reliably |

### Security, form validation (S1)
| TC | Result | Seen | Evidence |
|---|---|---|---|
| TC-50 | **PASS** | No login: the study URL redirects to `/CVP/Login`, no Import button | `TC50-anon.png` |
| TC-51 | PASS (limited) | Response of `ActionImportSurveyTakersList` on the file-error path holds only `Summary` and an empty `Items` (441 bytes), no `ExistingEmails`, no other study's data. Not checked on a result with rows (blocked) | `TC01-response.json` |
| TC-52 | **PASS** (form path) | Server-side validation reached through the form: Name of only spaces gives `Name is required.`, e-mail `a@b` gives `Email is not valid.`, both inside the popup, popup open, nothing created (SQL). No bypass of the screen was tried | `TC52-name-spaces-form.png`, `TC52-email-ab-form.png` |
| TC-53 | NOT RUN | IDOR is the known baseline gap, recorded, not tested. Logs after TC-35: developer only |

### Regression (4c)
| TC | Result | Seen | Evidence |
|---|---|---|---|
| TC-60 | PASS | Study list loads (20 rows), Study 42 Survey Takers opens, "1 to 45 of 45 items", 45 rows, the `Pagination` control is present, 0 console errors | `TC60-studies.png`, `TC60-study42-list.png` |
| TC-61 | PASS | Create with the form (Id 81, template link and 12 questions); edit with the form: Title changed from Manager to Director and saved (`sql-t7`) | `TC61-edit-title.png` |
| TC-62 | PASS | Add Template popup of a survey taker opens as before (Study 42, read only, not saved) | `TC62-add-template-popup.png` |
| TC-63 | PASS | Study 42 = 45 survey takers and Study 43 = 3, the same as at the start of the run (`sql-base`, `sql-t8`); no write to either study. I had no baseline taken before the publish (publish was already done when I started): the reference is the count from the UAT-04 run and the spike (17 + 28), which matches | `sql-t8.csv` |
| TC-64 | BLOCKED | UAT-04 files cannot be imported (DEF-01); F1 was tried: file error | `TC01-u1` |

## 4. Acceptance criteria (spec v0.5), slice 1
| AC / BR | Status | Evidence |
|---|---|---|
| R2 file made from the template is read | **FAIL** | DEF-01, TC-01 |
| R2 wrong headers / no readable e-mails / no data rows | NOT VERIFIABLE until DEF-01 (message appears for all files; "no data rows" text FAIL) | TC-02 to TC-10 |
| R3 row validation on import | BLOCKED (DEF-01). Server-side rules proved through the form: Name required, e-mail format (TC-52) | TC-11 to TC-16, TC-52 |
| R4 duplicate with the form (active and inactive) | **PASS** | TC-21, TC-21b |
| R4 same file twice / duplicate in the file | BLOCKED (DEF-01) | TC-17, TC-18 |
| R5 result popup (totals, table, disabled button, one import per file, refreshed list) | BLOCKED (DEF-01). Button states, persistence, reset on close, pagination of 50 per page: PASS | TC-24, TC-25b, TC-26 |
| R6 default template checks | **PASS** (no default, no questions, check before the file). "Imported rows get the template" BLOCKED | TC-27, TC-28, TC-30 |
| R7 unreadable file / row cap / unexpected error on a row | BLOCKED or INCONCLUSIVE (DEF-01); unexpected error needs the developer build | TC-31 to TC-35 |
| BR1 template | slice 2, not run | |
| BR2 template headers only, trim, empty rows | FAIL / BLOCKED | DEF-01 |
| BR3 row rules | PASS on the form path, BLOCKED on the import path | TC-52 |
| BR4 unique per study, inactive counts, other study allowed | PASS on the form path; import path BLOCKED | TC-20, TC-21, TC-21b |
| BR5 result on screen with data row numbers | BLOCKED | |
| BR6 default template with at least one question | **PASS** | TC-27, TC-28, TC-30 |

## 5. What I need from the developer
1. **DEF-01:** the exception text of `ImportSurveyTakersList` in the Dev Service Center error log (or any other way to see why the read fails). My runs were on 2026-12-10, roughly 14:50 to 15:40 Dev time, Study Ids 44 to 47. Fix, publish, tell me "published", and I re-run the whole import part with the same scripts (about 10 minutes): `node batch.js <study>:<file>:<label> ...` after `python -I mkfiles.py <dir>`.
2. TC-35 later, with the temporary Title-60 build (test plan 4.4).
3. Decide on KG-1 (edit to a duplicate e-mail is accepted): out of scope per design, but BR4 says unique per study.

## 6. Test data created in Dev (nothing deleted; for the developer to clean up)
| Kind | Record | Notes |
|---|---|---|
| Study | **44** `ZZ-QA-AHA-TBD-import (delete me)` | Study A. Default template link Id 35 (QuestionTemplate 19 "Paulo test template") |
| Study | **45** `ZZ-QA-AHA-TBD-import-B (delete me)` | Study B. Default template link Id 36 (template 19) |
| Study | **46** `ZZ-QA-AHA-TBD-import-C (delete me)` | Study C, no default template |
| Study | **47** `ZZ-QA-AHA-TBD-import-D (delete me)` | Study D. Default template link Id 37 (empty template 23) |
| Study | **48** `ZZ-QA-AHA-TBD-import-D (delete me)` | **Accidental duplicate** of Study D (created twice by my script). No data, no template |
| Question template | **23** `ZZ-QA-AHA-TBD-empty-template (delete me)` | Created in Backoffice > Question Templates, no questions |
| Survey takers, Study 44 | Ids **79 to 131** (53 ids, 52 rows: 79 `QA Form Seed 1` (active), 80 `QA Inactive 1` (inactive), 81 `QA Form New 2` (its e-mail was changed to the one of 79 by TC-61), 82 is in Study 45, then `QA Page 1..49`) | All on `@example.invalid`. Each has a `QuestionTemplateSurveyTaker` row (template 19, 12 questions). Count check: `SELECT COUNT(*) ... WHERE ValueDiscoveryId = 44` = 52 |
| Survey taker, Study 45 | Id **82** `QA Form Seed B1` (`qa.form.1@example.invalid`) | with template link |
| Inferred, not checked | `CVPUser` and `CVPUserResource` rows for the new `example.invalid` e-mails (from `SurveyTakerSetup`) | per the KB |
| Not created | No survey taker from any import: all import attempts created 0 rows (SQL). Studies 42 and 43 were only read |
| Contacts and accounts of the 5 studies | account `ZZ QA Account` (existing name reused), contact `qa.contact@example.invalid` | |
Files with personal data: none (fake data only). Local test files: QA scratchpad `qa-s1/files/`.

## 7. Limits of this run
- DEF-01 hides most of the feature; the pass list is mostly the form path, the template checks and the UI states.
- No before-publish baseline of my own (see TC-63).
- TC-36 is a static check of the pulled files in the scratchpad (merged file approved in Review 3b, published CS), not a pull of v529/v196 from the server (no Service Studio access used).
- The look of the result colours (tokens) and phone width are manual items (4b), not tested: no result with rows could be produced; only the error-style message was seen (red left border, readable text, `TC01-2-result.png`).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |
