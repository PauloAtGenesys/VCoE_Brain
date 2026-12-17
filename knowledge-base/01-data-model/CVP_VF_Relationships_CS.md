# CVP_VF_Relationships_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): **2026-12-07 21:11 Paulo Resende** (today; the developer is editing it: the model below is the Dev working copy and may be unpublished). Service module.
Purpose: **link (many-to-many) entities between VF concepts**, so each concept's `_CS` stays free of cross-references; plus a few calculation-engine entities (step dependencies, per-analysis KPI reconciliation). It is the single join hub of the framework: **35 entities** (the Backoffice file said 28), all Public + Expose Read Only except `PerformanceMetricDependency` (private).
Referenced producers (from FK targets): all VF `_CS` modules (AIPillar, BusinessOutcome, BusinessPerformance, BusinessUseCase, Calculator, Capability, FunctionalUseCase, IdealCustomerProfile, ImpactStrategy, IndustryTaxonomy, Journey, Measure, Persona, Services, Transformation, ValueDrivers, XOLevel) and **non-VF Core modules**: `CVP_System_CS` (SalesforceVertical, Platform), `CVP_CustomerStory_CS`, `CVP_CompetitiveIntel_CS`, `CVP_BenefitAnalysis_CS`, `CVP_ValueProposition_CS` (ExerciseType), `CVP_Knowledge_CS` (KnowledgeTrack).
Common shape of a link entity: `Id` (Long, auto), two mandatory FKs (Protect unless noted), optional text, audit CreatedBy/CreatedOn/UpdatedBy/UpdatedOn (CreatedOn/UpdatedOn mandatory) and `Is_Active` (mandatory). "Del" = FK delete rule Delete (cascade); others Protect.

## Business Use Case links (BusinessUseCaseId mandatory, Protect on all)
| Entity | Other side (FK) | Extra attributes |
|---|---|---|
| BusinessUseCaseAIPillar | AIPillar (optional) | - |
| BusinessUseCaseBusinessOutcome | BusinessOutcome | - |
| BusinessUseCaseCapability | Capability | - |
| BusinessUseCaseCustomerStory | `CVP_CustomerStory_CS/CustomerStory` | - |
| BusinessUseCaseIdealCustomerProfile | IdealCustomerProfile | Narrative Text 512 |
| BusinessUseCaseImpactStrategy | ImpactStrategy | - |
| BusinessUseCaseIntelStatement | `CVP_CompetitiveIntel_CS/IntelStatement` | Narrative Text 512 |
| BusinessUseCasePerformanceMetric | PerformanceMetric (optional) | - |
| BusinessUseCasePersona | Persona | Narrative Text 512 |
| BusinessUseCaseSupportResource | BusinessUseCaseResource | - |
| BusinessUseCaseVertical | `CVP_System_CS/SalesforceVertical` (optional) | VariantName Text 128, Narrative Text 512 |
For these, audit CreatedBy/UpdatedBy are optional and `Is_Active` mandatory (the "Narrative" is the per-use-case wording of the persona/ICP/intel/vertical).

## Calculator links
| Entity | FKs | Extra |
|---|---|---|
| CalculatorMeasure | Calculator (Del, mandatory), Measure (mandatory) | Is_Minimum (Boolean, mand., default False), Is_Visible (default True), Order (Integer, mand., default 0). Meaning: the **inputs** a calculator asks for |
| CalculatorTransformation | Calculator (Del), `CVP_VF_Transformation_CS/Transformation` | Is_Minimum (mand., default False) |
| CalculatorValueDriver | Calculator (Del), ValueDriver (Del) | LinkDescription Text 512 |
| CalculatorXOLevel | Calculator (Del), XOLevel (Del) | LinkDescription 512 |
| CalculatorImpactStrategy | Calculator (Del), ImpactStrategy (Del) | LinkDescription 1024 |
| CalculatorFunctionalUseCase | FunctionalUseCase (Del), Calculator (Del) | LinkDescription 1024 |
| CalculatorJourneyStage | Calculator, JourneyStage (both optional, Protect) | LinkDescription 1024 |
| CalculatorExerciseType | Calculator (Del), `CVP_ValueProposition_CS/ExerciseType` (Del), both optional | LinkDescription 1024, **IsActive** (mandatory; no `Is_Active`, no UpdatedBy/On mandatory-ness: audit set differs) |
| CalculatorPerformanceMetric | Calculator, PerformanceMetric (mandatory); optional: Measure, ReconciliationExpressionId / ImpactExpressionId / ResultExpressionId (-> CalculationStep), ImpactDirectionId (-> PerformanceMetricImpactionDirection) | LinkDescription 512, `isCalculated` (camelCase, default False), ExpressionUnit Text 32. Meaning: ties a KPI to the calculation steps that produce its reconciliation / impact / result |
| CalculationStepDependency | CalculationStep (mandatory, Del), TypeOfDependency (mandatory static: Input/Calculation/Transformation); optional: DependsOnCalculationStepId, DependsOnCalculatorMeasureId (-> CalculatorMeasure), DependsOnTransformationId (-> CalculatorTransformation) | Dependency graph between steps and their inputs. Descriptions filled on 4 attributes |
| CalculatorKPIReconciliation | BenefitAnalysiId (**typo**; -> BenefitAnalysis), CalculatorId, PerformanceMetricId (all optional) | Nine Decimal(37) values: Impact/Result/Rec expression x Conservative/Likely/Optimistic. CreatedOn only (no other audit). Updated by `CalculatorKPIReconciliationUpdateValues` |
| BenefitAnalysisKPIReconciliation | BenefitAnalysisId (Del, mandatory), PerformanceMetricId (mandatory), ImpactDirectionId (optional) | InitialValue, ImprovementValue, ResultValue, PercentageDifference (Decimal 28), ExpressionUnit (Text 50); audit fully mandatory |
| PerformanceMetricDependency | PerformanceMetricId, DependsOnPerformanceMetricId (both mandatory, Protect) | **private entity, no audit, no Is_Active, no wrapper action**; KPI-on-KPI dependency *(inferred)* |

