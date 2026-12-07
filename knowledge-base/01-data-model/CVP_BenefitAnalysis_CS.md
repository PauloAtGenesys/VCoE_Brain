# CVP_BenefitAnalysis_CS — data model

Source: Dev (gcsi-dev) export in `oml-data/dev-modules`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Benefit Analysis ([../02-apps/cvp-core-benefit-analysis.md](../02-apps/cvp-core-benefit-analysis.md)). Last modified in the export: 2026-09-21 (Paulo Resende, catalog). Service module, 17 entities (9 server, 8 static), 39 server actions, 1 service action.
Purpose: the **Benefit Analysis**: one analysis per Value Proposition session. It stores which calculators were chosen, the **input values** (measures) and **impact values** (transformations, three scenarios) entered by the user, the per-step results (Reconciliation / Impact) written by the calculator runner, and the roll-ups per capability, value driver and solution. It owns no calculation logic: formulas run in `CVP_CalculatorRunner_BL` ([../02-apps/cvp-core-calculator-runner.md](../02-apps/cvp-core-calculator-runner.md)).

## Server entities (all Public, Expose Read Only = Yes; **every FK has Delete Rule Protect**)
| Entity | Attributes (type, mandatory = *) | Notes |
|---|---|---|
| BenefitAnalysis | Id Long*, BenefitAnalysisStatusId (static)*, Name Text 256*, CreatedBy/UpdatedBy User Id, CreatedOn/UpdatedOn DateTime*, Is_Active*, Is_Locked* | root; status record `New` only. `Is_Locked` is only copied by `BenefitAnalysisClone` (VP_BL); no lock logic found in the modules read (unverified in UIs) |
| BenefitAnalysisCalculator | Id, BenefitAnalysiId (sic) -> BenefitAnalysis, CalculatorId -> `CVP_VF_Calculator_CS/Calculator`, TimeToRealize Integer, IsActive Boolean (no underscore) | calculators selected for the analysis (soft detach with IsActive) |
| BenefitAnalysisMeasure | Id, BenefitAnalysiId, MeasureId -> `CVP_VF_Measure_CS/Measure`, Value Decimal 37, BenefitAnalysisMeasureStatus (Active/Inactive), BenefitAnalysisMeasureSource, Notes Text 512, UpdatedBy, UpdatedOn | the **input** values (one row per analysis x measure) |
| BenefitAnalysisMeasureLog | Id, BenefitAnalysisMeasureId*, CollaboratorId* -> `CVP_Collaboration_CS/Collaborator`, Date*, BeforeData Text 50, BeforeSource, BeforeNotes 512, AfterData 50, AfterNotes 512, AfterSource | change log of an input; **never read or written** by any flow in the map (dead) |
| BenefitAnalysisCalculatorTransformation | Id, BenefitAnalysiId, CalculatorId, TransformationId -> `CVP_VF_Transformation_CS/Transformation`, Conservative/Likely/OptimisticValue Decimal 37, Conservative/Likely/OptimisticTotal Decimal 37, ImpactCalibrationLevelId -> TransformationConfidenceLevel, ImpactCalibrationLevelLabel Text 50, DataEvidenceLevelValue Decimal 37 | the **impact** values per scenario and the annual totals (monthly result x 12) per transformation |
| BenefitAnalysisCalculatorRecAndImp | Id, BenefitAnalysiId, CalculatorId, CalculationStepId -> CalculationStep, TypeOfCalculation -> static, Tag Text 50, Optimistic/Likely/ConservativeValue Decimal 37 | results of the Reconciliation and Impact steps per scenario (upsert per analysis + calculator + tag) |
| BenefitAnalysisCapability (folder SummaryEntities) | Id, BenefitAnalysisId, CapabilityId -> `CVP_VF_Capability_CS/Capability`, ValueAnnual, Value5Y, Value5YNPV, Value5YOpportunityCost (Decimal 37) | value roll-up per capability (written by Automation) |
| BenefitAnalysisValueDriver (SummaryEntities) | Id, BenefitAnalysisId, ValueDriverId -> `CVP_VF_ValueDrivers_CS/ValueDriver`, same four values | roll-up per value driver |
| BenefitAnalysisSolution (SummaryEntities) | Id = BenefitAnalysis Identifier (1:1), same four values | roll-up for the whole solution |

Audit attributes exist only on BenefitAnalysis (and UpdatedBy/On on the Measure); the other entities carry none (differs from TC-ENT-02, see inconsistencies). The FK `BenefitAnalysiId` is spelled without the last "d" in 5 entities (TC-ENT-07); the 3 Summary entities spell it correctly (TC-ENT-08).

## Static entities (Id Integer, Label 50, Order, Is_Active; all Public)
| Entity | Records |
|---|---|
| BenefitAnalysisStatus | New 1 (the only record) |
| AnalysisType | BenefitAnalysis "Benefit Analysis" 1, ROIAnalysis "ROI Analysis" 2 |
| BenefitLevel | Conservative 1, Likely 2, Optimistic 3 |
| BenefitAnalysisMeasureSource | CustomerData "Customer" 1, Assumption 2, IndustryBenchmark "Industry" 3, GenesysBenchmark "Default" 4 |
| BenefitAnalysisMeasureStatus | Active 1, Inactive 2 |
| BenefitAnalysisMeasureConfidenceLevels | Validated 1, Substantiated 2, Indicative 3, Exploratory 4 (no FK uses it in this module, unverified) |
| PaybackMethod | CapExOnly "CapEx Only" 1, Cashflow "Cash Flow" 2 |
| CurrencyType (extra attributes Acronym, Symbol) | per country: Australia (AUD, $) 7, Brazil (BRL, R$) 6, Canada (CAD) ... (full list in the module; changed 2026-03-26 by Linus Ng) |

`AnalysisType`, `BenefitLevel`, `PaybackMethod` and `CurrencyType` are consumed through the `SessionControl` JSON of the calculator apps (see the VP app note); no entity here has an FK to them.

## Diagram
```mermaid
erDiagram
  BenefitAnalysis ||--o{ BenefitAnalysisCalculator : "BenefitAnalysiId"
  BenefitAnalysis ||--o{ BenefitAnalysisMeasure : "BenefitAnalysiId"
  BenefitAnalysis ||--o{ BenefitAnalysisCalculatorTransformation : "BenefitAnalysiId"
  BenefitAnalysis ||--o{ BenefitAnalysisCalculatorRecAndImp : "BenefitAnalysiId"
  BenefitAnalysis ||--o{ BenefitAnalysisCapability : "BenefitAnalysisId"
  BenefitAnalysis ||--o{ BenefitAnalysisValueDriver : "BenefitAnalysisId"
  BenefitAnalysis ||--o| BenefitAnalysisSolution : "Id"
  BenefitAnalysis }o--|| BenefitAnalysisStatus : status
  BenefitAnalysisMeasure ||--o{ BenefitAnalysisMeasureLog : log
  BenefitAnalysisMeasure }o--|| BenefitAnalysisMeasureSource : source
  BenefitAnalysisMeasure }o--|| BenefitAnalysisMeasureStatus : status
  BenefitAnalysisCalculator }o..|| Calculator : "CVP_VF_Calculator_CS"
  BenefitAnalysisMeasure }o..|| Measure : "CVP_VF_Measure_CS"
  BenefitAnalysisCalculatorTransformation }o..|| Transformation : "CVP_VF_Transformation_CS"
  BenefitAnalysisCalculatorRecAndImp }o..|| CalculationStep : "CVP_VF_Calculator_CS"
  BenefitAnalysisCapability }o..|| Capability : "CVP_VF_Capability_CS"
  BenefitAnalysisValueDriver }o..|| ValueDriver : "CVP_VF_ValueDrivers_CS"
```
Entities of other modules that point **to** BenefitAnalysis: `BenefitAnalysisKPIReconciliation` (Delete rule on BenefitAnalysisId) and `CalculatorKPIReconciliation` (`BenefitAnalysiId`, optional) in `CVP_VF_Relationships_CS` (Core cycle, see app note). The session-to-analysis link is JSON in `CVP_ValueProposition_CS.ExerciseData`, not an FK.

## Structures (13, all public)
CalculatorStructure (BenefitAnalysisCalculatorId, CalculatorId, IsEditable, Name, Description, TimeToRealize, MeasuresList of MeasureStructure, TransformationsList of TransformationStructure, CalculationStepList; the exchange object between UI, saver and runner), MeasureStructure (MeasureId, SubcategoryId, Name 256, Description 1024, Tag 10, thresholds, CurrentValue, MeasureSource, Notes, UpdatedBy/On), SimpleMeasureStructure (MeasureId, Value), TransformationStructure, TransformationValues (Conservative/Likely/Optimistic), TransformationTotals, TransformationConfidenceDetails, TransformationCalculatorTransformation, MeasureCalculatorMeasure (misspelt attribute `ClaculatorMeasure`), Input (Tag, Name, Value, NumberFormatId, NumberPrecision), InputJson, ResultsStructure (Tag, Name, CalculatorId, NumberFormatId, NumberPrecision, Result), TotalsPerYear (Year, Total).

## Actions (folders `BenefitAnalysisAPIs`, `BenefitAnalysisMeasureAPI`, `BenefitAnalysisCalculatorAPI`, `BenefitAnalysisCalcTransformationAPI`, `BenefitAnalysisCalculatorRecAndImpAPI`, `SummaryEntitiesAPIs`, `BenefitAnalysisForDCAI`, `Calculators`)
| Action (Public unless noted) | Purpose and rules found |
|---|---|
| BenefitAnalysis_CreateOrUpdate(BenefitAnalysis) -> BenefitAnalysisId | on create forces status `New` and stamps Created/Updated; no role check |
| BenefitAnalysis_ChangeStatus(Id, StatusId) | loads the row; raises `BenefitAnalysisNotFound` when missing. Unused (map) |
| BenefitAnalysisCalculatorAttach(BenefitAnalysisId, CalculatorId, TimeToRealize) | looks up the pair; missing -> create with IsActive = True; found -> reactivate (does **not** update TimeToRealize) |
| BenefitAnalysisCalculatorDetach(BenefitAnalysisCalculatorId) | sets IsActive = False and **deletes** the analysis transformations of that calculator (loop `BenefitAnalysisTransformation_Delete`); measures are kept |
| BenefitAnalysisCalculatorDelete | hard delete (used by ai_value_calculator) |
| BenefitAnalysisInputsSetup(BenefitAnalysisId) | (re)builds the inputs: `GetMeasures` (measures of the attached calculators) -> `BenefitAnalysisMeasureSetup` (private; creates missing measure rows, status Active); `GetTransformationsList` (for rows not yet existing calls the service action `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation(CalculatorId, TransformationId)`: when benchmark data is found the Conservative / Likely / Optimistic values come from it, else from `Transformation.DefaultValue`; confidence level set to `BenchmarkBased` "Benchmark Based") -> `BenefitAnalysisTransformationSetup` (private; **deletes all existing transformation rows of the analysis, then recreates them from that list**; `GetTransformationsList` re-reads the existing rows with their values first (branch `Id <> NullIdentifier()`), so user edits are normally preserved, but the row Ids change on every call and a failure between delete and create would lose them) |
| BenefitAnalysisCheckMissingInputs | for every attached calculator adds missing BenefitAnalysisMeasure rows with `Measure.DefaultValue` (loop in loop, N+1) |
| BenefitAnalysisRelationshipsUpdate / BulkUpdate(BenefitAnalysisId, CalculatorStructure[s]) | save of one/all calculators: TimeToRealize + `BenefitAnalysisMeasure_BulkValueUpdate` + `BenefitAnalysisCalcTransf_ValuesAndTotalsUpdate`; returns IsSaved |
| BenefitAnalysisMeasure_ValueUpdate, _BulkValueUpdate, _BulkValueUpdateWithUserDate, _SimpleBulkValueUpdate, _CreateOrUpdate | writes of input values (value, source, notes, updated by/on); several overlapping variants |
| BenefitAnalysisMeasureDeleteAll(BenefitAnalysisId) | **Advanced SQL** `DELETE FROM {BenefitAnalysisMeasure} WHERE BenefitAnalysiId = @BenefitAnalysisId` (parameterised, no Expand Inline) |
| BenefitAnalysisCalcTransf_CreateOrUpdate / _ValuesAndTotalsUpdate(List of TransformationStructure) | writes scenario values and totals per transformation (called by the runner after each calculator) |
| BenefitAnalysisTransformationValuesUpdate / TotalsUpdate / ConfidenceUpdate / ConfidenceBulk | field-level updates |
| BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate(AnalysisId, CalculatorId, TypeOfCalculationId, CalculationStepId, TransformationValueTypeId, Tag, Value) | upsert on (analysis, calculator, tag); Switch on the scenario writes Optimistic / Likely / Conservative column. No audit. Called by the runner for every Reconciliation/Impact step |
| BenefitAnalysisCalculatorRecAndImp_Clone | copy of one row (used by session clone) |
| BenefitAnalysisCapability_/ValueDriver_/Solution_CreateOrUpdate | upsert on key (aggregate + assign), no audit (called by Automation) |
| GetCalculationStepsList, GetlInputsAndCalculations (misspelt), GetMeasures (private), GetTransformationsList (private) | read helpers; `GetlInputsAndCalculations` unused |
| `SetupValueOfAI(BenefitAnalysisId)` (Service Action) | attaches every calculator linked to the Functional Use Cases (`CalculatorFunctionalUseCase`, `CalculatorDetails.TimeToRealize`) and runs InputsSetup; used by the AI value calculator |
| User exceptions | BenefitAnalysisNotFound, BenefitAnalysisCalculatorNotFound |

No roles, no timers, no REST, no site properties (system ones only).

## Findings specific to this module
| Sev | Finding | Fix |
|---|---|---|
| BLOCKER | No role / ownership check in any wrapper; analyses are addressed by Id; consumers (UseCaseValueProposition, WebLead..., ai_value_calculator, Automation) can read and rewrite any analysis | add authorisation by session/owner |
| MAJOR | Core cycle with `CVP_VF_Relationships_CS` (both reference each other: here CalculatorFunctionalUseCase, CalculatorMeasure, CalculatorTransformation; there BenefitAnalysis, BenefitAnalysisCalculatorRecAndImp, BenefitAnalysisStatus) | move per-analysis entities (`CalculatorKPIReconciliation`, `BenefitAnalysisKPIReconciliation`) here, or invert |
| MAJOR | `BenefitAnalysisTransformationSetup` deletes and recreates all transformation rows on every InputsSetup (new Ids each time; data loss if it fails mid-way) | upsert instead |
| MAJOR | Upserts by aggregate + assign (no unique index known) in Capability / ValueDriver / RecAndImp / Calculator wrappers; N+1 in CheckMissingInputs and the bulk updates | unique index on (analysis, key); bulk statements |
| MINOR | Audit missing on 6 of 9 entities; FK spelling `BenefitAnalysiId`; `IsActive` vs `Is_Active`; `BenefitAnalysisMeasureLog` and `...ConfidenceLevels` unused, `Is_Locked` without visible logic; `BenefitAnalysisStatus` has one record | align / retire |
| INFO | Dependency on `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation` (service action) from the Core CS | confirm the direction |
