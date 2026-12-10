# AHA-TBD — Fix the Excel import of survey takers — Test Plan & Cases

Status: Draft
Version: 0.2
Author: os-qa-tester
Date: 2026-12-10
Based on: 01-spec.md v0.5 (developer-approved 2026-12-10; PO approval pending), 02-design.md v0.2 (approved by the developer 2026-12-10), 04-tasks.md, `spike-t0-excel-node.md`, `projects/ibd/docs/04-uat-04-import-test-run.md`.

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-10 | First draft from spec v0.4 |
| 0.2 | 2026-12-10 | Spec v0.5: one fixed file-error message (BR2) in every expected text; Gherkin now exists for the form duplicate, one import per file and the 200-row limit (mapped to TC-21, TC-25, TC-34); TC-19 (inactive survey taker via the Active switch of the form) and TC-28 (empty template created in Backoffice > Question Templates) need neither SQL nor the developer; both records added to the cleanup list; Questions 1, 2, 3, 4, 7 closed |
**File-error message (spec BR2), used as `<FILE-ERROR>` in every expected result below:** `The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row.` It must be persistent (stays until the popup is closed or another file is chosen).
Nothing in this file has been executed. Section 5 is empty until each slice is published in Dev.

## 1. Scope & Strategy
- **Under test:** the import popup of `SurveyTakersList` (study > Survey Takers > Import Survey Takers), `ImportSurveyTakersList`, `ImportSurveyTakerRow`, `GetSurveyTakersTemplate` (module `CVP_ValueDiscovery`), `SurveyTakerSetup`, `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` (module `CVP_ValueDiscovery_CS`), the form handlers in `SurveyTakerForm.SaveOnClick`, and the list pagination. Dev only (`gcsi-dev.outsystemsenterprise.com`).
- **Levels and types:**
  - UI end to end with Playwright through `os-visual-check` (helper script style of the spike: `imp2.js`): import, read the popup, read the list, count rows, console errors.
  - Data checks with SELECT-only queries in the SQL Sandbox (module `CVP_ValueDiscovery_CS`): `SurveyTaker`, `QuestionTemplateSurveyTaker`, `CVPUser`, `CVPUserResource`. No data-changing SQL.
  - Export check: `download.js` + `xlsxsummary.js` for the template (R1).
  - Static check of the staged/published model with `oml` (`describe`, `inspect`): Max Records, no query in the loop, exceptions, descriptions on the new public elements, site property default 200.
- **Slices (run after each publish):**
  - **S1** (R2, R3, R4, R5, R6, R7 and the form path of BR4): needs `CVP_ValueDiscovery_CS` and `CVP_ValueDiscovery` published together (design section 10).
  - **S2** (R1): the template.
  - Until S2 is published the template still contains real data (UAT-04 H6): do not open or keep that file; the S1 files are built by script, not from the template download.
- **Entry criteria:** spec and design approved (done; PO approval of the spec still pending, recorded in `00-feature.md` before development); baseline of section 4.1 captured before the publish; `os-reviewer` APPROVED on the staged result; developer says "published".
- **Exit criteria:** every AC (R1 to R7) and every BR (BR1 to BR6) has PASS, or an explicit NOT VERIFIABLE with reason and the developer's acceptance; every test marked "needs developer build" either ran or is accepted as not run by the developer; no open BLOCKER or MAJOR defect; no new console error; database state matches the on-screen result in every import test; QA data listed in 4.3 cleaned with the developer's approval.
- **Out of scope (spec section 2):** business unit, role level, role type and expiry import; deleting survey takers; the resend warning; cleanup of existing duplicates and the unique index; existing survey takers without a template; completion percentage; sending e-mail; editing a survey taker to a duplicate e-mail (known gap, design R7 risk: the test only **records** it); IDOR/ownership (known BLOCKER in the baseline, recorded, not fixed here).
- **Safety rules for every test:** only fake data on `example.invalid`; never click "Send survey"; never trigger an e-mail; never run SQL that changes data; do not touch study 42 or 43 for writes, nor any other study; Pre-prod/Prod not touched. Credentials from `~/.claude/tools/browser/config.env`, never printed.

