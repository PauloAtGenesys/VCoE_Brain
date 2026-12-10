# UAT-04: Excel import of survey takers, Dev test run

- **Status:** Executed in Dev. 7 hypotheses tested; all but H4's "earlier rows kept" are confirmed or answered (see each section).
- **Author:** os-qa-tester. **Date:** 2026-12-09. **Environment:** Dev only (`gcsi-dev.outsystemsenterprise.com`), CVP_ValueDiscovery v528, CVP_ValueDiscovery_CS v195 (as in the baseline; not re-checked).
- **Where:** study "ZZ-QA-UAT04-import (delete me)" (Id 42) > Survey Takers > Import Survey Takers. Run by Playwright with my own copy of the auth state, plus SELECT-only queries in the SQL Sandbox (module `CVP_ValueDiscovery_CS`, ModuleId 424).
- **Evidence:** `projects/ibd/evidence/private/uat04/` (git-ignored): `T<n>-1-file-selected.png`, `T<n>-2-after-click-1500/6000.png`, `T<n>-3-list-after-reload.png`, `sql-q1..q8.csv/png`. Test files and scripts: `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/qa-import/` (`files/`, `mk.py`, `mk2.py`, `imp.js`).
- **Safety:** only fake data with `example.invalid`; "Send survey" never clicked; no e-mail triggered; no module changed; nothing published; Pre-prod/Prod not touched. The downloaded template (it contains someone else's data) was deleted from the scratchpad after inspection.
- **How each import was checked:** (a) what the user sees right after clicking Import (popup, message, list) and (b) the real state after a page reload plus SQL.

## Summary table
| Hyp. | Question | Result |
|---|---|---|
| H1 | Feedback and list refresh after import | **Confirmed defect.** Success gives no message, popup stays open, list does not refresh. Rows are created. Errors do show a red toast. |
| H2 | Name, Email, Title stored correctly | **Pass with the template headers** (`Name`, `Email`, `Title`, and `E-mail`). **Fail for other headers** (see below): whole import rejected with a toast. |
| H3 | Duplicates | **Confirmed defect.** Same file twice: 3 + 3 rows. Same e-mail twice in a file (also with different case): both rows created. |
| H4 | Blank/invalid e-mail, long name | Blank and invalid e-mails are **accepted and stored**. A Name over 256 or a Title over 50 characters **aborts the whole import and rolls back every row of that file** (no row kept) with the generic toast "Error executing query." |
| H5 | Template and question total | **Confirmed.** Without a default template: no template, no question total (0%). With one: template attached and `QuestionsTotal` = 12. Existing survey takers are not fixed afterwards. |
| H6 | Template contains real person data | **Yes** (redacted). One row from another study (a genesys.com address; the row is in study 24 "Demo Engagement"). I cannot tell if it is a real person or a seeded one. |
| H7 | Business unit, role level, role type, expiry | **Confirmed not imported.** The columns are even matched (a text value breaks the import), but the values are dropped. |

## H1. Feedback and list refresh
- **Steps:** study 42 (no survey takers) > Import Survey Takers > select `F1-template-layout.xlsx` (3 rows, headers Name/Email/Title) > Import. Observe at +1.5 s and +7.6 s, then reload.
- **Expected:** message with the result, popup closes, list shows the new rows.
- **Actual:** no message (no `feedback-message` element), popup **stays open** with the file name and an enabled Import button, the list behind it still says "No items to show..." (T1-2-after-click-6000.png). The POST `ActionImportSurveyTakersList` returned 200 and there were no console errors. After a reload the 3 rows exist (T1-3-list-after-reload.png), Status "Registered", Completed 0%.
- **Same view after a re-import (T2a):** the list in the open page still showed 3 rows while the database already had 6. Nothing tells the user it worked.
- **Result: FAIL** (confirms triage point 1). A tester sees nothing happen and clicks Import again.
- **Positive observation:** error cases do show a red toast (see H2, H4, H7), so the toast mechanism works; only the success path is silent.

## H2. Name, Email, Title mapping and header variants
- **Steps and result per file** (all in `files/`):
| File / headers | What the user saw | Stored (SQL) | Result |
|---|---|---|---|
| F1: `Name`, `Email`, `Title` (template layout) | nothing (H1) | Name, Email, Title correct for 3 rows (sql-q1) | PASS |
| F2c: `Name`, `E-mail`, `Title` | nothing | Name, Email, Title correct (QA Hyphen) | PASS |
| F2a: `name`, `email`, `title` (lower case) | red toast "None of the column headers match with the record attributes." | no row | FAIL (rejected, but the message does not say which headers are expected) |
| F2b: `Survey Taker Name`, `Email Address`, `Job Title` | same toast | no row | FAIL (same) |
- **Reading:** the Excel read is done against the survey taker's column labels. Observed: exact `Name`/`Email`/`Title` and `E-mail` work; lower case and descriptive headers do not. A tester who types its own headers gets a red toast and nothing is created, which they may report as "import does not work". With the downloaded template the three fields are stored correctly, so the "Name is missing" doubt of the original UAT-04 text is **not reproduced** with the template headers. Not tested: a file where only some headers match (for example only `Name`). By F4a (blank e-mail accepted) it would create rows without e-mail; this is an inference.
- **Result:** mapping itself PASS; header tolerance and error message FAIL (MINOR/MEDIUM).

## H3. Duplicates
- **Steps:** (1) import F1 again on a study that already holds its 3 rows. (2) import F3: row 1 `qa.dup@...`, row 2 `QA.DUP@...` (same e-mail, different case), row 3 a different e-mail.
- **Expected:** existing and in-file duplicates skipped or reported.
- **Actual:** (1) 6 rows (ids 23-25 and 26-28) with the same names and e-mails (T2a-reimport-same-file-3-list-after-reload.png, sql-q1). (2) all 3 rows created, both "dup" rows kept (ids 29-31). No warning in either case.
- **Result: FAIL** (confirms UAT-03). There is no check against existing survey takers of the study nor inside the file, case-insensitive or not.

## H4. Blank/invalid e-mail and very long values
| File | Content | Observed | State after |
|---|---|---|---|
| F4a | good, **blank e-mail**, **`not-an-email`**, good | no message | 4 rows created, including one with empty e-mail and one with `not-an-email` (sql-q2, ids 40-43) |
| F4b | good, **Name of 257 characters**, good | red toast "Error executing query." (console: ActionImportSurveyTakersList) | **0 rows**: the first, valid row was rolled back too. The identity counter jumped (ids 36-39 used and lost). |
| F4c | good, **Title of 60 characters** (limit 50), good | same toast | **0 rows** (same rollback) |
| F4 (first run, 5 rows: good, blank, invalid, 300-char name, good) | same toast | **0 rows**; ids 32-34 consumed, so rows 1-3 were inserted and then rolled back by the failure of row 4 | confirms F4b |
- **Expected:** a bad row is rejected with a reason; good rows are kept; or the whole file is validated before any row is written.
- **Actual:** no validation of e-mail (blank/invalid are stored; a survey taker without e-mail can never log in and "Send survey" would have no address). A text longer than the column makes the unhandled database error abort the request: all-or-nothing, with a generic message and no row number. So "earlier rows kept" is **false**: the whole file is rolled back (the transaction is aborted). The partial-import risk noted in the triage (rows created, others not) was **not** seen with these failures; it can still happen with a non-transactional failure such as a missing ExerciseType (not tested, I cannot change that setting).
- **Result: FAIL** (no validation, generic error).

## H5. Default template: without vs with
- **Steps:** (a) study 42 has no default template: after the F1 import, open the row action "Add template" for QA Alpha (T6a-no-default-add-template-view.png) and query `QuestionTemplateSurveyTaker` (sql-q1). (b) in Study Configuration select the template "Paulo test template" and "Set default template" (toast "Default template set"; `ValueDiscoveryQuestionTemplate` has the link, sql-q4). Import F6 (2 rows). Query again (sql-q3).
- **Expected:** imported survey takers get the default template and the questions total.
- **Actual:**
  - (a) No default template: the Add Template popup says "No items to show...", SQL shows no `QuestionTemplateSurveyTaker` row for any of the 15 survey takers imported before. Completed shows 0%. The survey taker would have no questions and "Send survey" is documented to fail without a template (not clicked).
  - (b) With the default template: both new survey takers have `QuestionTemplateId` = 19 and `QuestionsTotal` = 12, `AnswersTotal` = 0 (ids 48, 49). The survey takers imported **before** the template was set were **not** updated.
- **Result: PASS in the logic (template attached only if the default exists), FAIL in the user experience:** nothing warns that the study has no default template, and the rows silently stay without questions. This is the likely link with UAT-06 (completion %).

## H6. Does the downloaded template contain a real person's data?
- **Steps:** "Get Survey Takers List Template" (done before any row existed in my study). Read the file with openpyxl, printing only headers and the shape of the values.
- **Actual:** the file has the headers `Name`, `Email`, `Title` (only 3 columns, not "all entity columns" as the triage said) and **one data row**: a name, a **genesys.com e-mail** and a title, with filled values. The row matches an existing survey taker of another study (Id 2, study 24 "Demo Engagement", found by a SELECT of ids only). **Yes, it contains data of an existing survey taker; it is redacted here.** I cannot tell whether the person is real or a seeded demo user.
- **Result: FAIL.** A template must have headers only (or clearly fake data). If a user imports the file with the sample row, that address is invited to the study.

## H7. Business unit, role level, role type, access expiry
- **Steps:** (1) F5 with the headers `Business Unit`, `Role Level`, `Role Type`, `Access Expiration Date`, `Access Expiry`, `Status`, `Is Active` and text values. (2) after creating the business unit "ZZ QA BU" (Id 16) in the study, F5b with `Business Unit`=16, `Role Level`=1, `Role Type`=1 and `Access Expiration Date`=2027-06-30.
- **Expected:** values stored (the single form has those fields).
- **Actual:** (1) red toast "Excel read error in row 2: Column 'Business Unit' has an invalid type. Expected a 'Int64' but received a 'String'." and no rows. The column is matched, but it expects a numeric id, which a normal user does not know. (2) the row is created, but SQL shows `BusinessUnitId`, `RoleLevelId`, `RoleTypeId` and `AccessExpirationDate` all **null**, status stays "Registered" (sql-q8, id 50). The values are read and dropped.
- **Result: FAIL** (confirms triage point 3). Side effect: any extra column named like an attribute with a wrong type breaks the whole import.

## Conclusion: most likely causes of what the testers saw
1. **Silent success** (H1): no message, popup open, list not refreshed. A tester thinks the import did nothing, imports again, and gets **duplicates** (H3). This is the most probable cause of "does not create survey takers properly" and of UAT-03; it also explains the 3 e-mails in UAT-02.
2. **Header mismatch** (H2): a file with their own headers (lower case, "Survey Taker Name", "Business Unit" with text) is rejected with a technical red toast that disappears; the tester reports "import does not work" or "name not imported".
3. **All-or-nothing on long values** (H4): a Title above 50 characters (a very likely case: job titles) or a Name above 256 rolls back the whole file with "Error executing query."
4. **No default template** (H5): survey takers exist, but with no questions and 0% completion. Together with the silent import this looks like "created wrongly".
5. **Template with real data** (H6) and **dropped columns** (H7) are secondary: business unit, role level, role type and expiry never come through, so testers must re-edit each survey taker.
- Not reproduced: Name not being stored (H2 passes with the template headers), and the "rows created, others not" partial import (the failures seen roll back everything).
- Not run: missing ExerciseType (`ExerciseTypeNotFound`), because it needs a site property change; a file with more than a few rows (volume/time); import with two clicks on Import at once (double submit); other Excel formats (.xls, .csv); file with only some matching headers; "Send survey" (forbidden by the rules). The row action icon for "Add template" was identified by its icon (pencil-square), not by a label; the popup title "Add Template" confirms it.
- The UAT-04 triage text should be corrected: the template has 3 columns, not all entity columns.

## Data created in Dev (to clean up with approval; nothing was deleted)
- Study **Id 42** "ZZ-QA-UAT04-import (delete me)", account "ZZ QA Account", contacts on `example.invalid`. Default template link Id 34 (QuestionTemplate 19, "Paulo test template").
- Business unit **Id 16** "ZZ QA BU".
- **17 survey takers** in study 42 (all `example.invalid`): Ids 23-31, 35, 40-43, 48-50. Names start with "QA ". Duplicates are intentional (ids 23-25 vs 26-28; 29 vs 30). Ids 48 and 49 carry the template link (`QuestionTemplateSurveyTaker`).
- Side effects of `SurveyTakerSetup` that I did not verify (unverified, inferred from the KB): a `CVPUser` and a `CVPUserResource` per new e-mail. They also have `example.invalid` addresses.
- No e-mail was sent. The other agent's study (UAT-12/13) was not touched.

## Observed conventions
| Area | Convention | Examples (module > element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |
