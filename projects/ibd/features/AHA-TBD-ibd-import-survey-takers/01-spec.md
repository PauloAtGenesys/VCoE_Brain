# AHA-TBD — Fix the Excel import of survey takers — Spec

Status: v0.2 approved by the developer; v0.3 (changes after design and spike T0) approved by the developer 2026-12-10; PO approval pending
Version: 0.3
Approved by: developer (Paulo Resende) 2026-12-10, in conversation. PO: pending
Source card: card.md (2026-12-09)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-09 | First draft, from the developer's answers of 2026-12-09 | pending |
| 0.2 | 2026-12-09 | Name is required (BR3, R3, assumptions) | developer, 2026-12-09; PO pending |
| 0.3 | 2026-12-10 | After the design and spike T0 (built-in Excel node: header matching is case-sensitive): R2/BR2 reduced to the template headers because users always download the template; result shows the data row number; list pagination added to R5; row cap is a site property; edit path of the form out of scope | developer, 2026-12-10; PO pending |

## 1. Context & Goal
In the IBD analyst console (`CVP_ValueDiscovery` > study > Survey Takers) the analyst imports survey takers from an Excel file. The Dev test run showed that the import gives no result on success, creates duplicates when repeated, fails the whole file for over-long values, rejects files whose headers differ from the template without a lasting message, and creates survey takers without questions when the study has no default template.
**Goal:** the import is predictable. The analyst always sees what was created, skipped and rejected (and why), never creates a duplicate survey taker in a study, and every new survey taker receives the study's default template.

## 2. Scope (in / out)
**In:** the import popup and result; the Excel template; validation of the file and of each row; de-duplication by e-mail within a study; requirement of a default template; the duplicate rule at survey taker creation.
**Out (separate pieces of work):**
- Business unit, role level, role type and access expiry: **set manually** in the survey taker form, not imported.
- Deleting a survey taker (UAT-03, `DeleteSurveyTaker` is empty) and the warning on resending the survey (UAT-02).
- Cleaning the duplicates that already exist, and the unique index (needs the cleanup first).
- **Existing** survey takers without a template are **not** corrected (developer's decision: only the new ones).
- The completion percentage calculation (UAT-06) and sending the survey e-mail.
- Editing an existing survey taker so that it gets the e-mail of another one (the duplicate rule applies to creation, see BR4). It needs the cleanup and the unique index first.

## 3. Roles & Permissions
Any Registered user who can open the study keeps the same access as today (no new role). The access model of the analyst console (IDOR, Backoffice without role) is recorded in the baseline and is **not** changed here.

## 4. Requirements and acceptance criteria
### AHA-TBD-R1 — Clean template
As an analyst, I want to download an import template with the right headers and fictional examples, so that I never import another person's data by mistake.
Scenario: download the template
  Given I open Survey Takers of a study
  When I click "Download template"
  Then I get an Excel file with the headers `Name`, `Email`, `Title` and 2 example rows with fictional names and e-mails on `example.invalid`
  And the file contains no data from any existing survey taker
Business rules: BR1

### AHA-TBD-R2 — Headers from the template
As an analyst, I want a clear message when my file does not follow the template, so that I know what to fix.
Scenario: file made from the template
  Given I downloaded the template and filled it
  When I import it
  Then the columns Name, Email and Title are read
Scenario: file not made from the template
  Given a file where the headers are not the template headers (for example in lower case or not in the first row)
  When I import it
  Then nothing is created
  And a message that stays on screen says the headers expected, `Name`, `Email` and `Title`, and that they must be in the first row
Scenario: file without data rows
  Given a file that has only the header row, or only empty rows
  When I import it
  Then nothing is created and a message says the file has no data rows
Business rules: BR2

### AHA-TBD-R3 — Row validation
As an analyst, I want each row checked before it is created, so that one bad row does not spoil the file.
Scenario: invalid row
  Given a file with 10 rows where row 4 has an empty or invalid e-mail, row 5 has an empty Name and row 7 has a Title of 60 characters
  When I import it
  Then 7 survey takers are created
  And the result lists rows 4, 5 and 7 as rejected, each with its reason
Business rules: BR3

### AHA-TBD-R4 — No duplicates
As an analyst, I want repeated e-mails ignored, so that nobody receives more than one survey per study.
Scenario: import the same file twice
  Given I imported a file of 6 survey takers into a study
  When I import the same file again
  Then no survey taker is created
  And the result shows 6 skipped as "already in this study"
Scenario: repeated e-mail inside one file
  Given a file with the same e-mail twice (also with different letter case or spaces around it)
  When I import it
  Then only the first row is created and the second is skipped as "duplicate in the file"
Business rules: BR4

### AHA-TBD-R5 — Visible result
As an analyst, I want a clear result after the import, so that I know what happened and do not import twice.
Scenario: result after import
  Given I selected a file
  When I click Import
  Then the Import button is disabled while it runs
  And when it ends the popup shows the totals (created, skipped, rejected) and, for each skipped or rejected row, the data row number, the e-mail and the reason
  And the survey takers list is refreshed, is paginated (50 per page) and the new survey takers can be reached
  And the result stays until I close it
Business rules: BR5

### AHA-TBD-R6 — Default template required
As an analyst, I want every imported survey taker to receive the default template, so that they always have questions.
Scenario: study without default template
  Given the study has no default template
  When I click Import
  Then nothing is created
  And a message says to set a default template in Study Configuration first
Scenario: study with default template
  Given the study has a default template with questions
  When I import 3 valid rows
  Then each new survey taker is linked to the default template and has the questions total of that template
Business rules: BR6

### AHA-TBD-R7 — A failure never leaves half a result unexplained
As an analyst, I want unexpected errors reported, so that I know what was and was not created.
Scenario: unexpected error on a row
  Given a row that fails on save for a reason not covered by the validation
  When I import the file
  Then the other valid rows are still created
  And the result lists that row as rejected with a generic reason
Scenario: unreadable file
  Given a file that is not a valid .xlsx
  When I import it
  Then nothing is created and a message that stays on screen says the file could not be read
Business rules: BR3, BR5

## 5. Business Rules
- **BR1** The template is generated, never read from existing survey takers.
- **BR2** The import guarantees only the template headers `Name`, `Email` and `Title`, in the first row, written exactly as in the template (the matching is case-sensitive). Other headers are ignored. A file where no Email value can be read is rejected with the message of R2. Cells are trimmed and rows that are empty after trimming are ignored.
- **BR3** Row rules: Email required, valid format, max 250 characters; **Name required**, max 256 characters; Title max 50 characters. Leading and trailing spaces are removed. A row that breaks a rule is rejected, the rest continue.
- **BR4** A survey taker is unique per study by e-mail (trimmed, case-insensitive), counting existing active **and** inactive survey takers of that study. The same e-mail may exist in different studies.
- **BR5** The result is shown on screen, not as a toast that fades, and gives the **data row number** (position among the non-empty rows below the header), the e-mail and the reason for every skipped or rejected row. It can differ from the Excel row number when the file has empty rows.
- **BR6** Import needs a default template in the study; the template must have at least one question.

## 6. Data Impact
No new entity or attribute. Creates `SurveyTaker` rows (status Registered) and, as today, `CVPUser`, `CVPUserResource` and `QuestionTemplateSurveyTaker` through `SurveyTakerSetup`. Existing data is not changed. A unique index on (study, e-mail) is **not** part of this work: it needs the existing duplicates cleaned first.

## 7. Integrations
None. The import does not send e-mail.

## 8. Non-functional
- Up to 200 data rows per file (site property `SurveyTakerImportMaxRows`); a larger file is rejected with a message (to confirm, see 11).
- No query inside a loop for the duplicate check: load the e-mails of the study once and compare in memory (os-standards §4).
- File and values come from the user: validate on the server, not only in the screen.
- English texts for all messages.

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R2, R3, R4, R5, R6, R7 | Import with validation, de-duplication, default-template check, result popup, list refresh and pagination | CVP_ValueDiscovery (+ CVP_ValueDiscovery_CS if BR4 goes in `SurveyTakerSetup`) | none | 2-3 d |
| S2 | R1 | Clean template (generated, fictional rows) | CVP_ValueDiscovery | S1 | 0.5 d |

## 10. Assumptions
- Name is required (developer, 2026-12-09). The survey taker form only requires the e-mail today: the design must decide whether the form also requires Name, for the same rule on both paths (to confirm with the developer).
- The e-mail of an existing but **inactive** survey taker counts as a duplicate (BR4).
- The duplicate rule also applies when a survey taker is added with the form (same e-mail twice in a study is never wanted). The design decides whether the rule sits in `SurveyTakerSetup` (covers both paths) or only in the import.
- Analysts always download the template before filling it (developer, 2026-12-10), so variants of the headers are not needed.
- Only `.xlsx` is supported, as today.

## 11. Open questions (non-blocking)
1. Is 200 rows per file enough? (A study has about 30 survey takers today.)
2. Should the result be downloadable (for example an Excel with the rejected rows)? Not needed now.
3. Should the survey taker form also require Name? (see assumptions)