## 2. Traceability Matrix
| Requirement / rule | Test cases |
|---|---|
| R1 clean template | TC-40, TC-41, TC-42 |
| R2 file made from the template | TC-01 |
| R2 file not made from the template (headers, row 1, case) | TC-02, TC-03, TC-04, TC-05, TC-06 |
| R2 header row but no readable e-mails | TC-07, TC-08 |
| R2 file without data rows | TC-09, TC-10 |
| R3 invalid row (spec scenario 10 rows) | TC-11 |
| R3 field boundaries and trimming | TC-12, TC-13, TC-14, TC-15, TC-16 |
| R4 same file twice | TC-17 |
| R4 repeated e-mail inside one file | TC-18 |
| R4 add with the form using an e-mail already in the study (v0.5 scenario) | TC-21 (active), TC-21b (inactive) |
| BR4 inactive and other study | TC-19, TC-20 |
| R5 result, disabled button, persistence, refresh, pagination | TC-22, TC-23, TC-24, TC-25, TC-26 |
| R5 one import per file (v0.5 scenario) | TC-25b |
| R7 more rows than the limit (v0.5 scenario) | TC-34 |
| R6 no default template / template without questions / with template | TC-27, TC-28, TC-29, TC-30 |
| R7 unexpected error on a row (needs developer build) | TC-35 |
| R7 unreadable file (same message as headers, BR2) | TC-31, TC-32, TC-33 |
| BR1 template generated, not read from data | TC-40, TC-41 |
| BR2 only template headers, case-sensitive, trim, empty rows ignored, other headers ignored | TC-02 to TC-10, TC-13, TC-15 |
| BR3 row rules (Email, Name, Title, trim, rest continues) | TC-11 to TC-16 |
| BR4 unique per study by e-mail, trimmed, case-insensitive, active and inactive | TC-17 to TC-21 |
| BR5 result on screen, data row number, e-mail, reason | TC-15, TC-22, TC-23, TC-24 |
| BR6 default template with at least one question | TC-27, TC-28, TC-29 |
| Non-functional: row cap 200 (site property), no query in loop, server-side validation | TC-34, TC-36, TC-52, TC-53 |
| Security / roles | TC-50, TC-51, TC-53 |
| Concurrency / double submit | TC-25, TC-25b, TC-37 |
| Regression of touched modules | TC-60 to TC-64 |
| Manual | MT-1 to MT-5 (section 4b) |

## 3. Test Cases
Type: A = automated (Playwright / SQL / export), M = manual. Priority: H, M, L. "Study A" = the dedicated QA study (4.3). Expected results come from the spec and design only; where the design is the only source, it is cited. The default result text format is "N created, N skipped, N rejected" (design 5).

### 3.1 Slice S1

#### Headers and file structure (R2, BR2)
| TC | Title | Type / Pri | Preconditions | File (4.2) and steps | Expected |
|---|---|---|---|---|---|
| TC-01 | Template-made file is read | A / H | Study A has a default template with questions | F-01 (headers Name, Email, Title, 3 valid rows). Import | Name, Email, Title stored for 3 rows (SQL); result 3 created, 0 skipped, 0 rejected; no error message |
| TC-02 | Headers in lower case | A / H | As TC-01 | F-02 (`name`, `email`, `title`). Import | Nothing created (SQL count unchanged). Persistent message in the popup equal to `<FILE-ERROR>` |
| TC-03 | Headers in upper case | A / M | As TC-01 | F-03 (`NAME`, `EMAIL`, `TITLE`) | Same as TC-02 |
| TC-04 | Only the Email header in lower case | A / H | As TC-01 | F-04 (`Name`, `email`, `Title`, 2 rows with data) | Nothing created. Persistent `<FILE-ERROR>` (spec R2 scenario 3 and BR2: the same message; the design 4.2 step 6 text differs, see Q10) |
| TC-05 | Headers not in the first row (title line above) | A / H | As TC-01 | F-05 (row 1 text line, row 2 headers, 1 data row) | Nothing created; persistent `<FILE-ERROR>` |
| TC-06 | Empty first row, headers in row 2 | A / M | As TC-01 | F-06 | Nothing created; persistent `<FILE-ERROR>` |
| TC-07 | Header row, `Name` only (no Email column) | A / H | As TC-01 | F-07 (one column `Name`, 3 rows) | Nothing created (no empty survey takers: SQL count unchanged); persistent `<FILE-ERROR>` (spec R2 scenario 3) |
| TC-08 | Email column present but all Email cells empty | A / H | As TC-01 | F-08 (`Name`, `Email`, `Title`, 3 rows with Name, Email empty) | Nothing created; persistent `<FILE-ERROR>` (spec R2 scenario 3, BR2) |
| TC-09 | Header-only file | A / H | As TC-01 | F-09 | Nothing created; message "The file has no data rows." (design 4.2 step 5) |
| TC-10 | Only empty or space-only rows below the header | A / H | As TC-01 | F-10 (header, 2 empty rows, 2 rows of spaces in all three cells) | Nothing created; "no data rows" message (space-only rows dropped after trimming, design step 6) |
| TC-10b | Extra columns are ignored | A / M | As TC-01 | F-11 (`Name`, `Email`, `Title`, `Business Unit` text, `Role Level` number, `Notes`) | Import works; 3 created; Business unit, role level not stored (SQL null). No "invalid type" error (UAT-04 H7 no longer happens because the structure has only three attributes) |

