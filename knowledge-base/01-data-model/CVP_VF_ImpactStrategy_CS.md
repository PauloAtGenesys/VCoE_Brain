# CVP_VF_ImpactStrategy_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Impact Strategies**, the "Context" section of the framework (how a capability/outcome creates impact). Linked to other concepts in `CVP_VF_Relationships_CS` *(inferred)*.

## Entities
### ImpactStrategy (Public, read only; label attribute Name)
Id (Long, auto), Name (Text 128, optional), Description (Text 1024, **mandatory**), CreatedBy/UpdatedBy (User Id, Protect), CreatedOn/UpdatedOn (DateTime, mandatory), Is_Active (Boolean, mandatory, default True). Attribute descriptions say "measure" (copied from Measure). No static entities.

```mermaid
erDiagram
  ImpactStrategy }o--o| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
`ImpactStrategy_CreateOrUpdate`, `ImpactStrategy_ToggleActive`. No `_Delete`. Not referenced inside the module. Roles: system only.
