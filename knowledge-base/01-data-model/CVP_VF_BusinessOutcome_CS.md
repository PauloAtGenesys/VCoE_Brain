# CVP_VF_BusinessOutcome_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.

## Entities
### BusinessOutcome (Public, Expose Read Only = Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto-number | PK | |
| Title | Text 64 | No | |
| Description | Text 512 | Yes | |
| BusinessOutcomeLevelId | BusinessOutcomeLevel Identifier | Yes | FK -> static entity, Protect |
| CreatedBy / UpdatedBy | User Identifier | No | FK `(System)/User`, Protect |
| CreatedOn / UpdatedOn | DateTime | **Yes** | (mandatory here, optional in AIPillar) |
| Is_Active | Boolean | Yes | default True |

### BusinessOutcomeLevel (Static, Public, read only, translations on)
Attributes: Id (Integer auto), Label (Text 50, mandatory), Order (Integer, mandatory), Is_Active (Boolean, mandatory).
Records: `Operational` (Order 1), `Organizational` (2), `Corporate` (3), all Is_Active = True.
Meaning (inferred): level at which an outcome is expressed (operational / organizational / corporate). Same three levels appear in the Backoffice "Performance" section (Operational, Organizational, Corporate).

```mermaid
erDiagram
  BusinessOutcome }o--|| BusinessOutcomeLevel : "BusinessOutcomeLevelId (Protect)"
  BusinessOutcome }o--|| User : "CreatedBy/UpdatedBy (Protect)"
```

## Logic
Template CRUD (see [CVP_VF_AIPillar_CS.md](CVP_VF_AIPillar_CS.md)): `BusinessOutcome_CreateOrUpdate`, `BusinessOutcome_Delete` (user exception `BusinessOutcomeNotFound` *(inferred by template)*), `BusinessOutcome_ToggleActive`. None referenced inside the module. Roles: `Anonymous`, `Registered` only.
