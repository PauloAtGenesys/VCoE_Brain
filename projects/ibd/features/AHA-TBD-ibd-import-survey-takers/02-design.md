# AHA-TBD — Fix the Excel import of survey takers — Technical Design (Lite)

Status: v0.3.1 approved by the developer 2026-12-10 (v0.3 and v0.2 approved 2026-12-10)
Version: 0.3.1
Author: os-architect
Date: 2026-12-10
Approved by (v0.2): Paulo Resende (developer), 2026-12-10, in conversation, together with SCR-2, SCR-7 and SCR-8. Decisions 1-3 below were confirmed after spike T0. v0.3: Paulo Resende (developer) chose option A for DEF-01 and approved this version, 2026-12-10, in conversation. v0.3.1 approved by Paulo Resende (developer), 2026-12-10, in conversation
Based on: 01-spec.md v0.5 (unchanged; see SCR-9 for one sentence of BR2 that v0.3 narrows)

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-09 | First draft |
| 0.2 | 2026-12-10 | After spike T0 (`spike-t0-excel-node.md`) and the developer's decisions of 2026-12-10: the import guarantees only the template headers `Name`, `Email`, `Title` (no variant attributes, no header-variant mapping); trim and skip rows empty after trimming; BR3 validation before any save; result shows the data row number; header-only file message; test ideas extended with the spike cases; SCR list reduced |
| 0.3 | 2026-12-10 | DEF-01 (QA run `05-test-run-slice1.md`, Service Center Dev 15:51:40, UI v530): the node throws `None of the column headers match with the record attributes.` when its record definition is the structure `SurveyTakerImportRow`. Option A (developer, 2026-12-10): the node reads into the entity `SurveyTaker` again (as in v525/v528, what spike T0 measured), then the logic copies trimmed Name, Email, Title into `SurveyTakerImportRow`. ADR-03 supersedes ADR-01. D1, 3, 4.2 steps 4 and 6, 7, 11, 12, 13 updated; DC-1b reworded as a temporary deviation, removed in this fix (review R4-1); new DC-2 and SCR-9 |
| 0.3.1 | 2026-12-10 | DC-3: the `ExcelToRecordList` node moves into a new private server action `ReadSurveyTakersFile` (input `File`; output `Rows: List of SurveyTakerImportRow`; node `ParseFile` typed `List of SurveyTaker Record` as in v525; a loop copies Name, Email, Title as read from `ParseFile.Current.SurveyTaker.<Attr>` into `Rows`; they are trimmed in `NormalizeRows` of `ImportSurveyTakersList`). `ImportSurveyTakersList` calls it (call node `ReadRows`) instead of holding the node. Reason: oml cannot give a new Excel node the Studio entity record type; the only route is copying a whole action that already holds such a node (v525), and the node cannot be moved alone; the oml-made nodes so far (structure in v530, list-of-entity in h2) are suspected to fail at runtime. Touch list, 4.2 steps 4 and 6, R9, section 11, T5 updated; ADR-03 note. Spec unchanged |

Model read: `CVP_ValueDiscovery` v528 and `CVP_ValueDiscovery_CS` v195 (published Dev). Checked with `oml studio versions` and `oml studio changes --since 2026-12-09`: both still the published versions (the only change today is `UseCaseValueProposition` v8567, unrelated). Read only with `oml` on the pulled files; nothing was changed. Evidence from the Dev test run: `projects/ibd/docs/04-uat-04-import-test-run.md`.

## Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| CVP_ValueDiscovery_CS | Core | `SurveyTakerSetup` (changed, signature unchanged) | Trim values, validate (BR3), duplicate rule (BR4), raise two new exceptions |
| CVP_ValueDiscovery_CS | Core | `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` (new, public, folder `SurveyTakerAPIs`) | Single definition of the row rules and of the e-mail comparison key |
| CVP_ValueDiscovery_CS | Core | `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` (new user exceptions) | Raised by `SurveyTakerSetup` |
| CVP_ValueDiscovery | End-User | `ImportSurveyTakersList` (changed: same inputs, new outputs), `ImportSurveyTakerRow` (new, private) | Orchestration: read, validate, de-duplicate, save per row, result |
| CVP_ValueDiscovery | End-User | `ImportSurveyTakersList` (changed again, v0.3, task 1.8 DEF-01 fix): node `ExcelToRecordList1`, loop `NormalizeRows`, handler `OnImportException`, node `LogImportFailure` | Node record definition back to the entity `SurveyTaker`; copy trimmed Name, Email, Title into `SurveyTakerImportRow`; diagnostic log of DC-1b removed (Log Error = No, fixed text). **v0.3.1 (DC-3):** the node and the copy loop leave this action; it calls `ReadSurveyTakersFile` (call node `ReadRows`) inside the same handler scope |
| CVP_ValueDiscovery | End-User | `ReadSurveyTakersFile` (new, private, v0.3.1 DC-3): input `File`, output `Rows: List of SurveyTakerImportRow`, node `ParseFile` (`List of SurveyTaker Record`, as in v525), copy loop | Holds the built-in Excel node, made by copying the v525 action that already holds such a node |
| CVP_ValueDiscovery | End-User | `GetSurveyTakersTemplate` (changed) | Generated template, no query |
| CVP_ValueDiscovery | End-User | structures `SurveyTakerImportRow` (3 Text attributes), `SurveyTakerImportItem`, `SurveyTakerImportSummary`; static entity `SurveyTakerImportOutcome`; site property `SurveyTakerImportMaxRows` (all new) | Import data and settings |
| CVP_ValueDiscovery | End-User | block `SurveyTakersList` (changed): import popup, `ImportSurveyTakers`, `ToggleImportPopup`, list pagination | Persistent result, disabled button, refresh |
| CVP_ValueDiscovery | End-User | block `SurveyTakerForm` (changed): `SaveOnClick` | Handlers for the two new exceptions (persistent message in the popup) |

## 1. Summary & Key Decisions
| # | Decision | Why (evidence) |
|---|---|---|
| D1 | **(v0.3, ADR-03, supersedes ADR-01) Read the Excel with the built-in `ExcelToRecordList` into the entity `SurveyTaker`** (`List of SurveyTaker Record`, as in v525/v528), then **copy** the trimmed `Name`, `Email`, `Title` of each record into the structure `SurveyTakerImportRow` (3 Text attributes), which stays the in-memory row and validation structure. Nothing else read from the file is used. No extension, no JS, no header-variant mapping. | DEF-01: with the structure as record definition the node throws `None of the column headers match with the record attributes.` for every file, template-made ones included (Service Center Dev, 2026-12-10 15:51:40, v530); why is unknown (R9). Spike T0 (28 observations) measured the node **on the entity**: headers matched case-sensitively, spaces and hyphens ignored, unmatched columns dropped silently, throw only when no header matches, numbers and dates into the text attributes arrive as text. Those findings now apply as measured. **Limits:** no case/accent tolerance, no list of found headers; space/hyphen tolerance incidental, not promised; a file column whose header matches a **non-text** entity attribute and holds a value of the wrong type makes the whole read fail (R10, SCR-9). |
| D2 | **Rules live in `CVP_ValueDiscovery_CS`** (validation, e-mail key, duplicate rule inside `SurveyTakerSetup`); **orchestration stays in `CVP_ValueDiscovery`** as private actions. The CS public signature of `SurveyTakerSetup` does not change. | One owning `_CS` per concept (§1). Callers of `SurveyTakerSetup`: only `CVP_ValueDiscovery`, 2 places (`SurveyTakerForm.SaveOnClick` for a new survey taker and `ImportSurveyTakersList`), per `oml studio uses`; `CVP_ValueDiscovery_BL`, `IBDSurveyTaker`, `CVPCoreAuthentication_BL` reference the CS but do not call it. |
| D3 | **Duplicates: one aggregate before the loop**, compare in memory (trimmed, lower case), inactive included. `SurveyTakerSetup` keeps a safety-net check (1 indexed query per created row) for the form and for races. | os-standards §4 no queries in loops. |
| D4 | **Per-row isolation: validate before saving, then a per-row action with a handler and `CommitTransaction`.** ADR-02. | O11 has one transaction per request and no savepoints: the Dev run showed all-or-nothing (H4). |
| D5 | **Result is returned as outputs** (`Summary` + `Items`) and shown **inside the popup** until the user closes it; `IsImporting` disables Import and Close. | BR5, R5. |
| D6 | **The list needs pagination** (approved 2026-12-10). `SurveyTakersList` has `MaxRecords = 50` and no pagination widget (only `DiscoverySessions` has `OnPaginationNavigate`). A file of 200 rows would show 50. | Model read. |
| D7 | The survey taker form **already** requires Name and Email in the screen (`Input_Name` and `Input_Email` are `mandatory`). No form change for Name; the server-side rule (`SurveyTaker_Validate`, Name required) is new and also makes a separate "all Names empty" file check unnecessary: rows without a Name are rejected one by one. SCR-2. | Model read (spec assumption in section 10 is wrong). |

## 2. Architecture Canvas Placement
| Module | Layer | New / existing | Responsibility |
|---|---|---|---|
| CVP_ValueDiscovery | End-User | existing | Import screen, Excel reading (a UI input format), orchestration, result. Private actions only; no reusable business rule |
| CVP_ValueDiscovery_CS | Core | existing | SurveyTaker rules: validation, e-mail key, duplicate rule, creation (`SurveyTakerSetup`) |
| CVPCoreAuthentication_CS, CVP_ValueProposition_CS | Core | existing, unchanged | Used by `SurveyTakerSetup` as today |

No new module and no new reference. `CVP_ValueDiscovery` already references `CVP_ValueDiscovery_CS` (strong), so the new public CS actions and exceptions are visible after a refresh.

```mermaid
flowchart LR
  VD[CVP_ValueDiscovery<br/>End-User] --> CS[CVP_ValueDiscovery_CS<br/>Core]
  CS --> AUTH[CVPCoreAuthentication_CS<br/>Core]
  CS --> VP[CVP_ValueProposition_CS<br/>Core]
```
Only downward references; no side reference between End-User modules; no Core cycle introduced. Consumers of the CS that are not touched (`CVP_ValueDiscovery_BL`, `IBDSurveyTaker`, `CVPCoreAuthentication_BL`): only new public elements are added, nothing existing changes shape, so they do not become outdated.

**Why not `CVP_ValueDiscovery_BL` for the orchestration:** one consumer, and the Excel reading is a screen concern. The reusable parts (rules) go to the CS. If a second import channel appears (API, other screen), move `ImportSurveyTakersList` and `ImportSurveyTakerRow` to the BL then. Not an ADR: no new module, reversible.

## 3. Data Model
No new entity, attribute, index or migration. `SurveyTaker` (CS): `Name` Text 256, `Email` Email (250), `Title` Text 50 (limits from the KB, to be confirmed in the attribute properties at implementation; the validation constants must match them).

New in `CVP_ValueDiscovery` (not persisted):
| Element | Attributes |
|---|---|
| Structure `SurveyTakerImportRow` | three Text attributes, length 2000: `Name`, `Email`, `Title`. **v0.3:** no longer the node's record definition; filled by the logic from the entity records the node returns (4.2 step 6), and used by the validation loop and by `GetSurveyTakersTemplate`. No variant attributes |
| Structure `SurveyTakerImportItem` | `DataRowNumber` Integer (position among the non-empty data rows, see 4.2 step 7), `Email` Text, `Name` Text, `Outcome` `SurveyTakerImportOutcome Identifier`, `Reason` Text |
| Structure `SurveyTakerImportSummary` | `CreatedCount`, `SkippedCount`, `RejectedCount` Integer; `HasFileError` Boolean; `FileErrorMessage` Text |
| Static entity `SurveyTakerImportOutcome` | `Created`, `Skipped`, `Rejected` (TC-ENT-03: Integer Id, `Label` Text(50), `Order`, `Is_Active`) |
| Site property `SurveyTakerImportMaxRows` | Integer, default 200 (spec section 8) |

An attribute list in a structure is not possible in O11, so the items go out as a second output (a `List of SurveyTakerImportItem`), not inside the summary.

```mermaid
erDiagram
  ValueDiscovery ||--o{ SurveyTaker : ValueDiscoveryId
  ValueDiscovery ||--o{ ValueDiscoveryQuestionTemplate : ValueDiscoveryId
  QuestionTemplate ||--o{ QuestionTemplateDiscoveryQuestion : QuestionTemplateId
  SurveyTaker ||--o{ QuestionTemplateSurveyTaker : SurveyTakerId
```
(existing entities read or written by the flow; unchanged)

