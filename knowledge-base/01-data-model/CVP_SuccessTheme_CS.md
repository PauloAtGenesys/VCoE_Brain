# CVP_SuccessTheme_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Customer Advocacy ([../02-apps/cvp-core-customer-advocacy.md](../02-apps/cvp-core-customer-advocacy.md)). Service module. Last entity change (Dev): 2025-07-28T15:26:03.
Purpose: a **success theme** (name and description) for customer content.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### SuccessTheme (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(1024) |  |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

```mermaid
erDiagram
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()` / `CurrDateTime()`; `_ToggleActive` flips `Is_Active`; `_Delete` is a hard delete and raises `<Entity>NotFound` if missing. No validation and no role check.
Single entity `SuccessTheme` with only `SuccessTheme_CreateOrUpdate`/`_Delete`. Public and read-only, **no consumer in the Dev set** (finding `unused-public`) and no link entity in this module: it overlaps with `Theme` of `CVP_ConnectedInsights_CS`, which holds the links to stories, quotes and videos *(inferred: this module is a leftover or a precursor)*.
