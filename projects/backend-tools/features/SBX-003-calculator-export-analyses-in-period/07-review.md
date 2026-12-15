# SBX-003 CalculatorExport, analyses in period — Code Review

## Review 1 — 2026-12-15 (os-reviewer)
**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; `oml install` may proceed)

Reviewed: staged `CalculatorExport_SBX-003_final_staged.oml` against base `CalculatorExport_v27.oml` (scratchpad `...\sbx3\`), read-only (`oml review`, `validate`, `check --diff`, `describe`, `describe --sql`, `query`, `flow`). Against `01-spec.md` v0.2, `02-design.md` v0.1, `preview/layout-notes.md`, `evidence/sql-final`, os-standards and team conventions. Nothing opened in Studio, nothing installed or published.

## Summary
The staged model does what the spec asks and nothing more: 4 changed elements, all in the touch list (2 structures, `GetCalculatorData`, the screen). Both SQL statements are text-identical to the tested `evidence/sql-final/stmt-*-new.sql` and differ from v27 only in the designed places. The Excel node was rebuilt with 10 attributes and the flow is intact. The screen line uses classes only. `oml validate`: 0 errors, 1 warning (same as v27, `check --diff`: fixed 0, introduced 0, unchanged 1).

## Verification
| Check | Result |
|---|---|
| `oml review` v27 to staged | added 0, removed 0 (the Excel node is remove+add, see F2), changed 4, risks 0, newFindings 0 |
| `oml check --diff` | introduced 0; the one finding (module has no description) is pre-existing |
| SQL `GetCalculatorUsageList` and `SQL1` vs `evidence/sql-final/stmt-*-new.sql` | identical (CRLF/trailing space normalised). v27 base equals `stmt-*-v27.sql`. The only lines removed from v27 are the header "Columns map" line, `TotalCount` / `TimesUsed` lines (comma added), `COUNT(DISTINCT ...)` head and the old `GROUP BY` |
| N window functions | `ROW_NUMBER() OVER (PARTITION BY analysis ORDER BY calculator)` is evaluated after the whole `WHERE` (period, user-created rule, switches), so exactly one row per distinct analysis has `AnalysisSeq = 1`; `SUM(FirstUses) OVER ()` runs before `OFFSET/FETCH` like `TotalCount`. `TimesUsed` unchanged by construction. Correct also for several Salesforce-linked sessions (Excel) and for duplicate link rows |
| SBX-001 date rule | `RefDate` (UpdatedOn if filled and > 1900-01-01, else CreatedOn), start `>= CAST(@From AS DATE)`, end `CAST(RefDate AS DATE) <= CAST(@To AS DATE)`, null date = no limit: unchanged, identical in both statements |
| SBX-002 rule | `AutomationOnly` join and `IS NULL` filter unchanged in both; status ids still passed as inputs (no ids in the text) |
| Only-active (D2 / A3) | `Calculator.Is_Active = 1 AND BenefitAnalysisCalculator.IsActive = 1` filters the link rows before the row number, so an analysis counts when at least one active link on an active calculator remains. Excel: no switches, Salesforce rule always on (BR3) |
| Evidence numbers | `n1-table-new` N equals `n3-independent` in all 24 period x switch combinations; `n2-export` N (236 / 22 / 37 / 177) equals the "SF on, Act off" column; empty cases give 0 rows, so N = 0 and no file; v27 export gives 54 / 1,629 as before |
| Data action | New output `AnalysesInPeriod` (Integer); `set AnalysesInPeriod = If(List.Empty, 0, List[0].CalculatorUsageRow.AnalysesInPeriod)` placed after `TotalCount`. SQL node inputs/arguments unchanged. Invalid period: data action reads `AppliedFromDate/AppliedToDate` only, so N stays with the table |
| Structures | `CalculatorUsageRow.AnalysesInPeriod` Integer, 5th/last, with description. `CalculatorDataStructure2.AnalysesInPeriod` Long Integer, 10th/last, with description. Order matches the SELECT of each statement (positional mapping) |
| Excel node | `RecordListToExcel1` `AttributeSelection` has 10 attributes (the 9 old + `AnalysesInPeriod`); `RecordList = CalculatorDataStructureList`; same Target. Flow: Start, SQL1, Assign, `IsPeriodEmpty`; True: `SetIsEmpty`, End; False: `RecordListToExcel1`, `ExcelFile = RecordListToExcel1`, End. Every node is connected, no orphan, name restored to `RecordListToExcel1`. `ExportOnClick` (validate, `GetCalculatorData(AppliedFromDate, AppliedToDate)`, `IsEmpty` message or Download) unchanged. Signature of `GetCalculatorData` unchanged |
| Screen line | `If IsAnalysesLineVisible` (`GetCalculatorUsage.IsDataFetched`), container `AnalysesInPeriodLine` style `font-size-s text-neutral-7 margin-bottom-base`, extended properties `role="status"` and `aria-live="polite"`, Text "Analyses in period: ", Expression `AnalysesInPeriodCount = FormatDecimal(GetCalculatorUsage.AnalysesInPeriod, 0, ".", ",")` with `font-bold`. No `style`/CustomStyle on the new widgets, no new CSS, no new variable or screen action. Placed between `ExportNote` and `TableRecords`. Hidden until the first fetch, then always shown (also 0) |
| ExportNote | Style `font-size-s text-neutral-7 margin-bottom-base` to `font-size-s text-neutral-7` (margin moved to the new line, as in `layout-notes.md`). Only change to an existing widget |
| Nothing else changed | Switches, period inputs, table, sort, pagination, roles (`Registered`), references, `ValidateDateRange`, `OnException`: unchanged per `oml review` |
| Security | No new input, no Expand Inline, no new role/action/IDOR surface; one aggregate integer added to the table response and the Excel |

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| F1 | MINOR | Spec conformance / docs | `02-design.md` v0.1 vs staged screen | The design (section 5) says `ExportNote` "stays as is", the Expression has no thousand separator, class `margin-bottom-s`/`font-semi-bold`. The approved preview (and the staged model) moves `margin-bottom-base` from `ExportNote` to the new line, uses `FormatDecimal` and `font-bold`. The design header already records "preview approved as drawn", but the touch list does not list the `ExportNote` class change. The change is inside the screen that is on the touch list, is tiny and was approved, so it is not a MAJOR | Yes, **one line is enough**: add design v0.2 (or a change-history row) saying: "ExportNote loses `margin-bottom-base` (moved to `AnalysesInPeriodLine`); number shown with `FormatDecimal(.., 0, \".\", \",\")` and `font-bold`; per approved preview `layout-notes.md`". Approved by the developer in the conversation, recorded in the file header and `00-feature.md`. No new review needed for that |
| F2 | INFO | Merge | `GetCalculatorData.RecordListToExcel1` | The Excel node was rebuilt (`oml review` shows it as added and removed with the same name), so it gets a new key and Studio's Compare-and-Merge will show it as a changed/new node. Flow and name are intact | At the merge, check that node shows the 10 attributes and that it is connected between `IsPeriodEmpty` (False) and `ExcelFile`. QA reads the Excel header (the design asks for `AnalysesInPeriod` last) |
| F3 | INFO | UI | `AnalysesInPeriodLine` Text "Analyses in period: " | Developer's open point 2 (trailing space). In the browser a trailing space in a text node followed by the inline Expression renders as a normal space, so it works; the risk is only that Service Studio may trim it on a later edit of the Text. It is not a defect | Keep it. QA screenshot must show "Analyses in period: 1,234" with a space. If it ever renders glued, use the Text "Analyses in period:" plus a spacing class on the Expression (for example `margin-left-xs`, confirm it exists in the OutSystems UI version), never an inline style |
| F4 | INFO | UI / a11y | `AnalysesInPeriodLine` | `role="status"` already implies `aria-live="polite"` (the second attribute is redundant, harmless). The region is created when data first arrives, so the first value is not announced, later changes are | None; leave as in the approved preview |
| F5 | INFO | UI | `ExportNote` / table | While the line is hidden (before the first fetch) the note has no bottom margin, so for a moment the note touches the table area. Negligible, the table is empty then | None |
| F6 | INFO | Pre-existing, not changed | module | No server-side role check on `GetCalculatorData` and the data action (reachable only from the `Registered` screen); Advanced SQL reads Core tables; module has no description (the one TrueChange warning); unused structure `CalculatorDataStructure`; two `ExerciseData` scans per statement (SBX-002 review finding 1) | Out of scope, tracked in the KB / SBX-002 review |

Developer's open points: (1) a design v0.2 line is enough (F1); (2) the trailing space is fine (F3).

## Acceptance criteria and rules
| AC / BR | Covered by |
|---|---|
| Period chosen, no period | Same `Usage` filters as `TimesUsed`, N over their rows |
| Same rules as Times Used (SBX-002) | `AutomationOnly` exclusion unchanged, same text in both statements |
| Follows the filter immediately | Same data action response as the table (refresh together) |
| Invalid period | Applied variables only, `OnFilterChange` unchanged |
| Excel column `AnalysesInPeriod`, same N on every row | `SQL1` window over all rows; structure attribute 10; node attribute list 10 |
| Empty period | N = 0 (`If(List.Empty, 0, ...)`), `IsEmpty` rule and messages unchanged |
| BR1, BR2 | Rows come from the calculator link, `ROW_NUMBER` gives one first use per analysis |
| BR3 | Screen follows the table and switches; Excel is always Salesforce-linked and ignores switches |

Runtime numbers (QA smoke) are to be checked by `os-qa-tester` after the developer publishes; the reviewed evidence is the SQL Sandbox result in `evidence/sql-final`.

## Positive notes
- The SQL change is surgical (3 places per statement), keeps the existing indentation for a small diff, and is documented in the statement headers with the twin statement named (BR3).
- N is computed in the same pass as the rows (no new scan of `ExerciseData`), and proved equal to an independent count in 24 of 24 combinations.
- Classes only, role/aria set through Extended Properties, no new CSS, no inline style; the layout matches the approved preview.
- Evidence kept in the feature folder (apply specs, diffs, sandbox results).

## Questions for the author
None blocking.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | Counts returned as an extra column next to `TotalCount` and read from the first row; screen total line with `role="status"` `aria-live` through Extended Properties and utility classes only | CalculatorExport → `GetCalculatorUsage.AnalysesInPeriod`, `AnalysesInPeriodLine` | 1 module (below the 3-occurrence bar) | none new; consistent with "classes only" team rule and TC-UI-04 (copy the neighbour's classes: `ExportNote`) |
