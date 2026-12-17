# CVP_Benchmark_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Benchmark ([../02-apps/cvp-core-benchmark.md](../02-apps/cvp-core-benchmark.md)). Service module. Last entity change (Dev): 2026-08-26T12:59:32.
Purpose: benchmark reference data for the calculators and TCO apps: per-transformation benchmark levels (Conservative / Likely / Optimistic), per-measure benchmarks, benchmark templates, platform cost per agent by cost category, workforce salaries by country and role, and analysis profiles.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### BenchmarkAnalysisProfile (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) |  |  |
| AccountId | Text(50) |  |  |
| OpportunityId | Text(50) |  |  |
| NumberOfAgents | Integer |  |  |
| BenchmarkTypeOfAnalysisId | BenchmarkTypeOfAnalysis Identifier |  | Protect |
| RegionId | Region Identifier |  | Protect |
| PlatformId | Platform Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_PlatformId, AutoIndex_CreatedBy, AutoIndex_BenchmarkTypeOfAna, AutoIndex_UpdatedBy, AutoIndex_RegionId

### BenchmarkCostPerAgent (Public, Expose Read Only = Yes)
Description (model): CostProfileBenchmark
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ProfileTag | Text(50) |  |  |
| CostCategoryId | CostItemCategory Identifier | Yes | Protect |
| CostSubcategoryId | CostItemSubCategory Identifier | Yes | Protect |
| AnnualCostperAgent | Decimal(37) | Yes |  |
Indexes: AutoIndex_CostCategoryId, AutoIndex_CostSubcategoryId

### BenchmarkTemplate (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(256) | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| IsPublic | Boolean |  |  |
Indexes: AutoIndex_CreatedBy

### BenchmarkTemplateTransformationBenchmark (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| BenchmarkTemplateId | BenchmarkTemplate Identifier |  | Protect |
| TransformationBenchmarkId | TransformationBenchmark Identifier |  | Protect |
Indexes: AutoIndex_BenchmarkTemplateI, AutoIndex_TransformationBenc

### BenchmarkTypeOfAnalysis (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CapabilityQualification (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### MeasureBenchmark (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| MeasureId | Measure Identifier | Yes | Protect |
| Conservative | Decimal(37) |  |  |
| Likely | Decimal(37) |  |  |
| Optimistic | Decimal(37) |  |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date |  |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date |  |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_MeasureId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### PlatformCostBenchmark (Public, Expose Read Only = Yes)
Description (model): PlatformCostBenchmark
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| PlatformId | Platform Identifier |  | Protect |
| CostCategoryId | CostItemCategory Identifier | Yes | Protect |
| CostSubcategoryId | CostItemSubCategory Identifier | Yes | Protect |
| AnnualCostperAgent | Decimal(37) | Yes |  |
Indexes: AutoIndex_CostCategoryId, AutoIndex_PlatformId, AutoIndex_CostSubcategoryId

### TransformationBenchmark (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CalculatorId | Calculator Identifier |  | Protect |
| TransformationId | Transformation Identifier |  | Protect |
| Conservative | Decimal(37) |  |  |
| Likely | Decimal(37) |  |  |
| Optimistic | Decimal(37) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_TransformationId, AutoIndex_CreatedBy, AutoIndex_CalculatorId

### TypeOfExpense (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### TypeOfPlatform (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |
| TypeOfExpenseId | TypeOfExpense Identifier[?] |  |  |

### TypeOfWorkforce (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### WorkforceSalary (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CountryId | Country Identifier | Yes | Protect |
| TypeOfWorkforceId | TypeOfWorkforce Identifier | Yes | Protect |
| Salary | Currency | Yes |  |
| OverheadRate | Decimal(5) | Yes |  |
| SourceSalary | Text(256) |  |  |
| SourceOverhead | Text(256) |  |  |
| RatioToUnitedStates | Decimal(5) | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date |  |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date |  |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CountryId, AutoIndex_TypeOfWorkforceId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

