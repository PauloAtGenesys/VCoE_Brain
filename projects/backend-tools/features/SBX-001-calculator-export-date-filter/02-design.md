# SBX-001 — Date range filter on CalculatorExport — Technical Design

Status: Approved
Version: 0.5
Author: os-architect
Date: 2026-12-11
Approved by: Paulo Resende (developer) — v0.2 and v0.3 on 2026-12-11, v0.5 on 2026-12-14 (in conversation)
Based on: 01-spec.md v1.1
Path: Lite (one module, one slice, no data model change)
Real model read: `CalculatorExport` published v22 (read-only copy, `oml describe/tree/query`). Knowledge base `02-apps/sandbox-paulo.md` is partly stale for this module: the real model wins (one row per calculator, `CalculatorUsageRow`, `GetCalculatorUsage` with `GetCalculatorUsageList`, own SQL in `GetCalculatorData`).

## 0. Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| CalculatorExport | End-User (sandbox) | Screen `CalculatorExport`: **new** local vars `FromDate`, `ToDate`, `AppliedFromDate`, `AppliedToDate` (Date); **new** widgets in container `Filters` (2 Labels, 2 Inputs, 1 Button); **changed** DataAction `GetCalculatorUsage` (2 new SQL inputs, mapped from the Applied vars); **changed** Advanced SQL `GetCalculatorUsageList` (2 new inputs, date predicates before `COUNT`); **changed** screen actions `OnFilterChange` and `ExportOnClick`; **new** screen action `ClearDatesOnClick`; **changed** empty-state of `IsTableLoadingOrEmpty` (text depends on period); **changed** text of `ExportNote` | Date filter on the table |
| CalculatorExport | End-User (sandbox) | Server action `GetCalculatorData`: **new** inputs `FromDate`, `ToDate` (Date Time), **new** output `IsEmpty` (Boolean); **changed** `SQL1` (2 new inputs, date predicates before `COUNT`, `OPTION (RECOMPILE)` added); **new** If before `RecordListToExcel1` | Date filter on the export, empty result signal |
| CalculatorExport | End-User (sandbox) | **New** client action `ValidateDateRange(FromDate, ToDate) -> IsValid` (module level, pure) | Single rule for the From > To check |

Not touched: entities (none are owned here), structures (`CalculatorDataStructure2`, `CalculatorUsageRow` keep their attributes), roles, site properties, references (no new reference), other modules.

**Overlap check (2026-12-11):** features whose `00-feature.md` mentions work in other projects (`cvp-core-automation` Draft, `ibd` Done in Dev, VAL-64 Done in Dev, VAL-65 Card review) have no touch list entry on `CalculatorExport` (searched `projects/*/features/*/00-feature.md` and `02-design.md` for "CalculatorExport": only this feature). No overlap.

## 1. Summary & Key Decisions
Add an optional period (From, To) to the screen. It is applied **inside the two SQLs, on the benefit analyses, before `COUNT(DISTINCT ...)`** (BR3), so the table and the Excel use the same rule. No data model change, one slice, one module.

| # | Decision | Why |
|---|---|---|
| D1 | Screen vars `FromDate`, `ToDate` are **Date** (no time); a null date is `NullDate()` (1900-01-01). SQL inputs and `GetCalculatorData` inputs are **Date Time** (as the spec §6 says); the SQL reduces them to a date. | The user picks days, not instants; keeps the spec signature. The SQL treats `NULL` or `<= 1900-01-01` as "no limit", so it works whichever way the platform sends a null date. |
| D2 | BR2 (inclusive end) is done as `reference date < DATEADD(DAY, 1, CAST(@ToDate AS DATE))` and the start as `reference date >= CAST(@FromDate AS DATE)`. | Half-open interval: includes the whole last day, no `23:59:59.999` trick, no precision loss. |
| D3 | BR1 reference date is computed **once** per analysis with `CROSS APPLY` (`UpdatedOn` if not NULL and > 1900-01-01, else `CreatedOn`) and used by both predicates. | Exact BR1, no duplicated expression. |
| D4 | The data action and the export read **Applied** vars (`AppliedFromDate`, `AppliedToDate`), not the input widgets' vars. `OnFilterChange` copies From/To into Applied only if the range is valid. | In Reactive a data source can re-fetch by itself when a variable it uses changes. If it read `FromDate`/`ToDate` directly, an invalid range (From > To) would refresh the table with an empty list, which breaks "table and export not changed". |
| D5 | Date control = **Input widget bound to a Date variable** (OutSystems UI `form-control`, native date input), not the OutSystems UI `DatePicker` block. See open question Q1. | Simplest and accessible: no JavaScript initialisation, no `InputWidgetId` wiring, built-in `Valid`/`ValidationMessage`, Clear is just `NullDate()`. |
| D6 | Empty export: `GetCalculatorData` gets output `IsEmpty`; when a period is given and `SQL1` returns no row it skips the Excel node and returns `IsEmpty = True`. `ExportOnClick` then shows the message and does **not** reach `DownloadNode`. With **no period** the behaviour stays as today (Excel with header only). See open question Q2. | Spec says "no dates: as today". The signal is explicit (no inspection of a binary). |
| D7 | `SQL1` also gets `OPTION (RECOMPILE)`. `GetCalculatorUsageList` already has it and keeps it. Sort whitelist unchanged, no Expand Inline anywhere. | Optional predicates give a catch-all plan otherwise; the export is rare, so a compile per call costs nothing. |

No architecture decision of ADR level (see section 11).

## 2. Architecture Canvas Placement
| Module | Layer | New/existing | Responsibility |
|---|---|---|---|
| CalculatorExport | End-User (sandbox) | Existing | Screen, table query and Excel export of calculator usage; now filtered by period |

```mermaid
flowchart LR
  CalculatorExport --> CVP_BenefitAnalysis_CS
  CalculatorExport --> CVP_ValueProposition_CS
  CalculatorExport --> CVP_VF_Calculator_CS
  CalculatorExport --> CVP_VF_Channel_CS
  CalculatorExport --> OutSystemsUI
  CalculatorExport --> SandboxPaulo
```
Only existing downward references (End-User to Core/Foundation/theme). No new reference, no new module, no cycle, no side reference. Known canvas deviation (End-User reading Core tables with Advanced SQL) is pre-existing and listed in the KB as MAJOR; out of scope (spec §2).

## 3. Data Model
No entity, attribute, index or static entity change.

Read only, existing attributes (per `knowledge-base/01-data-model/CVP_BenefitAnalysis_CS.md`): `BenefitAnalysis.CreatedOn` (DateTime, mandatory), `BenefitAnalysis.UpdatedOn` (DateTime, mandatory). Because they are mandatory but can hold the null date, the SQL handles `NULL` and 1900-01-01 (BR1). The entities belong to `CVP_BenefitAnalysis_CS` (Core): no index is added here (see section 8).

## 4. Logic
### 4.1 Client action `ValidateDateRange` (module level, new)
| Item | Value |
|---|---|
| Inputs | `FromDate` (Date), `ToDate` (Date) |
| Output | `IsValid` (Boolean) |
| Logic | `IsValid = not (FromDate <> NullDate() and ToDate <> NullDate() and FromDate > ToDate)`. Pure: no messages, no widget access (a module client action cannot reach screen widgets). |
| Description | "True unless both dates are filled and From is after To." |

### 4.2 Screen action `OnFilterChange` (changed; called by the 2 switches, the 2 date inputs and Clear)
1. Reset the inline validation: `FromDateInput.Valid = True`, `ToDateInput.Valid = True`.
2. `ValidateDateRange(FromDate, ToDate)`.
3. If `IsValid = False`: `ToDateInput.Valid = False`, `ToDateInput.ValidationMessage = "From date must not be after To date."`, **End** (no refresh; Applied vars keep the old period, so the table and a later export are unchanged).
4. `AppliedFromDate = FromDate`, `AppliedToDate = ToDate`.
5. `StartIndex = 0` (existing), `Refresh GetCalculatorUsage` (existing).

Side effect to accept: while the range is invalid, toggling one of the switches also does nothing (the message stays). That is consistent with "table not changed".

### 4.3 Screen action `ClearDatesOnClick` (new)
`FromDate = NullDate()`, `ToDate = NullDate()`, then run `OnFilterChange` (validation resets, Applied cleared, first page, refresh).

### 4.4 Data action `GetCalculatorUsage` (changed)
Two new SQL inputs mapped `FromDate = AppliedFromDate`, `ToDate = AppliedToDate`. Outputs unchanged.