#### Row validation (R3, BR3)
| TC | Title | Type / Pri | Preconditions | File and steps | Expected |
|---|---|---|---|---|---|
| TC-11 | Spec scenario: 10 rows, rows 4, 5, 7 bad | A / H | Study A with default template | F-12 (row 4 invalid e-mail `not-an-email`, row 5 Name empty, row 7 Title of 60 chars; also run variant with row 4 e-mail empty) | 7 created (SQL 7 new rows). Result lists data rows 4, 5, 7 as rejected, each with email, reason: `Email is not valid.` (or `Email is required.`), `Name is required.`, `Title is longer than 50 characters.`. Good rows kept (rollback of UAT-04 H4 gone) |
| TC-12 | Email boundaries | A / H | Same | F-13: Email 250 chars valid format (accepted), 251 chars (rejected `Email is longer than 250 characters.`), empty (rejected `Email is required.`), `not-an-email`, `a@b` , `x@@example.invalid` (rejected `Email is not valid.`) | Per row as stated; counts match SQL. Note: whether the platform `EmailAddressValid` accepts a 250-char address is not specified: record the actual, see risks |
| TC-13 | Name and Title boundaries | A / H | Same | F-14: Name 256 (accepted), Name 257 (rejected), Title 50 (accepted), Title 51 (rejected), Title empty (accepted: not required), Name 1 char (accepted) | Accepted rows stored in full length (SQL LEN); rejected rows show `Name is longer than 256 characters.` / `Title is longer than 50 characters.` |
| TC-14 | Several rule breaks in one row | A / M | Same | F-15 (one row: empty Name, `bad` e-mail, Title 51) | One rejected row; reason lists all broken rules joined with "; " (design 4.1) |
| TC-15 | Trim and empty-row numbering | A / H | Same | F-16: row with spaces around all values (created trimmed: SQL shows no spaces); a space-only row in the middle (ignored: not counted, not rejected); a fully empty row in the middle; later bad row | Spaces removed in stored values (BR3). Space-only and empty rows are not in the result. "Data row" number of the bad row = position among the non-empty rows (BR5), may be lower than the Excel row; the e-mail and name shown identify the line. Also verifies the base of `CurrentRowNumber` (design risk R2): row numbers 1-based, first data row = 1 |
| TC-16 | Non-text cells | A / M | Same | F-17: Name 777 (number), Title 12345 (number), Title date cell, Title 3.5, Email 4242, text cell `00123` in Title | Name and Title accepted as text (`777`, `12345`, `3.5`, date as `2026-12-09 00:00:00` per spike C6; record the stored value of `00123`); Email `4242` rejected as `Email is not valid.`. No type error for the whole file |

#### Duplicates (R4, BR4)
| TC | Title | Type / Pri | Preconditions | File and steps | Expected |
|---|---|---|---|---|---|
| TC-17 | Same file twice | A / H | Study A empty of F-18 e-mails | Import F-18 (6 valid), then F-18 again | First: 6 created. Second: 0 created, 6 skipped, each with data row, e-mail and reason `Already in this study`; SQL still 6 rows for those e-mails |
| TC-18 | Repeated e-mail inside one file | A / H | Study A | F-19: row 1 `qa.dup@example.invalid`, row 2 `  QA.DUP@Example.Invalid  `, row 3 distinct | Row 1 created; row 2 skipped `Duplicate in the file`; row 3 created; SQL 2 rows |
| TC-19 | Duplicate of an inactive survey taker | A / H | In Study A, open a survey taker with the form and turn the **Active switch** off, save (through the UI; no SQL, no developer). Record its e-mail X in the cleanup list | F-20 with e-mail X | Skipped `Already in this study`; no new row (BR4 counts inactive) |
| TC-20 | Same e-mail in another study is allowed | A / H | Study B (4.3) without that e-mail; the e-mail exists in Study A | Import F-18 into Study B | 6 created in Study B; Study A unchanged |
| TC-21 | Duplicate with the form (spec R4 scenario "add with the form") | A / H | Study A has active e-mail X | Add survey taker with the form, same e-mail X (also in other case and with spaces) | Nothing created (SQL); a message inside the popup says the e-mail is already in this study; popup stays open; `Done` not triggered, list not refreshed by it. A new e-mail with the form still works |
| TC-21b | Duplicate with the form, inactive e-mail | A / M | The inactive survey taker of TC-19 | Add survey taker with the form using its e-mail | Same as TC-21 (spec: "active or inactive") |