## 4. Logic
### 4.1 CVP_ValueDiscovery_CS
| Action | Public | Inputs -> outputs | Responsibility |
|---|---|---|---|
| `SurveyTaker_NormalizeEmail` | yes (new) | `Email` Text -> `NormalizedEmail` Text | `ToLower(Trim(Email))`. The only definition of the comparison key (BR4) |
| `SurveyTaker_Validate` | yes (new) | `SurveyTaker` SurveyTaker -> `IsValid` Boolean, `ErrorMessage` Text | Pure logic, no query. BR3: Email required, valid (`EmailAddressValid`), max 250; Name required, max 256; Title max 50 (values trimmed first). All broken rules joined with "; ". Messages in English: `Email is required.`, `Email is not valid.`, `Email is longer than 250 characters.`, `Name is required.`, `Name is longer than 256 characters.`, `Title is longer than 50 characters.` |
| `SurveyTakerSetup` | yes (changed; same inputs, no output) | `SurveyTaker`, `ValueDiscoveryId` | New order: (1) trim Name, Email, Title; (2) `SurveyTaker_Validate`, if not valid raise `SurveyTakerInvalid(ErrorMessage)`; (3) existing ExerciseType and ValueDiscovery checks (unchanged); (4) **duplicate check**: aggregate `GetSurveyTakersByValueDiscoveryIdAndEmail` (study = `ValueDiscoveryId`, `SurveyTaker.Id <> SurveyTaker.Id` of the input, e-mail key equals `SurveyTaker_NormalizeEmail`, active and inactive, Max Records 1), if found raise `SurveyTakerEmailAlreadyExists`; (5) the existing creation logic, unchanged |
| `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` | yes (new exceptions) | | Naming follows TC-OTHER-02 (no `Exception` suffix) although the baseline says `<Reason>Exception`: flagged, to follow the team |

**BR4 on the form path.** The form's new-survey-taker branch calls `SurveyTakerSetup`, so it is covered with no extra call. The signature stays compatible; behaviour change = two new exceptions. `SurveyTakerForm.SaveOnClick` gets an exception handler for each: a `FeedbackMessage` (error) **inside the popup**, the popup stays open, `Done` is not triggered. Without the handler the global `OnException` of the module would show the text in a toast that fades (`All Exceptions -> message Error`), so the handler is needed, not optional. Publish CS and UI together (section 10).

**Not covered (known gap, out of scope):** the **edit** branch of the form calls `SurveyTaker_CreateOrUpdate` directly, so changing an e-mail to one already in the study is still possible. Putting the rule in `SurveyTaker_CreateOrUpdate` would also block edits of the duplicates that already exist in Dev (and probably Prod) until the cleanup is done. Follow-up after the cleanup, together with the unique index.

**Does the form require Name?** Already yes (screen `mandatory=True`). The server rule now repeats it (R3, "defence in depth"); no screen change.

### 4.2 CVP_ValueDiscovery (all private)
**`ImportSurveyTakersList(File: Binary Data, ValueDiscoveryId: ValueDiscovery Identifier) -> Summary: SurveyTakerImportSummary, Items: List of SurveyTakerImportItem`** (same name and inputs, so the touch list and the single caller are stable).

Flow, in this order. Any file-level failure sets `HasFileError = True`, `FileErrorMessage`, creates nothing and ends:
1. `File = NullBinary()` -> `No file was received.`
2. Aggregate `GetValueDiscoveryById` empty -> `Study not found.`
3. **BR6** (two aggregates, run once): default link `ValueDiscoveryQuestionTemplate` where study and `IsDefault`, none -> `This study has no default template. Set a default template in Study Configuration and import again.`; `QuestionTemplateDiscoveryQuestion` count for its template = 0 -> `The default template has no questions. Add questions to the template and import again.` Check **before** reading the file, so a bad study fails fast and cheaply. (The same default-template predicate exists inline in `SurveyTakerSetup`; tech debt D-1.)
4. **(v0.3.1, DC-3)** Call node `ReadRows` -> private server action **`ReadSurveyTakersFile(File: Binary Data) -> Rows: List of SurveyTakerImportRow`**. Inside it: the built-in node `ParseFile` (**record definition the entity `SurveyTaker`, type `List of SurveyTaker Record`**, as in v525; ADR-03), then the copy loop of step 6. The helper has **no handler of its own**: any exception of `ParseFile` propagates to the All Exceptions handler `OnImportException` of `ImportSurveyTakersList`, which covers the `ReadRows` call. (Until v0.3 the node `ExcelToRecordList1` sat directly in `ImportSurveyTakersList`.) Handler result -> `The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row.` One message for "not an xlsx", "no header matched" and (v0.3) "a matched non-text column holds a value of the wrong type" (the node throws `None of the column headers match with the record attributes.` for wrong headers, a title line above the headers and an empty first row, spike C1a, C7a, C7c; `Excel read error in row n: Column '<header>' has an invalid type. Expected a 'Int64' but received a 'String'.` for UAT-04 H7; the exception text is not reliable to tell the cases apart). **Logging (v0.3, R4-1):** handler `OnImportException` Log Error = **No**; `LogImportFailure` writes the fixed text only (as in v529), never `ExceptionMessage` (a parser error can echo a cell value). The diagnostic log of DC-1b is removed in this fix.
   - **What the entity record definition means for the other columns** (spike T0 C4, UAT-04 H7, all measured on the entity): a column whose header matches an entity attribute is read into it (spaces and hyphens ignored, case-sensitive; `Business Unit` even matches `BusinessUnitId`, mechanism unknown). Text attributes (`Name`, `Title`) take numbers and dates as text (C6a-f); `Email` (Email type) takes a number as text (C6g, `4242`). A number in an Integer/Identifier column (`Business Unit` = 16) and a date cell in `Access Expiration Date` are accepted and then **dropped** by step 6 (C4a-e, H7 step 2). **Text in a non-text column** (`Business Unit` = `Bank`) makes the **whole read throw** (H7 step 1): the file gets the step-4 message and nothing is created. Text in `Access Expiration Date` (Date) was **not tested**; inferred to fail the same way. Columns that match no attribute are dropped. The template has only `Name`, `Email`, `Title`, so a template-made file never hits this; only files the user extended do (R10, SCR-9).
   - The values read into the entity record are **not** length-checked in memory (UAT-04 H4: the length error came from the database insert, not from the node; *inferred* that the node does not truncate to 256/250/50), so the validation in step 8 still sees the full value. TC-12/TC-13 confirm it.
