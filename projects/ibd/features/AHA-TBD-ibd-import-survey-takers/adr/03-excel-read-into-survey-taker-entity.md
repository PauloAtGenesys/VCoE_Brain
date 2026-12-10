# ADR-03: Read the survey taker Excel into the SurveyTaker entity, then copy Name, Email, Title into a Text structure
Status: Accepted — pending team review
Date: 2026-12-10   Decided by: the developer (Paulo Resende), option A, 2026-12-10; written by os-architect   Feature: AHA-TBD ibd-import-survey-takers
Supersedes: ADR-01 (`01-excel-read-with-builtin-node-and-text-structure.md`)

## Context
ADR-01 chose the built-in `ExcelToRecordList` with a new Text-only structure `SurveyTakerImportRow` (`Name`, `Email`, `Title`) as record definition. The QA run of slice 1 (`05-test-run-slice1.md`, DEF-01, BLOCKER) found every `.xlsx` rejected, template-made files included. Service Center Dev (Errors, 2026-12-10 15:51:40, UI v530 with the temporary diagnostic handler) shows the node itself throwing `None of the column headers match with the record attributes.` with that structure. In v525/v528 the same node read into the entity `SurveyTaker` (`List of SurveyTaker Record`) and the same files were accepted. Spike T0 (`spike-t0-excel-node.md`, 28 observations) measured the node only on the entity; the assumption that the structure behaves the same was never tested at runtime. Why the structure fails is unknown (design R9).

## Options considered
| Option | Pros | Cons |
|---|---|---|
| A. Node reads into the entity `SurveyTaker`; the logic copies trimmed `Name`, `Email`, `Title` into `SurveyTakerImportRow` | Proven at runtime (v525/v528, spike T0 measured exactly this); one action changes; no new module | Columns that match a non-text entity attribute and hold text fail the whole file (UAT-04 H7); record definition coupled to the CS entity |
| B. Investigate and fix the structure read (rebuild the node, other structure, shorter Text) | Keeps ADR-01's isolation from the entity | Cause unknown; more spikes before any fix; feature stays blocked |
| C. `_Ext` extension (ADR-01 option B) | Full control of headers and types | New Foundation module, C#, 2-3 days; not needed for template-made files |

## Decision
Option A. `ExcelToRecordList1` uses the entity `SurveyTaker` as record definition. The normalise loop copies only `Trim(Name)`, `Trim(Email)`, `Trim(Title)` into `SurveyTakerImportRow`, which stays the in-memory row and validation structure; no other attribute read from the file is ever used (the save builds a new record, so no mass assignment). Everything after it stays as designed: drop empty rows, file-level checks, validation before any save, in-memory duplicates, per-row commit (ADR-02), messages, summary. The temporary diagnostic log (design DC-1b) is removed in the same change.

## Consequences
- Positive: the behaviour measured in spike T0 applies as measured (case-sensitive headers with spaces and hyphens ignored, unmatched columns dropped, numbers and dates arriving as text in `Name`/`Title`, number as text in `Email`); DEF-01 is fixed with one changed action.
- Negative: a column whose header matches a non-text attribute (`Business Unit`, `Role Level`, `Role Type`, `Access Expiration Date`, `Id`, ...) and holds text makes the whole read fail with the BR2 message (UAT-04 H7; Date with text untested). Numbers or dates of the right type in those columns are read and dropped. This narrows "Other headers are ignored" in spec BR2 (SCR-9). Template-made files are not affected.
- Negative: the record definition now depends on the shape of the CS entity; a future attribute can change what the node matches (only as a new type failure, never as data, because only three attributes are copied).
- Implementation note (design v0.3.1, DC-3, approved by Paulo Resende, developer, 2026-12-10): the node lives in a new private server action `ReadSurveyTakersFile` (input `File`, output `Rows: List of SurveyTakerImportRow`; node `ParseFile` typed `List of SurveyTaker Record` as in v525; the loop copies `ParseFile.Current.SurveyTaker.Name/Email/Title` as read into `Rows`, trimmed afterwards in `NormalizeRows` of `ImportSurveyTakersList`), called from `ImportSurveyTakersList` (call node `ReadRows`). Reason: oml cannot give a new Excel node the Studio entity record type; the only route is copying a whole action that already holds such a node (v525), and the node cannot be moved alone. The oml-made nodes before (structure in v530, list-of-entity in h2) are suspected to fail at runtime with the same exception. The copy is assumed to behave like v525 until TC-01 passes in Dev. The decision above is unchanged.
- Follow-up: task 1.8 proves the fix in Dev (template-made file and UAT-04 F1 import); `oml export` confirms the node dataType `List of SurveyTaker Record`. If the cause of DEF-01 turns out to be oml repointing the node in place, record it as an oml gap. The extension (option C) stays the escalation path if users need free-form files.