#### Result, button, list (R5, BR5)
| TC | Title | Type / Pri | Preconditions | File and steps | Expected |
|---|---|---|---|---|---|
| TC-22 | Result popup content | A / H | Study A | F-12 | Totals line `7 created, 3 skipped/rejected...` in the exact form `N created, N skipped, N rejected`; a table with columns Data row, Email, Name, Result, Reason for skipped and rejected rows only; container with `role="status"`; table has header cells; result is text, not colour only; message type Warning when anything skipped or rejected |
| TC-23 | All good: success message | A / M | Study A | F-01 | Totals 3 created; Success message; no table |
| TC-24 | Result stays until Close | A / H | After TC-22 | Wait 15 s; navigate within the popup; check no fading toast. Click Close; reopen popup | Result still visible during the wait. After Close the popup state is reset (no file name, no result); the list behind is already refreshed |
| TC-25 | Import disabled while running; double click | A / H | Study A, F-21 (200 valid rows, slow) | Select file; click Import twice fast | Import and Close disabled while running (`IsImporting`); exactly 200 rows created, no extra (SQL); a second click does not start a second import. After the end Import stays disabled (see TC-25b) |
| TC-25b | One import per file (spec R5 scenario) | A / H | After TC-22 (result shown) | Look at Import; choose another file (F-22) without closing the popup | While the result is shown Import stays disabled (clicking does nothing, no second import: SQL count unchanged). Choosing another file clears the previous result (totals, table, message) and enables Import. Also check: closing the popup and reopening starts clean |
| TC-26 | List refreshed and paginated | A / H | After TC-25 | Look at the list without reloading; page through | List shows the new survey takers without a manual reload (UAT-04 H1 gone); page size 50; 200 rows = 4 pages; all 200 reachable; row count in SQL equals the sum of the pages; first page start index reset to 0 after an import |

#### Default template (R6, BR6)
| TC | Title | Type / Pri | Preconditions | Steps | Expected |
|---|---|---|---|---|---|
| TC-27 | Study without default template | A / H | Study C (4.3): no default template | Import F-01 | Nothing created; persistent message: `This study has no default template. Set a default template in Study Configuration and import again.` |
| TC-28 | Default template with 0 questions | A / H | Study D (4.3): default template is a template I create empty in Dev under **Backoffice > Question Templates** (own record `ZZ-QA-AHA-TBD-empty-template (delete me)`, no questions added; no SQL, no developer) and set as default of Study D | Import F-01 | Nothing created; `The default template has no questions. Add questions to the template and import again.` |
| TC-29 | Default template with questions | A / H | Study A: default template, N questions | Import F-22 (3 valid rows) | Each new row has a `QuestionTemplateSurveyTaker` link to the default template and `QuestionsTotal` = N (SQL); `AnswersTotal` 0; Completed 0% shown |
| TC-30 | Template check comes first; existing survey takers untouched | A / M | Study C | Import F-02 (bad headers) into Study C | Message is the no-default-template one (check before reading the file, design step 3). Survey takers imported earlier in Study C stay without template (spec out of scope): SQL count and link rows unchanged |

#### Unexpected errors and unreadable files (R7)
| TC | Title | Type / Pri | Preconditions | Steps | Expected |
|---|---|---|---|---|---|
| TC-31 | Renamed text file | A / H | Study A | F-23 (`.txt` renamed `.xlsx`) | Nothing created; persistent `<FILE-ERROR>` (the same text as TC-02); Import button usable again after choosing another file; no console error beyond the known ones |
| TC-32 | Empty (0 byte) file and corrupt zip | A / M | Study A | F-24 (0 bytes), F-25 (zip header with garbage) | `<FILE-ERROR>` as TC-31 (or "No file was received." if the upload keeps no content: record) |
| TC-33 | `.csv` and `.xls` content | A / M | Study A | F-26 (a `.csv` renamed `.xlsx`), F-27 (real `.xls`, optional) | Per design: unreadable message. Unknown platform behaviour, record the actual; if it imports, raise it (spec: only `.xlsx` supported) |
| TC-34 | Row cap: 200 accepted, 201 rejected (spec R7 scenario "more rows than the limit") | A / H | Study A | F-21 (200) accepted, F-28 (201) rejected, F-29 (201 lines of which 3 empty = 198 kept) | 200: 200 created. 201: nothing created, `The file has 201 data rows; the maximum is 200.`. F-29: accepted (cap counts kept rows, design step 6; spec says "data rows"). Site property `SurveyTakerImportMaxRows` = 200 (static) |
| TC-35 | Forced database error on one row (**needs developer build**) | A / H | Temporary Dev build with the Title validation limit raised to 60 (4.4); Study A | Import F-30 (5 rows: row 3 Title of 55 chars, others valid) | Rows 1, 2, 4, 5 created and kept; row 3 rejected with `Unexpected error. The row was not created.`; no exception text, no value in the result; SQL: no `SurveyTaker` of row 3, and no partial `CVPUser` / `CVPUserResource` for its e-mail; counts in the result equal SQL. This proves ADR-02 (abort and continue) |
| TC-36 | No query in the loop (static) | A / M | Published model | `oml studio pull` + `oml describe/inspect` of `ImportSurveyTakersList` | One aggregate for existing e-mails before the loop; two for BR6; no aggregate/server action inside the loop other than `ImportSurveyTakerRow`; no PII in `LogMessage`; descriptions on the new public CS elements |
| TC-37 | Import interrupted | M-limited / M | Study A | While a 200-row import runs, reload the page or close the tab | Count the rows created in SQL; second import of the same file skips the existing ones and creates the rest (design 5 message text cannot be forced reliably: NOT VERIFIABLE by automation) |

### 3.2 Slice S2
| TC | Title | Type / Pri | Preconditions | Steps | Expected |
|---|---|---|---|---|---|
| TC-40 | Template content | A / H | S2 published; Study A with survey takers | Click "Download template" (`download.js`), read with `xlsxsummary.js` | File name `SurveyTakersTemplate.xlsx` (unchanged existing name, decision 2026-12-10); exactly 3 headers `Name`, `Email`, `Title`; 2 data rows; both e-mails on `example.invalid`; names and titles fictional (design: Alex Example, Sam Sample); no cell equal to the Name or Email of any `SurveyTaker` in Dev (SQL compare); no genesys.com address |
| TC-41 | Template is the same in every study | A / M | Study with 0 survey takers (C) and Study A with many | Download from both | Identical content (UAT-04 H6 gone); no query on `SurveyTaker` (static, TC-36) |
| TC-42 | Template round trip | A / H | Template downloaded | Import the downloaded template unchanged into a clean study, then again | First: 2 created (Alex Example, Sam Sample are fake survey takers: clean later); second: 2 skipped. Confirms the template headers match the reader. Needs the default template in the study |

### 3.3 Security and roles (S1)
| TC | Title | Type / Pri | Steps | Expected |
|---|---|---|---|---|
| TC-50 | Anonymous access | A / H | Open the study Survey Takers URL without login | Redirect to login; no import possible; same as before |
| TC-51 | Registered user, normal access | A / M | Log in as the developer's user | Same access as today; no new role or screen; no exposure of other studies' e-mails in the result or in the network response (check the response of `ActionImportSurveyTakersList`: only summary and items of the file; `ExistingEmails` absent) |
| TC-52 | Server-side validation | A / M | Static check (`oml`) that BR3 rules are in `SurveyTaker_Validate` called by `SurveyTakerSetup`; if reachable, submit the form with Name empty by bypassing the screen | Rejected with `SurveyTakerInvalid`, message in the popup, nothing created. If the bypass is not reachable: NOT VERIFIABLE at runtime, static only |
| TC-53 | IDOR and no PII in logs (record only) | A / M | Check whether `ValueDiscoveryId` can be tampered through the UI (it cannot without a custom call); look in Service Center logs is not allowed to me: ask the developer to confirm that logs hold no e-mail/name after TC-35 | Known gap (baseline): record as KNOWN, not a defect of this feature. Logs: confirm with the developer (NOT VERIFIABLE by me) |

### 3.4 Regression (see section 4c)
| TC | Title | Type / Pri | Steps | Expected |
|---|---|---|---|---|
| TC-60 | Study list and Survey Takers list open | A / H | Open Studies, open study 42 Survey Takers | Page loads, no new console error; same counts as the baseline (4.1) |
| TC-61 | Survey taker form: create and edit | A / H | In Study A, add one new survey taker by form (new e-mail), edit it (change Title) | Created; edit works as before (edit branch unchanged); the new row gets the default template |
| TC-62 | Other popups of the list | A / M | Open Add Template popup and the row actions (without clicking Send survey) | Open as in the baseline screenshots |
| TC-63 | Existing data unchanged | A / H | Counts per study 42 and 43 and study A vs baseline | Study 42: counts equal the baseline (4.1) after all tests; study 43 untouched |
| TC-64 | UAT-04 files F1 to F6 re-run in Study A | A / H | Re-run the files from the UAT-04 run built in 4.2 (F1 template layout, F2a lower, F2b descriptive headers, F2c `E-mail`, F3 duplicates, F4a/b/c, F5, F6) | Expected under the new behaviour, not the old: F1 created; F2a/F2b headers message; F2c `E-mail` is **not promised** (design: do not test as a requirement; record the actual); F3 skipped duplicates; F4 rows rejected, rest kept; F5 extra columns ignored; F6 with template links |

