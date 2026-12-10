FEATURE: AHA-TBD — Fix the Excel import of survey takers (IBD)
STATUS: Done in Dev — ready for deploy

SUMMARY
The Excel import of survey takers in an Impact by Design study now validates each row, skips duplicates, tells the user what happened and refreshes the list. Before, it created rows with blank or invalid e-mails, duplicates, and gave no feedback. The form to add one survey taker follows the same rules. The downloadable Excel template is now generated: headers Name, Email, Title and two fictional example rows, no data of any real survey taker.

BUSINESS VALUE
- Analysts can import a survey taker list and see at once how many were created, skipped or rejected, and why (data row number, e-mail, reason). No more silent partial imports or duplicate survey takers.
- Survey takers created by import always get the study's default template and question total, so completion % works for them.
- A single, clear message when the file is not the template, instead of a blank import or a generic toast.
- The template no longer exposes personal data of another study's survey takers.

WHAT CHANGED
- CVP_ValueDiscovery_CS v196 — new public actions SurveyTaker_Validate and SurveyTaker_NormalizeEmail (name, e-mail and title rules, unique e-mail per study, trimmed and case-insensitive, active and inactive counted). SurveyTakerSetup keeps its signature and now raises the user exceptions SurveyTakerInvalid and SurveyTakerEmailAlreadyExists.
- CVP_ValueDiscovery v532 — import popup with a persistent result (totals and table of skipped/rejected rows), Import and Close disabled while running, list refreshed after the import, survey taker list paged at 50; private actions ImportSurveyTakersList, ReadSurveyTakersFile and ImportSurveyTakerRow (one commit per row); structures SurveyTakerImportRow, SurveyTakerImportItem, SurveyTakerImportSummary; static entity SurveyTakerImportOutcome; site property SurveyTakerImportMaxRows = 200; the add/edit form shows validation and duplicate messages inside the popup.
- CVP_ValueDiscovery v533 (slice 2) — `GetSurveyTakersTemplate` builds the template from a generated list (2 fictional rows on example.invalid, only Name, Email, Title) and no longer queries SurveyTaker. File name unchanged: SurveyTakersTemplate.xlsx.

BEFORE / AFTER
- Before (UAT-04 test run, v528): success showed no message, popup stayed open, list not refreshed; same file twice gave 3 + 3 rows; blank or invalid e-mails and repeated e-mails were stored; a Name over 256 characters rolled back the whole file; no default template meant no question total.
- After (QA re-run, v532): "3 created, 0 skipped, 0 rejected"; same file again "0 created, 3 skipped" (Already in this study); a file with 10 rows, 3 bad: 7 created, 3 rejected with the reason; header-only file: "The file has no data rows."; wrong file: "The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row."
- Template before (UAT-04, H6): the downloaded file held the data of an existing survey taker of another study. Template after (v533): headers Name, Email, Title and two rows, Alex Example (alex.example@example.invalid, Operations Manager) and Sam Sample (sam.sample@example.invalid, IT Director). Importing the template into a study gives "2 created, 0 skipped, 0 rejected"; again "0 created, 2 skipped, 0 rejected".
- Evidence: projects/ibd/docs/04-uat-04-import-test-run.md (before), projects/ibd/features/AHA-TBD-ibd-import-survey-takers/05-test-run-slice1-rerun.md and 05-test-run-slice2.md (after). Screenshots and exports are in evidence/private/ (git-ignored).

TEST RESULTS
- AHA-TBD-R2 (file made from the template, wrong headers, no rows): PASS (TC-01 to TC-10; TC-01 also with the UAT-04 F1 file).
- AHA-TBD-R3 (row rules, trimming, boundaries): PASS (TC-11 to TC-16).
- AHA-TBD-R4 (no duplicates, also from the form): PASS (TC-17 to TC-21, TC-21b).
- AHA-TBD-R5 (result, buttons, persistence, refresh, pagination, one import per file): PASS (TC-22 to TC-26, TC-25b).
- AHA-TBD-R6 (default template required): PASS (TC-27 to TC-30).
- AHA-TBD-R7 (unreadable file, row limit): PASS (TC-31 to TC-34). The forced error on a single row (TC-35) was NOT run: it needs a temporary developer build.
- AHA-TBD-R1 (clean template): PASS (TC-40 content and header order, TC-41 no query on SurveyTaker (static, Review 7), TC-42 round trip: 2 created, then 2 skipped).
- Security and non-functional: PASS (TC-50 to TC-53; TC-53 after the fix of DEF-02).
- Regression: PASS (TC-60 to TC-64; studies 42 and 43 unchanged).
- Not run: TC-35 (needs developer build), TC-37 (not verifiable by automation).
- Defects found and closed in Dev: DEF-01 (every file was rejected, found by QA in the first run), DEF-02 (a diagnostic log of the exception text was left on after a publish).

REVIEW
os-reviewer: APPROVED WITH COMMENTS (2026-12-10, Review 6 of 7 for slice 1; Review 7 of 7 for slice 2, the clean template, also APPROVED WITH COMMENTS, no BLOCKER or MAJOR). Accepted findings: R5-1, a known limit accepted by the developer on 2026-12-10: text in a non-text column that matches a survey taker field (for example Business Unit or Access Expiration Date) makes the whole file fail with the "could not be read" message; files made from the template are not affected. The spec stays v0.5.

DEPLOYMENT NOTES
- Deploy CVP_ValueDiscovery_CS (v196) first, then CVP_ValueDiscovery (v533).
- Consumers of CVP_ValueDiscovery_CS: CVPCoreAuthentication_BL, CVP_ValueDiscovery, CVP_ValueDiscovery_BL, IBDSurveyTaker. After the Core publish, Studio showed "Potential Incompatible Consumer" for CVPCoreAuthentication_BL. Checked 2026-12-10: harmless. CVPCoreAuthentication_BL (v20) uses only the entities BusinessUnit, RoleLevel, RoleType, SurveyTaker, SurveyTakerStatus and ValueDiscovery of the Core; none of them changed between v195 and v196 (the change is 2 new public actions, 2 new user exceptions and the logic of SurveyTakerSetup, whose signature is the same). It only needs its dependencies refreshed the next time someone publishes it; no code change.
- Site property SurveyTakerImportMaxRows (200): check the value in the target environment after the deploy.
- No data migration. No new roles.
- The Dev builds v530 and v531 logged exception text; that code is gone in v532. Do not deploy anything older than v532 (v533 is the version to deploy).

RISKS & FOLLOW-UPS
- Known limit above (R10).
- KG-1 (MINOR): editing an existing survey taker so that it gets the e-mail of another one is accepted; the duplicate rule covers creation only. Needs a cleanup of existing duplicates and a unique index first.
- TC-35 pending a developer build.
- oml gap (the built-in Excel node cannot be typed on an entity by oml; solved by copying a node from v525) is recorded in docs/oml-command-matrix.md (PR #20).
- Test data left in Dev: studies 44 to 48, about 700 survey takers (plus 12 from the business test files, `manual.*@example.invalid`, in study 45) on example.invalid addresses, and one empty question template; to be cleaned by the developer. Slice 2 added 2 survey takers (alex.example@example.invalid, sam.sample@example.invalid) in study 44.
- Aha ID and Product Owner name are still TBD.
