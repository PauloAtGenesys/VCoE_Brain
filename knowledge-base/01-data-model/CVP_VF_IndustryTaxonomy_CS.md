# CVP_VF_IndustryTaxonomy_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: the **industry taxonomy** of the Value Framework: Industry Sector > Industry Vertical > Vertical Business Line. `IndustryVertical` is referenced by performance metrics/categories (`CVP_VF_BusinessPerformance_CS`). A separate Salesforce-derived `SalesforceVertical` lives in `CVP_System_CS` (two vertical concepts coexist).

## Entities (all Public, read only; Name Text 128 optional, Description Text 1024 optional; CreatedBy/UpdatedBy User Id Protect; CreatedOn/UpdatedOn mandatory; Is_Active mandatory default True)
| Entity | Extra attributes | FK |
|---|---|---|
| IndustrySector | - | - |
| IndustryVertical | IndustryId (IndustrySector Id, optional) | IndustrySector, Protect |
| VerticalBusinessLine | VerticalId (IndustryVertical Id, **mandatory**) | IndustryVertical, Protect |
Id is Long Integer auto-number in all three. No static entities.

```mermaid
erDiagram
  IndustryVertical }o--o| IndustrySector : IndustryId
  VerticalBusinessLine }o--|| IndustryVertical : VerticalId
```

## Logic
Action names do not match entity names: `Industry_CreateOrUpdate/_Delete/_ToggleActive` (IndustrySector), `Vertical_*` (IndustryVertical), `BusinessLine_*` (VerticalBusinessLine). Template CRUD. None referenced inside the module. Roles: system only.