## 4. Automation
### 4.1 Baseline to capture BEFORE the publish (read-only)
Capture with `os-visual-check --phase before` and SQL SELECT, store in `projects/ibd/features/AHA-TBD-ibd-import-survey-takers/evidence/before/` (screenshots) and `projects/ibd/evidence/private/import-takers/` (data, git-ignored):
1. Screens: Study 42 Survey Takers list (first page and the full list size: it has no pagination today, `MaxRecords` 50), the Import popup open (empty), the Import popup with a file selected (F-01), and after clicking Import in the **current** build in the dedicated Study A (silent success, UAT-04 H1; use Study A to avoid touching study 42; record that the pre-change import created rows, which are removed or counted in the cleanup).
2. Template: download the current template and **inspect only headers, row count and whether any e-mail is on a real domain**; do not keep the file (it contains someone else's data, UAT-04 H6); delete after inspection.
3. Counts: `SELECT COUNT(*)` of survey takers of study 42 total, active, inactive, with and without `QuestionTemplateSurveyTaker`, and number of repeated e-mails (UAT-04 left 17 plus 28 spike rows, including 5 empty ones and duplicates). Same for study 43 (counts only). These counts are the reference for TC-63. Expected today: study 42 holds duplicates; they must stay (cleanup out of scope).
4. Model: `oml studio pull CVP_ValueDiscovery` and `CVP_ValueDiscovery_CS` (published v528 and v195, check `oml studio versions` for a newer publication before the run) and `oml describe` of `ImportSurveyTakersList`, `GetSurveyTakersTemplate`, `SurveyTakerSetup`, as before-evidence for TC-36.
5. Console errors on the list page (known errors recorded to tell new from old).

### 4.2 Test data and how to build the `.xlsx` files
- Build every file with Python `openpyxl` run as `python -I mkfiles.py <outdir>` (script kept in the QA scratchpad, not in the repo; files and outputs go to `projects/ibd/evidence/private/import-takers/files/`, which git ignores). Header cells are plain text in row 1 unless said otherwise. Naming of people: `QA Import <FileId> <n>`. E-mail pattern: `qa.<fileid>.<n>@example.invalid`. Never use a real name or domain. Never touch the Send survey button.
- Default sheet is the first sheet; one sheet only.

| File | Content (rows below the header; header Name, Email, Title unless said) | Used by |
|---|---|---|
| F-01 | 3 valid rows (QA Import F01 1..3, Operations Manager) | TC-01, TC-23, TC-30 |
| F-02 | headers `name`, `email`, `title`, 2 rows | TC-02, TC-30 |
| F-03 | headers `NAME`, `EMAIL`, `TITLE`, 2 rows | TC-03 |
| F-04 | headers `Name`, `email`, `Title`, 2 rows | TC-04 |
| F-05 | row 1 text line, row 2 headers, row 3 data | TC-05 |
| F-06 | row 1 empty, row 2 headers, row 3 data | TC-06 |
| F-07 | only column `Name`, 3 rows | TC-07 |
| F-08 | headers ok, 3 rows with Name and Title, Email empty | TC-08 |
| F-09 | header only | TC-09 |
| F-10 | header, 2 empty rows (styled), 2 rows with three cells of spaces | TC-10 |
| F-11 | headers + `Business Unit` (text `Bank`), `Role Level` (number 1), `Notes`; 3 valid rows | TC-10b |
| F-12 | 10 rows per spec R3: row 4 Email `not-an-email` (variant B: empty), row 5 Name empty, row 7 Title of exactly 60 chars; others valid | TC-11, TC-22, TC-26 |
| F-13 | Email cases: 250 chars (local part of 3 labels, ends `.example.invalid`), 251 chars, empty, `not-an-email`, `a@b`, `x@@example.invalid`; Name valid | TC-12 |
| F-14 | Name 256, Name 257, Title 50, Title 51, Title empty, Name 1 char | TC-13 |
| F-15 | one row: Name empty, Email `bad`, Title 51 chars | TC-14 |
| F-16 | row 1 values with spaces around all three; space-only row; fully empty row; valid row; invalid row (Name empty); valid row | TC-15 |
| F-17 | numeric Name 777, numeric Title 12345, date Title 2026-12-09, decimal Title 3.5, numeric Email 4242, text cell `00123` in Title | TC-16 |
| F-18 | 6 valid rows | TC-17, TC-20, TC-42 |
| F-19 | rows: `qa.dup@example.invalid`; `  QA.DUP@Example.Invalid  `; a distinct one | TC-18 |
| F-20 | one row with the e-mail of the inactive survey taker | TC-19 |
| F-21 | 200 valid rows, e-mails `qa.f21.<n>@example.invalid` | TC-25, TC-34 |
| F-22 | 3 valid rows | TC-29 |
| F-23 | text file renamed `.xlsx` | TC-31 |
| F-24 / F-25 | 0 byte file / `PK` header plus random bytes | TC-32 |
| F-26 / F-27 | csv renamed `.xlsx` / real `.xls` (optional, needs another library) | TC-33 |
| F-28 | 201 valid rows | TC-34 |
| F-29 | 198 valid rows plus 3 fully empty rows in the middle (201 lines) | TC-34 |
| F-30 | 5 rows, row 3 Title of 55 chars, others valid | TC-35 (needs developer build) |
| F-31 | accents: Name `Jose Nunez` written with accents, headers with accent `Título` instead of Title (variant file) | TC-64, risk "accents" |

### 4.3 Dev environment rules and QA data
- **Dedicated studies** (created by me through the UI, Dev only, never reuse study 42 or 43, never any production-like study):
  - **Study A** `ZZ-QA-AHA-TBD-import (delete me)`: default template with questions (use the existing template "Paulo test template", 12 questions, or one the developer names). All S1 tests except the ones below run here.
  - **Study B** `ZZ-QA-AHA-TBD-import-B (delete me)`: default template; used for TC-20 and TC-42.
  - **Study C** `ZZ-QA-AHA-TBD-import-C (delete me)`: no default template; TC-27, TC-30, TC-41.
  - **Study D** `ZZ-QA-AHA-TBD-import-D (delete me)`: default template with no questions (TC-28; the empty template is created by me in Backoffice > Question Templates).
  - Study accounts and contacts on `example.invalid`.
- Studies B to D are a small extension of the study named in the task; if the developer wants only one, TC-20, TC-27, TC-28 and TC-41 become NOT VERIFIABLE.
- **Cleanup list** (for the developer's approval; I delete nothing): the four studies above and their survey takers; `CVPUser` / `CVPUserResource` rows created for the `example.invalid` e-mails; `QuestionTemplateSurveyTaker` rows of those survey takers; the default-template links of studies A, B, D; the inactive survey taker made in Study A for TC-19 (e-mail X, deactivated with the Active switch); the empty question template `ZZ-QA-AHA-TBD-empty-template (delete me)` created in Backoffice > Question Templates for TC-28. Also the leftovers of previous runs: study 42 (UAT-04 and spike), unchanged by this plan.
- No SQL that changes data. SQL Sandbox is used with the developer's own credentials, SELECT only.
- The `os-visual-check` scenario is `visual-scenario.json` in this folder (to be created at execution) with the credentials from `config.env`; run `--phase before` before the publish and `--phase after` after, then `--report`.

### 4.4 Forced-error test build (TC-35): developer action
`SurveyTaker.Title` is limited to 50 characters in the database, and the new validation catches any value over 50 before the save, so the "unexpected error on a row" path (R7, ADR-02) cannot be reached by file content alone. The developer must (and I do nothing to a module):
1. Make a **temporary Dev-only build** where the Title limit in `SurveyTaker_Validate` is 60 (instead of 50), publish it in Dev, and tell me ("published, forced-error build").
2. I run TC-35 (F-30: Title of 55 characters passes validation and fails at the database) and capture the result and the SQL.
3. The developer then **restores the limit to 50** and publishes again. I re-run TC-11 (Title 60 rejected) to confirm the restore. The temporary build must never reach Pre-prod or Prod.
Until done, TC-35 is "needs developer build"; R7 "unexpected error" scenario stays NOT VERIFIED and the exit assessment is "not ready" for R7.

## 4b. Manual test script (for the developer)
Short checklist, after the automated run:
1. **Real Excel opened by a person:** download the template (S2), open it in Excel (not LibreOffice), fill 3 rows with fictional data, save, import; the result must read 3 created. Then change a header to lower case and import: the message must be understandable.
2. **Phone width (about 375 px):** open the result popup after TC-22; the popup scrolls, the table is readable (columns Data row, Email, Name, Result, Reason, long e-mails wrap), Import and Close are reachable.
3. **Tablet width** (768 px): same check, plus the pagination control under the list.
4. **Look and wording:** the result message is clear to an analyst (not technical), English, no spelling errors; the Warning colour and the text are consistent with the rest of the console; keyboard: Tab reaches file chooser, Import, Close; focus after the import lands somewhere sensible; screen reader announces the result (`role="status"`).
5. **A real Excel file from the analyst's world** (a list from Outlook or a CRM with extra columns and accents): import it into Study A and see that rejected rows make sense (locale, accents, decimal comma).
6. Confirm in Service Center (developer only) that the logs after TC-35 contain no e-mail, name or database message.

## 4c. Regression
`projects/ibd/regression.md` has no scenarios yet. Modules from the touch list: `CVP_ValueDiscovery`, `CVP_ValueDiscovery_CS`. Re-run after each slice: TC-60 to TC-64 and the baseline comparison. **Scenarios to add to `regression.md` after the feature (listed here; not edited by me):**

| Module | Scenario | Feature | Covers |
|---|---|---|---|
| CVP_ValueDiscovery | Import template-made file (F-01) and read the result popup | AHA-TBD-ibd-import-survey-takers | TC-01, TC-22 |
| CVP_ValueDiscovery | Import with bad headers (F-02, F-05, F-07): persistent message, nothing created | same | TC-02, TC-05, TC-07 |
| CVP_ValueDiscovery | Import mixed rows (F-12): 7 created, 3 rejected with reasons | same | TC-11 |
| CVP_ValueDiscovery | Import twice (F-18): second time all skipped | same | TC-17 |
| CVP_ValueDiscovery | Study without default template: import refused | same | TC-27 |
| CVP_ValueDiscovery | List pagination with 200 survey takers (F-21) | same | TC-25, TC-26 |
| CVP_ValueDiscovery | Download template and compare with the fixed content | same | TC-40 |
| CVP_ValueDiscovery | Survey taker form: new, duplicate e-mail, edit | same | TC-21, TC-61 |
| CVP_ValueDiscovery_CS | SQL: `SurveyTakerSetup` creates `SurveyTaker`, `CVPUser`, `CVPUserResource`, template link, `QuestionsTotal` for a valid row | same | TC-29 |
| CVP_ValueDiscovery_CS | SQL: same e-mail not created twice per study, allowed in another study | same | TC-17, TC-20 |

Result column in section 5 once executed. Later UAT groups (B, C, F) will touch the same modules: re-run these first.

## 5. Verification Results
Not executed. To fill after each publish (AC | status PASS/FAIL/NOT VERIFIABLE | evidence path).
| AC | Status | Evidence |
|---|---|---|
| R1 to R7, BR1 to BR6 | pending | — |

## 6. Defects
None yet.

## 7. Exit Assessment
Not ready: plan only, nothing executed, PO approval of the spec still pending (does not block testing; recorded). Ready for execution once the baseline of 4.1 is captured and the slices are published. R7 needs the developer build of 4.4. Exit criteria: section 1.

## Questions and gaps found (spec / design)
| # | Gap | Where | Impact |
|---|---|---|---|
| Q1 | CLOSED 2026-12-10: the single file-error message is fixed in spec BR2 and used in every expected text. | spec BR2 | none |
| Q2 | CLOSED 2026-12-10: spec v0.5 has Gherkin for the form duplicate (TC-21, TC-21b) and the 200-row limit (TC-34). Still without Gherkin, tested from the design only: `role="status"` on the result container (TC-22). | spec v0.5 | none for R4 and R7 |
| Q3 | CLOSED 2026-12-10: TC-19 uses the Active switch of the survey taker form in Study A (UI, no SQL, no developer). | spec BR4 | none |
| Q4 | CLOSED 2026-12-10: TC-28 uses an empty template created by me in Backoffice > Question Templates (own record). | spec BR6 | none |
| Q5 | Spec R3 scenario says Title of **60** characters is rejected; the forced-error build (design ADR-02, risk R3) changes the limit to 60, so the spec example value collides with the forced test: I use 55 for TC-35 and 60 for TC-11. | spec R3, design 12 R3 | None if confirmed |
| Q6 | Messages for rows: spec says reasons "already in this study" / "duplicate in the file" (lower case); design uses `Already in this study` / `Duplicate in the file`. Test accepts the design text. | spec R4 vs design 4.2 step 8 | Cosmetic |
| Q7 | CLOSED 2026-12-10: "one import per file" is in spec v0.5 (R5) and confirmed by the developer; tested in TC-25b. | spec R5 | none |
| Q8 | The 250-character e-mail boundary depends on `EmailAddressValid` rules (local part length): the design says valid and max 250 but does not say whether a 250-char but unusual address passes the format check. | design 4.1 | TC-12 records the actual, not a pass/fail on that row unless clarified |
| Q10 | NEW: spec BR2 fixes the message `The file could not be read. Use the template: ...` for the "no readable Email" case, while design 4.2 step 6 still has its own text `No Email column was recognised...`. The tests follow the spec; the design (or the build) must be aligned. | design 4.2 step 6 vs spec BR2 | If the build shows the design text, TC-04, TC-07, TC-08 FAIL |
| Q9 | Design states `.xls`/`.csv`, corrupt file, multiple sheets, accents in headers, locale and more than 200 rows read performance were not tested in the spike. Expected results come only from the generic file error message. | spike "cannot answer" | TC-31 to TC-34, F-31: record the actual behaviour as new findings |

## Risks and unknowns
- **`CurrentRowNumber` base** (0 or 1): checked by TC-15 (first data row must read 1); if off by one, defect for the developer to fix the constant (task 1.5).
- **Accents and punctuation in headers** (`Título`, `E_mail`): not promised; observed only (TC-64, F-31).
- **`.xls` / `.csv`:** spec says `.xlsx` only; actual node behaviour unknown (TC-33).
- **201 rows / 200-row run time:** about 1,800 queries inside `SurveyTakerSetup` (design 8); watch for the 180 s timeout, time the 200-row import (TC-25).
- **Locale:** decimals and dates are converted by the server locale; tested only as seen in Dev (TC-16).
- **Abort-and-continue with `CommitTransaction`** is unproven in this stack until TC-35 runs (design R3, MEDIUM).
- **Records I create in Dev (cleanup with the developer's approval):** studies A to D, the empty question template, the deactivated survey taker.
- **Two modules published together:** between the publication of the CS and the UI a duplicate on the form shows a toast with the exception text (design 10); test only after both are published.
- **Existing duplicates in study 42** and the edit path of the form (design R7) remain: recorded, not a defect of this feature.
- **PO approval pending** for the spec; results are valid for spec v0.4 only.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |
