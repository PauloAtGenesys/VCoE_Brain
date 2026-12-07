# KPI Reconciliation addon — assessment (UseCaseValueProposition, Dev, read only)

Author: os-architect. Date: 2026-12-04. Nothing edited, saved, merged or published.
Purpose: understand the addon that the next CVP Core Automation feature must reflect.
Note: `listOpenModules` reported `UseCaseValueProposition` version "0": it may be a local, unpublished copy; not confirmed that the addon is published in Dev.

## 1. Purpose and behaviour
- Popup on the `Summary` screen, opened by the "KPI Improvement" button (`PopUpKPI`, `IsKPIPopup` / `PopupKPIToggle`).
  For each KPI (`PerformanceMetric`) it shows how the calculators of the benefit analysis together change that KPI.
- Blocks (flow `BlocksSupport`):
  - `KPIReconciliation`: KPI list (left) + details pane. Input `ClientSessionControl`; events `ExitOnClick`, `GoToCalculator` (never triggered).
  - `KPIReconciliationDetails`: 4 cards (Initial Value, Improvement, Result Value, % Difference), one row per calculator, "Data Evidence Level n/100". Inputs `BenefitAnalysisId`, `KPIId`.
  - `KPIReconciliationRowDetail`: Capability, Calculator, Initial, Result, Improvement.
  - `KPIReconciliationDetailsPDF`: twin of Details, used in `AnalysisAsset` (PDF).
- Reads: `GetPerformanceMetrics` (Max 50: BenefitAnalysisCalculator + CalculatorPerformanceMetric + PerformanceMetric) and
  `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` (Max 50; joins Calculator, CalculatorPerformanceMetric, BenefitAnalysisMeasure,
  CalculatorKPIReconciliation, Capability/CapabilityCalculator, EngagementChannel).
  Source modules: CVP_BenefitAnalysis_CS, CVP_VF_Relationships_CS, CVP_VF_BusinessPerformance_CS, CVP_VF_Calculator_CS, CVP_VF_Capability_CS, CVP_VF_Channel_CS.
- Calculation (client side, `...ByBenefitAnalysiIdOnA`), level L = `ClientSessionControl.Analysis_BenefitLevel`:
  - Initial(r) = isCalculated ? RecExpression<L> : BenefitAnalysisMeasure.Value; Result(r) = ResultExpression<L>.
  - Improvement = sum(Result - Initial) if direction is Increase, else sum(Initial - Result).
  - Baseline = Initial of the **first row**; Result = Baseline +/- Improvement; % = Improvement / Baseline x 100.
  - Direction and unit also from the first row (literal `"secs"` formatting rule).
- Data Evidence Level: server action `CalculateTotalMeasureConfidenceLevel(BenefitAnalysisId)`; scores each distinct measure source
  (CustomerData 100, Assumption 75, IndustryBenchmark 50, GenesysBenchmark/null 10) and averages. Shown only when `DataAndImpactLevelId` is DataEvidenceOnly or BothLevels.
- Security/logging: `Summary` open to role `Registered` only; no logging, validation or exception handling in the block.

## 2. Data contract
- **New entity `CVP_VF_Relationships_CS.CalculatorKPIReconciliation`** (Public, Expose Read Only): keys `BenefitAnalysiId`, `CalculatorId`,
  `PerformanceMetricId`; values `Impact|Result|RecExpression{Conservative,Likely,Optimistic}` Decimal(37,8); `CreatedOn`.
  No indexes, no unique key, FKs Protect, nothing mandatory.
- **New attributes on `CalculatorPerformanceMetric`** (assumed new): `isCalculated`, `MeasureId`, `ReconciliationExpressionId`,
  `ImpactExpressionId`, `ResultExpressionId` (CalculationStep), `ImpactDirectionId` (static `PerformanceMetricImpactionDirection`), `ExpressionUnit`.
- Written server-side: `CVP_CalculatorRunner_BL.RecalculateAll` -> `CalculateResult` (new inputs `RecExprecion`, `ImpactExpression`, `ResultExpression`,
  `PerformanceMetricId`) -> `CVP_VF_Relationships_CS.CalculatorKPIReconciliationUpdateValues` (aggregate + assign one field + CreateOrUpdate, per step x `TransformationValueType`).
  Also `CVP_BenefitAnalysis_CS.BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate` for Reconciliation/Impact steps (not inspected).
- ExerciseData JSON: **no new label**; reads `Analysis_BenefitLevel` and `DataAndImpactLevelId` from the existing `"Session Control"` row (TC-OTHER-03).
- Not stored anywhere: the summary (baseline, combined improvement, result, %, evidence level). Computed in the browser, twice (Details and PDF).

## 3. Usage map
`Summary` -> `PopUpKPI` -> `KPIReconciliation` -> `KPIReconciliationDetails` -> `KPIReconciliationRowDetail`.
`AnalysisAsset` (PDF) -> `KPIReconciliationDetailsPDF` (+ its own `GetConfidenceLevel`).