5. Row count of `ReadRows.Rows`: 0 (header-only file, spike C7b, silent) -> `The file has no data rows.`
6. **Normalise (copy)**, **v0.3.1: done inside `ReadSurveyTakersFile`**: a loop over `ParseFile` appends to `Rows` with `Name = Trim(ParseFile.Current.SurveyTaker.Name)`, `Email = Trim(ParseFile.Current.SurveyTaker.Email)`, `Title = Trim(ParseFile.Current.SurveyTaker.Title)`; **no other attribute is copied** and the entity list never leaves the helper (so an `Id`, `ValueDiscoveryId`, `SurveyTakerStatusId`, `BusinessUnitId` or audit column in the file can never reach the save: `ImportSurveyTakerRow` builds a new record from the row, as already designed). The node output is not used after this loop. Back in `ImportSurveyTakersList`, on `ReadRows.Rows` (already trimmed by the helper, because the node does not trim, C6d): **drop rows where the three are empty after trimming** (space-only rows arrive from the node, C5; fully empty rows are already skipped by the node). The kept rows keep their order; `DataRowNumber` = position in the kept list (1-based). Then: kept count 0 -> `The file has no data rows.`; greater than `Site.SurveyTakerImportMaxRows` -> `The file has N data rows; the maximum is 200.` (checked after reading; the platform request limits bound the read itself, unverified). **If every Email is empty -> file error** the **same single message as in step 4** (spec BR2: `The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row.`) This check and BR3 both run **before any save**: a file with only one matching column (for example only `Name`, spike C4) would otherwise create empty survey takers. No separate "every Name empty" check: Name is required in `SurveyTaker_Validate`, so those rows are Rejected with their reason.
7. One aggregate `GetSurveyTakersByValueDiscoveryId` (e-mail only, study, **active and inactive**, Max Records 10000 as a safety bound; the CS safety net catches anything beyond) -> local text `ExistingEmails` = `"|" + key + "|" + ...` built once. The text never leaves the server (not an output).
8. For each kept row (`DataRowNumber` = `ForEach.CurrentRowNumber + 1` over the **kept** list, so it never depends on how the node counts rows; **S1 must still verify** the base of `CurrentRowNumber` (0 or 1) in the first build and fix the constant):
   - `SurveyTaker_Validate` not valid -> **Rejected**, reason = its message;
   - key found in `ExistingEmails` -> **Skipped**, `Already in this study`;
   - key found in `FileEmails` -> **Skipped**, `Duplicate in the file` (the first row number is not kept: `FileEmails` is a delimited text);
   - otherwise append the key to `FileEmails` and call `ImportSurveyTakerRow` -> Created / Skipped / Rejected.
   Increment counters; add an `Items` row (data row number, e-mail, name, reason) for Skipped and Rejected only. No query in the loop (the per-row work inside `SurveyTakerSetup` is existing; section 8).
   Because the node skips fully empty rows, the data row number can be lower than the Excel row; the result says "data row n" and shows the e-mail and name so the analyst can find the line.
9. A valid row whose first occurrence failed with an unexpected error still makes the second occurrence "duplicate in the file". Acceptable and safe; documented.

**`ImportSurveyTakerRow(SurveyTaker: SurveyTaker, ValueDiscoveryId) -> Outcome: SurveyTakerImportOutcome Identifier, Reason: Text`** (new). The record is built exactly as the current code does (status Registered, `Is_Active` True, audit fields). Calls `SurveyTakerSetup`, then `CommitTransaction`, then `Outcome = Created`. Handlers, **Abort Transaction = Yes** on both:
- `SurveyTakerEmailAlreadyExists` -> Skipped, `Already in this study` (a concurrent import or the safety net).
- `SurveyTakerInvalid` -> Rejected, its message.
- All Exceptions (including database errors, `ExerciseTypeNotFound`, `ValueDiscoveryNotFound`) -> Rejected, `Unexpected error. The row was not created.` Log with `LogMessage` only the module action name, the row-independent exception type and **no** exception message and no e-mail/name (a SQL truncation message can contain the value).
`ExerciseTypeNotFound` would repeat on every row, which is acceptable: the file result then shows every row rejected with the generic reason. Better: step 3 also checks the ExerciseType through the same aggregate as the CS (`Site.ValueDiscoveryExerciseTypeName`) and gives a file-level message `The survey is not configured. Contact the IBD team.`; **not included** (it would copy a CS rule); recorded as a risk R5.

**`GetSurveyTakersTemplate() -> DataFile`** (changed): no aggregate. A local `List of SurveyTakerImportRow`, two `ListAppend` with `Alex Example`, `alex.example@example.invalid`, `Operations Manager` and `Sam Sample`, `sam.sample@example.invalid`, `IT Director` (the example names and domain are file content, not business values). `RecordListToExcel` with `attributeSelection` = `Name`, `Email`, `Title` only (the structure has only these three). No query on `SurveyTaker` (BR1). Unchanged from design v0.1 except that the structure is now the 3-attribute one. The query on `SurveyTaker` is removed (BR1). The download node (`SurveyTakersList.GetSurveyTakersListTemplate`) is unchanged and keeps the file name `SurveyTakersTemplate.xlsx` (note 2026-12-10, developer decision; version stays 0.3.1).

## 5. UI Structure (`SurveyTakersList`, popup "Import Survey Takers List")
No UX file (Lite): small change to an existing popup. Use OutSystems UI widgets already in the module.

New locals in the block (PascalCase, existing names kept): `ImportSummary: SurveyTakerImportSummary`, `ImportItems: List of SurveyTakerImportItem`, `IsImporting: Boolean`, `IsImportDone: Boolean`. Existing: `File`, `FileName`, `IsPopupImport`, `StartIndex`, `MaxRecords`.

| Element | Behaviour |
|---|---|
| `ImportSurveyTakers` (screen action) | If `IsImporting` end (double-click guard). Set `IsImporting = True`, clear the previous result. Call `ImportSurveyTakersList(File, ValueDiscoveryId)`. Set `ImportSummary`, `ImportItems`, `IsImporting = False`, `IsImportDone = True`, `File = NullBinary()`, `FileName = ""` (so the same file cannot be sent twice by accident). Then `StartIndex = 0` and `refresh GetSurveyTakersByValueDiscoveryId`. An **All Exceptions handler** in the action sets `IsImporting = False`, `IsImportDone = True` and a `FileErrorMessage` `The import was interrupted. Some survey takers may have been created: check the list, and import again if needed (existing e-mails are skipped).` so the button never stays locked |
| Import button | `enabled = File <> NullBinary() and not IsImporting and not IsImportDone` (set `IsImportDone` back to False when a new file is chosen, via the Upload `OnChange`), label stays `Import` |
| Close button | `ToggleImportPopup`; disabled while `IsImporting`. Resets `File`, `FileName`, `ImportSummary`, `ImportItems`, `IsImportDone` |
| Result area (visible when `IsImportDone`) | If `HasFileError`: `FeedbackMessage` type Error with `FileErrorMessage`, stays until Close. Else: one summary line `N created, N skipped, N rejected` and, if any, a table of `ImportItems` (Data row, Email, Name, Result = outcome label, Reason). A `FeedbackMessage` (Success when nothing skipped or rejected, Warning otherwise). The container has `role="status"` so a screen reader announces the result. The table has header cells; no colour-only meaning (the outcome is text) |
| Template link | `GetSurveyTakersListTemplate` unchanged (calls the new `GetSurveyTakersTemplate`) |
| List pagination | Add the pagination widget used by `DiscoverySessions` (`OnPaginationNavigate(NewStartIndex)` sets `StartIndex` and refreshes the aggregate), total from `GetSurveyTakersByValueDiscoveryId.Count`. `MaxRecords` stays 50 as page size (decision 3, approved 2026-12-10) |
| `SurveyTakerForm.SaveOnClick` | Handlers for `SurveyTakerInvalid` and `SurveyTakerEmailAlreadyExists`: error `FeedbackMessage` in the popup, popup stays open |

