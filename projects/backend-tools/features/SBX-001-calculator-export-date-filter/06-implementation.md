# SBX-001 — Date range filter on CalculatorExport — Implementation Log

Based on: 01-spec.md v1.1, 02-design.md v0.2, UI preview (approved 2026-12-11).
Status: **staged file clean; NOT installed, NOT published** (waiting for `os-reviewer`).
Module: CalculatorExport (Dev, published v22 at pull time and re-checked right before apply: still v22; no module open in Studio).

## Commands run
| Step | Command | Result |
|---|---|---|
| Pull | `oml studio pull CalculatorExport --version published --out <scratchpad>\CalculatorExport_v22.oml` | v22, sha256 `40c3a726aefed8fb6cd00313caf510cb0b3ecb836733cdb185c2f1bb2a77d27d` |
| Spec check | `oml spec check apply-spec.json --module <v22>` | `ok: true`, 0 problems |
| Apply | `oml apply <v22> apply-spec.json <scratchpad>\CalculatorExport_SBX-001_staged.oml` | `saved: true`, `newErrors: 0`, `reopenNewErrors: 0`, `newWarnings: 0`, `problems: 0` |
| Validate | `oml validate <staged> --warnings` | 0 errors, 1 warning (see TrueChange status) |
| Check diff | `oml check --diff <v22> <staged>` | introduced 0, fixed 0, unchanged 1 |
| Review | `oml review <v22> <staged> --md ...` | 1 added, 2 changed, 0 risks, 0 new findings; copy in `evidence/review-v22-vs-staged.md` |
| Not run | `oml install`, `oml publish`, `oml studio open/close/start/stop` | by instruction |

Staged file (not committed, `*.oml` is git-ignored): `C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\CalculatorExport_SBX-001_staged.oml`.
The spec used for the apply is in `evidence/apply-spec.json` (the SQL texts are in `evidence/sql-final/stmt-*.sql`).
Service Studio's own MCP server was **not** used (no read tool needed).

## Done
| Element | Module | Type | Change |
|---|---|---|---|
| `ValidateDateRange(FromDate, ToDate) -> IsValid` | CalculatorExport | Client action (module level, new) | `IsValid = not (FromDate <> NullDate() and ToDate <> NullDate() and FromDate > ToDate)`; description and parameter descriptions |
| `GetCalculatorData` | CalculatorExport | Server action | New inputs `FromDate`, `ToDate` (Date Time, optional, default `NullDate()`, described); new output `IsEmpty` (Boolean, described); SQL1 gets the period (parameters `FromDate`, `ToDate`, `CROSS APPLY` reference date, WHERE parenthesised before the new `AND`s, `OPTION (RECOMPILE)`); new If `IsPeriodEmpty` before `RecordListToExcel1`, True -> `SetIsEmpty` (`IsEmpty = True`) -> End |
| `GetCalculatorUsage` / `GetCalculatorUsageList` | CalculatorExport | Data action / Advanced SQL | Two new SQL inputs `FromDate`, `ToDate` (Date Time) mapped to `AppliedFromDate`, `AppliedToDate`; same CROSS APPLY and predicates; output columns, sort whitelist, paging and `OPTION (RECOMPILE)` unchanged |
| `FromDate`, `ToDate`, `AppliedFromDate`, `AppliedToDate` | CalculatorExport | Screen local variables (Date) | New |
| `FromDateLabel`, `FromDateInput`, `ToDateLabel`, `ToDateInput`, `ClearDatesButton` | CalculatorExport | Widgets in container `Filters` | New; Labels bound with `targetWidget`; inputs bound to Date variables, `OnChange = OnFilterChange`, Mandatory = False; Label classes `margin-left-s margin-right-s` / `margin-left-m margin-right-s`; Button `btn margin-left-m`; **no CustomStyle** |
| `OnFilterChange` | CalculatorExport | Screen action | Reset validation, `ValidateDateRange`, If invalid: `ToDateInput.Valid = False` + message "From date must not be after To date." and End; else Applied vars = From/To, then the existing `StartIndex = 0` and refresh |
| `ClearDatesOnClick` | CalculatorExport | Screen action (new) | `FromDate = NullDate()`, `ToDate = NullDate()`, runs `OnFilterChange` |
| `ExportOnClick` | CalculatorExport | Screen action | Validation first (inline message + Error toast, no server call); `GetCalculatorData(FromDate = AppliedFromDate, ToDate = AppliedToDate)`; If `IsEmpty`: Info toast "No results for the selected period." and End, so `Download` is only reached on the False branch |
| `IsTableLoadingOrEmpty` empty state | CalculatorExport | Widgets | If `IsPeriodApplied` (`AppliedFromDate <> NullDate() or AppliedToDate <> NullDate()`): "No results for the selected period." / else "No items to show..." (two Text widgets, translatable) |
| `ExportNote` text | CalculatorExport | Widget text | "Export includes only Salesforce-linked usage and follows the selected period." |

