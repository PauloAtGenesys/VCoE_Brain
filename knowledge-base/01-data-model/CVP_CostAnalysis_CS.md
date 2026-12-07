# CVP_CostAnalysis_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core CostAnalysis ([../02-apps/cvp-core-costanalysis.md](../02-apps/cvp-core-costanalysis.md)). Service module. Last entity change (Dev): 2024-02-06T23:24:48.
Purpose: data model and CRUD of the **TCO / cost analysis**: a cost analysis (optionally linked to a Value Proposition exercise session) holds cost structures (typically Current vs Future), which hold monthly-based cost items grouped by category and sub-category; a projection pairs two structures to compute savings.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CostAnalysis (Public, Expose Read Only = Yes)
Description (model): Entity with the Customer Value Platform Cost Analysis Data
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostAnalysisStatusId | CostAnalysisStatus Identifier | Yes | Protect |
| ExerciseSessionId | ExerciseSession Identifier |  | Protect |
| Name | Text(256) | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_ExerciseSessionId, AutoIndex_CostAnalysisStatus

### CostAnalysisProjection (Public, Expose Read Only = Yes)
Description (model): Entity with the selected structures to do the comparison
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostAnalysisId | CostAnalysis Identifier | Yes | Protect |
| CurrentCostStructureId | CostStructure Identifier |  | Protect |
| FutureCostStructureId | CostStructure Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_FutureCostStructur, AutoIndex_CurrentCostStructu, AutoIndex_CostAnalysisId, AutoIndex_UpdatedBy

### CostAnalysisStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CostAnalysisStructure (Public, Expose Read Only = Yes)
Description (model): Entity with the relation (link) between Cost Analysis and Cost Structure
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostAnalysisId | CostAnalysis Identifier | Yes | Protect |
| CostStructureId | CostStructure Identifier | Yes | Protect |
Indexes: AutoIndex_CostAnalysisId, UniqueRelation, AutoIndex_CostStructureId

### CostItem (Public, Expose Read Only = Yes)
Description (model): Entity with the Customer Value Platform Cost Cost Item Data
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostStructureId | CostStructure Identifier | Yes | Protect |
| CostItemTypeId | CostItemType Identifier | Yes | Protect |
| CostItemCategoryId | CostItemCategory Identifier | Yes | Protect |
| CostItemSubCategoryId | CostItemSubCategory Identifier |  | Protect |
| CostItemGroupId | CostItemGroup Identifier | Yes | Protect |
| Description | Text(256) | Yes |  |
| Notes | Text(500) |  |  |
| StartMonth | Integer |  |  |
| StartYear | Integer |  |  |
| StartTotalMonth | Integer |  |  |
| EndMonth | Integer |  |  |
| EndYear | Integer |  |  |
| EndTotalMonth | Integer |  |  |
| GrowthRate | Decimal(37) |  |  |
| GrowthRateStartMonth | Integer |  |  |
| GrowthRateStartYear | Integer |  |  |
| Quantity | Decimal(37) |  |  |
| UnitCost | Currency |  |  |
| Discount | Decimal(37) |  |  |
| Overhead | Decimal(37) |  |  |
| Allocation | Decimal(37) |  |  |
| AnnualCost | Currency |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_CostItemGroupId, AutoIndex_CreatedBy, AutoIndex_CostItemCategoryId, AutoIndex_CostItemTypeId, AutoIndex_UpdatedBy, AutoIndex_CostStructureId, AutoIndex_CostItemSubCategor

### CostItemCategory (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CostItemGroup (Public, Expose Read Only = Yes)
Description (model): Entity with the Cost Item Group Data
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostItemSubCategoryId | CostItemSubCategory Identifier | Yes | Protect |
| CostAnalysisId | CostAnalysis Identifier | Yes | Protect |
| Name | Text(256) | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_CostAnalysisId, AutoIndex_CostItemSubCategor, AutoIndex_UpdatedBy, UniqueGroup

### CostItemSubCategory (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| CostItemCategoryId | CostItemCategory Identifier*[?] |  |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CostItemType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CostStructure (Public, Expose Read Only = Yes)
Description (model): Entity with the Customer Value Platform Cost Structure Data
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostAnalysisId | CostAnalysis Identifier | Yes | Protect |
| Name | Text(256) | Yes |  |
| GrowthRate | Decimal(37) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_CostAnalysisId

### SubCategoryCustomLabel (Public, Expose Read Only = Yes)
Description (model): Entity with the custom sub-category label
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CostItemSubCategoryId | CostItemSubCategory Identifier | Yes | Protect |
| CostAnalysisId | CostAnalysis Identifier | Yes | Protect |
| CustomLabel | Text(256) | Yes |  |
Indexes: AutoIndex_CostAnalysisId, AutoIndex_CostItemSubCategor, UniqueCustomLabel