Events between blocks: none new (`Done(IsRefresh)` of the form stays).

## 6. Integrations
None. The import sends no e-mail. Note: `SurveyTakerSetup` creates a `CVPUser` and a `CVPUserResource` for each new e-mail (existing behaviour; with the duplicate rule, a rejected duplicate no longer reaches that code).

## 7. Security
- **Server-side validation:** every rule (BR3, BR4, BR6, row cap) runs on the server; the screen disables buttons only for UX. `SurveyTakerSetup` now validates too, so the form path is covered even if the screen is bypassed.
- **IDOR (existing, out of scope):** `ValueDiscoveryId` comes from the block input, so a Registered user could import into any study by calling the action with another Id. I added only an existence check (step 2). The ownership check belongs to the access-model work already in the baseline (`00-baseline.md`) and the KB (BLOCKER there). Same for `SurveyTakerSetup` having no role or ownership check (§6).
- **Roles:** unchanged (Registered). No new role.
- **Data exposure:** the result returns only values the user uploaded plus a reason; `ExistingEmails` (the e-mails of the study) stays in the server action and is never returned. Reasons are fixed texts, never exception messages.
- **No PII in logs:** no names or e-mails in `LogMessage`; no exception message of a database error (it can echo the value). The Excel read failure is logged with a fixed text only and Log Error = No (v0.3: the temporary diagnostic log of DC-1b is removed, review R4-1).
- **No mass assignment from the file (v0.3):** the node reads into the full entity record, but only `Name`, `Email`, `Title` are copied (4.2 step 6); study, status, active flag and audit fields are always set by the server code.
- **Output escaping:** e-mails and reasons are shown with normal expressions (Escape Content = Yes).
- **Template:** only fictional data on `example.invalid`.

## 8. Performance & Scalability
- Volume: up to 200 rows per file (site property), about 30 survey takers per study today. One aggregate for the existing e-mails (before the loop), two for BR6, one for the study. **No query in the import loop itself.**
- Inside each created row `SurveyTakerSetup` still runs about 7-8 queries (ExerciseType, study, CVPUser, CVPUserResource, default template, question count, template link) plus the new duplicate query: about 1,800 queries for 200 rows in the worst case, inside the module's 180 s request timeout. This N+1 exists today (KB deviation, MAJOR) and is bounded by the cap. Not widened here (D-2).
- `CommitTransaction` per row adds a round trip per created row; acceptable at this size.
- v0.3: the node output is a list of full `SurveyTaker` records (about 15 attributes) held in memory for at most 200 rows (plus whatever the row cap rejects after reading), then copied once into the 3-attribute list. Negligible.
- The in-memory comparison uses `Index()` on one delimited text (about 30 characters per e-mail): fine for thousands of e-mails.
- Pagination: needed on the list (D6). The import never reads the list.
- No timer, no BPT, no cache.

## 9. Mobile/Offline
Not applicable (Reactive Web only).

## 10. Deployment & Configuration
| Item | Detail |
|---|---|
| Site property | `SurveyTakerImportMaxRows` (CVP_ValueDiscovery), Integer, default 200, same in all environments |
| Roles | none |
| Data migration | none; existing survey takers and duplicates untouched |
| Publish order | 1) `CVP_ValueDiscovery_CS` (adds public elements; existing consumers unaffected); 2) `CVP_ValueDiscovery` right after (the form needs its handlers; between the two publications a duplicate on the form shows the exception text in the red toast, which is acceptable for minutes). Refresh references of `CVP_ValueDiscovery` before the UI work |
| Rollback | republish v528 / v195 |
| Feature toggle | none |
| After deploy (Dev) | `os-qa-tester` runs the plan; the developer deletes the QA data of study 42 only with approval |

## 11. Architecture decisions
| ADR | Decision | Status |
|---|---|---|
| adr/01-excel-read-with-builtin-node-and-text-structure.md | Built-in `ExcelToRecordList` into a Text-only structure; no extension, no client-side parsing | **Superseded by ADR-03** (2026-12-10, DEF-01) |
| adr/03-excel-read-into-survey-taker-entity.md | Built-in `ExcelToRecordList` into the entity `SurveyTaker`, copy trimmed Name/Email/Title into `SurveyTakerImportRow`; still no extension, no client-side parsing | Accepted — pending team review |
| adr/02-per-row-commit-in-survey-taker-import.md | `CommitTransaction` per imported row with a per-row handler (Abort Transaction = Yes), deviation from os-standards §5 | Accepted — pending team review |

Not ADRs (no real architecture choice): rule placement in the CS with private UI orchestration (follows the canvas), new exceptions, pagination.

