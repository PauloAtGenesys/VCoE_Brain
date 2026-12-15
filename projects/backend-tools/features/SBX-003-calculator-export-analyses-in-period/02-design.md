# SBX-003 — CalculatorExport: number of analyses in the chosen period — Technical Design

Status: Approved
Version: 0.2 (v0.1 approved 2026-12-15; v0.2 records the review finding F1, to be confirmed by the developer)
Author: os-architect
Date: 2026-12-15
Approved by: Paulo Resende (developer) — 2026-12-15 (in conversation); preview approved as drawn (own line under ExportNote; thousands separator on screen, plain number in the Excel; text 'Analyses in period: N' without '(all dates)')
Change history: v0.2 (2026-12-15): `ExportNote` loses `margin-bottom-base`, which moves to the new `AnalysesInPeriodLine`; the number uses `FormatDecimal` and `font-bold`, as in the approved preview (os-reviewer F1, `07-review.md`).
Based on: 01-spec.md v0.2 (Approved 2026-12-15)
Path: Lite (one module, one slice, no data model change)

**Real model read.** Service Studio is not running (the developer's permit expired), so `oml studio pull` was not possible. The module text was read from the staged file `CalculatorExport_v26_staged.oml` (v26 + SBX-002 SQL; scratchpad `...\sbx2\`), which equals published **v27** modulo the developer's merge. Read with `oml describe / tree / query` only. **The implementation must re-pull v27 (needs the developer's permit) and diff the two statements against `evidence/impact/stmt-GetCalculatorUsageList-v27.sql` and `stmt-SQL1-v27.sql` before applying anything.** Those two files are the texts this design was built and tested on (the only difference expected is CRLF versus LF). The real model wins over this design if they differ.

SQL tests ran in the SQL Sandbox (module CalculatorExport, ModuleId 568, Dev, SELECT/WITH only; the developer's own session from `config.env`, never printed). A probe (`evidence/impact/a0-resolve.*`) shows `{ExerciseSession}` and `{ExerciseStatus}` now resolve in the published module, so the real entity texts were tested; only the two status inputs are the literals 10 / 11, as in SBX-002 (the sandbox cannot take a typed input).

## 0. Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| CalculatorExport | End-User | Structure `CalculatorUsageRow`: **new** attribute `AnalysesInPeriod` (Integer, 5th and last; description updated) | Carries N from the table SQL |
| CalculatorExport | End-User | Screen data action `GetCalculatorUsage`: **new** output `AnalysesInPeriod` (Integer); **changed** Advanced SQL `GetCalculatorUsageList` (statement only; no new input, no new argument) | N for the screen |
| CalculatorExport | End-User | Screen `CalculatorExport`: **new** container `AnalysesInPeriodLine` (Text + Expression) between `ExportNote` and `TableRecords`. No screen variable, no screen action changed | The line "Analyses in period: N" |
| CalculatorExport | End-User | Structure `CalculatorDataStructure2`: **new** attribute `AnalysesInPeriod` (Long Integer, 10th and last) | N for the Excel |
| CalculatorExport | End-User | Server action `GetCalculatorData`: **changed** Advanced SQL `SQL1` (statement only); **changed** node `RecordListToExcel1` (`AttributeSelection` gets `AnalysesInPeriod`). Inputs, outputs and the `IsEmpty` rule are unchanged | N on every Excel row |

Not touched: entities (none owned), roles, site properties, references (none new), other modules, the screen actions (`OnFilterChange`, `ExportOnClick`, `ClearDatesOnClick`, `OnPaginationNavigate`, `OnSort`), the screen variables, the unused structure `CalculatorDataStructure`.

**Overlap check (2026-12-15).** `projects/*/features/*/00-feature.md` files that mention "In development": SBX-003 (this one), `cvp-competitive-intel` (CVP_CompetitiveIntel, published, closing tasks), `ibd`, `VAL-64` (both Done in Dev), `cvp-core-automation` (Draft). None lists `CalculatorExport` (searched the other `00-feature.md`: only SBX-001 / 002 / 003 mention it). SBX-001 and SBX-002 are Done and are the base of this change (same two statements). **No overlap.** All developers named: Paulo Resende.

## 1. Summary & Key Decisions
N is the number of **distinct analyses that appear in at least one row of the output**, whatever the number of calculators they use. It is **not** the sum of Times Used (Dev, no period, both switches off: 1,862 analyses against a Times Used sum of 11,399). It is computed by the **same statement that builds each output**, in the same pass, as one extra column.

| # | Decision | Why |
|---|---|---|
| D1 | **Definition of N = the distinct analyses behind the output's own rows.** Screen: after the period, the user-created rule (SBX-002) and the two switches. Excel: after the period, the user-created rule and the always-on Salesforce rule, switches ignored. BR1 "uses at least one calculator" is then automatic (the rows come from the calculator-analysis link). | One definition for both outputs, true by construction (BR3): N cannot disagree with the rows it sits on, and N = 0 exactly when the output has no rows (the existing empty behaviour). |
| D2 | **"Only active records" for N** = the analysis has **at least one link with an active calculator through an active link** (`Calculator.Is_Active = 1 AND BenefitAnalysisCalculator.IsActive = 1`, the same predicate as the table). An analysis whose links are all inactive drops out when the switch is on. `BenefitAnalysis.IsActive` is **not** used (the table does not use it either). | Spec A3 and BR3: N follows the table. Dev: switches off 1,862; Only active on 1,251. |
| D3 | **Single pass, extra output of the existing statements** (no second query, no third scan of `ExerciseData`). Inside `Usage`, the filtered link rows get `ROW_NUMBER() OVER (PARTITION BY analysis ORDER BY calculator)`; the row with number 1 is the "first use" of that analysis; `SUM(FirstUses) OVER ()` on the final rows is N. Same text in both statements (BR3). | Correct for analyses used by several calculators (each analysis has exactly one first use), no extra I/O, and N comes with the same response as the rows. Compared with alternatives in section 8. |
| D4 | **Screen: N is a new output of the data action `GetCalculatorUsage`**, taken from the first row like `TotalCount` (`If(List.Empty, 0, List[0].AnalysesInPeriod)`). No new variable and no new refresh logic. | Table and N come from one response: they refresh together by construction (period, switches, sort, page), and the invalid-range rule (Applied vars, SBX-001 D4) covers N for free. |
| D5 | **Excel: new last attribute `AnalysesInPeriod` (Long Integer) in `CalculatorDataStructure2`**, same value on every row (window over all rows of the Excel). The node `RecordListToExcel1` has an **explicit attribute list** (9 attributes), so the new one must be added to it or the column is not written. | Spec Q1. Same type as `TimesUsed` (Long Integer). |
| D6 | The `IsEmpty` rule and the header-only Excel (no period, no data) stay as they are. | N = 0 exactly when there are no rows; no new branch. |

No architecture decision of ADR level (section 11).

## 2. Architecture Canvas Placement
| Module | Layer | New/existing | Responsibility |
|---|---|---|---|
| CalculatorExport | End-User (Reactive Web) | Existing | Screen, table query and Excel export of calculator usage; now also the total of analyses |

```mermaid
flowchart LR
  CalculatorExport --> CVP_BenefitAnalysis_CS
  CalculatorExport --> CVP_ValueProposition_CS
  CalculatorExport --> CVP_Salesforce_CS
  CalculatorExport --> CVP_VF_Calculator_CS
  CalculatorExport --> CVP_VF_Channel_CS
  CalculatorExport --> GenesysGlobalWeb_TH
  CalculatorExport --> OutSystemsUI
```
Only existing downward references. No new reference, module or cycle. Known pre-existing deviation (End-User reads Core tables with Advanced SQL) is in the KB and out of scope (spec §2).

## 3. Data Model
No entity, attribute, index or static entity change. Read only, all already read by the statements: `BenefitAnalysis` (`Id`, `CreatedOn`, `UpdatedOn`), `BenefitAnalysisCalculator` (`CalculatorId`, `BenefitAnalysiId`, `IsActive`), `Calculator.Is_Active`, `ExerciseData`, `ExerciseSession.SessionStatus`, `ProfileSalesforce`.

Two **structure** attributes are added (section 4.1). Structures are private to the module.

## 4. Logic
### 4.1 Structures
| Structure | Change |
|---|---|
| `CalculatorUsageRow` | New attribute `AnalysesInPeriod` (Integer), **after `TotalCount`** (position 5). Update the structure description: "...Attribute order must match the SELECT of GetCalculatorUsage.GetCalculatorUsageList" (already says so). Attribute description: "Number of distinct analyses behind the whole table (all pages), not the sum of Times Used. Same value on every row." |
| `CalculatorDataStructure2` | New attribute `AnalysesInPeriod` (Long Integer), **after `TimesUsed`** (position 10). Description: "Number of distinct Salesforce-linked, user-created analyses in the period behind the whole Excel. Same value on every row." The SQL output maps by position: the new column must be last in `SQL1`. |

### 4.2 Data action `GetCalculatorUsage` (changed)
Output `AnalysesInPeriod` (Integer, description "Distinct analyses behind the whole table; 0 when the table is empty."). Assignment after the existing ones, in the same style as `TotalCount`:
`set AnalysesInPeriod = If(GetCalculatorUsageList.List.Empty, 0, GetCalculatorUsageList.List[0].CalculatorUsageRow.AnalysesInPeriod)`.
The SQL node keeps its inputs and arguments (`AutomatedStatusId`, `FromDate = AppliedFromDate`, `LeadGeneratedStatusId`, `MaxRecords`, `OnlyActive`, `OnlySalesforceLinked`, `SortBy`, `StartIndex`, `ToDate = AppliedToDate`).

### 4.3 Advanced SQL `GetCalculatorUsageList` (changed) — exact change
Full proposed text: `evidence/impact/stmt-GetCalculatorUsageList-new.sql` (base: `stmt-GetCalculatorUsageList-v27.sql`). The change, in three places only; the joins and the `WHERE` of `Usage` are **unchanged and keep their indentation** (smaller diff for the review):

1. Select list of the outer query: add one column after `TotalCount`:
```sql
       COUNT(*) OVER () AS TotalCount,
       SUM(Usage.FirstUses) OVER () AS AnalysesInPeriod
```
2. Head of the `Usage` derived table: the old head `SELECT {BAC}.[CalculatorId], COUNT(DISTINCT ...) AS TimesUsed FROM {BAC}` becomes a two-level query (`BAC` = `{BenefitAnalysisCalculator}`):
```sql
FROM (
    SELECT Links.CalculatorId AS CalculatorId,
           COUNT(DISTINCT Links.BenefitAnalysisId) AS TimesUsed,
           SUM(CASE WHEN Links.AnalysisSeq = 1 THEN 1 ELSE 0 END) AS FirstUses
    FROM (
    SELECT {BenefitAnalysisCalculator}.[CalculatorId] AS CalculatorId,
           {BenefitAnalysisCalculator}.[BenefitAnalysiId] AS BenefitAnalysisId,
           ROW_NUMBER() OVER (PARTITION BY {BenefitAnalysisCalculator}.[BenefitAnalysiId]
                              ORDER BY {BenefitAnalysisCalculator}.[CalculatorId]) AS AnalysisSeq
    FROM {BenefitAnalysisCalculator}
    INNER JOIN {BenefitAnalysis} ... (all existing joins and the whole existing WHERE, unchanged)
```
3. Tail of `Usage`: the old `GROUP BY {BAC}.[CalculatorId]` becomes
```sql
    ) Links
    GROUP BY Links.CalculatorId
) Usage
```
Plus a two-line header comment (in the file). `ORDER BY` whitelist, `OFFSET/FETCH`, `COUNT(*) OVER ()` and `OPTION (RECOMPILE)` stay as they are. Output columns: the 4 existing ones in the same order, then `AnalysesInPeriod`.

Why it is correct: after all filters, every link row (calculator, analysis) carries `AnalysisSeq`, and **exactly one row per analysis has `AnalysisSeq = 1`** (a duplicate link row of the same calculator also gets a different number). `SUM(FirstUses)` per calculator is therefore "how many analyses have their first use here", and the window `SUM(...) OVER ()` over the calculator rows (before `OFFSET/FETCH`, like `TotalCount`) adds up to the number of distinct analyses. `TimesUsed` is untouched by definition (`COUNT(DISTINCT analysis)` per calculator, now one level up).

### 4.4 Advanced SQL `GetCalculatorData.SQL1` (changed) — exact change
Full proposed text: `evidence/impact/stmt-SQL1-new.sql` (base `stmt-SQL1-v27.sql`). Same three edits: the `Usage` head and tail as above (it keeps `INNER JOIN {ExerciseData}`, `INNER JOIN {ProfileSalesforce}` and the Salesforce `WHERE ( ... OR ... )`), and in the outer select, after `Usage.TimesUsed AS TimesUsed`:
```sql
    Usage.TimesUsed                  AS TimesUsed,
    SUM(Usage.FirstUses) OVER ()     AS AnalysesInPeriod
```
(the new column is the 10th and last: the output maps by position to `CalculatorDataStructure2`). In this statement the joins to `ExerciseData` / `ProfileSalesforce` can repeat a link row when an analysis has several Salesforce-linked sessions; `ROW_NUMBER` still gives exactly one first use per analysis, and `COUNT(DISTINCT)` already protected `TimesUsed`. `ORDER BY {Calculator}.[Name]` and `OPTION (RECOMPILE)` stay. Since every Excel row is a calculator that has usage, N is the same on every row.

### 4.5 Server action `GetCalculatorData` (changed)
Signature unchanged (`FromDate`, `ToDate`; `ExcelFile`, `IsEmpty`). Flow unchanged: `SQL1` -> list -> `If SQL1.List.Empty and (FromDate <> NullDate() or ToDate <> NullDate())` -> `IsEmpty = True`, else `RecordListToExcel1`. Change only the node `RecordListToExcel1`: add `AnalysesInPeriod` to its attribute selection (today: `CalculatorId`, `CalculatorName`, `CalculatorStatus`, `CalculatorIsVertical`, `CalculatorIsEssential`, `CalculatorIsActive`, `EngagementChannelId`, `EngagementChannelName`, `TimesUsed`). Column header in the Excel: `AnalysesInPeriod` (the attribute name, as for `TimesUsed`). Position: last, to be confirmed on the file (QA reads the header row with `tools/browser/xlsxsummary.js`). **Unverified:** that `oml apply` can edit the `AttributeSelection` of the node (`oml query` shows it as a readable list). If it cannot, record the gap in `docs/oml-command-matrix.md` (separate pull request) and ask the developer to tick the attribute in the node's properties in Service Studio (one click), then continue on that saved version.

### 4.6 Transaction / exceptions
Read only. No new exception. An SQL error goes to the existing `AppCommon\OnException`.

## 5. UI Structure
Screen `CalculatorExport`, container `MainContent`. **New widget** between `ExportNote` and `TableRecords`:

| Widget | Type | Properties |
|---|---|---|
| `AnalysesInPeriodLine` | Container | Style classes only (utility classes, e.g. `margin-bottom-s`); **no inline style, no CustomStyle**. Visible only when `GetCalculatorUsage.IsDataFetched` (an `If` around it). Optional for the UX agent: `aria-live="polite"` as an extended property, so a screen reader hears the number change. |
| Text | Text | "Analyses in period:" (own Text widget, so it stays translatable; **not** a concatenation) |
| Expression | Expression | `GetCalculatorUsage.AnalysesInPeriod`, style class for emphasis (e.g. `font-semi-bold`; check the class exists in the real theme, otherwise a named class in the module style sheet, never inline) |

**Description for the UX preview (made by another agent):**
- Text on screen: `Analyses in period: N`, where N is the plain integer, same number style as the Times Used column (no thousand-separator function, consistent with the table).
- Placement: its own line **directly above the table**, under `ExportNote` (which stays as is). Reason: it summarises the table, `ExportNote` is a note about the export, and a long `ExportNote` wraps on 375 px without pushing the number away. Alternative for the preview to show: same row as `ExportNote`, aligned right; the recommendation is the separate line.
- Not shown before the first data arrives (no flash of "0"); after that it is always shown, also when N = 0 (then the existing "No results for the selected period." / "No items to show..." table message appears below it, unchanged).
- While a refresh is running (period, switch, sort or page change) the previous number stays next to the previous rows, and both change together when the response arrives (same data action). No separate spinner.
- Sort and page changes do not change N (it is a window over the whole filtered set).
- Same line with and without a period. Optional wording question for the developer (section 15, Q1): without a period the line says "in period" while it counts all dates; spec text kept.
- Classes only; no inline style (team rule 2026-12-09). Checked in the real model: the screen's other containers carry class lists only (`Filters`, `Period`, `ExportNote`: no `CustomStyle`).

Screen refresh and rules (spec scenarios):
| Scenario | How it is met |
|---|---|
| Period or switch changes, Clear | `OnFilterChange` copies From/To to Applied, `StartIndex = 0`, `refresh GetCalculatorUsage`: N is in that response |
| Invalid period | `OnFilterChange` does not copy to Applied and does not refresh; the data action reads Applied vars only, so a switch-triggered refetch also keeps the last valid period; N unchanged, as the table |
| Empty period | rows = 0, so `AnalysesInPeriod = 0` (assignment in 4.2); table message unchanged; Excel: `IsEmpty` unchanged (no file) |
| Pagination, sort | refetch returns the same N |

## 6. Integrations
None.

## 7. Security
- Roles unchanged: screen `Registered`; no new screen, role or action. No Expand Inline; no new SQL input (the new column has no parameter), so no injection surface.
- Data exposure: one more integer (an aggregate, not a record) in the table response and in the Excel. No personal data, no id from the client, no IDOR.
- Pre-existing (not changed here, KB MAJOR): `GetCalculatorData` and the data action have no server-side role check, they are only reachable through the `Registered` screen (anonymous call gets 403).

## 8. Performance & Scalability
**Alternatives for the screen N (the spec asks for justification):**
| Option | Correct? | Cost | Verdict |
|---|---|---|---|
| A. Extra column in the same statement (`ROW_NUMBER` first-use flag + `SUM OVER ()`) | Yes | **0 extra scans** of `ExerciseData` (still 2 per statement: `SFLinked` + `AutomationOnly` in the table, the join + `AutomationOnly` in the Excel). One partitioned row number over the filtered link rows (about 21,000 rows with no filter) and one window sum over at most about 65 calculator rows | **Recommended** |
| B. Separate data action / SQL (`COUNT(DISTINCT analysis)` over the same filters) | Yes | Repeats both `ExerciseData` scans (+2 per refresh, about 18,300 rows each, with JSON parsing) and a second round trip. The sandbox export statement already did not finish when its join was re-evaluated per period row (SBX-002), so repeating the scans is the thing to avoid. Needs its own refresh wiring and its own invalid-range handling | Fallback if A fails in implementation |
| C. Sum of Times Used | **No** (1,862 against 11,399) | none | Rejected |
| D. `COUNT(DISTINCT)` over a CTE referenced twice | Yes | A CTE is not materialised: the base set is evaluated twice (same cost as B) | Rejected |

**Measured in the SQL Sandbox** (`evidence/impact/`): the new table text returns the **same number of calculators and the same Times Used sum as the v27 text in all 24 period x switch combinations** (`n0` against `n1`; no regression of the table), and the new export text gives the same rows and sum as the v27 text for the no-period case (`n4-export-p01-v27`, 54 / 1,629). Wall-clock including the browser start (not a formal timing; two runs each): export statement v27 14 s and 12 s, new 11 s and 10 s, so no measurable cost. The work added is one sort/partition on a few thousand to ~21,000 rows. If the data grows a lot, the real cost driver stays the two `ExerciseData` scans (SBX-002 review, finding 1, MINOR): a follow-up could merge `SFLinked` and `AutomationOnly` into one scan; **not** part of this feature.

Volumes (Dev, 2026-12-15): 3,145+ analyses, about 21,000 calculator links, 65 calculators, `ExerciseData` about 18,300 rows. The table is paginated (`MaxRecords` / `StartIndex`, unchanged); the Excel has one row per calculator (at most about 65). N is one integer: nothing to paginate. No N+1, no loops, one server call per user action (as today).

## 9. Mobile/Offline
Not applicable (Reactive Web screen).

## 10. Deployment & Configuration
- Publish `CalculatorExport` only, one publish. No producer is changed, no reference is added, no dependency order.
- Site properties: none. Roles: none. Data migration: none. Feature toggle: none.
- The structure attribute order must match the SELECT order (positional mapping): publish the SQL and the structures together (one apply, one publish).
- KB: after the feature, `knowledge-base/02-apps/backend-tools.md` CalculatorExport row (the row still says "Dev v25"; v27 is published): add the N line and the `AnalysesInPeriod` column, and note the Excel now has 10 columns.

### 10.1 Numbers the developer will see (Dev data of 2026-12-15, live data: a few units may differ)
SQL Sandbox, both statements' logic; every value equals an **independent count** (`n3-independent.sql`: per-analysis counts, no window, no MIN flag, different formulation), 24 of 24 combinations.

N shown on the **screen** (the switch names: SF = "Only Salesforce-linked analyses", Act = "Only active records"). The default load of the screen has SF on and Act off (SBX-001 QA: "default load 54 / 2156"), which is the third column.

| Period | SF off, Act off | SF off, Act on | **SF on, Act off (default)** | SF on, Act on |
|---|---|---|---|---|
| none | 1,862 | 1,251 | **236** | 180 |
| From 2025-09-01 | 331 | 328 | **22** | 21 |
| 2025-09-01 to 2025-09-30 | 131 | 130 | **0** (empty) | 0 (empty) |
| To 2023-12-31 | 574 | 0 (empty) | **37** | 0 (empty) |
| One day 2026-12-09 | 2 | 2 | **0** (empty) | 0 (empty) |
| 2024-01-01 to 2025-08-31 | 957 | 923 | **177** | 159 |

For contrast, the sum of Times Used for the same cells (SF off / Act off, and SF on / Act off): none 11,399 and 1,629; From 2025-09-01 2,151 and 236; Sep 2025 1,282 and 0; To 2023-12-31 1,867 and 200; day 2026-12-09 6 and 0; 2024-01-01 to 2025-08-31 7,381 and 1,193. (Example of why it cannot be summed: the one day 2026-12-09 has 6 uses but 2 analyses.)

**Excel** (always Salesforce-linked, switches ignored, so it equals the "SF on, Act off" column): `AnalysesInPeriod` on every row = none **236** (54 rows), From 2025-09-01 **22** (29 rows), To 2023-12-31 **37** (43 rows), 2024-01-01 to 2025-08-31 **177** (46 rows). Sep 2025 and the day 2026-12-09: no rows, so no file (existing message); the Excel and the screen with SF on agree.

## 11. Architecture decisions
| ADR | Decision | Status |
|---|---|---|
| none | No ADR: no new module, reference, entity, integration or security change. D1 to D6 are local choices inside one module (section 1). | n/a |

## 12. Risks & Technical Debt
| # | Risk / debt | Severity | Mitigation |
|---|---|---|---|
| R1 | The v27 SQL texts in the real module differ from the ones tested here (developer's merge) | MINOR | Re-pull v27 first (permit needed) and diff both statements against `stmt-*-v27.sql`; stop and update the design if different |
| R2 | `oml apply` may not be able to add an attribute to the Excel node's `AttributeSelection` (unverified) | MINOR | Try it in `oml spec check` / apply; fallback: one click in Studio by the developer; record the gap in the oml command matrix |
| R3 | Positional mapping: new columns must be last in the SELECT and last in the structure | MINOR | Section 4.1; reviewer checks `oml describe` of the structures against the SELECT |
| R4 | The statement nesting changes (an extra level around `GROUP BY`). A mistake would change Times Used | MINOR | Proven equal on 24 combinations (n0 against n1); QA smoke compares Times Used before/after (54 / 1,629 with defaults) |
| R5 | `AnalysesInPeriod` shows 0 if a page request lands beyond the last row (empty page) | INFO | Same behaviour as `TotalCount` today; `OnFilterChange` resets `StartIndex = 0` before the refresh; no new risk |
| R6 | Dev data is live (SBX-002 saw 602 and 603 excluded in two runs) | INFO | Compare QA numbers with the independent count run just before (`n3-independent.sql`), not with this document alone |
| R7 | The line says "in period" also when no period is chosen | INFO | Spec text kept; question Q1 |
| R8 | Pre-existing: no server-side role check on the data action, Core tables read by Advanced SQL, `ExerciseData` scans | MAJOR / MINOR (KB, SBX-002 review) | Out of scope |

## 13. Implementation Plan
One slice (spec slice 1, R1), about 1 day. Outline for `04-tasks.md` (not written here):
1. Ask the developer for the permit, `oml studio pull CalculatorExport --version published` (expect v27), diff the two statements against `evidence/impact/stmt-*-v27.sql` (R1). `oml studio versions` / `changes` to be sure nothing newer exists.
2. Structures: `CalculatorUsageRow.AnalysesInPeriod` (Integer, last), `CalculatorDataStructure2.AnalysesInPeriod` (Long Integer, last), descriptions.
3. SQL: `GetCalculatorUsageList` and `SQL1` per section 4.3 / 4.4 (texts in `evidence/impact/stmt-*-new.sql`). Re-run `n1`, `n2-*` and `n3` in the sandbox on the real staged texts.
4. Data action output `AnalysesInPeriod` and its assignment; node `RecordListToExcel1` attribute selection (R2).
5. Screen: `AnalysesInPeriodLine` with Text, Expression and the `IsDataFetched` If; classes only; the UX preview approved first.
6. `oml apply`, `validate`, `check --diff`, `review` (expected changed: 2 structures, the data action with its SQL, `GetCalculatorData` with `SQL1` and the Excel node, the screen; nothing else); `os-reviewer`; `oml install` only after APPROVED; the developer merges and publishes; `os-qa-tester` smoke-first.
7. Closing: KB row, regression index (`projects/backend-tools/regression.md`), `06-implementation.md`, `aha-card.md`, close the Studio tabs opened.

## 14. Edge cases
| Case | Behaviour |
|---|---|
| No period | N counts all analyses that satisfy the other rules (1,862 with both switches off; 236 with the default SF on) |
| From only / To only / one day | Same period predicates as SBX-001 (reference date `UpdatedOn` if filled and > 1900-01-01, else `CreatedOn`; end date inclusive for the whole day) |
| Analysis uses 5 calculators | Counted once (the 5 link rows share one first use) |
| Analysis with no calculator link | Not counted (BR1): it has no row in the statement |
| Analysis with a link row used twice for the same calculator | Counted once; `TimesUsed` unchanged (`COUNT(DISTINCT)`) |
| Analysis with several Salesforce-linked sessions (Excel) | Counted once (one first use among the repeated link rows) |
| Analysis created only by the automation (SBX-002 rule) | Not counted, as in Times Used |
| Only active on | Analysis counted if at least one link is active on an active calculator (D2) |
| Empty result | N = 0, "Analyses in period: 0" with the existing empty message below; Excel with a period: no file (IsEmpty) |
| Invalid period | No refresh, N unchanged; Export blocked as in SBX-001 |
| Excel, no period and no data | Header-only file, as today, with the new header |
| Sort or page change | N unchanged |
| Calculator inactive and "Only active" off | Its analyses are counted (the table lists it too) |

## 15. Test-plan hints (for `os-qa-tester`, `05-test-plan.md`) and open questions
**Smoke first (3 to 4 cases, numbers from section 10.1; re-run `n3-independent.sql` first because Dev data is live):**
1. **Default load** (SF on, Act off, no period): line "Analyses in period: 236"; table 54 rows with Times Used sum 1,629 (Times Used unchanged: N is not the sum).
2. **Both switches off, no period:** N = **1,862** (65 rows, Times Used sum 11,399). Then Only active on: 1,251.
3. **Period 2025-09-01 to 2025-09-30, switches off:** N = **131** (29 rows, 1,282); with SF on: N = 0 and the message "No results for the selected period." Then an invalid range (From 2025-09-02, To 2025-09-01): N and table unchanged, inline message.
4. **Excel with To = 2023-12-31** (switches ignored, try SF off): file with 43 rows, header `AnalysesInPeriod` last, every row **37**; the screen with SF on and the same period shows 37. Excel for the one day 2026-12-09: no file, message.

Further: Clear (back to 236), From only 2025-09-01 (22 with SF on, 331 with both off), sort and page 2 keep N, Excel header order and the type (number, not text), Excel with no period (236 on 54 rows), and regression of the earlier scenarios of this module (`projects/backend-tools/regression.md`: q1-main numbers 54/2156 are **superseded by SBX-002**: 54/1,629 now).

| # | Open question for the developer | Recommendation |
|---|---|---|
| Q1 | With **no period** the line says "Analyses in period: N" although it counts all dates. Keep the spec text, or add a hint (for example "Analyses in period (all dates): N" when both dates are empty)? | Keep the spec text (approved). Change only if the preview looks confusing |
| Q2 | Position of the line: its own line under `ExportNote` (recommended) or on the same row as `ExportNote`? | Own line; the UX preview will show both if wanted |

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | The patterns met here (Advanced SQL header comments naming the feature rule and its twin statement; counts returned as an extra column next to `TotalCount` and read from the first row) are repeated only in one module (2 statements) | CalculatorExport → `GetCalculatorUsageList`, `SQL1` | 2 statements, 1 module (below the 3-occurrence bar) | none new |

## Evidence index (`evidence/impact/`)
| File | What |
|---|---|
| `a0-resolve.*` | Probe: `{ExerciseSession}` / `{ExerciseStatus}` resolve in the published module |
| `stmt-GetCalculatorUsageList-v27.sql`, `stmt-SQL1-v27.sql` | Current texts (read with `oml describe --sql` from the staged v26 = v27 modulo merge) |
| `stmt-GetCalculatorUsageList-new.sql`, `stmt-SQL1-new.sql` | Proposed texts with real parameter names |
| `gen-wrappers.py` | Builds the sandbox statements (VALUES for periods and switches, literals 10 / 11) from the files above |
| `n0-table-v27.*`, `n1-table-new.*` | Table text, v27 against new, 6 periods x 4 switch combinations: calculators, Times Used sum, N (min = max) |
| `n2-export-p01..p11.*`, `n4-export-p01-v27.*` | Export text per period (rows, sum, N min = max); v27 baseline for no period |
| `n3-independent.*` | Independent count for the same 24 combinations; all equal to N |
