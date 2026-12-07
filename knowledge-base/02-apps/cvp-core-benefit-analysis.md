# CVP Core Benefit Analysis

Source: Dev (gcsi-dev) export in `oml-data/dev-modules/CVP Core Benefit Analysis`, read only with `oml` 2.6.0 (inspect, describe, query, map), 2026-12-07, os-architect (Wave 2b, full depth). 2 modules, both loaded: `CVP_BenefitAnalysis_CS` (Service) and `CVP_BenefitAnalysis_BL` (Service, empty). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_BenefitAnalysis_CS.md](../01-data-model/CVP_BenefitAnalysis_CS.md). Related: [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (end-to-end flow in section 6), [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md), [cvp-core-calculator-builder.md](cvp-core-calculator-builder.md), [cvp-core-value-framework.md](cvp-core-value-framework.md).

**Function (landscape row):** Per-analysis store of a customer benefit case: which calculators were selected, the measure and impact values entered (three scenarios), the per-step results written by the runner, and the roll-ups per capability, value driver and solution; consumed by the calculator apps and the automation pipelines.

## 1. Purpose
A **Benefit Analysis** is the numeric heart of a Value Proposition session: it answers "what is the annual benefit for this customer if the chosen calculators are applied", in a Conservative, a Likely and an Optimistic scenario. This app owns the entities and the write APIs only. It does **not** compute (see [Calculator Runner](cvp-core-calculator-runner.md)) and does **not** know the session (the link is JSON in the session store of [Value Proposition](cvp-core-value-proposition.md)). Definitions of calculators, measures and transformations come from the [Value Framework](cvp-core-value-framework.md).

## 2. Modules
| Module | Layer (by suffix) | Owns | Purpose | Last modified in export |
|---|---|---|---|---|
| CVP_BenefitAnalysis_CS | Core (`_CS`) | 17 entities (9 server, 8 static), 13 structures, 39 server actions, 1 service action, 2 exceptions, 1 Advanced SQL | Entities, CRUD wrappers and the analysis-level setup / update actions | 2026-09-21 (Paulo Resende) |
| CVP_BenefitAnalysis_BL | Core (`_BL`) | nothing (only the `Attachment` structure and system properties) | Empty shell: no actions, no entities, no consumers in the map | 2026-08-04 (Paulo Resende) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Benefit analysis | One analysis per session: name, status (only `New` exists), `Is_Active`, `Is_Locked`; types `BenefitAnalysis` or `ROIAnalysis`; payback method CapEx only or Cash flow; currency per country | BenefitAnalysis, static entities |
| Calculator selection | Which VF calculators apply, with a "time to realize" (time before the benefit starts, unit not stated, default from `CalculatorDetails`) and an active flag | BenefitAnalysisCalculator |
| Measure (input) | Operational input of a calculator: value, source (Customer, Assumption, Industry, Default), notes, who/when updated; status Active/Inactive | BenefitAnalysisMeasure |
| Transformation (impact) | Expected improvement per scenario (Conservative / Likely / Optimistic), annual total per scenario, calibration (confidence) level and evidence value | BenefitAnalysisCalculatorTransformation |
| Reconciliation and Impact results | Per calculation step and scenario, the value computed by the runner | BenefitAnalysisCalculatorRecAndImp |
| Summary roll-ups | Annual value, 5-year value, 5-year NPV and 5-year opportunity cost per capability, per value driver and for the whole solution | BenefitAnalysisCapability / ValueDriver / Solution |
| KPI reconciliation | Per-KPI table (initial, improvement, result, % difference) for the analysis: **owned by the Value Framework module** `CVP_VF_Relationships_CS` (entity `BenefitAnalysisKPIReconciliation`, `CalculatorKPIReconciliation`), written by the runner | VF + Runner |

## 4. Business rules found in logic
1. **New analysis** always starts with status `New` and audit stamped (`BenefitAnalysis_CreateOrUpdate`); there is no other status record, so `BenefitAnalysis_ChangeStatus` (unused) cannot move it anywhere useful.
2. **Attach calculator** is idempotent: existing (analysis, calculator) is reactivated (`IsActive = True`), otherwise created; **TimeToRealize is not refreshed on reactivation**.
3. **Detach calculator** only sets `IsActive = False` and deletes the analysis' transformation rows for that calculator; its measure values stay.
4. **Inputs setup** (`BenefitAnalysisInputsSetup`): creates the missing measure rows (status Active) for all measures of the attached calculators and rebuilds the transformation rows from `GetTransformationsList`: existing rows are re-read with their values; rows that do not exist yet start with the **benchmark** Conservative / Likely / Optimistic levels of `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation` if data exists, otherwise the transformation's `DefaultValue`, with calibration level "Benchmark Based". `BenefitAnalysisCheckMissingInputs` adds measure rows with `Measure.DefaultValue` for any missing measure (loop within loop).
5. **Save of a calculator** (`BenefitAnalysisRelationshipsUpdate`): updates TimeToRealize, bulk-updates measure values (value, source, notes, updated by/on) and the transformation values and totals; `IsSaved = True` (no failure path).
6. **Runner write-back**: `BenefitAnalysisCalcTransf_ValuesAndTotalsUpdate` (values + totals per transformation) and `BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate` (upsert on analysis + calculator + tag, writes only the scenario column of the call) are called by the runner at every recalculation.
7. **Summary roll-ups** are written by `CVP_Automation_AnalysisBenefits_BL` (capability, value driver, solution upserts), not by the interactive apps *(inferred from callers)*.
8. **Clone** is implemented in `CVP_ValueProposition_BL.BenefitAnalysisClone` (copy of calculators, transformations, measures and rec/imp rows into a new analysis) using `_CreateOrUpdate` and `_Clone` wrappers of this module; summary rows are not copied.
9. **AI value setup** (`SetupValueOfAI` Service Action): attaches all calculators linked to the functional use cases (with their `TimeToRealize`) then runs InputsSetup.
10. **Delete measures** (`BenefitAnalysisMeasureDeleteAll`): Advanced SQL `DELETE` by analysis id (parameterised).

## 5. Public surface and consumers (calls summed by the map)
| Consumer | Calls (main actions) |
|---|---|
| UseCaseValueProposition | 44 (create analysis, calculator attach/detach/update, measure value updates, InputsSetup, RelationshipsUpdate, transformation values) |
| WebLeadGenerationCapabilityUseCase | 35 |
| ai_value_calculator | 29 (SimpleBulkValueUpdate, calculator delete, attach/detach, create) |
| CVP_Automation_AnalysisBenefits_BL | 29 (create analysis, attach/detach calculators, InputsSetup, summary upserts, measure upserts) |
| CVP_ValueProposition_BL | 16 (create/clone) |
| CVP_Workforce_CW | 6 (measure bulk update) |
| CVP_CalculatorRunner_BL | 3 (values/totals, rec/imp upsert) |
Direct data readers outside the CS: `CVP_Backoffice_ValueFramework_CW` (`CalculatorHasAnalysis`: guards deleting calculators used by analyses), `FY26DataExtractor`, `UseCaseValueProposition` (aggregates, e.g. `CalculateTotalMeasureConfidenceLevel`). Unused public actions: `BenefitAnalysisRelationshipsBulkUpdate`, `BenefitAnalysisTransformationConfidenceBulk`, `BenefitAnalysis_ChangeStatus`, `GetlInputsAndCalculations`.

## 6. Producers consumed (dependencies)
| Producer | Used for |
|---|---|
| CVP_VF_Calculator_CS | Calculator, CalculatorDetails, CalculationStep, CalculatorStatus, TypeOfCalculation |
| CVP_VF_Measure_CS, _Transformation_CS (Transformation, ConfidenceLevel, ValueType), _Capability_CS, _ValueDrivers_CS, _FunctionalUseCase_CS, _Channel_CS, _ExperienceJourney_CS (reference name; module is `CVP_VF_Journey_CS`, inferred) | FKs and reads |
| **CVP_VF_Relationships_CS** | `CalculatorFunctionalUseCase`, `CalculatorMeasure`, `CalculatorTransformation` (which measures / transformations belong to a calculator) |
| CVP_Benchmark_BL | service action `GetBusinessImpactLevelsForTransformation` (benchmark scenario values) |
| CVP_Collaboration_CS | `Collaborator` (FK of the measure log) |
| CVP_System_CS | NumberFormat, NumberPrecision |
Referrers (apps and modules): see section 5; **`CVP_VF_Relationships_CS` references back** `BenefitAnalysis`, `BenefitAnalysisCalculatorRecAndImp`, `BenefitAnalysisStatus` for its KPI reconciliation entities (confirmed in both reference lists): a Core to Core cycle (see deviations).

## 7. Integrations, timers, settings, roles
No REST/SOAP, no timers, no site properties (system ones only), no secrets, no e-mails. One Advanced SQL (delete, parameterised). **No roles, no authorisation checks** in any wrapper.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No server-side authorisation or ownership check in the 39 public/private actions; every consumer can read or rewrite any analysis by Id (`BenefitAnalysisMeasureDeleteAll`, `BenefitAnalysisCalculatorDelete`, `..._CreateOrUpdate` with arbitrary ids) | §6 IDOR; analyses hold customer-specific commercial assumptions | Authorise by session/owner in a facade; make Id-based writers private |
| BLOCKER | Core cycle between `CVP_BenefitAnalysis_CS` and `CVP_VF_Relationships_CS` (and the apps `CVP Core Benefit Analysis` <-> `CVP Core Value Framework`) | §1 rule 3 and rule 5 | Move `CalculatorKPIReconciliation` and `BenefitAnalysisKPIReconciliation` into this module; keep Relationships_CS master-data only |
| MAJOR | Upserts by "aggregate on key + assign + CreateOrUpdate" with no known unique index (RecAndImp, Capability, ValueDriver, Calculator attach) | Duplicates under concurrency; same pattern flagged in Wave 2a | Unique indexes; true upsert |
| MAJOR | Loops with queries/writes: `CheckMissingInputs`, bulk value updates, `TransformationSetup` (delete all + recreate), runner write-back per step and scenario | §4 N+1 | Set-based updates; bulk create |
| MAJOR | 6 of 9 entities have no audit attributes and no soft delete; hard deletes everywhere; `BenefitAnalysis.Is_Active` set from clone but never toggled by an action | §3 audit | Add audit and a deactivate action |
| MAJOR | `BenefitAnalysisStatus` has a single record (`New`) and `Is_Locked` has no visible logic: nothing prevents editing a finished analysis | Business state machine missing | Define statuses and enforce lock |
| MINOR | Naming: FK `BenefitAnalysiId` (typo) in 5 entities, `IsActive` vs `Is_Active`, `GetlInputsAndCalculations`, `ClaculatorMeasure`/`ClaculatorTransformation`, `TypeOfCalculation` FK without `Id` suffix, `BenefitAnalysisMeasureStatus` FK named like the entity | §2 | Rename in a controlled refactor |
| MINOR | Dead: `CVP_BenefitAnalysis_BL` (empty), `BenefitAnalysisMeasureLog`, `BenefitAnalysisMeasureConfidenceLevels` (static, no FK), 4 unused public actions | Dead weight | Retire or implement the measure log (who changed an input and when) |
| MINOR | Public actions without descriptions (only 5 documented) | §2 | Describe |
| INFO | `CVP_BenefitAnalysis_BL` is the "BL" of a module whose actions all live in `_CS` | Layer naming | Move orchestration (InputsSetup, Setup, RelationshipsUpdate) into the BL, keep CS to CRUD |

## 9. Open questions
1. Should analyses be lockable (`Is_Locked`) and which statuses are planned beyond `New`?
2. Is the measure change log (`BenefitAnalysisMeasureLog`) planned, or was it replaced by `UpdatedBy/On` on the measure?
3. Why are the KPI reconciliation entities in the Value Framework instead of here?
4. Who deletes analyses (no delete action for the root exists; sessions delete leaves the analysis)? Is there a retention rule?
5. Summary tables hold 5-year NPV: which hurdle rate and schedule are used (written by Automation, not by interactive apps)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_BenefitAnalysis_CS` / `_BL` | both modules | 2/2 | Matches TC-MOD-01 |
| Wrapper naming | `BenefitAnalysis<Child>_CreateOrUpdate`, `BenefitAnalysisMeasure_<Verb>`; older helpers without underscore (`BenefitAnalysisCalculatorAttach`, `BenefitAnalysisMeasureSetup`) | CVP_BenefitAnalysis_CS | 17/39 with `_`, 22 without | Matches TC-ACT-01 partially; inconsistency |
| Folders | `<Concept>APIs` and `<Concept>API` (singular) | BenefitAnalysisAPIs, BenefitAnalysisCalculatorAPI, SummaryEntitiesAPIs | 6/8 plural | Matches TC-OTHER-01 (2 outliers) |
| Summary entities | `BenefitAnalysis<X>` in folder `SummaryEntities`, correct FK `BenefitAnalysisId` | BenefitAnalysisCapability, ...ValueDriver, ...Solution | 3/3 | Matches TC-ENT-08 |
| Scenario triplets | `<Name>{Conservative,Likely,Optimistic}` columns and totals | BenefitAnalysisCalculatorTransformation, ...RecAndImp | 2/2 | Matches TC-ENT-07 |
| Static entities | Id Integer, Label 50, Order, Is_Active | 8 static entities | 8/8 | Matches TC-ENT-03 |
| Delete rules | Protect on every FK | 17 entities | all | Matches Protect preference (baseline §3) |
| Audit | Only the root entity has CreatedBy/On, UpdatedBy/On | BenefitAnalysis | 1/9 server entities | Contradicts TC-ENT-02 |
| Exceptions | `<Entity>NotFound` | BenefitAnalysisNotFound, BenefitAnalysisCalculatorNotFound | 2/2 | Matches TC-OTHER-02 |
| Service action name | `Setup<Context>` | SetupValueOfAI | 1/1 | New (single case) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Benefit analysis | Calculation case of one session: selected calculators, inputs, impacts and results | BenefitAnalysis |
| Time to realize | Time until the benefit of a calculator starts (per analysis, default from CalculatorDetails; unit not stated, probably months) | BenefitAnalysisCalculator.TimeToRealize |
| Measure source | Origin of an input: Customer, Assumption, Industry benchmark, Genesys default benchmark | BenefitAnalysisMeasureSource |
| Calibration level (confidence) | How reliable an impact value is; "Benchmark Based" when taken from benchmark data | BenefitAnalysisCalculatorTransformation.ImpactCalibrationLevel* |
| RecAndImp | Reconciliation-and-Impact result row per step and scenario | BenefitAnalysisCalculatorRecAndImp |
| Summary roll-up | Annual / 5Y / 5Y NPV / 5Y opportunity cost per capability, value driver, solution | BenefitAnalysisCapability, ...ValueDriver, ...Solution |
| Benefit level | Conservative, Likely or Optimistic scenario | BenefitLevel |
