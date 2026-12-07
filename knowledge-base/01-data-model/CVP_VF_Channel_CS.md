# CVP_VF_Channel_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Engagement Channels** (the customer-service channel a value statement or calculator applies to). Referenced by Calculator, PerformanceMetric and others.

## Entities
### EngagementChannel (Public, read only)
Id (Long, auto), Name (Text 50, mandatory), Description (Text 1024), EngagementChannelTypeId (FK static, optional, Protect), CreatedBy/UpdatedBy (User Id, Protect), CreatedOn/UpdatedOn (DateTime, mandatory), Is_Active (Boolean, mandatory, default True).

### EngagementChannelType (static, Public, read only, translations; Id Integer, Label Text 50, Order, Is_Active)
Voice (1), Digital (2), Field (3), Office (4), Store (5), Other (6). All active.

```mermaid
erDiagram
  EngagementChannel }o--o| EngagementChannelType : EngagementChannelTypeId
```

## Logic
Template CRUD: `EngagementChannel_CreateOrUpdate`, `_Delete`, `_ToggleActive`. Not referenced inside the module. Roles: system only.
