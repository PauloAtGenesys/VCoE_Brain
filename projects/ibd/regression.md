# IBD — Regression index

When a feature touches a module, re-run that module's scenarios.

Scripts live in the feature folder `features/AHA-TBD-ibd-import-survey-takers/automation/` (Playwright with the developer's login from `~/.claude/tools/browser/config.env`; test files are built by `mkfiles.py`; SQL is SELECT-only in the SQL Sandbox, ModuleId 424). Evidence goes to `projects/ibd/evidence/private/import-takers/` (git-ignored). Last run column: result of the re-run after the DEF-01 fix (2026-12-10, UI v531, Core v196), details in `features/AHA-TBD-ibd-import-survey-takers/05-test-run-slice1-rerun.md` (first run, v529: `05-test-run-slice1.md`). Extra scripts of the re-run: `mkfiles2.py` (F-11b/c/e/f, F-21b, F-22b), `dbl.js` (double click, 200 rows), `tc24b.js`, `tc26b.js`, `sclog.js`, `scver.js`, `scdetail.js` (Service Center logs, credentials from `config.env`).

| Module | Scenario | Feature | Covers | Last run |
|---|---|---|---|---|
| CVP_ValueDiscovery | Import a template-made file (`mkfiles.py` F-01, `batch.js`) and read the result popup | AHA-TBD-ibd-import-survey-takers | TC-01, TC-22 | PASS (v531) |
| CVP_ValueDiscovery | Import with bad headers (F-02, F-05, F-07): persistent message, nothing created (`batch.js`) | same | TC-02, TC-05, TC-07 | PASS (v531) |
| CVP_ValueDiscovery | Import mixed rows (F-12): 7 created, 3 rejected with reasons | same | TC-11 | PASS (v531) |
| CVP_ValueDiscovery | Import twice (F-18): second time all skipped | same | TC-17 | PASS (v531) |
| CVP_ValueDiscovery | Import field rules and trimming: F-13, F-14, F-15, F-16, F-17 (boundaries 250/256/50, trim, empty rows, numeric cells), stored values by SQL (`batch.js`, `sq.sh`) | same | TC-11 to TC-16 | PASS (v531) |
| CVP_ValueDiscovery | Extra columns: F-11b (unmatched), F-11c (right type, not stored), F-11 / F-11e (text in a non-text column: whole file refused), F-11f (mass assignment ignored) | same | TC-10b to TC-10f | PASS (v531); TC-10e recorded |
| CVP_ValueDiscovery | UAT-04 files F1 to F6 into a clean study under the new behaviour (`batch.js`) | same | TC-01, TC-64 | PASS (v531) |
| CVP_ValueDiscovery | Row cap: F-28 (201 refused), F-29 (198 + 3 empty accepted), F-21b (200) | same | TC-25, TC-34 | PASS (v531) |
| CVP_ValueDiscovery | Unreadable files: F-23 (text), F-25 (zip + garbage), F-26 (csv) refused with the file-error message | same | TC-31 to TC-33 | PASS (v531) |
| CVP_ValueDiscovery | Service Center Dev Errors / General log after an import run: only the expected failure entries, no exception text (`sclog.js`) | same | TC-53 | FAIL (DEF-02, MINOR: exception text in the General log, import errors in the Errors log) |
| CVP_ValueDiscovery | Study without default template / with an empty template: import refused (`batch.js` on a study without template) | same | TC-27, TC-28, TC-30 | PASS |
| CVP_ValueDiscovery | Result popup states: persistent, Import disabled after a result, new file clears the result, Close resets (`tc24.js`) | same | TC-24, TC-25b | PASS (v531, also with the totals + table result: `tc24b.js`) |
| CVP_ValueDiscovery | List pagination, 50 per page (`pagi.js` builds 52 survey takers by form, `tc26.js` reads both pages) | same | TC-26 | PASS (pagination part) |
| CVP_ValueDiscovery | List pagination with 200 imported survey takers (F-21) | same | TC-25, TC-26 | PASS (v531: `dbl.js` double click, 200 created, list refreshed; `tc26b.js` start index reset) |
| CVP_ValueDiscovery | Download template and compare with the fixed content (headers Name, Email, Title in order, 2 fictional rows on example.invalid) | same | TC-40 | PASS (v533, `05-test-run-slice2.md`) |
| CVP_ValueDiscovery | Template has no query on `SurveyTaker` (static, review) | same | TC-41 | PASS (v533, static, Review 7) |
| CVP_ValueDiscovery | Import the downloaded template unchanged into a clean study, then again: 2 created, then 2 skipped; Service Center Errors clean | same | TC-42 | PASS (v533)
| CVP_ValueDiscovery | Survey taker form: duplicate e-mail (active, inactive, other case, spaces) shows the message inside the popup; name of spaces and `a@b` rejected (`form.js`, `activate.js`) | same | TC-21, TC-21b, TC-52 | PASS |
| CVP_ValueDiscovery | Survey taker form: create and edit (`form.js`, `tc61.js`); study list and Survey Takers list open without console errors (`reg60.js`); Add Template popup opens | same | TC-60, TC-61, TC-62 | PASS |
| CVP_ValueDiscovery | Anonymous access redirects to login (`anon.js`) | same | TC-50 | PASS |
| CVP_ValueDiscovery_CS | SQL: `SurveyTakerSetup` creates `SurveyTaker`, template link and `QuestionsTotal` for a valid row (`sq.sh`, join `SurveyTaker` with `QuestionTemplateSurveyTaker`) | same | TC-29 | PASS (form path and import path, v531) |
| CVP_ValueDiscovery_CS | SQL: same e-mail not created twice per study, allowed in another study | same | TC-17, TC-20 | PASS (form path and import path, v531) |
