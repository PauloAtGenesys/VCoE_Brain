# CVP_VF_AIPillar_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Module type: Service (Core Service `_CS`).

## Entities
### AIPillar (Public, Expose Read Only = Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto-number | PK | |
| Name | Text 50 | Yes | |
| Description | Text 4096 | No | |
| CreatedBy | User Identifier | No | FK `(System)/User`, delete rule Protect. Attribute description copy-pasted from Calculator ("User identifier of the person who created the calculator") |
| CreatedOn | DateTime | No | |
| UpdatedBy | User Identifier | No | FK `(System)/User`, Protect |
| UpdatedOn | DateTime | No | |
| Is_Active | Boolean | Yes | default True (soft delete / activation flag) |

No static entities, no indexes defined beyond defaults *(not inspected)*, no other relations.

```mermaid
erDiagram
  AIPillar }o--|| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic (all Public server actions, folder `AIPillarAPIs`; same template as every VF `_CS`)
| Action | Inputs | Outputs | Behaviour |
|---|---|---|---|
| AIPillar_CreateOrUpdate | AIPillar (record) | AIPillarId | If `Id = NullIdentifier()` stamps CreatedBy/CreatedOn, always stamps UpdatedBy/UpdatedOn (`GetUserId()`, `CurrDateTime()`), then entity CreateOrUpdate. No validation, no role check. |
| AIPillar_Delete | AIPillarId | - | Aggregate by id (max 1); raises `AIPillarNotFound` if missing; hard delete. |
| AIPillar_ToggleActive | AIPillarId | - | Loads record, flips `Is_Active`, CreateOrUpdate (so UpdatedBy/On are NOT stamped here: calls the entity action directly). |

User exception: `AIPillarNotFound`. Roles: only `Anonymous`, `Registered` (system). No site properties/timers/integrations *(only the data model and action list were inspected for settings/timers: not retrieved, assumed none, unverified)*.
Referenced: `IsReferenced=false` for all three actions inside this module (consumers are other modules, e.g. ValueFramework_CW in Backoffice).