## 4. Impact on CVP Core Automation
1. The pipelines **already write** `CalculatorKPIReconciliation` rows: `CVP_Automation_AnalysisBenefits_BL` runs `RecalculateAll`. Cost: extra DB writes per calculator x level on each run.
2. The KPI view is **not persisted or exported**: no `CVP_EOP_*` / `CVP_REALIZED_VALUE_*` table has it, so the LLM cannot see it. To reflect the addon the feature needs:
   - (a) BL action `KPIReconciliation_GetSummary(BenefitAnalysisId, Level)`: aggregate + math + confidence score; the UI and PDF blocks should reuse it.
   - (b) New output tables, e.g. `CVP_EOP_KPI_RECONCILIATION` (header per KPI: KPI, channel, unit, direction, level, baseline, improvement, result, % diff, evidence level) and `..._KPI_RECONCILIATION_DETAIL` (per calculator: capability, calculator, initial, result, improvement), plus RV twins.
   - (c) `_CreateOrUpdate`/`_DeleteAll` pair, Snowflake procedure (TC-ACT-06, parameterised), new `Process_NN` step after the Benefit step.
3. Benefit level to export: the UI shows the session's level; the pipeline must fix one level or export all three.
4. Cleanup risk: delete rule Protect on `CalculatorKPIReconciliation.BenefitAnalysiId` makes deleting a BenefitAnalysis/session fail (pipeline cleanups not checked).
5. Fix finding KR-02 first, otherwise exported data is incomplete for calculators with more than one KPI.

## 5. Findings (ids continue in known-issues.md)
| Id | Sev | Element | Finding | Fix |
|---|---|---|---|---|
| KR-01 | BLOCKER (§6) | Details/PDF aggregates; `CalculateTotalMeasureConfidenceLevel` | Filter by client-supplied `BenefitAnalysisId`, only `Registered`, no ownership check (IDOR). TrueChange `CustomObjectWarning` on `AnalysisAsset/GetConfidenceLevel` | Server-side data action that checks the session belongs to the user/team |
| KR-02 | MAJOR | `CalculatorRunner_BL.RecalculateAll` -> `CalculateResult` | Passes `GetCalculatorPerformanceMetricsByCalculatorId.List.Current` without a loop: only the first KPI per calculator gets rows; the UI then hides other KPIs | Loop over KPIs or pass the list into `CalculateResult` |
| KR-03 | MAJOR | `CalculateTotalMeasureConfidenceLevel` | Division by zero when there are no measures; unhandled in `OnAfterFetch` | Guard Length = 0 |
| KR-04 | MAJOR | same | Returns `MeasureStructureList2` (names, notes, sources) to the browser; only the score is used | Drop that output from the client-facing call |
| KR-05 | MAJOR | `...ByBenefitAnalysiIdOnA` | Server call on every KPI click for a per-analysis value | Compute once in a parent data action |
| KR-06 | MAJOR | Details math | Baseline/direction/unit from the first row; no sort, so baseline can change between loads; additive combination | Agree rule with PO, add sort, move math to BL |
| KR-07 | MAJOR | Details vs DetailsPDF | Aggregate and math duplicated; nested benefit-level `If` repeated ~8 times | One BL action reused by UI, PDF and automation |
| KR-08 | MAJOR | `CalculatorKPIReconciliationUpdateValues` | Chatty (aggregate + write per field); no unique index on (BA, Calc, KPI) so concurrent runs can duplicate; no FK indexes; `CreatedOn` overwritten on update; no CreatedBy/UpdatedOn; no validation/authorisation; breaks TC-ACT-01 | One `_CreateOrUpdate` per row; unique index; audit attributes |
| KR-09 | MAJOR (§1) | `CalculatorKPIReconciliation` location | Per-analysis transactional data in master-data module `VF_Relationships_CS` | Move to `CVP_BenefitAnalysis_CS` (ADR; check Core cycle) |
| KR-10 | MINOR | Details aggregate | `BenefitAnalysisMeasure` joined on MeasureId only, BA in an `If()` filter; LEFT join behaves as INNER | BA in the join; explicit intent |
| KR-11 | MINOR | `CalculatorKPIReconciliation.BenefitAnalysiId` | Delete rule Protect blocks deleting a benefit analysis | Delete |
| KR-12 | MINOR | `KPIReconciliation.GoToCalculator` | Mandatory event never triggered (dead handler) | Trigger it or remove |
| KR-13 | MINOR | UI (3 blocks) | ~20 inline `CustomStyle`, hex colours; clickable `div` KPI items (no keyboard, no `aria-selected`); no empty/loading state; `"secs"` literal; % misleading when baseline = 0 | Theme classes; Button/Link/list pattern; empty state; unit from data |
| KR-14 | MINOR | Naming/docs | No descriptions; `PerformanceMetricImpactionDirectionId` typed Text; typos `RecExprecion`, `Rec`; unused `KPIImprovementStructure` | Fix in next slice |
TrueChange (module): 0 errors, 135 warnings.

## 6. Open questions
1. PO: is the additive sum of per-calculator improvements correct, and which calculator's initial value is the baseline?
2. Should every KPI of a calculator be reconciled (KR-02)?
3. Which benefit level should the pipelines export: the session's level or all three?
4. Should the Data Evidence Level go to Snowflake/LLM, and only when `DataAndImpactLevelId` allows it?
5. Does RV need KPI reconciliation too, or only EOP?
6. Do the pipelines ever delete a `BenefitAnalysis`/`ExerciseSession` (Protect rule)?
7. Can the entity move to `CVP_BenefitAnalysis_CS` (ADR)?

## 7. Not verified
No SQL Sandbox query (volumes, rows for second KPIs); `CalculateCurrent` and `BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate`;
`CVP_BenefitAnalysis_CS` references (Core cycle); line-by-line diff Details vs PDF; `AnalysisAsset` roles; whether the popup renders while hidden;
who made the addon and when; whether the addon is published in Dev (module version "0").
