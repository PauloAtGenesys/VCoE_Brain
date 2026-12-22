# SBX-004 — CalculatorExport: performance in Prod — Spec

Status: Draft
Version: 0.1
Approved by: not approved (pending: Paulo Resende as developer; no PO)
Source card: none; request in conversation, 2026-12-15

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-15 | First draft | pending |

## 1. Context & Goal
**Facts (reported by the developer, 2026-12-15):**
- Backend Tools 1.48 went to Prod at 13:28. It carries `CalculatorExport` v28 = SBX-001 (period) + SBX-002 ("user analyses only") + SBX-003 ("analyses in period").
- At https://value.genesys.com/CalculatorExport/ the table data action `GetCalculatorUsage` took 90 s and failed once with `DataBaseException: Error executing query`. The data does appear, but very slowly.
- Before today (`CalculatorExport` v25, tag 1.47) it was not slow. So the regression comes from SBX-002 and/or SBX-003.
- In Dev (about 3,145 analyses) the same statements take about 340 ms server side (table) and 400 ms (Excel); v25, v27 and v28 are indistinguishable (SBX-002 evidence). Today's SQL Sandbox runs: v27 export 10-11 s and v28 export 11-12 s, of which about 9 s is browser overhead.

**Reading of the two statements (facts about the text, SBX-003 `evidence/impact/stmt-*-new.sql`):**
- Both parse JSON per row of `ExerciseData` with `ISJSON` / `JSON_VALUE` for `Label = 'BenefitId'` (not sargable).
- Table (`GetCalculatorUsageList`): `ExerciseData` is read **twice** (`SFLinked`, joined to `ProfileSalesforce`; and `AutomationOnly`, joined to `ExerciseSession`, added by SBX-002). Both derived tables are evaluated whatever the switches are. Plus `ROW_NUMBER() OVER` per analysis and `SUM(...) OVER ()` / `COUNT(*) OVER ()` (SBX-003).
- Excel (`GetCalculatorData.SQL1`): joins `ExerciseData` directly on `TRY_CAST(JSON_VALUE(...)) = BenefitAnalysis.Id` (a computed expression, per analysis-calculator row), plus the `AutomationOnly` scan, plus the same window functions.

**Hypothesis (inferred, NOT confirmed):** Prod has far more `ExerciseData` rows than Dev (about 25 apps keep session state there as JSON rows, TC-OTHER-03). The cost of the second `ExerciseData` pass (SBX-002; the SBX-002 reviewer already noted "merge the two ExerciseData scans if it grows") and/or the window functions (SBX-003) grows much faster than linearly with that volume, and the statement approaches the platform's SQL timeout (probably 100 s; inferred from 90 s plus one failure). Nothing in the evidence yet says which of the two features is the main cause.

**Goal:** bring the table and the Excel in Prod back to the speed of v25 (acceptable to the developer, targets in section 4), **without changing any result**.

## 2. Scope
- In: the performance of the two Advanced SQL statements of `CalculatorExport` (table and Excel), a way to measure it, and proof that the results are identical to v28.
- Out (non-goals):
  - Any change of result: same rows, same Times Used, same "Analyses in period" N, same Excel columns, same ordering, paging and TotalCount as v28.
  - Any UI change (layout, texts, switches, period inputs), unless the developer decides a UI measure is needed (see open question Q4).
  - Changing business rules (SBX-001 BR1-BR3, SBX-002 BR1-BR3, SBX-003 BR1-BR3): they are referenced, not restated or reopened.
  - Changing modules or entities of the Core layer (`CVP_ValueProposition_CS` and others) or the Salesforce link model. Index suggestions are a design question (Q2).
  - Reverting SBX-002 or SBX-003 (a fallback only if the developer decides so, Q5).

## 3. Roles & Permissions
Unchanged (screen `Registered`, no server-side role check on the data action; anonymous call gets 403). No new data is exposed.

## 4. Requirements and acceptance criteria
### SBX-004-R1 — CalculatorExport answers in Prod as fast as before, with identical results
As the developer (operator of the platform), I want the calculator usage table and the Excel export to answer quickly in Prod, so that I can use them again without timeouts, and with the same numbers I get today.

**Proposed targets (PROPOSALS: the developer sets the numbers, Q1).** "Prod" times below are the server-side time of the data action (not browser overhead), measured as in section 8.