## 12. Risks & Technical Debt
| # | Risk / debt | Sev | Mitigation |
|---|---|---|---|
| R1 | Header matching is the platform's, undocumented; accents, punctuation, duplicate headers and two attributes matching one header were not tested (no longer relevant: only the three template headers are promised) | LOW | Spike T0 evidence; any user who edits a header gets the file message |
| R2 | `CurrentRowNumber` base (0 or 1) not observable outside the build | LOW | The number is computed over the kept list; S1 verifies the constant; the result shows e-mail and name too |
| R3 | Abort-and-continue with `CommitTransaction` not proven in this stack | MEDIUM | Forced-error test (a Dev build with the Title validation limit raised to 60); ADR-02 |
| R4 | Existing duplicates in the study make the form duplicate rule reject their e-mail (correct), but they stay until the cleanup | LOW | Cleanup is a separate approved task; then the unique index |
| R5 | Missing ExerciseType makes every row "Unexpected error" instead of one clear file message | LOW | Add the check later; today the CS raises it |
| R6 | `SurveyTakerSetup` and the BR6 check each define "default template" | LOW (D-1) | Move to one CS action when the BL refactor happens |
| R7 | Edit path of the form can still create a duplicate e-mail | MEDIUM | Follow-up after the cleanup |
| R8 | Other UAT groups (B, C, F) touch `CVP_ValueDiscovery` too | MEDIUM | Do them in sequence (already in 00-feature.md) |
| R9 | **v0.3.1:** the node `ParseFile` in `ReadSurveyTakersFile` is a copy (with its whole action) of the v525 node, and is **assumed to behave like v525 until TC-01 passes in Dev**. Not proven: the earlier oml-made nodes (structure record definition in v530, list-of-entity in build h2) are suspected to fail at runtime with `None of the column headers match with the record attributes.`; oml cannot set the Studio entity record type on a new Excel node, and the node cannot be moved alone. **Earlier (v0.3): why the node fails with the structure is unknown.** Hypotheses, none verified: the node was repointed in place by oml from the entity to the structure (06-implementation, "How the existing flow was rebuilt") and some node metadata still refers to the entity; or the node does not support a consumer-module structure, or Text 2000 attributes. Until known, nothing proves the entity read is free of the same defect in a rebuilt node | MEDIUM | Task 1.8 acceptance: a template-made file imports (TC-01) **in Dev**, plus the UAT-04 F1 file. `os-developer` checks with `oml export` that the dataType of `ParseFile` reads `List of SurveyTaker Record` as in v525/v528. If TC-01 still fails, stop and come back to the design (ADR-03 option B or C). If the in-place repoint is confirmed as the cause, record it as an oml gap in `docs/oml-command-matrix.md` (needs Paulo). The structure question is not worth a spike now |
| R10 | **Type risk of the entity read** (v0.3): a column whose header matches a non-text attribute (`Business Unit`, `Business Unit Id`, `Role Level`, `Role Type`, `Access Expiration Date`, `Id`, `Value Discovery Id`, status, audit fields) and holds text makes the whole file fail with the BR2 message (UAT-04 H7, measured for `Business Unit`; Date with text not tested). This narrows "Other headers are ignored" in spec BR2 | MEDIUM (only files the user extends; the template has 3 columns) | Message already says "use the template"; SCR-9 to the analyst; TC-10b split (below). Escalation if it bites in UAT: ADR-01 option B (extension) |
| R11 | In-memory length: the node is assumed not to truncate values to the entity sizes (256/250/50) | LOW | UAT-04 H4 (database error, not node error); TC-12 and TC-13 prove it |
| R12 | The record definition is now the entity of the CS: a future attribute added to `SurveyTaker` (for example a text one named like a column users add) silently changes what the node matches | LOW | Only `Name`, `Email`, `Title` are copied, so a new attribute can only add a type failure, never data. Recheck R10 when `SurveyTaker` changes |

## 13. Implementation Plan
Slices follow the spec (S1 first). Tasks small and verifiable; the detailed 04-tasks file is not produced in the Lite path.
| Task | Slice | Module | Verify |
|---|---|---|---|
| T0 Spike: **done 2026-12-10** (`spike-t0-excel-node.md`, 28 observations); decisions 1-3 confirmed by the developer | S1 | CVP_ValueDiscovery | Done. Remaining for S1: `CurrentRowNumber` base, node behaviour with a 3-attribute structure (headers only matched to `Name`, `Email`, `Title`) |
| T1 CS: `SurveyTaker_NormalizeEmail`, `SurveyTaker_Validate`, exceptions, `SurveyTakerSetup` changes | S1 | CS | oml check clean; description on each public element |
| T2 UI: structures, static entity, site property, `ImportSurveyTakerRow`, `ImportSurveyTakersList` (read, trim, skip empty, file checks, then validate before save) | S1 | CVP_ValueDiscovery | R2, R3, R4, R6, R7 |
| T3 UI: popup result, `IsImporting` handling, refresh, pagination, form handlers | S1 | CVP_ValueDiscovery | R5 |
| T4 UI: `GetSurveyTakersTemplate` (generated, 3 headers + 2 fictional rows) | S2 | CVP_ValueDiscovery | R1 |
| T5 (task 1.8, v0.3; v0.3.1 DC-3) DEF-01 fix: new private `ReadSurveyTakersFile` (copied from the v525 action holding the node; node `ParseFile`, copy loop into `Rows`), `ImportSurveyTakersList` calls it (`ReadRows`), diagnostic log removed | S1 | CVP_ValueDiscovery | TC-01 and UAT-04 F1 import; `oml export` shows `logError: false` and a fixed `LogImportFailure` text; then the QA re-run of the blocked/inconclusive cases |
Then `os-reviewer` before any install; the developer merges and publishes; `os-qa-tester` runs the plan.

## Test ideas for os-qa-tester (by acceptance criterion)
| AC | Ideas |
|---|---|
| R1 | Download: headers exactly `Name, Email, Title`, 2 rows on `example.invalid`, no data from other studies; a study with zero survey takers and one with many give the same file |
| R2 | Template-made file imports. Rejected with the persistent headers message and nothing created: all headers lower case (`name`, `email`, `title`) or `NAME/EMAIL/TITLE`; headers not in row 1 (title line above, or empty first row); only the `Email` header lower case (Email column not recognised, nothing created); a one-column file `Name` only (must not create empty survey takers). Header-only file and a file of only empty or space-only rows: "no data rows" message, nothing created. Extra columns are ignored when they match no entity attribute (`Notes`) or match a non-text one with a value of the right type (`Business Unit` = 16, `Access Expiration Date` as a date cell); `Business Unit` with text fails the whole file (v0.3, R10). Not promised, so not tested as a requirement: `E-mail`, `E mail`, `Email ` (observed to work); `E_mail` (observed to fail) |
| R3 | Spec scenario (10 rows, rows 4, 5, 7 bad); blank, `not-an-email`, 251-char e-mail, Name 257, Title 51, Title 50 and Name 256 (boundary, accepted); spaces around values trimmed (e-mail with leading and trailing spaces is created trimmed); a row of only spaces is ignored (not counted, not rejected) and the data row numbers of the next rows do not count it; a fully empty row in the middle: the data row number in the result differs from the Excel row (check the number shown is the position among non-empty rows, and that e-mail and name identify the line); numeric cells in Name, Email, Title (777, 4242, 12345) and a date cell in Title (accepted as text, then validated: a number as Email is rejected as not valid); Name empty |
| R4 | Same file twice (6 skipped); same e-mail in one file with different case and spaces; same e-mail already in the study but inactive; same e-mail in another study (created); form: add an existing e-mail (message in popup, nothing created) |
| R5 | Button disabled during the run (slow file of 200 rows), result stays until Close, list refreshed and paginated, rows beyond 50 reachable (200-row file: 4 pages), Close disabled while running, double click creates no extra rows |
| R6 | Study without default template; template with 0 questions; template with questions (each new row linked, `QuestionsTotal` correct); existing survey takers not changed |
| R7 | Not a .xlsx (renamed .txt, empty file, corrupt zip); 201 data rows (rejected, message naming the maximum 200) and exactly 200 (accepted); one-column file (see R2); forced database error on one row (temporary Dev build, Title limit 60): other rows kept, the row rejected, **database matches the result**, no partial `SurveyTaker` without `CVPUser` |
| Security | Server-side: call the form with Name empty (screen bypassed, if reachable); IDOR is a known gap, record, do not fix; logs and result contain no exception text |
| Regression | `projects/ibd/regression.md`: re-run earlier scenarios for `CVP_ValueDiscovery` and the CS; add the UAT-04 files (F1-F6) as scenarios |
| Manual | The analyst opens the result on a phone width (popup scroll, table readability) |

