# CVP_CustomerVideo_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Customer Advocacy ([../02-apps/cvp-core-customer-advocacy.md](../02-apps/cvp-core-customer-advocacy.md)). Service module. Last entity change (Dev): 2025-10-29T20:04:10.
Purpose: **customer videos** (title, description, embed code, thumbnail) linked to capabilities.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CustomerVideo (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Title | Text(128) | Yes |  |
| Description | Text(1024) |  |  |
| EmbedCode | Text(1024) | Yes |  |
| Thumbnail | Binary Data |  |  |
| AccountId | Account Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_AccountId, AutoIndex_UpdatedBy

### CustomerVideoCapability (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerVideoId | CustomerVideo Identifier | Yes | Protect |
| CapabilityId | Capability Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_CapabilityId, AutoIndex_CustomerVideoId

```mermaid
erDiagram
  CustomerVideo }o--o| Account : "AccountId"
  CustomerVideoCapability }o--|| CustomerVideo : "CustomerVideoId"
  CustomerVideoCapability }o--|| Capability : "CapabilityId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()` / `CurrDateTime()`; `_ToggleActive` flips `Is_Active`; `_Delete` is a hard delete and raises `<Entity>NotFound` if missing. No validation and no role check.
`EmbedCode` (Text 1024, mandatory) holds the HTML/embed snippet of the video **as typed by the editor**: rendering it unescaped in a consumer is an XSS risk (unverified how consumers render it). `Thumbnail` is Binary Data in the video entity.