### 4.5 Server action `GetCalculatorData` (changed)
| Item | Value |
|---|---|
| Inputs (new) | `FromDate` (Date Time, not mandatory, default NullDateTime), `ToDate` (Date Time, not mandatory, default NullDateTime). Descriptions: "Start of the period (whole day, included). Empty = no limit." / "End of the period (whole day, included). Empty = no limit." |
| Outputs | `ExcelFile` (Binary Data, existing), `IsEmpty` (Boolean, new, description "True when a period was given and no calculator has usage in it; ExcelFile is then empty and no file must be offered.") |
| Flow | `SQL1` (with `FromDate`, `ToDate`) -> `CalculatorDataStructureList = SQL1.List` -> **If** `SQL1.List.Empty and (FromDate > NullDate() or ToDate > NullDate())`: True -> `IsEmpty = True`, End. False -> `RecordListToExcel1` -> `ExcelFile` (as today), End. |
| Transaction / exceptions | Read only; no new exceptions; an unhandled SQL error goes to the existing `AppCommon\OnException` handler. |

Note: `NullDate()` evaluates to a Date; compare with `NullDateTime()` for the Date Time inputs. The condition is "a period was supplied", not an inspection of the binary.

### 4.6 Screen action `ExportOnClick` (changed)
1. `ValidateDateRange(FromDate, ToDate)`. If invalid: run the same inline validation as step 3 of `OnFilterChange` **and** `Feedback_Message(Error, "From date must not be after To date.")`, End (no file, no server call). The message is repeated as a toast because the Export button is far from the inputs.
2. Existing `message Info "Preparing file..."`.
3. `GetCalculatorData(FromDate = AppliedFromDate, ToDate = AppliedToDate)`.
4. If `GetCalculatorData.IsEmpty`: `Feedback_Message(Info, "No results for the selected period.")`, End. **The `DownloadNode` is only reached on the False branch.**
5. `DownloadNode Download` (existing).

## 5. UI Structure
Screen `CalculatorExport`, container `Filters` (class list from OutSystems UI utilities, stays as is), after the existing two switches, same row (the container already has `flex-wrap`):

| Widget | Type | Properties |
|---|---|---|
| `FromDateLabel` | Label (`targetWidget = FromDateInput`), text "From" | classes `margin-left-s margin-right-s` (utility classes, same family as the existing Labels) |
| `FromDateInput` | Input, Variable `FromDate` (Date), Mandatory = No | `OnChange = OnFilterChange` |
| `ToDateLabel` | Label (`targetWidget = ToDateInput`), text "To" | classes `margin-left-m margin-right-s` |
| `ToDateInput` | Input, Variable `ToDate` (Date), Mandatory = No | `OnChange = OnFilterChange`; carries the inline validation message |
| `ClearDatesButton` | Button, text "Clear" | classes `btn margin-left-m`, `OnClick = ClearDatesOnClick` |

Other UI changes:
- **Empty state** (`IsTableLoadingOrEmpty` > `IsEmpty` > container `table-empty`): replace the single Text with an If widget on `AppliedFromDate <> NullDate() or AppliedToDate <> NullDate()`: True -> Text "No results for the selected period."; False -> Text "No items to show..." (unchanged). Two Text widgets, not an expression, so both stay translatable.
- **`ExportNote`** text: "Export includes only Salesforce-linked usage and follows the selected period." (was "Export always includes only Salesforce-linked usage.").
- Pagination, table, header, sort: unchanged (`StartIndex` is reset by `OnFilterChange`).

**Inline styles (team rule):** checked in the real model with ModelQL (`CustomStyle`) on `Filters`, `ExportNote`, `IsTableLoadingOrEmpty` and the two inner containers: all `null`. The strings seen in `describe` (`display-flex align-items-center flex-wrap margin-bottom-s` on `Filters`, `font-size-s text-neutral-7 margin-bottom-base` on `ExportNote`) are **Style classes** (OutSystems UI utility classes), not inline styles. Nothing to move. New widgets use classes only; no `CustomStyle`, no new CSS needed. If a spacing utility is missing in the theme, the developer adds a named class in the theme, never an inline style.

**Accessibility:** every input has a visible Label bound with `targetWidget`; the validation message uses the Input's own `Valid`/`ValidationMessage` (linked to the field), plus the toast on Export; native date input is keyboard accessible.

## 6. Integrations
None. (Spec §7.)

## 7. Security
- Roles unchanged: screen `Registered` (spec §3). No new role, no new screen.
- New inputs are two dates, passed as **typed SQL parameters**; no Expand Inline; the sort whitelist is unchanged. No injection surface added.
- Data exposure: the table and Excel return the same columns as today (no new attribute), only fewer rows. No IDOR (no id from the client).
- Pre-existing, not changed by this feature (known MAJOR in the KB): `GetCalculatorData` and the data action do not check a role on the server; they are only reachable through the `Registered` screen. Recorded, out of scope (spec §2).