## Spec change requests (01-spec.md is not changed by this design)
Spec v0.3 already covers: R2/BR2 reduced to the template headers (former SCR-1), data row number (SCR-4), pagination in S1 (SCR-3), cap as a site property (SCR-5), edit path out of scope (SCR-6). Remaining:
| # | Section | Request | Reason |
|---|---|---|---|
| SCR-2 | Section 10 (assumption 1), section 11 (question 3) | Mark as answered: the form already requires Name and Email in the screen; no form change for Name; the server rule is added. Section 11 question 3 can be closed | Model read |
| SCR-7 | R2 and R3 (unreadable file scenarios) | Allow **one** message for "not a valid .xlsx" and "headers not recognised or not in the first row", saying the file could not be read and naming the template headers and the first row. The node throws the same exception type for both and the text is not reliable to separate them | Spike C1a, C7a, C7c |
| SCR-8 | R2 (scenario file made from the template) | Note that a file with a recognised header row but no readable Email values (for example only the `Name` column) is rejected as a file error before any save | Spike C4: one matching column creates empty rows |

## Overlap check (2026-12-10, v0.3)
`projects/*/features/*/00-feature.md` re-read: `AHA-TBD-kpi-reconciliation-snapshot` Draft (not Ready); `VAL-64` Done in Dev; `VAL-65-restore-digital-workforce-fields` Card review (spec/design drafts, `CVP_Workforce_CW`); this feature is the only one on `CVP_ValueDiscovery`. **No feature "In development" with a module or element in common.**

## Overlap check (2026-12-09)
`projects/*/features/*/00-feature.md` read: `AHA-TBD-kpi-reconciliation-snapshot` (cvp-core-automation) is "Draft, NOT Ready for dev"; `VAL-64-kpi-improvement-screen-adjustments` (value-proposition-of-use-case) is Closed 2026-12-09; this feature is the only one in `projects/ibd/features`. **No feature is "In development"; no module or element in common.** Dev publications of `CVP_ValueDiscovery` v526-528 (2026-12-07) are by the same developer. UAT groups B, C, F will touch the same modules: sequence them.

## Deviations from os-standards in the touched elements (not fixed here unless listed above)
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER (existing; recorded in KB) | `SurveyTakerSetup`, `ImportSurveyTakersList`, `SurveyTakersList` | No role or ownership check; `ValueDiscoveryId` from the client (IDOR) (§6) | Access-model work: check study ownership in the CS wrappers; out of scope |
| MAJOR | `SurveyTakerSetup` | N+1 (about 8 queries per row) (§4) | Batch lookups in a `_BL`; out of scope, bounded by the cap |
| MAJOR | `SurveyTakersList` | No pagination, `MaxRecords = 50` (§4) | Fixed here (D6) |
| MAJOR | `SurveyTakersList.GetExerciseSessionDetails` | Literal `like "%Impact By Design%"` for the ExerciseType, `max 50` (§2 no literals) | Use a site property; out of scope |
| MINOR | `SurveyTakersList` | `inlineStyle` on many widgets; popup booleans named `IsPopupX` / `TogglePopupX` (TC-UI-03 asks `Is<X>Popup`) | Theme classes; out of scope. New elements here follow the module's own pattern |
| MINOR | `SurveyTakersList.DeleteSurveyTaker` | Empty action behind a disabled link (UAT-03, separate work) | Separate piece of work |
| MINOR | `SurveyTakerSetup` | Public elements must have descriptions: not checked (not read); new ones will have | Add on touch |
| INFO | `SurveyTakerForm` | `Dropdown` and `Switch` widgets with `inlineStyle` | none |

## Decisions that need the developer
Decisions 1 to 4 of 2026-12-10 are approved (built-in node, ADR-02 per-row commit, list pagination, template-only headers). v0.2 approved with SCR-2, SCR-7 and SCR-8.
**Open (v0.3):** (1) approve design v0.3 (option A already chosen by the developer); (2) accept SCR-9 for the analyst's next spec version, or keep spec v0.5 as is and accept R10 as a known limit; (3) accept that the root cause of DEF-01 (R9) is not investigated further.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

Inconsistencies noticed (not conventions): list popups use `IsPopupSurveyTaker` / `ToggleSurveyTakerPopup` in `SurveyTakersList` but `ToggleDetailPopup` (Boolean) / `PopupToggle` in `DiscoverySessions` and `Is<X>Popup` / `Popup<X>Toggle` in TC-UI-03; pagination handler `OnPaginationNavigate` exists in 1 of 2 list blocks read.

## Design change DC-1 (2026-12-10, ordered by the developer after Manage Dependencies)
- **Fact:** `SurveyTakerInvalid` and `SurveyTakerEmailAlreadyExists` do **not** appear in Manage Dependencies of `CVP_ValueDiscovery`, and the Studio properties of a user exception only show Name (no Public, no Description). A consumer module cannot reference or handle a producer's user exception by name in this Studio. Findings F-02 and F-05 of `07-review.md` close as **not applicable**.
- **Change to 4.1 ("BR4 on the form path"):** `SurveyTakerForm.SaveOnClick` gets **one** Exception Handler of type **User Exception** (not two specific handlers): `SaveErrorMessage = ExceptionMessage`, the flow ends without reaching `Done`, the popup stays open with the message inside. It also catches the other user exceptions of `SurveyTakerSetup` (for example `ExerciseTypeNotFound`) and shows their message in the popup instead of the global toast. Accepted by the developer.
- **`ImportSurveyTakerRow`:** unchanged, the All Exceptions handler stays. Validation and both duplicate checks run before the save, so a duplicate or invalid row reaches the handler only in a race between two imports (F-03, accepted).
- **Spec:** unchanged (the same messages and behaviour). **Core:** unchanged, v196 stays.
- **Who builds it:** the developer in Studio on the installed UI file (oml 2.6.0 cannot import the exceptions, and a handler of the User Exception type was not tried with oml). Review 3b checks it on the pulled copy.

