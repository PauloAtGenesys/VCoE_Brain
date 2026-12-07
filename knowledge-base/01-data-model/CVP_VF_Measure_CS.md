# CVP_VF_Measure_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-07-29 Linus Ng (the only VF module last changed by Linus). Service module.
Purpose: **Measures** (operational inputs/variables of benefit calculators, e.g. volumes, rates, handle time): each has a unit, number format, default and min/max thresholds, and sits in a category/subcategory. The Backoffice shows them as "Value -> Measure Categories / Subcategories / Operational Measures". Calculators consume them (inputs) via `CVP_VF_Relationships_CS`/`CVP_VF_Transformation_CS` *(inferred)*.

## Entities (Public)
### Measure (**Expose Read Only = No**)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Tag | Text 10 | No | label attribute; `Measure_CreateAllTags` sets it to `"IN." + Id` |
| Name | Text 256 | Yes | |
| Description | Text 1024 | No | |
| MeasureSubcategoryId | MeasureSubcategory Id | Yes | FK, Protect |
| MinimumThresholdValue, MaximumThresholdValue, DefaultValue | Decimal (37,8) | Yes | suggested bounds / default |
| Unit | Text 50 | No | |
| NumberFormatId | `CVP_System_CS/NumberFormat` Id (static) | Yes | FK, Protect |
| NumberPrecisionId | `CVP_System_CS/NumberPrecision` Id (static) | No | FK, Protect |
| JourneyStageId | `CVP_VF_Journey_CS/JourneyStage` Id | No | FK, Protect |
| CreatedBy/UpdatedBy | User Id | No | Protect |
| CreatedOn/UpdatedOn | DateTime | Yes | |
| Is_Active | Boolean | Yes | default True |
| Order | Decimal (8,2) | Yes | default 0 |
Measure reaches MeasureCategory only through MeasureSubcategory.

### MeasureSubcategory (**Expose Read Only = No**)
Id (Long, auto), Name (Text 50, mandatory, label), MeasureCategoryId (MeasureCategory Id, mandatory, Protect), CreatedBy/UpdatedBy (User Id, **mandatory**, Protect), CreatedOn/UpdatedOn (mandatory), Is_Active (mandatory, default True), Order (Decimal 8,2, mandatory, default 0).

### MeasureCategory (Public, read only)
Id (Long, auto), Name (Text 50, mandatory, label), CreatedBy/UpdatedBy (User Id, **mandatory**, Protect), CreatedOn/UpdatedOn (mandatory), Is_Active (mandatory, default True), Order (Decimal 8,2, mandatory, default 0).

No static entities of its own. Attribute descriptions are filled here (good practice, unlike most VF modules).

```mermaid
erDiagram
  MeasureCategory ||--o{ MeasureSubcategory : MeasureCategoryId
  MeasureSubcategory ||--o{ Measure : MeasureSubcategoryId
  Measure }o--o| JourneyStage : JourneyStageId
  Measure }o--|| NumberFormat : NumberFormatId
  Measure }o--o| NumberPrecision : NumberPrecisionId
```

## Logic (Public, folder `MeasureAPIs`)
| Action | Purpose / observations |
|---|---|
| Measure_CreateOrUpdate / _ToggleActive / _Delete | CRUD (Delete has empty description) |
| MeasureSubcategory_CreateOrUpdate/_Delete/_ToggleActive; MeasureCategory_CreateOrUpdate/_Delete/_ToggleActive | CRUD; `_Delete` descriptions are copy-pasted from ToggleActive ("API to change whether ... is active") |
| **Measure_AdjustPercentages** (no inputs) | One-off data fix exposed as a public action: reads up to **1000** measures, and for every measure whose `NumberFormatId = Percentage` multiplies Min, Max and Default by **100**, saving each in a loop (`Measure_CreateOrUpdate` inside the loop = N+1 writes). **Not idempotent** (each call multiplies by 100 again); not paginated beyond 1000. |
| **Measure_CreateAllTags** (no inputs) | One-off: for up to 1000 measures sets `Tag = "IN." + Id` and saves in a loop. Overwrites existing tags. |
Neither utility is referenced inside the module; callers unverified (Backoffice list in the Backoffice file shows none of them).
Roles: system only. No timers, no site properties *(not retrieved)*.
Producers: CVP_VF_Journey_CS, CVP_System_CS.