## Capability / Functional Use Case / other links
| Entity | FKs | Extra |
|---|---|---|
| CapabilityAreaCapability | CapabilityArea (Del), Capability (Del) | - (no ToggleActive/DeleteAll) |
| CapabilityCalculator | Capability (Del), Calculator (Del) | LinkDescription 1024 |
| CapabilityServiceOffer | Capability (Del), `CVP_VF_Services_CS/ServiceOffer` (Del) | LinkDescription 1024 |
| CapabilityValueDriver | Capability (Del), ValueDriver (Del) | LinkDescription 512 |
| CapabilityXOLevel | Capability (Del), XOLevel (Del) | - |
| FunctionalUseCaseExerciseType | FunctionalUseCase (Del), ExerciseType (Del) | LinkDescription 1024, IsActive (mandatory; no `Is_Active`) |
| FunctionalUseCaseImpactStrategy | FunctionalUseCase (Del), ImpactStrategy (Del) | LinkDescription 1024, Explanation 1024 |
| FunctionalUseCasePlatform | FunctionalUseCase (Del), `CVP_System_CS/Platform` (Del) | LinkDescription 1024 |
| FunctionalUseCaseServiceOffer | FunctionalUseCase (Del), ServiceOffer (**attribute `ServiceOfferid`**, lower-case id, Protect) | LinkDescription 1024 |
| ExerciseTypeKnowledgeTrack | ExerciseType, `CVP_Knowledge_CS/KnowledgeTrack` | - |
| BusinessLineJourneyStage | VerticalBusinessLine, JourneyStage | LinkDescription 1024 |

Delete-rule mix: most Calculator/Capability/FunctionalUseCase links cascade (Delete) from the "owner" side and also from the other side (e.g. deleting a ValueDriver deletes its links), BusinessUseCase links all Protect.
Business rules in entity descriptions (BenefitAnalysisKPIReconciliation, calculated by `CVP_CalculatorRunner_BL` on `RecalculateAll` / `CalculateCurrent`; benefit level Likely): InitialValue = the most common Initial among the KPI's calculators (tie: lowest CalculatorId); ImprovementValue = Increase: sum(Result - Initial), Decrease: sum(Initial - Result), sign given by ImpactDirectionId; PercentageDifference = Round(Improvement / Initial * 100, 2), and equals Improvement when Initial = 0 (same as the UI).

## Diagram (core relationships only; link entities collapsed to edges)
```mermaid
erDiagram
  BusinessUseCase ||--o{ BusinessUseCaseCapability : has
  Capability ||--o{ BusinessUseCaseCapability : has
  BusinessUseCase ||--o{ BusinessUseCasePersona : has
  Persona ||--o{ BusinessUseCasePersona : has
  Calculator ||--o{ CalculatorMeasure : inputs
  Measure ||--o{ CalculatorMeasure : used_by
  Calculator ||--o{ CalculatorTransformation : has
  Calculator ||--o{ CalculatorPerformanceMetric : kpis
  PerformanceMetric ||--o{ CalculatorPerformanceMetric : kpi
  CalculationStep ||--o{ CalculatorPerformanceMetric : "Reconciliation/Impact/Result step"
  CalculationStep ||--o{ CalculationStepDependency : depends
  CalculatorMeasure ||--o{ CalculationStepDependency : DependsOnCalculatorMeasureId
  CalculatorTransformation ||--o{ CalculationStepDependency : DependsOnTransformationId
  Capability ||--o{ CapabilityCalculator : links
  Calculator ||--o{ CapabilityCalculator : links
  Capability ||--o{ CapabilityValueDriver : links
  ValueDriver ||--o{ CapabilityValueDriver : links
  CapabilityArea ||--o{ CapabilityAreaCapability : groups
  Capability ||--o{ CapabilityAreaCapability : groups
  Calculator ||--o{ CalculatorValueDriver : links
  Calculator ||--o{ CalculatorXOLevel : links
  FunctionalUseCase ||--o{ FunctionalUseCaseExerciseType : links
  ExerciseType ||--o{ FunctionalUseCaseExerciseType : links
  BenefitAnalysis ||--o{ BenefitAnalysisKPIReconciliation : results
  PerformanceMetric ||--o{ BenefitAnalysisKPIReconciliation : results
  BenefitAnalysis ||--o{ CalculatorKPIReconciliation : results
```