## 8. Performance & Scalability
- Volumes: sandbox/Dev; table is one row per calculator (tens), paginated with `MaxRecords`/`StartIndex` (unchanged). The Excel has one row per calculator (same order of size).
- The date predicates sit on `BenefitAnalysis` rows before `COUNT(DISTINCT ...)`, so they reduce the set to count. The predicate wraps `CASE` around the dates, so it is not index-seekable (also `CreatedOn`/`UpdatedOn` have no index in the Core entity, which this module does not own). Acceptable at this scale; if the volume grows, ask the owner of `CVP_BenefitAnalysis_CS` for an index on `UpdatedOn` and `CreatedOn`. No change now.
- `OPTION (RECOMPILE)` stays in `GetCalculatorUsageList` and is added to `SQL1` (optional predicates).
- No N+1, no loops, one server call per user action (`OnFilterChange` refreshes one data action; the export is one call).

## 9. Mobile/Offline
Not applicable (Reactive Web screen).

## 10. Deployment & Configuration
- Publish: `CalculatorExport` only, one publish. No dependency order issue.
- Site properties: none. Roles to assign: none. Data migration: none. Feature toggle: none (a null period equals today's behaviour).
- Test the two SQLs in the **SQL Sandbox** app before and after (team rule), with parameters set to empty period, From only, To only, both, and a one-day period.

## 11. Architecture decisions
| ADR | Decision | Status |
|---|---|---|
| none | No ADR: no new module, reference, entity, integration or security change. D1 to D7 are local implementation choices inside one module, documented in section 1. | n/a |

## 12. Risks & Technical Debt
| # | Risk / debt | Severity | Mitigation |
|---|---|---|---|
| R1 | How the platform sends a null Date/Date Time to an Advanced SQL parameter (as `NULL` or as 1900-01-01) | MINOR | SQL handles both (`@p IS NULL OR @p <= '19000101'`); verify both in the SQL Sandbox and in the real screen |
| R2 | Implicit Date -> Date Time conversion when the screen passes `AppliedFromDate` to a Date Time input | MINOR | Compare the result in Dev with a one-day period on a known analysis; if TrueChange complains, use `DateToDateTime(...)` |
| R3 | `CROSS APPLY` in the middle of the join chain of the subquery, and the same pattern in two SQLs (duplicated rule) | MINOR | Duplication is imposed by the spec (BR3: two SQLs, same rule); keep the reference-date `CASE` text identical in both and say so in a comment in each SQL. Fallback if the Advanced SQL editor rejects it: inline `COALESCE(NULLIF(UpdatedOn, '19000101'), CreatedOn)` |
| R4 | Applied vars add 2 extra variables and the switches' own direct binding differs from the dates (switches are bound directly, dates through Applied) | INFO | Intentional (D4). The existing switches may already trigger both an auto-refetch and `OnFilterChange`; out of scope, not changed |
| R5 | Pre-existing: `CalculatorDataStructure` (unused) next to `CalculatorDataStructure2`; Core tables read by Advanced SQL; no server-side role check | INFO / MAJOR (KB) | Out of scope (spec §2); not touched |
| R6 | Time zone: dates compared as server dates (spec A2) | INFO | Accepted |

## 13. Implementation Plan
One slice (spec slice 1, R1), about 1 day. Outline for `04-tasks.md` (to be written separately, not here):
1. SQL Sandbox: write and test the new `GetCalculatorUsageList` and `SQL1` predicates (empty, From only, To only, both, boundaries, `UpdatedOn` = 1900-01-01 falls back to `CreatedOn`).
2. `CalculatorExport`: client action `ValidateDateRange`.
3. `GetCalculatorData`: inputs, output `IsEmpty`, `SQL1` change with `OPTION (RECOMPILE)`, If before the Excel node.
4. Screen: local vars, `GetCalculatorUsage` inputs, `GetCalculatorUsageList` change.
5. Screen: widgets in `Filters`, `OnFilterChange`, `ClearDatesOnClick`, `ExportOnClick`, empty-state If, `ExportNote` text.
6. TrueChange clean, `oml review`/`check --diff`, `os-reviewer`, merge and publish by the developer, `os-qa-tester` after-checks.

### 13.1 SQL change (exact)
Both queries get the same two new Advanced SQL inputs: `FromDate` (Date Time) and `ToDate` (Date Time). In both, in the `Usage` subquery, add after `INNER JOIN {BenefitAnalysis} ...` (before the other joins) the reference date:

```sql
CROSS APPLY (
  SELECT CASE WHEN {BenefitAnalysis}.[UpdatedOn] IS NOT NULL
               AND {BenefitAnalysis}.[UpdatedOn] > '19000101'
              THEN {BenefitAnalysis}.[UpdatedOn]
              ELSE {BenefitAnalysis}.[CreatedOn] END AS RefDate
) Ref
```
and in that subquery's `WHERE` (before `GROUP BY`) add the two predicates:

```sql
AND (@FromDate IS NULL OR @FromDate <= '19000101'
     OR Ref.RefDate >= CAST(@FromDate AS DATE))
AND (@ToDate IS NULL OR @ToDate <= '19000101'
     OR Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE)))
```
Comment to add in both SQLs: "Period filter (SBX-001): reference date = UpdatedOn if filled, else CreatedOn (BR1); end date inclusive for the whole day (BR2). Keep identical in GetCalculatorUsageList and GetCalculatorData.SQL1 (BR3)."

**`GetCalculatorUsageList`:** the new `AND` lines join the existing `WHERE (@OnlyActive = 0 OR ...) AND (@OnlySalesforceLinked = 0 OR ...)`. `ORDER BY` (whitelist), `OFFSET/FETCH`, `COUNT(*) OVER ()` and `OPTION (RECOMPILE)` stay exactly as they are. Output columns and their order (mapped by position to `CalculatorUsageRow`) do not change.

**`GetCalculatorData.SQL1`:** the existing `WHERE {ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL` **must be wrapped in parentheses** before the new `AND` lines are added (otherwise the `OR` swallows the date filter):
```sql
WHERE ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL)
  AND (@FromDate IS NULL OR ...) AND (@ToDate IS NULL OR ...)
```
Append `OPTION (RECOMPILE)` after the final `ORDER BY {Calculator}.[Name]`. Output columns unchanged (`CalculatorDataStructure2`).

## 14. Edge cases
| Case | Behaviour |
|---|---|
| Only From / only To | Other side open (`IS NULL OR <= 1900-01-01`) |
| From = To | One whole day (`>= day` and `< day + 1`) |
| From > To | Inline message on To, no refresh, no export (toast on Export); Applied vars unchanged |
| Both empty | Same SQL result as today (all predicates true) |
| Analysis with `UpdatedOn` = null date or NULL | Reference date = `CreatedOn` |
| Analysis with `UpdatedOn` later than the period but `CreatedOn` inside | Not counted (BR1: the update date wins); expected |
| Period with no usage | Table: "No results for the selected period."; Export: toast with the same text, no file |
| Period set, switches also set | Filters combine (AND); the empty-state text shows the period message; Export ignores the switches (spec §2) |
| Pagination | `StartIndex = 0` on every filter change; `TotalCount` is computed after the filter |
| Clear while range was invalid | Both emptied, validation reset, Applied cleared, table refreshed |
| Export clicked twice quickly | Same as today (read-only action, no side effect) |
| Date outside the SQL date range (e.g. year < 1753 typed in the browser) | Native input limits typing to valid years; `CAST(... AS DATE)` accepts from 0001. Not handled further |

## 15. Test-plan hints (for `os-qa-tester`, `05-test-plan.md`)
- R1 table: both dates, From only, To only, none (equals today's list), boundary days (analysis at 00:00:00 and 23:59:59 on To; at 00:00:00 on From), From = To.
- BR1: analysis with `UpdatedOn` = 1900-01-01 and `CreatedOn` inside the period (counted); `UpdatedOn` outside and `CreatedOn` inside (not counted).
- Export equals table (same period, Salesforce-linked rule): compare Times Used per calculator; export with period vs switches on/off (export ignores switches).
- Clear; invalid range (message, table unchanged, Export blocked, nothing downloaded); empty result (table message text, Export toast, no download, no file in the browser).
- No period + empty data keeps today's behaviour (Q2).
- Combination with switches, sort and pagination (page resets).
- Role: unauthenticated user cannot open the screen (unchanged).
- SQL Sandbox: both SQLs with null date as NULL and as 1900-01-01.
- Accessibility: labels, keyboard, message announced.
- Regression: earlier scenarios of this module (none indexed yet in `projects/sandbox-paulo/regression.md`): create the index entry.

## Open questions for the developer
| # | Question | Recommendation |
|---|---|---|
| Q1 (DECIDED 2026-12-11: plain Input Date) | Date control: plain Input Date bound to a Date variable (D5) or the OutSystems UI `DatePicker` pattern block (needs `InputWidgetId` and an `OnSelect` handler)? The spec says "date pickers from OutSystems UI" | Input Date (simpler, accessible, no JS). Choose the pattern block only if you want the styled calendar popup |
| Q2 (DECIDED 2026-12-11: keep today's behaviour, headers only when no period) | Export with **no period** and no data at all: keep today's behaviour (Excel with header only) or also block it? | Keep today's behaviour, because the spec says "no dates: as today"; the new message and the no-file rule apply only when a period is given |

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS/UI | Style properties on widgets hold OutSystems UI utility classes (`display-flex`, `margin-bottom-s`, `text-neutral-7`), with no `CustomStyle` | CalculatorExport → Filters, ExportNote | 0/5 containers with CustomStyle (1 module) | New (weak, one module); consistent with the team rule on inline styles |
| ACT | Screen actions named `On<Event>` and `<Object>OnClick` | CalculatorExport → OnFilterChange, OnPaginationNavigate, OnSort, ExportOnClick | 4/4 | Matches baseline §2 |
| OTHER | Table exports via Advanced SQL into a numbered structure and `RecordListToExcel` | CalculatorExport → GetCalculatorData | 1 | Already listed in Inconsistencies (2026-12-02); nothing new |

## Implementation notes (v0.3, 2026-12-11, approved)
Two expression-level differences forced by Service Studio, same behaviour as designed:
1. `IsEmpty` condition uses `<>` instead of `>` (Service Studio refuses `>` between Date Time and Date).
2. The Date Time defaults and the comparison use `NullDate()` instead of `NullDateTime()`.

## Fix slice (v0.4, 2026-12-11, approved by Paulo Resende in conversation)
From QA of v23 (08-test-results.md): DEF-01 and DEF-02. Spec unchanged (BR2 stays: end date inclusive for the whole day).
- **DEF-01:** in both SQLs (`GetCalculatorUsageList`, `GetCalculatorData.SQL1`) replace the end predicate `RefDate < DATEADD(DAY,1,CAST(@ToDate AS DATE))` with `CAST(RefDate AS DATE) <= CAST(@ToDate AS DATE)`. Same result, no overflow with 9999-12-31. Keep the null-date handling for @ToDate.
- **DEF-02:** layout of the Filters area as in `preview-v2/` (approved: f1 to f4) and `preview-v2/layout-notes.md`: switches row stays; new `Period` row with stacked From / To fields (label above input, message container under To with reserved space) and Clear. Accepted: 20px gap under From on the phone, fixed 28px offset of `period-clear`. Classes: OutSystems UI classes (check `gap-base`, `align-items-flex-start`, `flex-direction-column` in the real theme; any missing one becomes a named class) plus new `filter-switch`, `period-field`, `period-message`, `period-clear` in the module's own style sheet, never inline.
- QA re-runs: the DEF-01 case (To = 9999-12-31), the SQL checks of periods and boundaries, and the visual cases (screenshots at 1280 and 375 px).


## Change v0.5 (2026-12-14): drop the SandboxPaulo dependency (deployment of Backend Tools to Prod)
**Why.** `CalculatorExport` referenced the sandbox theme module `SandboxPaulo` only for look and feel (blocks `LayoutTopMenu`, `Menu`, `MenuIcon`, `UserInfo`, `ApplicationTitle`; images `Logo`, `User`; theme `SandboxPaulo`). No logic, entity or action. The module has to go to Prod inside Backend Tools and the Sandbox Paulo application must not.
**Touch list.** Module `CalculatorExport` only: screen `CalculatorExport` (layout block instance and the `Menu` instance in `Header` point to `GenesysGlobalWeb_TH.LayoutTopMenu` / `.Menu`, as in `DataExportTool`); module setting default theme `SandboxPaulo` -> `OutSystemsUI`; references: `SandboxPaulo` removed (Remove Unused Dependencies, which also drops the unused `OutSystemsCharts` reference and unused elements of other references; references only, no data). Not touched: SQL, actions, screens' widgets, roles, style sheet.
**Risk.** Visual only: header, menu and base colours follow `GenesysGlobalWeb_TH` / `OutSystemsUI`. The three named utility classes in the screen style sheet keep working (they were already module-owned). Check by screenshots (before/after) at 1280 and 375 px.
