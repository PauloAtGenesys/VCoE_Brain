# CVP_VF_BusinessPerformance_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-09-10 Giuliano daSilva. Service module.
Purpose: catalogue of business performance metrics (KPI-like) grouped by category and by level (operational / organizational / corporate), optionally scoped to an industry vertical, a value dimension and an engagement channel.

## Entities (all Public, Expose Read Only = Yes)
### PerformanceMetric
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| Name | Text 128 | No | |
| Definition | Text 512 | No | |
| Importance | Text 1024 | No | why the metric matters |
| Tracking | Text 1024 | No | how it is tracked |
| TypicalChallenges | Text 1024 | No | |
| StrategiesToImprove | Text 1024 | No | |
| Level | PerformanceMetricLevel Identifier | **Yes** | FK static, Protect |
| VerticalId | IndustryVertical Identifier | No | FK `CVP_VF_IndustryTaxonomy_CS/IndustryVertical`, Protect |
| PerformanceMetricCategoryId | PerformanceMetricCategory Identifier | No | FK, Protect |
| ValueDimension | ValueDimension Identifier | No | FK `CVP_VF_ValueDimension_CS/ValueDimension`, Protect (attribute not named `...Id`) |
| EngagementChannel | EngagementChannel Identifier | No | FK `CVP_VF_Channel_CS/EngagementChannel`, Protect (not named `...Id`) |
| CreatedBy, UpdatedBy | User Identifier | No | Protect; descriptions copy-pasted from "calculator" |
| CreatedOn, UpdatedOn | DateTime | No | |
| Is_Active | Boolean | Yes | default True |

### PerformanceMetricCategory
Id (Long, auto), Name (Text 128), Definition (Text 512), VerticalId (IndustryVertical Id, Protect, optional), CreatedBy/CreatedOn/UpdatedBy/UpdatedOn (as above, optional), Is_Active (Boolean, mandatory, default True).

### Static entities (Public, read only, translations on). Attributes Id (Integer auto), Label (Text 50, mandatory), Order (Integer), Is_Active
| Entity | Records (Identifier -> Label, Order) |
|---|---|
| PerformanceMetricLevel | Operational -> "Operational Level" (1); Organizational -> "Organizational Level" (2); Corporate -> "Corporate Level" (3) |
| PerformanceMetricImpactionDirection | Decrease -> "Decrease" (1); Increase -> "Increase" (2). **Not used by any attribute in this module** (no FK points to it; used in other modules *(unverified)*) |

```mermaid
erDiagram
  PerformanceMetric }o--|| PerformanceMetricLevel : Level
  PerformanceMetric }o--o| PerformanceMetricCategory : PerformanceMetricCategoryId
  PerformanceMetric }o--o| IndustryVertical : VerticalId
  PerformanceMetric }o--o| ValueDimension : ValueDimension
  PerformanceMetric }o--o| EngagementChannel : EngagementChannel
  PerformanceMetricCategory }o--o| IndustryVertical : VerticalId
```
All FK delete rules Protect.

## Logic
Template CRUD per entity (see [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md)): `PerformanceMetric_CreateOrUpdate/_Delete/_ToggleActive`, `PerformanceMetricCategory_CreateOrUpdate/_Delete/_ToggleActive`. Not referenced inside the module. Roles: system `Anonymous`/`Registered` only.
Producers: CVP_VF_IndustryTaxonomy_CS, CVP_VF_ValueDimension_CS, CVP_VF_Channel_CS.

## AIPI-5 verification (published v37, 2026-12-15)
`PerformanceMetric` also has `NumberFormatId` (-> `CVP_System_CS.NumberFormat`) and `NumberPrecisionId` (-> `NumberPrecision`), both optional, plus `Importance`, `Tracking`, `TypicalChallenges`, `StrategiesToImprove`, `UnitOfExpression`, `MedianAverage`. `Name` is optional (Text 128), `Is_Active` mandatory. The Calculators API calls a PerformanceMetric linked through `CalculatorPerformanceMetric` a **KPI** (fields id, name only).
