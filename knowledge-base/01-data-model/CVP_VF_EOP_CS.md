# CVP_VF_EOP_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: master data for the EOP pipeline: the **expression** (text pattern, up to 128 chars) used to recognise a Capability in EOP data. Consumed by the Automation engine (`CVP_Automation_EOP_*`, see `projects/cvp-core-automation/docs/00-recon.md`) and edited in Backoffice -> Value Framework -> EOP -> "Capability Expressions". What the acronym EOP stands for is not stated in the model *(unverified; see recon doc)*.

## Entities
### EOPCapabilityExpression (Public, read only)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| CapabilityId | `CVP_VF_Capability_CS/Capability` Id | **Yes** | FK, Protect |
| Expression | Text 128 | Yes | |
| Description | Text 1024 | No | |
| CreatedBy/UpdatedBy | User Id, Protect | No | |
| CreatedOn/UpdatedOn | DateTime | Yes | |
| Is_Active | Boolean | Yes | default True |
No static entities.

```mermaid
erDiagram
  EOPCapabilityExpression }o--|| Capability : "CapabilityId (Protect)"
```

## Logic
Template CRUD: `EOPCapabilityExpression_CreateOrUpdate/_Delete/_ToggleActive`. Not referenced inside the module. Roles: system only. Producer: CVP_VF_Capability_CS.