## Logic (Public server actions; one folder per link, e.g. `CapabilityValueDriverAPIs`)
- Per link entity: `<Link>_CreateOrUpdate` (stamps CreatedBy/On on new, UpdatedBy/On always; output `LinkId`; no duplicate check, no validation, no role check), `<Link>_Delete` and in most cases `<Link>_DeleteAll` (by owner id *(inferred)*); `ToggleActive` only on 7 links (BusinessLineJourneyStage, CalculatorFunctionalUseCase, CalculatorJourneyStage, CapabilityServiceOffer, ExerciseTypeKnowledgeTrack, FunctionalUseCaseImpactStrategy, FunctionalUseCasePlatform, ...). Missing wrappers: `PerformanceMetricDependency` (none), `CalculatorKPIReconciliation` and `BenefitAnalysisKPIReconciliation` have no CRUD wrapper beyond the below (BenefitAnalysisKPIReconciliation: `_CreateOrUpdate/_Delete`).
- `CalculationStepDependency_BreakLinksForStep(CalculationStepId)`: finds all dependencies pointing at the step (`DependsOnCalculationStepId = step`, no max records) and, **in a loop with one CreateOrUpdate per row (N+1 writes)**, nulls DependsOnCalculationStepId / DependsOnCalculatorMeasureId / DependsOnTransformationId / TypeOfDependencyId. Note `TypeOfDependencyId` and `CalculationStepId` are mandatory: nulling TypeOfDependencyId on a mandatory FK leaves rows with an invalid state *(inferred; the entity action may accept NullIdentifier)*.
- `CalculationStepDependency_DeleteAllForCalculator`: deletes all dependencies of a calculator's steps *(inferred from name)*.
- `CalculatorKPIReconciliationUpdateValues(BenefitAnalysiId, CalculatorId, PerformanceMetricId, IsImpactExpression, IsRecExpression, TransformationValueTypeId, Value)`: loads the single row for (analysis, calculator, KPI) *(first row; **if none exists, the list is empty and `List.Current` is an empty record: a new record is created through the assignment of keys**, inferred from the flow)*, then writes `Value` into one of nine columns: Rec / Impact / Result expression (Rec if `IsRecExpression`, else Impact if `IsImpactExpression`, else Result) x Optimistic / Likely / Conservative (switch on `Transformation_CS.TransformationValueType`; otherwise nothing is saved). Business meaning: the scenario-based (Conservative / Likely / Optimistic) outputs of a calculator for a KPI in a benefit analysis.
- Template `CreateOrUpdate` (e.g. `CapabilityValueDriver_CreateOrUpdate`): `Id = NullIdentifier()` -> stamp Created*; stamp Updated*; entity CreateOrUpdate; output `LinkId`.
Roles: system only. No timers/site properties retrieved *(unverified)*.

## Observations
- Cross-Core coupling: this module references 6 non-VF Core modules (System, CustomerStory, CompetitiveIntel, BenefitAnalysis, ValueProposition, Knowledge). If any of them (notably `CVP_BenefitAnalysis_CS`, `CVP_ValueProposition_CS`) references a VF module, a **Core cycle** is possible; to verify with referrers/Architecture Dashboard *(unverified)*.
- Inconsistent attribute naming: `BenefitAnalysiId` (typo), `ServiceOfferid`, `IsActive` vs `Is_Active`, `isCalculated`, `CalculatorImpactStrategy` delete rules differ per link.
- Duplicated link concepts: `CalculatorJourneyStage` and `Calculator.JourneyEventId` (single stage on the calculator) both exist.

## AIPI-5 verification (published v265, 2026-12-15 / 2026-12-17)
- Published **v265** (2026-12-10): 33 entities; `CalculatorKPIReconciliation` and `BenefitAnalysisKPIReconciliation` moved to `CVP_BenefitAnalysis_CS` on 2026-12-08, and this module **no longer references `CVP_BenefitAnalysis_CS`**. Statements above that name those two entities or that reference are the older Dev snapshot of 2026-12-07 (the model wins).
- `CapabilityCalculator`, `CalculatorPerformanceMetric`, `CalculatorTransformation`: `CreatedBy`/`UpdatedBy` are **mandatory**, `Is_Active` mandatory (default True). Delete rules: CapabilityCalculator Delete (Capability) / Delete (Calculator); CalculatorTransformation Delete (Calculator) / Protect (Transformation); CalculatorPerformanceMetric Protect / Protect. Only the platform auto indexes: **no unique index**, so duplicate links are possible (the API returns one item per distinct child, Q16). Read by `CVP_CalculatorCatalog_BL` (AIPI-5).