Labels, messages and the Info toast are exactly as in the approved preview and design.
Nothing outside the design's touch list changed (`oml review`: 1 added, 2 changed: GetCalculatorData, CalculatorExport screen, plus the new client action).

## Deviations from design
Strictly the design says "must be empty". Two **expression-level differences forced by Service Studio** (same behaviour, no change of scope). They need a one-line note in `02-design.md` (v0.3) before the reviewer closes; I did not edit the design:
1. Design 4.5 says `FromDate > NullDate() or ToDate > NullDate()` for the "a period was given" test. Service Studio refuses `>` between a Date Time and a Date (`OperatorIncompatibleTypes`), so the If uses `<>` (`SQL1.List.Empty and (FromDate <> NullDate() or ToDate <> NullDate())`). Same result: a filled date is never the null date.
2. Design D1/4.5 mention `NullDateTime()` as the default and for the comparison. The default of the two Date Time inputs and the comparison use `NullDate()` (accepted by Service Studio for Date Time, no warning). `NullDateTime()` was not used.

Implementation choices inside the design (not deviations): the existing SQL nodes were changed in place (statement text plus two added parameters) instead of rebuilt, so that `SQL1.List` and `GetCalculatorUsageList.List` readers stay intact. No `ResetValidation` was added to `ExportOnClick` (design 4.6 does not have it).

