# SBX-003 — Tasks

Based on: 01-spec.md v0.2, 02-design.md v0.1 (both approved 2026-12-15) and the UI preview (`preview/`, approved 2026-12-15)

## Slice 1 — Number of analyses in the period (screen line and Excel column) (R1, spec slice 1)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Pull published CalculatorExport (expect v27); diff `GetCalculatorUsageList` and `SQL1` against `evidence/impact/stmt-*-v27.sql` | CalculatorExport | -- | Both texts identical (modulo CRLF); nothing newer than v27 | Done (identical, v27 latest) |
| 1.2 | Test the final SQL texts in the SQL Sandbox before applying | CalculatorExport | `GetCalculatorUsageList`, `SQL1` | 24 table combinations: rows and Times Used sum equal to v27, N equal to the independent count; export per period equal to v27 rows and sum; saved in `evidence/sql-final` | Done |
| 1.3 | Structures: new last attribute `AnalysesInPeriod` | CalculatorExport | `CalculatorUsageRow` (Integer), `CalculatorDataStructure2` (Long Integer) | Attributes last, described | Done (staged) |
| 1.4 | SQL changes and data action output | CalculatorExport | `GetCalculatorUsageList`, `GetCalculatorUsage` output `AnalysesInPeriod` + assignment, `GetCalculatorData.SQL1` | Statements equal the tested texts; `apply` saved, no new errors or warnings | Done (staged) |
| 1.5 | Excel node attribute list (10 columns) | CalculatorExport | `GetCalculatorData/RecordListToExcel1` | `AttributeSelection` has `AnalysesInPeriod` | Done (staged; node rebuilt, see 06-implementation.md) |
| 1.6 | Screen line (container, Text, Expression, hidden until first data) | CalculatorExport | `CalculatorExport` screen: `IsAnalysesLineVisible`, `AnalysesInPeriodLine`, `AnalysesInPeriodCount`; `ExportNote` classes | As in the approved preview; classes only, no inline style | Done (staged) |
| 1.7 | `oml validate`, `check --diff`, `review` against v27 | CalculatorExport | -- | 0 errors, nothing introduced, review shows only the touch list | Done |
| 1.8 | `os-reviewer`, then `oml install` (main session), merge and publish (developer), QA smoke | CalculatorExport | -- | Reviewer APPROVED; published; smoke 1 to 4 of design section 15 pass | To do |
| 1.9 | KB row | knowledge-base | `02-apps/backend-tools.md` CalculatorExport row | Row updated (staged note, not published) | Done |

Publish after the slice (review -> merge -> publish -> tests).