## Note DC-1b (2026-12-10): temporary diagnostic log in `OnImportException` (removed by DC-2)
**Temporary deviation from design §7 and ADR-02**, Dev only, to diagnose DEF-01 (os-reviewer Review 4, R4-1): `ImportSurveyTakersList.OnImportException` had Log Error = Yes and its `LogMessage` text appended `OnImportException.ExceptionMessage`. User-facing messages, `IsFileRead` logic and Abort Transaction were unchanged. It served its purpose (the Errors log of 2026-12-10 15:51:40 showed the cause) and **is reverted in DC-2 / task 1.8**: Log Error = No, fixed text, no exception text. It must not be deployed beyond Dev. See `06-implementation.md`, revision 4.

## Design change DC-2 (2026-12-10, v0.3): DEF-01 fix, option A
- **Fact:** with v530 (diagnostic handler) the Errors log in Service Center Dev (2026-12-10 15:51:40) shows the built-in `ExcelToRecordList` throwing `None of the column headers match with the record attributes.` when its record definition is `SurveyTakerImportRow`, for files the v525/v528 node (record definition the entity `SurveyTaker`) accepted. Spike T0 measured the node only on the entity, so ADR-01's assumption that the text structure works was never tested at runtime. The cause is unknown (R9).
- **Decision (developer, option A):** the node reads into the entity `SurveyTaker`; the normalise loop copies trimmed `Name`, `Email`, `Title` into `SurveyTakerImportRow`; everything after it is unchanged (drop empty rows, file-level checks, validation before saving, in-memory duplicates, per-row commit ADR-02, messages, summary). ADR-03.
- **Also in this fix:** revert DC-1b (Log Error = No, fixed `LogImportFailure` text), R4-1 condition (2).
- **Changed elements:** only `ImportSurveyTakersList` (node `ExcelToRecordList1`, loop `NormalizeRows` source and assignments, `OnImportException`, `LogImportFailure`). *Superseded in part by DC-3 (v0.3.1): the node and the copy loop move to the new private `ReadSurveyTakersFile`.* `SurveyTakerImportRow`, `ImportSurveyTakerRow`, `GetSurveyTakersTemplate`, the CS (v196): unchanged. No new reference (`CVP_ValueDiscovery` already uses the `SurveyTaker` entity).
- **Spec v0.5:** not changed. One sentence of BR2 ("Other headers are ignored") is no longer fully true: see SCR-9.
- **What changes in `05-test-plan.md` (to be updated by `os-qa-tester`, not rewritten here):**
  | TC | Change |
  |---|---|
  | TC-10b | Split. F-11 has `Business Unit` = `Bank` (text): with the entity read this **fails the whole file** with `<FILE-ERROR>` (UAT-04 H7). Keep TC-10b with columns that match no attribute (`Notes`, `Department`) -> ignored, 3 created. Add TC-10c: `Business Unit` = 16, `Role Level` = 1, `Access Expiration Date` as a date cell -> 3 created, those values **not** stored (SQL null/default). Add TC-10d: `Business Unit` = `Bank` -> nothing created, `<FILE-ERROR>` (records R10 and SCR-9). Add TC-10e (record only): `Access Expiration Date` with text -> record the actual (not tested in spike T0) |
  | new TC-10f | Mass-assignment check: extra columns `Id`, `Value Discovery Id`, `Survey Taker Status Id` with numbers -> rows created in the target study, status Registered, new Ids (only Name, Email, Title copied) |
  | TC-12, TC-13 | Unchanged expected; they now also prove that the node does not truncate to the entity sizes (R11) |
  | TC-16 | Unchanged expected: spike C6 measured exactly this on the entity. Note `Email` is an Email-type attribute (C6g: `4242` arrives as text) |
  | TC-01 | Regression of DEF-01: add the UAT-04 file `F1-template-layout.xlsx` as a second input |
  | TC-53 | After the fix: the Errors and General logs for a failed import hold no exception text (Log Error = No, fixed text) |
  | TC-40 (slice 2) | Add a round trip: the downloaded template, filled in, imports |
  | Re-run | Every FAIL, INCONCLUSIVE and BLOCKED case of `05-test-run-slice1.md` |
  | Q10 | Already resolved in design v0.2 step 6 (BR2 message); can be closed |

## Design change DC-3 (2026-12-10, v0.3.1): the Excel node in its own private action
- **Fact:** oml cannot give a **new** `ExcelToRecordList` node the Studio entity record type (`List of SurveyTaker Record`). The only route is to copy a whole action that already holds such a node (the v525 `ImportSurveyTakersList`); the node cannot be moved alone. The oml-made nodes so far (structure record definition in v530, list-of-entity in build h2) are suspected to fail at runtime with `None of the column headers match with the record attributes.`
- **Decision (approved by Paulo Resende, developer, 2026-12-10, in conversation):** new **private** server action `ReadSurveyTakersFile` in `CVP_ValueDiscovery` (input `File: Binary Data`; output `Rows: List of SurveyTakerImportRow`), holding the node `ParseFile` (`List of SurveyTaker Record`, like v525) and a loop that copies `ParseFile.Current.SurveyTaker.Name`, `.Email`, `.Title` as read into `Rows` (trimmed afterwards in `NormalizeRows` of `ImportSurveyTakersList`; wording corrected per review R5-2). `ImportSurveyTakersList` calls it (call node `ReadRows`) instead of holding the node; its `OnImportException` handler, logging (Log Error = No, fixed text) and every later step are unchanged.
- **Not changed:** spec v0.5, ADR-03 decision (entity read, copy three attributes), the CS, `ImportSurveyTakerRow`, `GetSurveyTakersTemplate`, UI, security (the entity list stays inside the helper; only three attributes leave it), performance (one extra server-side call per import).
- **Canvas:** private action in the same End-User module; no new reference, no ADR of its own (implementation detail of ADR-03, recorded there as a note).
- **Acceptance:** R9; TC-01 and the UAT-04 F1 file in Dev.

## Spec change request SCR-9 (v0.3, for the analyst; spec v0.5 not changed by this design)
| # | Section | Request | Reason |
|---|---|---|---|
| SCR-9 | BR2 ("Other headers are ignored") | Add: "except a column whose header matches a survey taker field that is not text (for example `Business Unit`, `Role Level`, `Role Type`, `Access Expiration Date`) and holds a value of the wrong type: then the file cannot be read and the BR2 message is shown." | ADR-03 (entity read), UAT-04 H7. Template-made files are not affected |
