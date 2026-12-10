# AHA-TBD — Fix the Excel import of survey takers — Technical Design (Lite)

Status: Approved by the developer (2026-12-10)
Version: 0.2
Author: os-architect
Date: 2026-12-10
Approved by: Paulo Resende (developer), 2026-12-10, in conversation, together with SCR-2, SCR-7 and SCR-8. Decisions 1-3 below were confirmed after spike T0
Based on: 01-spec.md v0.4; spec v0.5 only adds scenarios already in this design (approved by the developer 2026-12-10; PO pending)

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-09 | First draft |
| 0.2 | 2026-12-10 | After spike T0 (`spike-t0-excel-node.md`) and the developer's decisions of 2026-12-10: the import guarantees only the template headers `Name`, `Email`, `Title` (no variant attributes, no header-variant mapping); trim and skip rows empty after trimming; BR3 validation before any save; result shows the data row number; header-only file message; test ideas extended with the spike cases; SCR list reduced |

Model read: `CVP_ValueDiscovery` v528 and `CVP_ValueDiscovery_CS` v195 (published Dev). Checked with `oml studio versions` and `oml studio changes --since 2026-12-09`: both still the published versions (the only change today is `UseCaseValueProposition` v8567, unrelated). Read only with `oml` on the pulled files; nothing was changed. Evidence from the Dev test run: `projects/ibd/docs/04-uat-04-import-test-run.md`.

## Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| CVP_ValueDiscovery_CS | Core | `SurveyTakerSetup` (changed, signature unchanged) | Trim values, validate (BR3), duplicate rule (BR4), raise two new exceptions |
| CVP_ValueDiscovery_CS | Core | `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` (new, public, folder `SurveyTakerAPIs`) | Single definition of the row rules and of the e-mail comparison key |
| CVP_ValueDiscovery_CS | Core | `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` (new user exceptions) | Raised by `SurveyTakerSetup` |
| CVP_ValueDiscovery | End-User | `ImportSurveyTakersList` (changed: same inputs, new outputs), `ImportSurveyTakerRow` (new, private) | Orchestration: read, validate, de-duplicate, save per row, result |
| CVP_ValueDiscovery | End-User | `GetSurveyTakersTemplate` (changed) | Generated template, no query |
| CVP_ValueDiscovery | End-User | structures `SurveyTakerImportRow` (3 Text attributes), `SurveyTakerImportItem`, `SurveyTakerImportSummary`; static entity `SurveyTakerImportOutcome`; site property `SurveyTakerImportMaxRows` (all new) | Import data and settings |
| CVP_ValueDiscovery | End-User | block `SurveyTakersList` (changed): import popup, `ImportSurveyTakers`, `ToggleImportPopup`, list pagination | Persistent result, disabled button, refresh |
| CVP_ValueDiscovery | End-User | block `SurveyTakerForm` (changed): `SaveOnClick` | Handlers for the two new exceptions (persistent message in the popup) |

## 1. Summary & Key Decisions
| # | Decision | Why (evidence) |
|---|---|---|
| D1 | **Read the Excel with the built-in `ExcelToRecordList` into a new Text-only structure** `SurveyTakerImportRow` with exactly three Text attributes `Name`, `Email`, `Title` (the template headers). No extension, no JS, no header-variant mapping. ADR-01 (approved by the developer 2026-12-10). | No Excel reader exists in Dev. Spike T0 (28 observations) shows the node matches headers case-sensitively, ignoring spaces and hyphens, drops unmatched columns silently and throws only when no header matches. Because the user always downloads the template, every file has the same headers, so the missing case tolerance is acceptable. Text attributes remove the type errors of UAT-04 H7 (numbers and dates arrive as text). **Limits:** no case/accent tolerance, no list of found headers; space/hyphen tolerance is incidental and not promised. |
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
| Structure `SurveyTakerImportRow` | three Text attributes, length 2000 (so the node never truncates and the validation decides): `Name`, `Email`, `Title`. The attribute names are the template headers (spike T0: matching is case-sensitive, spaces and hyphens ignored). No variant attributes |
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
4. `ExcelToRecordList1` (node, `List of SurveyTakerImportRow`) with an All Exceptions handler -> `The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row.` One message for "not an xlsx" and "no header matched" (the node throws `None of the column headers match with the record attributes.` for wrong headers, a title line above the headers and an empty first row, spike C1a, C7a, C7c; the exception text is not reliable to tell the cases apart). Log the exception type only.
5. Row count of the node output: 0 (header-only file, spike C7b, silent) -> `The file has no data rows.`
6. **Normalise** into a local `List of SurveyTakerImportRow`: trim Name, Email, Title of every row (the node does not trim, C6d) and **drop rows where the three are empty after trimming** (space-only rows arrive from the node, C5; fully empty rows are already skipped by the node). The kept rows keep their order; `DataRowNumber` = position in the kept list (1-based). Then: kept count 0 -> `The file has no data rows.`; greater than `Site.SurveyTakerImportMaxRows` -> `The file has N data rows; the maximum is 200.` (checked after reading; the platform request limits bound the read itself, unverified). **If every Email is empty -> file error** the **same single message as in step 4** (spec BR2: `The file could not be read. Use the template: a .xlsx file with the headers Name, Email and Title, written as in the template and in the first row.`) This check and BR3 both run **before any save**: a file with only one matching column (for example only `Name`, spike C4) would otherwise create empty survey takers. No separate "every Name empty" check: Name is required in `SurveyTaker_Validate`, so those rows are Rejected with their reason.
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

