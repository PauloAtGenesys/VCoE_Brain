# CVP_CostFramework_CS — data model

Source: local `.oml` (Dev export, last modified 2026-08-31), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Cost Framework ([../02-apps/cvp-core-cost-framework.md](../02-apps/cvp-core-cost-framework.md)). Service module.
Purpose: skeleton of a **cost framework** (categories of cost inputs, and the same categories per capability). Only two entities exist and neither has relations, so the module looks **unfinished** *(inferred)*.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entities (both **not public**; Id Long Integer; audit CreatedBy/UpdatedBy User Id, CreatedOn/UpdatedOn mandatory; Is_Active mandatory)
| Entity | Attributes |
|---|---|
| InputCategory | Name Text 64 mandatory; Description Text 256 |
| InputCategoryCapability | Name Text 64 mandatory; Description Text 256 (identical shape to InputCategory; **no FK** to InputCategory or Capability although the module references `CVP_VF_Capability_CS`) |

```mermaid
erDiagram
  InputCategory
  InputCategoryCapability
```
No static entities, no server actions, no structures with content, no exceptions. Site properties `TenantId`, `TenantName`. No roles. The project map shows both entities as neither read nor written. Because they are private, no other module can read them: **dead module until a wrapper or a public flag is added**.