## SQL Sandbox tests (done BEFORE the apply)
Tool: `tools/browser/sqlrun.js` (SQL Sandbox, module CalculatorExport = ModuleId 568, Dev, developer's own session; no credentials printed). Only SELECT/WITH, nothing that changes data.
What I adapted: the sandbox cannot declare variables, so the `@Parameters` are replaced by literals (`CAST(NULL AS DATETIME)` or `CAST('2026-12-09' AS DATETIME)` and so on) by a small script; `@SortBy` is read from a one-row CTE (a literal in `ORDER BY` is a SQL Server error). The `{Entity}` syntax works (resolved against the published v22 references). The statements tested are the **exact** texts that were applied (`evidence/sql-final/stmt-*.sql`). A first round on a reformatted copy of the same logic gave the same numbers and was discarded.
Aggregate columns below: calculators listed / sum of Times Used (the sandbox grid shows about 100 rows, so totals are used; full row lists were also compared where they fit).

### Baseline (before) and no period (after), must be equal
| Case | Before (v22 SQL) | After, From/To = NULL | After, From/To = 1900-01-01 |
|---|---|---|---|
| Usage list, no switches | 65 / 20899 (checksum 2681102) | identical | identical |
| Usage list, Only Salesforce-linked | 54 / 2156 | identical | n/a |
| Usage list, Only active | 57 / 18270 | identical | n/a |
| Usage list, both switches | 47 / 1550 | identical | n/a |
| Usage list, full row list (65 rows, sorted by Id) | md5 of rows `797f9841` | identical | identical |
| Export SQL1 aggregate | 54 / 2156 | identical | identical |
| Export SQL1 full row list (54 rows) | md5 `a9f53d48` | identical | identical |

So with no period the row set and counts are the same as today, whichever way the platform sends the null date (NULL or 1900-01-01).

### Periods (usage list, no switches), compared with an independent control query
The control (`s-control-independent.sql`) counts distinct (analysis, calculator) pairs with `COALESCE(NULLIF(UpdatedOn,'19000101'), CreatedOn) BETWEEN From AND To 23:59:59.997`, written differently from the SQL under test.
| Period | Calculators / Times Used (SQL) | Control (calculators / pairs) | Match |
|---|---|---|---|
| none | 65 / 20899 | n/a | |
| 2025-09-01 to 2025-09-30 | 29 / 6509 | 29 / 6509 | yes |
| 2025-11-01 to 2025-11-30 | 26 / 67 | 26 / 67 | yes |
| From 2026-12-09 only | 6 / 6 | 6 / 6 | yes |
| To 2023-12-31 only | 51 / 1867 | 51 / 1867 | yes |
| 2026-11-01 to 2026-12-31 | 19 / 82 | 19 / 82 | yes |
| From = To = 2026-12-09 (one day, 2 analyses) | 6 / 6 | 6 / 6 | yes |
| 2026-12-01 to 2026-12-08 / From 2026-12-10 only / From > To | 0 / 0 | 0 / 0 (From > To is blocked by the screen anyway) | yes |
| Salesforce-linked (usage list with switch, and export SQL1), same periods | only "To 2023-12-31": 43 / 200, the others 0 | 43 / 200, others 0 | yes; SQL1 equals the usage list with the switch for every period, and the 43 rows (id, count) are identical |
| Full row lists: one day 2026-12-09 (6 rows), page 2 of Sep 2025 sorted by Times Used DESC (5 rows, TotalCount 29) | work (sort whitelist, OFFSET/FETCH, `COUNT(*) OVER ()` unchanged) | | |

### Boundaries and BR1 (synthetic rows, `s-synthetic-boundaries.sql`, same predicate text on a VALUES table, 42 results)
| Case | Result |
|---|---|
| UpdatedOn = 1900-01-01, CreatedOn inside the period | counted (reference date = CreatedOn) |
| UpdatedOn = NULL, CreatedOn inside | counted |
| UpdatedOn outside the period, CreatedOn inside | not counted (update date wins, BR1) |
| UpdatedOn = 2026-11-30 23:59:59.997 with To = 2026-11-30 | counted (end inclusive, BR2) |
| UpdatedOn = 2026-12-01 00:00:00 with To = 2026-11-30 | not counted |
| UpdatedOn = 2026-11-01 00:00:00 with From = 2026-11-01 | counted; 2026-10-31 23:59:59.997 not counted |
| From = To = 2026-11-15, analysis at 2026-11-15 10:00 | counted; one-day period excludes the days around it |
| From only / To only, with NULL and with 1900-01-01 as "no limit" | both forms behave the same |

Test data facts: 3145 analyses; none has UpdatedOn NULL or 1900-01-01 in Dev today, so the fallback was proven with the synthetic rows only. Salesforce-linked usage was found only in old data (0 in every period tested after 2023-12: Sep 2025, Nov 2025, Nov-Dec 2026), so on the screen with the default "Only Salesforce-linked" switch on, recent periods list nothing; use the switch off to see recent data. The export is always Salesforce-linked, so a recent period gives the "No results" toast.
**Not provable in the sandbox:** what the platform really sends for `NullDate()` into an Advanced SQL Date Time parameter (NULL or 1900-01-01). The SQL is correct for both, so it does not matter; QA confirms on the real screen after the publish (no period must equal today's list).
Evidence files: `evidence/sql-final/*.csv|json|png` (one set per run), `evidence/data1-3.*` (data profile).

## TrueChange status
| Where | Errors | Warnings |
|---|---|---|
| Staged file (`oml validate --warnings`) | 0 | 1: `UnusedElement`, structure `CalculatorDataStructure` is never used. **Pre-existing** (same in v22), known (KB, design R5), out of scope (spec §2), not touched |
| `oml check --diff` | introduced 0 | unchanged 1 (the same one) |
| `oml check` (rules) | 1 low finding "Public element without description" at module level, present before; not introduced by this change | |
Service Studio's own TrueChange on the merged copy is for the developer to look at after the merge.

## Manual steps remaining
- `os-reviewer` runs next (review of the staged file against spec and design). Then `oml install` (only after APPROVED), the developer opens the file, checks Compare and Merge, and publishes.
- No author is set in the oml config, so Service Studio will show "Unknown" as author of what this change created. Set `oml config set author "<name>"` before the install if you want a name (I did not touch the config).
- Design note for the two expression-level differences above (`02-design.md` v0.3), and the stale wording "Date pickers from OutSystems UI" in spec §8 (the design wins, per the developer).
- Not done by decision (not in scope): index on `UpdatedOn` / `CreatedOn` (owned by `CVP_BenefitAnalysis_CS`), removal of the unused structure.

## Deployment notes
Publish `CalculatorExport` only, one publish. No site properties, roles, data migration or feature toggle. A null period is today's behaviour.

## Notes for QA
- **Deploy marker** (string only in the new compiled script `CalculatorExport/scripts/CalculatorExport.MainFlow.CalculatorExport.mvc.js`): `From date must not be after To date.` (also `ValidateDateRange`).
- Test data for the period tests (Dev, from the SQL Sandbox): 2025-09-01..2025-09-30 gives 29 calculators / 6509 uses (switch Salesforce OFF); 2026-12-09 only gives 6 calculators / 6 uses (2 analyses; Salesforce switch OFF); Salesforce-linked data was found only up to 2023-12 in the periods tested (To 2023-12-31 gives 43 / 200). With no period the table must show 65 calculators / 20899 uses (switches off), 54 / 2156 with the Salesforce switch.
- Export compare: with To = 2023-12-31 the Excel must have 43 rows and the same Times Used per calculator as the table with "Only Salesforce-linked" on and "Only active" off. The export ignores the switches. A recent period (for example 2026-12-09) must show the Info toast "No results for the selected period." and download nothing; with no period and no data the Excel keeps the header only (nothing to check with today's data).
- Check on the real screen: From after To (message under To, table unchanged, Export shows the same message as Error toast and downloads nothing); Clear; From only; To only; one day; page resets to 1 on every change; empty-state text with and without a period; keyboard and Labels.
- Known limitations: time zone is the server's (spec A2); the Applied-variable pattern means that while the range is invalid, changing a switch does nothing (design 4.2).
- Regression index `projects/sandbox-paulo/regression.md` does not exist yet: `os-qa-tester` creates it.

## Knowledge base
`knowledge-base/02-apps/sandbox-paulo.md`: CalculatorExport row rewritten to the real model (one row per calculator, switches, own export SQL, filter marked "staged, not published yet"). Left as it was, not verified in this task: section 5 line "Excel export reads Salesforce persons / accounts": the export SQL now reads only `ProfileSalesforce` ids, not persons (the line looks stale; to review separately).

## Fix slice (slice 2, design v0.4, 2026-12-11): DEF-01 and DEF-02
Status: **staged file clean; NOT installed, NOT published** (waiting for `os-reviewer`). Module CalculatorExport only.
Staged file (not committed): `C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\CalculatorExport_SBX-001_fix_staged.oml` (sha256 `ab3171b03bb82d5d72db76a46d6922f6cf4477b2fcc95c1c38e80a94ebcbd702`).
Source: published v23 pulled fresh (`oml studio versions`: v23 is the newest; sha256 `c602c344cce88d20036a00449d3d5ceb8093406311175f8054e0592089f6b969`). The module is open in Service Studio; I did not open, close, start or stop Studio. `oml install` and `oml publish` not run. Service Studio's MCP server not used.

### Commands
| Step | Result |
|---|---|
| `oml spec check` A (vs v23) and B (vs stage 1) | ok, 0 problems |
| `oml apply v23 fix-spec-A.json stage1.oml` | `saved: true`, newErrors 0, newWarnings 0, problems 0 |
| `oml apply stage1.oml fix-spec-B.json <fix_staged>` | `saved: true`, newErrors 0, newWarnings 0, problems 0; 2 warnings of the tool about the removed old Labels (see below, expected) |
| `oml validate --warnings` | 0 errors, 1 warning: `UnusedElement` structure `CalculatorDataStructure` (pre-existing, out of scope) |
| `oml check --diff v23 staged` | introduced 0, fixed 0, unchanged 1 |
| `oml review v23 staged` | 0 added, 0 removed, 2 changed (GetCalculatorData.SQL1; screen CalculatorExport: style sheet, widgets, GetCalculatorUsageList), 0 risks, 0 new findings. Copy: `evidence/fix-slice/review-v23-vs-fix.md` |
Specs: `evidence/fix-slice/fix-spec-A.json`, `fix-spec-B.json` (generator `mkspec.py`).

Two applies were needed (no deviation of result): `replaceWidgets` refuses to remove a widget still used by an action (`FromDateInput.Valid`, `ToDateInput.Valid` in `OnFilterChange` and `ExportOnClick`), and `oml` has no reparent. Apply A renames the five old widgets to `...Old`, adds the new `Period` container with the final names, and rewrites the usages (`rewrite`) to the new widgets; apply B then replaces the content of `Filters` (removing the old widgets). The two tool warnings in B are about the old Labels, whose new equivalents (`FromDateLabel`, `ToDateLabel`) point at the new inputs (checked in `describe`).

### Done
| Element | Type | Change |
|---|---|---|
| `GetCalculatorUsage.GetCalculatorUsageList` | Advanced SQL | End predicate `Ref.RefDate < DATEADD(DAY,1,CAST(@ToDate AS DATE))` replaced by `CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE)`; null-date handling of @ToDate kept (DEF-01) |
| `GetCalculatorData.SQL1` | Advanced SQL | Same replacement (DEF-01). The only text difference to v23 in both statements is that one line (diff checked) |
| Screen `CalculatorExport` style sheet | CSS (module's own, screen style sheet) | 7 classes, see below |
| `Filters` | Container (kept) | Now holds one row container (`display-flex flex-wrap align-items-center gap-base margin-bottom-s`) with two containers `display-flex align-items-center filter-switch` (Switch + Label, same names and variables, `onChange = OnFilterChange`). Switch labels keep `margin-left-s`; `margin-right-l` dropped (the gap replaces it) |
| `Period` | Container (new, sibling after `Filters`) | `display-flex flex-wrap align-items-flex-start gap-base margin-bottom-s`; `FromField` and `ToField` (`period-field display-flex flex-direction-column`: Label above, Input, `FromMessage` / `ToMessage` containers `period-message`), `ClearField` (`period-clear`) with `ClearDatesButton` (`btn`) |
| `FromDateLabel/Input`, `ToDateLabel/Input`, `ClearDatesButton` | Widgets | Same names, texts, variables, events and Label targets as in v23; only the parents and classes changed. Old margin classes removed |
No inline style, no CustomStyle, no media query. `OnFilterChange`, `ExportOnClick`, `ClearDatesOnClick` unchanged in behaviour (their widget references now point at the new widgets).

### Classes: check against the real theme
Theme: the module's default theme is the module `SandboxPaulo` (only a Theme Editor `:root` block, no utilities) on top of **OutSystemsUI 2.6.8** (read with `oml describe ... --css`).
| Class | In OutSystemsUI 2.6.8 / SandboxPaulo? | Decision |
|---|---|---|
| `display-flex`, `align-items-center`, `flex-direction-column`, `margin-bottom-s`, `form-control`, `btn` | Yes | used as is |
| `gap-base` | **No** (no `gap` utility at all) | named class in the screen style sheet: `gap: var(--space-base)` (token = 16px, exact) |
| `align-items-flex-start` | **No** (only baseline, center, flex-end, initial) | named class: `align-items: flex-start` |
| `flex-wrap` | **No**. Note: v23's `Filters` already had `flex-wrap`, which was inert | named class: `flex-wrap: wrap`. Side effect: `Filters` now really wraps (harmless) |
| `filter-switch`, `period-field`, `period-message`, `period-clear` | new | `white-space: nowrap`; `flex: 0 1 220px; min-width: 0`; `min-height: 20px`; `padding-top: 28px` (as in the notes) |
I kept the OutSystems-style names for the three missing utilities so the widget class strings equal the approved preview. The style sheet is the screen's (the module has no theme of its own; the theme module `SandboxPaulo` is not in the touch list).

### SQL Sandbox tests (before the apply; SELECT only; ModuleId 568, Dev)
Method: sandbox cannot declare variables, so each statement text (exact v23 text and exact new text, from `oml describe --sql`) was wrapped as a correlated sub-select (`CROSS APPLY`) over a VALUES table of periods and switch combinations, with `@FromDate/@ToDate/@OnlyActive/@OnlySalesforceLinked` replaced by the table columns; result = number of calculators, sum of Times Used, checksum (sum of Id x Times Used). Files: `evidence/sql-fix/c-*.sql|csv|json|png`; generators `evidence/fix-slice/gen.js`. (The sandbox session had expired mid-run; I logged in again with `shot.js --relogin`, credentials not printed.)
| Check | Result |
|---|---|
| Usage list, 17 periods x 4 switch combinations (68 rows), v23 vs new | **identical** (all 3 columns) |
| Export SQL1, same 17 periods (17 rows), v23 vs new | **identical** |
| Periods p01 to p11 of the QA control (`evidence/qa/sql-control.csv`), with switches off and Salesforce on | all equal the control (calculators and pairs); the empty periods give SUM = NULL in the SQL and 0 in the control, same meaning |
| Null forms: NULL/NULL, 1900/1900, From 1900 + To only, To only with NULL From | equal to the no-period numbers (65 / 20899; 54 / 2156 with Salesforce) |
| Time part in To (`2025-09-30 13:45`) and To = `2026-12-31 23:59:59.997`, To = 9999-12-30, 2999-12-31 | same as v23 |
| Synthetic boundaries (6 periods x 9 cases = 54 rows: UpdatedOn 1900 / NULL, update date wins, 23:59:59.997 of To included, next midnight excluded, first tick of From included, one-day period) | old = new in all 54 rows |
| Full statement with ORDER BY and paging, To = 2026-12-31, v23 vs new; new with To = 9999-12-31 | the three row lists have the same md5 (65 rows) |
| **DEF-01** To = 9999-12-31 | v23 SQL: error "Adding a value to a 'date' column caused an overflow" (both SQLs, reproduced). New SQL: works. To only = 9999-12-31 gives 65 / 20899 (54 / 2156 Salesforce), the same as no period; From 2025-09-01 to 9999-12-31 gives 56 / 11651 (29 / 763), the same as From only; From 2026-12-10 to 9999-12-31 gives 0; with switches the numbers equal the no-period ones (57 / 18270, 47 / 1550) |
| Synthetic with 9999-12-31 (To and From) | correct (To 9999-12-31 includes every case; From 9999-12-31 includes none) |
Not provable in the sandbox: what the platform sends for the null date (unchanged from slice 1; the SQL handles both).

### Deviations from design v0.4
None in scope or behaviour. Notes that need no re-approval but you should know:
1. The three utility classes `gap-base`, `align-items-flex-start`, `flex-wrap` are missing in the real theme and became named classes (the design said they would, "listed as NEW", but did not list these three by name).
2. Structure follows `layout-notes.md` literally: `Filters` stays with its classes and now holds the row container; `Period` is its sibling. That leaves a redundant flex wrapper in `Filters`. If you prefer to put the row classes on `Filters` directly, say so (small follow-up).
3. **Open visual risk (not a deviation):** the Input renders its own validation message right after the input, inside `ToField`, before the `ToMessage` container; the preview drew the message inside `period-message`. In the real page the reserved 20px line may therefore sit below the message and the table may still move by about one message line when the error appears; the inputs themselves stay aligned (`align-items-flex-start`). To check on the screenshot at 1280 and 375 px; if it moves, the fix is a CSS rule (for example make the Input's own message take the reserved line), which needs a design note first.

### TrueChange status (fix slice)
0 errors; 1 warning (`UnusedElement` `CalculatorDataStructure`, pre-existing, unchanged). `oml check --diff`: introduced 0.

### Manual steps remaining
`os-reviewer`, then `oml install` (only after APPROVED), the developer opens the file, checks Compare and Merge (the five date widgets and the two switches show as removed and added: same names, expected), publishes. No `oml config author` set (Service Studio will show "Unknown" for what this change created).

### Notes for QA (fix slice)
- Deploy marker: the compiled screen script has no new string. Use a CSS marker instead: `.period-clear` or `period-field` in `CalculatorExport.MainFlow.CalculatorExport.mvc.css` (or the loaded style sheet) appears only in the new version.
- Re-run: To = 31/12/9999 on the table and on Export (no error; table equals the no-period table; Export behaves as with no period); the SQL checks of periods and boundaries (expected numbers in the tables above and in `evidence/qa/sql-control.csv`); the screenshots at 1280 and 375 px against `preview-v2/f1` to `f4`: labels above their inputs, inputs aligned, Clear on the inputs' line, message under To (see open risk 3).
- Regression: everything else is unchanged (apply diff shows only the SQL predicate line and the Filters area).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Optional filters as Input bound to a Date local variable, applied through a second "Applied" variable that the data action reads; Clear action resets and re-runs the filter action | CalculatorExport → FromDate/ToDate, AppliedFromDate/AppliedToDate, ClearDatesOnClick | 1 module | New (weak, one module) |
| ACT | Pure client validation action `Validate<Thing>` returning `IsValid` | CalculatorExport → ValidateDateRange | 1 | New (weak) |
| OTHER | none further | | | none new |

## Slice 3 — Theme swap (2026-12-14, spec 1.3, design 0.5)
Why: Backend Tools goes to Prod and `CalculatorExport` depended on `SandboxPaulo` (Sandbox Paulo application, not for Prod) only for look and feel. Spec: `evidence/theme-swap/theme-spec.json`.
- Source: published v24 (pulled 2026-12-14, `oml studio versions` showed v24 latest). Applied with `oml apply`: `saved: true`, `newErrors 0`, `newWarnings 0`, `oml check --diff` introduced 0.
- Changes: references added for `GenesysGlobalWeb_TH` (`LayoutTopMenu`, `Menu`); the layout block instance and the `Menu` instance in `Header` now use them; default theme `SandboxPaulo` -> `OutSystemsUI` (as `DataExportTool`); `removeUnusedDependencies` removed the `SandboxPaulo` reference.
- **Side effect (disclosed to the developer):** `removeUnusedDependencies` has no per-module option, so it also removed the **unused** `OutSystemsCharts` reference and unused elements of the `OutSystemsUI`, `Users` and `(System)` references. References only, no data, nothing used by the module.
- Baseline screenshot before: `visual-s3/before-landing.png`. After: to do once published (`05`/`08` results).