**`GetSurveyTakersTemplate() -> DataFile`** (changed): no aggregate. A local `List of SurveyTakerImportRow`, two `ListAppend` with `Alex Example`, `alex.example@example.invalid`, `Operations Manager` and `Sam Sample`, `sam.sample@example.invalid`, `IT Director` (the example names and domain are file content, not business values). `RecordListToExcel` with `attributeSelection` = `Name`, `Email`, `Title` only (the structure has only these three). No query on `SurveyTaker` (BR1). Unchanged from design v0.1 except that the structure is now the 3-attribute one. The query on `SurveyTaker` is removed (BR1). The download node gets the file name `SurveyTakersImportTemplate.xlsx`.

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
- **No PII in logs:** no names or e-mails in `LogMessage`; no exception message of a database error (it can echo the value). The Excel read exception is logged by type only.
- **Output escaping:** e-mails and reasons are shown with normal expressions (Escape Content = Yes).
- **Template:** only fictional data on `example.invalid`.

## 8. Performance & Scalability
- Volume: up to 200 rows per file (site property), about 30 survey takers per study today. One aggregate for the existing e-mails (before the loop), two for BR6, one for the study. **No query in the import loop itself.**
- Inside each created row `SurveyTakerSetup` still runs about 7-8 queries (ExerciseType, study, CVPUser, CVPUserResource, default template, question count, template link) plus the new duplicate query: about 1,800 queries for 200 rows in the worst case, inside the module's 180 s request timeout. This N+1 exists today (KB deviation, MAJOR) and is bounded by the cap. Not widened here (D-2).
- `CommitTransaction` per row adds a round trip per created row; acceptable at this size.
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
| adr/01-excel-read-with-builtin-node-and-text-structure.md | Built-in `ExcelToRecordList` into a Text-only structure; no extension, no client-side parsing | Accepted — pending team review |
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

## 13. Implementation Plan
Slices follow the spec (S1 first). Tasks small and verifiable; the detailed 04-tasks file is not produced in the Lite path.
| Task | Slice | Module | Verify |
|---|---|---|---|
| T0 Spike: **done 2026-12-10** (`spike-t0-excel-node.md`, 28 observations); decisions 1-3 confirmed by the developer | S1 | CVP_ValueDiscovery | Done. Remaining for S1: `CurrentRowNumber` base, node behaviour with a 3-attribute structure (headers only matched to `Name`, `Email`, `Title`) |
| T1 CS: `SurveyTaker_NormalizeEmail`, `SurveyTaker_Validate`, exceptions, `SurveyTakerSetup` changes | S1 | CS | oml check clean; description on each public element |
| T2 UI: structures, static entity, site property, `ImportSurveyTakerRow`, `ImportSurveyTakersList` (read, trim, skip empty, file checks, then validate before save) | S1 | CVP_ValueDiscovery | R2, R3, R4, R6, R7 |
| T3 UI: popup result, `IsImporting` handling, refresh, pagination, form handlers | S1 | CVP_ValueDiscovery | R5 |
| T4 UI: `GetSurveyTakersTemplate` (generated, 3 headers + 2 fictional rows) | S2 | CVP_ValueDiscovery | R1 |
Then `os-reviewer` before any install; the developer merges and publishes; `os-qa-tester` runs the plan.

## Test ideas for os-qa-tester (by acceptance criterion)
| AC | Ideas |
|---|---|
| R1 | Download: headers exactly `Name, Email, Title`, 2 rows on `example.invalid`, no data from other studies; a study with zero survey takers and one with many give the same file |
| R2 | Template-made file imports. Rejected with the persistent headers message and nothing created: all headers lower case (`name`, `email`, `title`) or `NAME/EMAIL/TITLE`; headers not in row 1 (title line above, or empty first row); only the `Email` header lower case (Email column not recognised, nothing created); a one-column file `Name` only (must not create empty survey takers). Header-only file and a file of only empty or space-only rows: "no data rows" message, nothing created. Extra columns such as `Business Unit` (text or number) are ignored. Not promised, so not tested as a requirement: `E-mail`, `E mail`, `Email ` (observed to work); `E_mail` (observed to fail) |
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
Decisions 1 to 4 of 2026-12-10 are approved (built-in node, ADR-02 per-row commit, list pagination, template-only headers). Open: approve this design v0.2, and accept SCR-2, SCR-7 and SCR-8 for the analyst's next spec version.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |

Inconsistencies noticed (not conventions): list popups use `IsPopupSurveyTaker` / `ToggleSurveyTakerPopup` in `SurveyTakersList` but `ToggleDetailPopup` (Boolean) / `PopupToggle` in `DiscoverySessions` and `Is<X>Popup` / `Popup<X>Toggle` in TC-UI-03; pagination handler `OnPaginationNavigate` exists in 1 of 2 list blocks read.