Scenario: Table is fast in Prod
  Given Prod data and `CalculatorExport` with the fix, default screen (no period, both switches as on first load)
  When the table data action `GetCalculatorUsage` runs 5 times in a row
  Then every run takes at most 10 s (proposal; stretch 5 s) and no run fails with `DataBaseException`

Scenario: Table with the heaviest filters
  Given a wide period (for example no period), switch "Only Salesforce-linked analyses" off and "Only active records" off
  Then the same limit applies (the slowest of the 4 switch combinations without period is the one measured)

Scenario: Excel is fast in Prod
  Given Prod data, no period
  When I click Export
  Then the file is delivered in at most 30 s (proposal, Q3) and there is no `DataBaseException`

Scenario: Results identical to v28 (parity, table)
  Given the 24 combinations of the 6 SBX-003 periods (p01, p02, p03, p05, p06, p11) x switch Salesforce (on/off) x switch Active (on/off)
  When the new table statement runs in Dev (SQL Sandbox)
  Then for each combination the rows (CalculatorId, CalculatorName, TimesUsed), `TotalCount` and `AnalysesInPeriod` are identical to v28 (`n0-table-v27` / `n1-table-new` in SBX-003 `evidence/sql-final`), and N equals the independent count `n3-independent.sql` (24 of 24)

Scenario: Results identical to v28 (parity, Excel)
  Given the 6 periods of SBX-003 (`n2-export-p01..p11`, `n4-export-p01..p11-v27`)
  When the new Excel statement runs
  Then the number of rows, the sum of Times Used and N (min = max) are identical, and every row (all 10 columns) equals the v28 output, ordered by calculator name

Scenario: Sorting and paging unchanged
  Given the table sorted by CalculatorId, CalculatorName or TimesUsed, ascending and descending, and the empty sort, on page 1 and page 2
  Then the order, the page content and `TotalCount` equal v28

Scenario: Negative / edge: empty period, invalid inputs
  Given a period with no analyses
  Then the table is empty with N = 0 and the Excel shows the existing Info message with no file, exactly as v28 (SBX-001 Q1, SBX-003)
  And the invalid period still changes nothing (client validation, unchanged)

Scenario: Edge: NULL data and non-JSON data
  Given `ExerciseData` rows with Label 'BenefitId' whose Data is not valid JSON, has no `$.BenefitId`, or points to a non-existing analysis
  Then they are ignored, as in v28 (TRY_CAST / ISJSON behaviour kept)

Scenario: Authorisation unchanged
  Given an anonymous call to the data action
  Then it is refused (403) as in v28; no new fields leave the server

Scenario: No regression of what already works (Dev)
  Given Dev (about 3,145 analyses)
  Then the table statement is not slower than v28 by more than 20% and the Excel not more than 20% (proposal), and no new TrueChange error or warning

Business rules: SBX-001 BR1-BR3, SBX-002 BR1-BR3, SBX-003 BR1-BR3 (unchanged, not restated).

## 5. Business Rules
None new. The rules above must keep producing the same numbers. In particular the SBX-001 / SBX-002 / SBX-003 requirement that **the table and the Excel use the same logic** stays: whichever restructuring is chosen, the two statements must keep the same rule for the period, the user-created filter and the analyses count (their SQL comments say "keep identical").

## 6. Data Impact
None expected (no entity or data change). An index on a Core entity would be a data-model change in a module that is not ours (Q2).

## 7. Integrations
None.

## 8. Non-functional
**Candidate approaches (requirement level only; the solution is designed in `02-design.md`, not here):**
- A. One pass over `ExerciseData` (`Label = 'BenefitId'`) that yields, per analysis, the facts needed by both filters (linked to Salesforce yes/no; every linked session automation yes/no), replacing the two separate scans (table) and the direct join (Excel).
- B. Take the window functions (`ROW_NUMBER`, `SUM OVER`, `COUNT OVER`) out of the table path where the same N and TotalCount can be obtained differently (for example from the already computed per-analysis set).
- C. Compute the set of Salesforce-linked analysis ids once and reuse it in both filters and both statements.
- D. Limit the work to analyses that can match (apply the period and switch filters before the heavy join), if the optimiser does not already.
- E. Index on `ExerciseData` (for example on Label) or a persisted/computed key for the analysis id: a design question, only if allowed (Q2).

