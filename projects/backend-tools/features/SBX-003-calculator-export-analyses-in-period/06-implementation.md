# SBX-003 — CalculatorExport: analyses in period — Implementation Log

Based on: 01-spec.md v0.2, 02-design.md v0.1, UI preview (all approved 2026-12-15).
Status: **staged file clean; NOT installed, NOT published** (waiting for `os-reviewer`).
Module: CalculatorExport (Dev). Published version at pull time and again right before the apply: **v27** (`oml studio versions --refresh`). No module open in Service Studio (`oml studio tabs`: empty); I did not open, close or start anything.

Staged file (git-ignored, scratchpad): `C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\sbx3\CalculatorExport_SBX-003_final_staged.oml`
Source (v27, sha256 `bedbc873249acb8ea046e7262af4f65d9d7951c5ea5bcf61767285c2808adb8d`): `...\sbx3\CalculatorExport_v27.oml`.

## R1 check: real v27 against the design's texts
`oml describe <v27> GetCalculatorUsageList --sql` and `SQL1 --sql` compared with `evidence/impact/stmt-*-v27.sql`: **identical** (modulo CRLF). No adaptation was needed.

## Commands run
| Step | Command | Result |
|---|---|---|
| Pull | `oml studio pull CalculatorExport --version published --out ...\sbx3\CalculatorExport_v27.oml` | v27 |
| SQL Sandbox | `sqlrun.js 568` on `evidence/sql-final/*.sql` (SELECT/WITH only, developer's own session, no credentials printed) | see below |
| Spec check | `oml spec check evidence/apply/apply-spec.json --module <v27>` | `ok: true` |
| Apply 1 | `oml apply <v27> apply-spec.json s1.oml` | `saved: true`, newErrors 0, newWarnings 0, problems 0 |
| Apply 2 and 3 | `apply-spec-excel-stepA.json`, `-stepB.json` (Excel node, see Manual steps) | both `saved: true`, 0 / 0 / 0 |
| Validate | `oml validate <staged> --warnings` | 0 errors, 1 warning (below) |
| Check diff | `oml check --diff <v27> <staged>` | introduced 0, fixed 0, unchanged 1 |
| Review | `oml review <v27> <staged> --md evidence/apply/review-v27-vs-staged.md` | 4 changed, 0 added, 0 removed, 0 risks, 0 new findings |
| SQL diff | `oml describe --sql` of both, `evidence/apply/sql-diff-*-v27-vs-staged.diff` | only the intended lines; the staged texts equal `evidence/sql-final/stmt-*-new.sql` |
| Not run | `oml install`, `oml publish`, `oml studio open/close/start/stop` | by instruction |
Apply spec: `evidence/apply/apply-spec.json` (built by `evidence/apply/gen-spec.py` from the tested statement texts; the first line of those files, `-- <element>`, is the header `oml describe --sql` adds and is dropped). Service Studio's MCP server was not used.

## Done
| Element | Module | Type | Change |
|---|---|---|---|
| `CalculatorUsageRow.AnalysesInPeriod` | CalculatorExport | Structure attribute | New, Integer, 5th and last, described |
| `CalculatorDataStructure2.AnalysesInPeriod` | CalculatorExport | Structure attribute | New, Long Integer, 10th and last, described |
| `GetCalculatorUsage` output `AnalysesInPeriod` | CalculatorExport | Screen data action output | New, Integer, described; assigned in node `Set outputs` as `If(GetCalculatorUsageList.List.Empty, 0, List[0].CalculatorUsageRow.AnalysesInPeriod)` (same style as `TotalCount`) |
| `GetCalculatorUsage.GetCalculatorUsageList` | CalculatorExport | Advanced SQL | Statement per design 4.3 (+ header comments); inputs and arguments unchanged |
| `GetCalculatorData.SQL1` | CalculatorExport | Advanced SQL | Statement per design 4.4; new last column `AnalysesInPeriod` |
| `GetCalculatorData.RecordListToExcel1` | CalculatorExport | Excel node | Attribute selection now has 10 attributes (added `AnalysesInPeriod`); node rebuilt (see Manual steps) |
| `IsAnalysesLineVisible` (If, condition `GetCalculatorUsage.IsDataFetched`) with `AnalysesInPeriodLine` (Container; classes `font-size-s text-neutral-7 margin-bottom-base`; Extended Properties `role="status"`, `aria-live="polite"`), Text `Analyses in period: `, Expression `AnalysesInPeriodCount` = `FormatDecimal(GetCalculatorUsage.AnalysesInPeriod, 0, ".", ",")` (class `font-bold`) | CalculatorExport | Widgets in `MainContent`, between `ExportNote` and `TableRecords` | New; no inline style, no CustomStyle, no new CSS class |
| `ExportNote` | CalculatorExport | Container classes | `margin-bottom-base` removed (moved to the new line) as drawn in `preview/layout-notes.md`; nothing else |
`ExportOnClick`, `OnFilterChange` and all screen variables are untouched; `GetCalculatorData` flow, inputs, outputs and the `IsEmpty` rule are unchanged.

## Deviations from design
None to the scope or the logic. Two points to note, both from the approved preview and the tool, not new decisions:
1. Design section 5 says `ExportNote` "stays as is"; the approved preview (`layout-notes.md`) moves its `margin-bottom-base` to the new line so the two lines sit together and the gap to the table is unchanged. I followed the preview (class list of `ExportNote` changes, nothing else). If you want the design text aligned, add one line in `02-design.md` v0.2.
2. Design 4.5 expected a plain attribute-list edit of the Excel node; `oml apply` cannot do that (below). Same result, reached by rebuilding the node.

## SQL Sandbox tests (before the apply)
Module CalculatorExport = ModuleId 568, Dev, 2026-12-15. Statements = the exact texts that were applied (`evidence/sql-final/stmt-*-new.sql`); the real v27 texts were identical to the design's, so the earlier base is valid. Wrappers built by `evidence/sql-final/gen-wrappers.py` (periods and switches from a VALUES table, status inputs as literals 10 / 11, as in SBX-002). Files: `evidence/sql-final/n0-table-v27`, `n1-table-new`, `n3-independent`, `n2-export-p*`, `n4-export-p*-v27` (`.sql/.csv/.json/.png`), `run.log`.

**Table text, v27 against new (24 combinations):** same number of calculators and same Times Used sum in all 24; N has min = max in all; N equals the independent count (`n3`) in all 24. Compared as aggregates (calculators, sum of Times Used), not row by row; `TimesUsed` per row is untouched by construction (`COUNT(DISTINCT)` one level up) and QA compares the first page before/after.

| Period | none | From 2025-09-01 | Sep 2025 | To 2023-12-31 | day 2026-12-09 | 2024-01-01..2025-08-31 |
|---|---|---|---|---|---|---|
| N, SF off / Act off | **1,862** | **331** | **131** | **574** | **2** | 957 |
| N, SF off / Act on | **1,251** | **328** | 130 | 0 (empty) | 2 | 923 |
| N, SF on / Act off (default) | **236** | **22** | 0 (empty) | **37** | 0 (empty) | 177 |
| N, SF on / Act on | **180** | **21** | 0 (empty) | 0 (empty) | 0 (empty) | 159 |
Every value equals the design's expected N, today, with no drift. Times Used identical to v27 (examples: none 65 / 11,399, 54 / 1,629 default; From 2025-09-01 56 / 2,151 and 29 / 236).

**Export text (always Salesforce-linked), new against v27:** rows and Times Used sum identical for all 6 periods: none 54 / 1,629, N 236; From 2025-09-01 29 / 236, N 22; To 2023-12-31 43 / 200, N 37; 2024-01-01..2025-08-31 46 / 1,193, N 177; Sep 2025 and day 2026-12-09 0 rows (no file, existing message). N is the same on every row (min = max).
Dev is live: no unit differed today; QA should still re-run `n3-independent.sql` right before comparing.

## TrueChange status
| Where | Errors | Warnings |
|---|---|---|
| `oml validate --warnings` | 0 | 1: `UnusedElement`, structure `CalculatorDataStructure` never used. **Pre-existing** (same in v27, known, out of scope, not touched) |
| `oml check --diff` | introduced 0 | unchanged 1 (the same) |
| `oml review` | 0 risks, 0 new findings | Changes: the 2 structures, `GetCalculatorData` (SQL1, Excel node), the screen (output, SQL, assignment, new widgets, `ExportNote` class). Nothing else |
Service Studio's own TrueChange on the merged copy is for the developer after the merge.

## Manual steps remaining
- **Excel node, a gap in `oml apply` (not a manual step for the developer).** `replaceNode` with the same name reports "already as in the spec" and leaves the 9-attribute selection; `set` on `attributeSelection` is refused ("takes the name of a ISSCollection"); the Model API method `AddAttributeSelection` is not reachable from a spec. I rebuilt the node in two applies (`apply-spec-excel-stepA.json`: node as `RecordListToExcelTmp` with 10 attributes plus `rewrite` of the reference; `-stepB.json`: back to the name `RecordListToExcel1`). Result checked with `oml query`: node `RecordListToExcel1`, 10 attributes, flow `IsPeriodEmpty` false -> node -> `set ExcelFile = RecordListToExcel1`, validate clean. `oml review` therefore lists the node as removed and added; in the Studio merge the node shows as changed. **To record in `docs/oml-command-matrix.md`** (a separate pull request, governed path): "recordListToExcel: change attributeSelection of an existing node (add/remove an attribute)" as a gap. Nothing to tick in Studio.
- `os-reviewer`, then `oml install` (main session, after APPROVED), the developer opens the file, checks Compare and Merge, publishes. Then `os-qa-tester` smoke-first.
- Not done (outside this slice): `aha-card.md`, `projects/backend-tools/regression.md` entry, `05-test-plan.md`.
- Wording of the Text widget has a trailing space (`Analyses in period: `) as specified; if Studio or the browser drops it, the number will touch the colon: QA looks at the real screen.

## Deployment notes
Publish `CalculatorExport` only, one publish. No site properties, roles, data migration, references or feature toggle. SQL and structures go together (positional mapping): one apply, one publish (done that way).

## Notes for QA
- **Deploy marker** (string only in the new compiled script `CalculatorExport/scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js`): `Analyses in period: ` (also `AnalysesInPeriodLine`).
- Numbers for the smoke test: the table above and design section 15. Default load (SF on, Act off, no period): line "Analyses in period: 236", table 54 rows with Times Used sum 1,629. Both switches off: 1,862 (65 rows, 11,399); Only active on: 1,251. Sep 2025 with switches off: 131; with SF on: 0 and "No results for the selected period.". Thousands separator on screen ("1,862"), plain number in the Excel.
- Excel with To = 2023-12-31: 43 rows, header `AnalysesInPeriod` last (10 columns), every row 37, numeric cell. Excel with no period: 236 on 54 rows.
- Check: role `status` on the line (DOM), no inline style, the line appears only after the first data (no flash of 0), sort and page change keep N, invalid range keeps N, 375 px layout (preview g4).
- `FormatDecimal` uses "." and "," literals for the on-screen separator (as in the preview); the Excel cell is a plain Long Integer.
- Known: Dev data is live; compare with a fresh `n3-independent.sql`.

## Knowledge base
`knowledge-base/02-apps/backend-tools.md`, CalculatorExport row: added the N line and the 10th Excel column, marked *staged, not published* (the row's "Dev v25" text is left for the post-publish update). Open questions file: nothing answered by this feature.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | Counts returned as extra column next to `TotalCount` and read from the first row; screen `If` named `Is<Thing>Visible` / `Is<Thing>Applied` around optional lines | CalculatorExport → `GetCalculatorUsage`, `IsAnalysesLineVisible`, `IsPeriodApplied` | 1 module, below the 3-occurrence bar | none new |
