# CVP_VF_IdealCustomerProfile_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Ideal Customer Profile (ICP)** definitions used in the "Narrative" section of the framework (who the value story targets, with their "inner drivers").

## Entities
### IdealCustomerProfile (Public, read only)
Id (Long, auto), Name (Text 64, mandatory), Description (Text 256), InnerDrivers (Text 256; free text, single value), CreatedBy/UpdatedBy (User Id, Protect), CreatedOn/UpdatedOn (DateTime, mandatory), Is_Active (Boolean, mandatory, default True). No static entities, no other FKs.

```mermaid
erDiagram
  IdealCustomerProfile }o--o| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
Template CRUD: `IdealCustomerProfile_CreateOrUpdate/_Delete/_ToggleActive`. Not referenced inside the module. Roles: system only.
