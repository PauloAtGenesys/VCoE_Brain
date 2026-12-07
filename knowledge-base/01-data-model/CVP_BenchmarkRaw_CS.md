# CVP_BenchmarkRaw_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Benchmark ([../02-apps/cvp-core-benchmark.md](../02-apps/cvp-core-benchmark.md)). Service module. Last entity change (Dev): 2023-09-20T14:24:41.
Purpose: landing tables for **raw benchmark data** imported from the former Mediafly tool, per analysis, before the data is transformed into `TransformationBenchmark` / `MeasureBenchmark` rows.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CostByAnalysis (Not public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| MediaflyId | Text(50) |  |  |

### MeasureByAnalaysis (Not public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| MediaflyId | Text(50) |  |  |

### TransformationByAnalysis (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| MediaflyId | Integer |  |  |
| CalculatorName | Text(100) |  |  |
| Transformation | Text(250) |  |  |
| CalculatorId | Integer |  |  |
| TransformationId | Transformation Identifier | Yes | Protect |
| ConservativeValue | Decimal(37) |  |  |
| LikelyValue | Decimal(37) |  |  |
| OptimisticValue | Decimal(37) |  |  |
Indexes: AutoIndex_TransformationId

```mermaid
erDiagram
  TransformationByAnalysis }o--|| Transformation : "TransformationId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Logic
No server action, no wrapper, no static entity and no site property other than `TenantId`/`TenantName` (148 model objects in total). The `.oml` file is about **2.2 MB** while the model has only 3 entities: the size comes from **bundled data rows** *(inferred; not read, `oml` does not expose entity data)*. `CostByAnalysis` and `MeasureByAnalaysis` (typo) are **not public** and contain only `Id` and `MediaflyId`; `TransformationByAnalysis` is public (Expose Read Only = Yes) with calculator name and the three scenario values. Finding `unused-public`: no other module in the Dev set imports `TransformationByAnalysis`. Treat as a **one-off migration module** *(inferred)*.