**How to measure (proposal):**
1. **Baseline first, before any change:** run the v28 statements in the SQL Sandbox in Dev with `SET STATISTICS IO, TIME ON` and, if the sandbox allows, the actual execution plan, to record scans/reads of `ExerciseData` and `ExerciseSession`. If the sandbox does not show this, say so (gap).
2. **Volume proxy in Dev:** reuse SBX-002's synthetic data approach (`evidence/sql-final/gen-synthetic.py`, `t-synthetic.json`; inferred: a generator for rows of the same shape) to multiply `ExerciseData` / `ExerciseSession` volume in a temporary, clearly named scratch set (not in Core tables, nothing left behind), or run the statement on a copy of the logic over a CTE of generated rows. Compare old and new at 10x and 100x. Mark that this predicts the shape of the cost, not the Prod number.
3. **Parity:** the 24 + 6 combinations above, with `n3-independent.sql` as the oracle and the v28 CSVs as the reference output.
4. **UI timing:** SBX-002's QA harness (`qa/q7-timing-sql.js`, `q8-timing-ui.js`, `timing-report.js`) in Dev, old vs new, single runs listed (not a benchmark).
5. **Prod:** one read-only timing of the screen data action `GetCalculatorUsage` (5 runs) **only when the developer asks**, before the fix (to confirm the 90 s) and after the deploy (to accept R1). Prod is read only: no SQL there, so the Service Center / screen timing is the only evidence. Recorded in `00-feature.md`.
6. **Temporary diagnostics (option, Q6):** a temporary timing log (elapsed time of the data action, number of analyses and `ExerciseData` rows) or a limit, if the Dev proxy is not enough. It would be a separate, removable change.

## 9. Slices (vertical, 1-2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| 1 | R1 | Faster table and Excel statements, same results; Dev parity (30 combinations) and timing evidence; Prod timing after deploy | CalculatorExport | SBX-003 on `main` (v28) | 1-2 days (estimate for the developer to confirm; the measurement may add time) |

Risk-first order inside the slice: baseline and volume proxy, then the change, then parity.

## 10. Assumptions (all inferred, to confirm)
- A1: the cause is in the two statements and the volume of `ExerciseData` (not the network, the platform or a lock). Not confirmed; the baseline (section 8, step 1) and a Prod timing are meant to confirm it.
- A2: the platform SQL timeout is about 100 s (OutSystems default; inferred from the 90 s and the single failure).
- A3: the table and the Excel share the same problem; the Excel (a direct join on a computed expression) may be worse than the table.
- A4: `OPTION (RECOMPILE)` stays (the optional parameters need it, SBX-001/002 non-functional).
- A5: SBX-002 and SBX-003 are both in Prod from one deploy (1.48), so we cannot say which one caused it; the fix targets the statements as they are, not a revert.
- A6: Dev volume cannot predict Prod; a good Dev result is necessary, not sufficient.
- A7: the screen still calls the data action once per refresh (not verified; to check in the design, since a double call would double the cost).

## 11. Open questions (non-blocking; the developer decides)
- Q1 (targets): are 10 s for the table and 30 s for the Excel in Prod acceptable (stretch 5 s)? Or a different number?
- Q2 (index): may we ask for an index on `ExerciseData` (Label, ExerciseSessionId) in the Core module that owns it? It is not our module, so probably not now; who owns it?
- Q3 (Excel): may the Excel stay slower than the table, as long as it finishes under its own limit and without a timeout?
- Q4 (UI): if the statement cannot reach the target, is a UI measure acceptable (for example load the table only after the user presses Apply, or show a loading state)? Out of scope today.
- Q5 (fallback): if the fix is not enough, may SBX-003's N (window functions) or SBX-002's filter be moved to a lighter form or turned off by a site property while we investigate?
- Q6 (diagnostics): may we add a temporary timing log or a limit to learn the Prod numbers, or is a read-only timing per developer request enough?
- Q7 (urgency): is Prod usable today or should the fix go as a hotfix to 1.48 first (separate decision from this spec)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | | | | none new (the JSON-in-ExerciseData pattern matches TC-OTHER-03) |