```mermaid
erDiagram
  BenchmarkAnalysisProfile }o--o| BenchmarkTypeOfAnalysis : "BenchmarkTypeOfAnalysisId"
  BenchmarkAnalysisProfile }o--o| Region : "RegionId"
  BenchmarkAnalysisProfile }o--o| Platform : "PlatformId"
  BenchmarkCostPerAgent }o--|| CostItemCategory : "CostCategoryId"
  BenchmarkCostPerAgent }o--|| CostItemSubCategory : "CostSubcategoryId"
  BenchmarkTemplateTransformationBenchmark }o--o| BenchmarkTemplate : "BenchmarkTemplateId"
  BenchmarkTemplateTransformationBenchmark }o--o| TransformationBenchmark : "TransformationBenchmarkId"
  MeasureBenchmark }o--|| Measure : "MeasureId"
  PlatformCostBenchmark }o--o| Platform : "PlatformId"
  PlatformCostBenchmark }o--|| CostItemCategory : "CostCategoryId"
  PlatformCostBenchmark }o--|| CostItemSubCategory : "CostSubcategoryId"
  TransformationBenchmark }o--o| Calculator : "CalculatorId"
  TransformationBenchmark }o--o| Transformation : "TransformationId"
  WorkforceSalary }o--|| Country : "CountryId"
  WorkforceSalary }o--|| TypeOfWorkforce : "TypeOfWorkforceId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| BenchmarkTypeOfAnalysis | TotalCostComparison, TotalCostProjection |
| CapabilityQualification | BuiltIt, NativeInUse, NativeNotInUse, NoUse, ThirdParty |
| TypeOfExpense | Consumption, Maintenance, Subscription |
| TypeOfPlatform | Cloud, Onpremises |
| TypeOfWorkforce | Agent, BackofficeSupervisor, BackofficeWorker, FieldManager, FieldSupervisor, FieldWorker, QualityAnalyst, QualityCoach, QualityManager, QualitySTSpecialist, QualityTeamLead, Supervisor, WFMForecastingAnalyst, WFMManager, WFMRTAnalyst, WFMReportingAnalyst, WFMSchedulingAnalyst |

## Logic
Specific actions (Public): `TransformationBenchmarkCreateNewRecords()`: loops over every `CalculatorTransformation` (link entity of `CVP_VF_Relationships_CS`) and creates one `TransformationBenchmark` per pair (one write per record); `TransformationBenchmarkDeleteAll()`: **loops and deletes every row** (no filter, no role check); `TransformationBenchmarkCreateOrUpdate(record)` and `TransformationBenchmarkUpdateValues(Id, Conservative, Likely, Optimistic)`: **do not stamp audit attributes** (entity action called directly); `BenchmarkTemplate_CreateOrUpdate`, `BenchmarkTemplateTrBenchmark_CreateOrUpdate`, `WorkforceSalary_CreateOrUpdate` (template wrapper; Delete and ToggleActive exist for WorkforceSalary). `BenchmarkTemplate_Delete` is public and unused.
Semantics: `TransformationBenchmark` holds the **business impact levels** of a transformation of a calculator in three scenarios (the `Calculator` x `Transformation` pair); `MeasureBenchmark` the same for a measure; `BenchmarkCostPerAgent` / `PlatformCostBenchmark` hold annual cost per agent by cost category and sub-category (static entities of `CVP_CostAnalysis_CS`) for a profile tag or platform; `WorkforceSalary` holds salary (Currency), overhead rate (Decimal 5) and ratio to United States per country and workforce type, with sources as text. `BenchmarkAnalysisProfile` keeps account and opportunity ids as **Text(50)** (no FK to Salesforce entities: external ids). `BenchmarkTemplate.IsPublic` marks shared templates; `CreatedBy` of templates is optional.
Reference entities used: `Platform`, `Region`, `Country`, `Vendor` (CVP_System_CS), `Calculator`, `Transformation`, `Measure`, `EngagementChannel`, `JourneyStage` (Value Framework) and `CostItemCategory/SubCategory` (CVP_CostAnalysis_CS).

## AIPI-5 verification (2026-12-15 / 2026-12-17)
- `TransformationBenchmark` values `Conservative`, `Likely`, `Optimistic` are **Decimal(37,8)** (optional); `CalculatorId` and `TransformationId` are **optional** FKs (Protect); `Is_Active` mandatory, default True. Only the platform auto indexes: **no unique index** on (CalculatorId, TransformationId), so a pair can have several rows (the API returns every active row, BR9).
- Dev data read by QA (2026-12-17): 201 rows, 179 active; **90 of the 179 active rows have a pair that is not an active calculator-transformation link**, so the Calculators API does not return them (question to the PO, see 05-open-questions #34). No active row holds 0 or a NULL decimal (0 of 179). Percentage transformations store **whole percent** (5 means 5 %; values 0.5 to 100).
- `GetBusinessImpactLevelsForTransformation` reads `TransformationBenchmark` **without an `Is_Active` filter and without a sort** and takes the first row (see cvp-core-benchmark.md); the Calculators API reads only active rows, so the two can differ.