```mermaid
erDiagram
  CostAnalysis }o--|| CostAnalysisStatus : "CostAnalysisStatusId"
  CostAnalysis }o--o| ExerciseSession : "ExerciseSessionId"
  CostAnalysisProjection }o--|| CostAnalysis : "CostAnalysisId"
  CostAnalysisProjection }o--o| CostStructure : "CurrentCostStructureId"
  CostAnalysisProjection }o--o| CostStructure : "FutureCostStructureId"
  CostAnalysisStructure }o--|| CostAnalysis : "CostAnalysisId"
  CostAnalysisStructure }o--|| CostStructure : "CostStructureId"
  CostItem }o--|| CostStructure : "CostStructureId"
  CostItem }o--|| CostItemType : "CostItemTypeId"
  CostItem }o--|| CostItemCategory : "CostItemCategoryId"
  CostItem }o--o| CostItemSubCategory : "CostItemSubCategoryId"
  CostItem }o--|| CostItemGroup : "CostItemGroupId"
  CostItemGroup }o--|| CostItemSubCategory : "CostItemSubCategoryId"
  CostItemGroup }o--|| CostAnalysis : "CostAnalysisId"
  CostStructure }o--|| CostAnalysis : "CostAnalysisId"
  SubCategoryCustomLabel }o--|| CostItemSubCategory : "CostItemSubCategoryId"
  SubCategoryCustomLabel }o--|| CostAnalysis : "CostAnalysisId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| CostAnalysisStatus | New |
| CostItemCategory | CapEx, CustomerCosts, PlatformCosts |
| CostItemSubCategory | CapExProfessionalServices(CostItemCategoryId=Entities.CostItemCategory.CapEx), CapExThirdPartySoftware(CostItemCategoryId=Entities.CostItemCategory.CapEx), Consumptionbased(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), Facilities(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), Hardware(CostItemCategoryId=Entities.CostItemCategory.CapEx), HardwareInfrastructure(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), Networking(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), PeriodicCost(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), Personnel(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), ProfessionalServices(CostItemCategoryId=Entities.CostItemCategory.PlatformCosts), SoftwareLicenseSubscription(CostItemCategoryId=Entities.CostItemCategory.PlatformCosts), SoftwareMaintenance(CostItemCategoryId=Entities.CostItemCategory.PlatformCosts), ThirdPartySoftware(CostItemCategoryId=Entities.CostItemCategory.CustomerCosts), Training(CostItemCategoryId=Entities.CostItemCategory.PlatformCosts) |
| CostItemType | Calculated, Simple |

## Logic
Template CRUD in every `_CS` wrapper: `<Entity>_CreateOrUpdate` (on create stamps CreatedBy/CreatedOn and UpdatedBy/UpdatedOn from `GetUserId()`/`CurrDateTime()`; on update stamps only UpdatedBy/UpdatedOn), `<Entity>_ToggleActive` (flips Is_Active), `<Entity>_Delete` (hard delete, raises `<Entity>NotFound` if missing). No validation and no role check in any wrapper.
Specific actions (all Public, with model descriptions):
- `CostAnalysis_CreateOrUpdate`: on create also sets status to static `CostAnalysisStatus.New`. `CostAnalysis_ChangeStatus(CostAnalysisId, StatusId)`: raises `CostAnalysisNotFound` if missing. `CostAnalysis_SetActive(CostAnalysisId)`: **only one active analysis per ExerciseSession**: finds the other active analysis of the same session, sets it Is_Active = False, sets this one True (if this one is already active, nothing happens).
- `CostStructure_Clone(CostStructureId, CostAnalysisId)`: copies the structure (name "Clone of ...") and **every cost item** in a loop (one CreateOrUpdate per item), links it to the analysis through `CostAnalysisStructure_CreateRelation` (idempotent link). Cost items keep their original CostItemGroupId.
- `CostItemGroup_Validate(CostItemGroup) -> IsValid`: group name must be unique per (sub-category, cost analysis). `SubCategory_ChangeLabel` (custom label per analysis in `SubCategoryCustomLabel`), `SubCategory_GetByCostAnalysisId(CostItemCategoryId, CostAnalysisId)`: active sub-categories with the custom label replacing the standard one (loop over the aggregate result).
- Time helpers: `GetTotalMonthsByMonthAndYear(Month, Year)` (Month + (Year-1)*12) and `GetMonthAndYearByTotalMonths`, `GetYearList(NumberOfYears)` ("Year 1".."Year N").
- User exception: `CostAnalysisNotFound`. Wrappers without Toggle: CostAnalysisProjection, CostItem, CostItemGroup (see public action list in the app file).
Structures used by the BL: `CostStructureTotal`, `DetailedCostItem`, `YearCost` (12 monthly Currency + Total), `SavingYoY`, `SavingCumulative`, `CostAnalysisSaving`, `SubCategoryCostDetails`, `Year`.
