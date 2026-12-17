# CVP_VF_Calculator_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-13 Giuliano daSilva. Service module.
Purpose: **Benefit Calculator** definition: a calculator belongs to a journey stage and an engagement channel, has a lifecycle status and a version log, and is made of ordered **calculation steps** (Reconciliation, Impact, Output) with formulas. Inputs/transformations and links to drivers/capabilities live in other modules (`CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS`). Execution of calculators is elsewhere (`CVP_CalculatorRunner_BL`, `CVP_CalculatorBuilder_BL`).

## Entities (Public, Expose Read Only = Yes unless noted)
### Calculator
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| Name | Text 500 | Yes | |
| Description | Text 1024 | No | |
| CalculatorStatusId | CalculatorStatus Id | No | FK static, Protect |
| JourneyEventId | `CVP_VF_Journey_CS/JourneyStage` Id | No | FK, Protect (named "JourneyEvent", points to JourneyStage) |
| EngagementChannelId | `CVP_VF_Channel_CS/EngagementChannel` Id | No | FK, Protect |
| Version | Text 16 | No | |
| Is_Valid | Boolean | No | default False; set by `Calculator_UpdateValidity` |
| Is_Vertical | Boolean | Yes | default False |
| ControllerReconciliation | Integer | No | default 0; counter for reconciliation tag allocation |
| ControllerImpact | Integer | No | default 0; counter for impact tag allocation |
| Order | Integer | Yes | default 0 |
| Is_Essential | Boolean | No | |
| CreatedBy/On, UpdatedBy/On | User Id / DateTime | No | |
| Is_Active | Boolean | Yes | default True |

### CalculatorDetails (1:1 extension of Calculator)
Id = Calculator Identifier (FK, PK), TimeToRealize (Integer). Written by `Calculator_CreateOrUpdate`.

### CalculationStep
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| Tag | Text 10 | No | letter tag (A..Z) |
| Name | Text 256 | No | |
| Description | Text 256 | No | |
| Formula | Text 256 | No | formula expression of the step |
| Is_Valid | Boolean | No | default False |
| ExampleValue | Decimal (length 37) | No | |
| TypeOfCalculationId | TypeOfCalculation Id | No | FK static, Protect |
| NumberFormatId | `CVP_System_CS/NumberFormat` Id | Yes | FK, Protect |
| NumberPrecisionId | `CVP_System_CS/NumberPrecision` Id | No | FK, Protect |
| CalculatorId | Calculator Id | No | FK, **Delete** (cascade) |
| Is_Visible | Boolean | Yes | default True |
| audit | CreatedBy/On, UpdatedBy/On (CreatedOn/UpdatedOn mandatory), Is_Active (mandatory) | | |

### CalculatorVersionLog
Id, CalculatorId (FK Calculator, **mandatory, Protect**), Version (Text 16, mandatory), Notes (Text 256, mandatory), audit.

### Static entities (Id Integer, Label Text 50, Order, Is_Active)
| Entity | Public | Records (Identifier -> Order, Is_Active) |
|---|---|---|
| TypeOfCalculation | Yes | Reconciliation 1, Impact 2, Output 3 |
| CalculatorStatus | Yes | Idea 1, Draft 2, Production 3, Deprecated 3 (same order as Production), Deprecation 10 (inactive, "Deprecation"), Deletion "Marked for Deletion" 9 (inactive) |
| TypeOfDependency | Yes | Input 1, Calculation 2, Transformation 3 *(not referenced by any attribute here: used by other modules, unverified)* |
| CalculatorSource | **No (not public)** | Master 1, FieldRequest "Field Request" 2, CustomerRequest "Customer Request" 3, ProductRelease "Product Release" 4. Unused in this module *(inferred: where a calculator idea came from)* |

```mermaid
erDiagram
  Calculator }o--o| CalculatorStatus : CalculatorStatusId
  Calculator }o--o| JourneyStage : JourneyEventId
  Calculator }o--o| EngagementChannel : EngagementChannelId
  CalculatorDetails |o--|| Calculator : Id
  CalculationStep }o--o| Calculator : "CalculatorId (Delete)"
  CalculationStep }o--o| TypeOfCalculation : TypeOfCalculationId
  CalculationStep }o--|| NumberFormat : NumberFormatId
  CalculationStep }o--o| NumberPrecision : NumberPrecisionId
  CalculatorVersionLog }o--|| Calculator : CalculatorId
```

## Logic (Public server actions, folder `CalculatorAPIs`)
| Action | Purpose |
|---|---|
| Calculator_CreateOrUpdate (Calculator, CalculatorDetails optional -> CalculatorID) | Stamps audit (CreatedBy/On on new, UpdatedBy/On always), saves Calculator then CalculatorDetails (`TimeToRealize`) with the new Id. Note: CalculatorDetails is written even when the optional param is empty (callers pass `null`; e.g. `UpdateValidity`, `GetNextImpactTag` pass null, so TimeToRealize is overwritten with its default: **possible data loss, inferred from the node arguments**). |
| Calculator_Delete, Calculator_ToggleActive | template |
| Calculator_UpdateValidity (CalculatorID, IsValid) | Loads calculator (raises `CalculatorNotFound`), sets `Is_Valid`, saves via `Calculator_CreateOrUpdate`. |
| Calculator_GetNextImpactTag (CalculatorID -> Tag) | Allocates next letter A..Z from `ControllerImpact` (`Substr("ABC...Z", position, 1)`), increments the counter and saves. Not concurrency-safe (read-modify-write, no lock) and fails beyond 26 *(inferred)*. |
| Calculator_GetNextReconciliationTag | same pattern on `ControllerReconciliation` *(inferred, not opened)* |
| CalculationStep_CreateOrUpdate ("API to create or update a calculator transformation parameter" - description copy-pasted), CalculationStep_Delete, CalculationStep_DeleteAll | CRUD of steps; DeleteAll by calculator *(inferred)* |
| CalculatorVersionLog_CreateOrUpdate/_Delete/_ToggleActive | template |
User exception: `CalculatorNotFound`. Roles: system only. None referenced inside the module.
Producers: CVP_VF_Journey_CS, CVP_VF_Channel_CS, CVP_System_CS.

## AIPI-5 verification (2026-12-15)
Confirmed in the published model: `Calculator.Name` mandatory, `Order` mandatory (default 0), `CalculatorStatusId` optional; Dev data (QA, 2026-12-17): 222 calculators (147 active, 75 inactive), 4 without status, 5 with an empty name, 83 with an empty description. Has FKs to `CVP_VF_Channel_CS` (`EngagementChannelId`) and `CVP_VF_Journey_CS` (`JourneyEventId`): any module that imports `Calculator` gets those references automatically. Read by `CVP_CalculatorCatalog_BL`.
