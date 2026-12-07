# CVP_WhyGenesys_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Customer Advocacy ([../02-apps/cvp-core-customer-advocacy.md](../02-apps/cvp-core-customer-advocacy.md)). Service module. Last entity change (Dev): 2025-03-13T22:56:41.
Purpose: **Why Genesys** statements: a customer's reason to choose Genesys (quote and person), with a headline callout, challenges and capabilities; linked to an account, opportunity and offer.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### WhyGenesys (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Quote | Text(1024) |  |  |
| IndividualName | Text(64) | Yes |  |
| IndividualPosition | Text(128) |  |  |
| CommonAccountName | Text(50) |  |  |
| AccountId | Account Identifier |  | Protect |
| OpportunityId | Opportunity Identifier |  | Protect |
| OfferId | Offer Identifier |  | Protect |
| WhyGenesysStatusId | WhyGenesysStatus Identifier | Yes | Protect |
| IsNew | Boolean |  |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
| Is_Approved | Boolean | Yes |  |
Indexes: AutoIndex_OfferId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_WhyGenesysStatusId, AutoIndex_AccountId, AutoIndex_OpportunityId

### WhyGenesysCallout (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Icon | Binary Data | Yes |  |
| Statement | Text(128) |  |  |
| WhyGenesysId | WhyGenesys Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_WhyGenesysId

### WhyGenesysCapability (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| WhyGenesysId | WhyGenesys Identifier | Yes | Delete |
| CapabilityId | Capability Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CapabilityId, AutoIndex_CreatedBy, AutoIndex_WhyGenesysId, AutoIndex_UpdatedBy

### WhyGenesysChallenge (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Statement | Text(256) |  |  |
| WhyGenesysId | WhyGenesys Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_WhyGenesysId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### WhyGenesysStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  WhyGenesys }o--o| Account : "AccountId"
  WhyGenesys }o--o| Opportunity : "OpportunityId"
  WhyGenesys }o--o| Offer : "OfferId"
  WhyGenesys }o--|| WhyGenesysStatus : "WhyGenesysStatusId"
  WhyGenesysCallout }o--|| WhyGenesys : "WhyGenesysId"
  WhyGenesysCapability }o--|| WhyGenesys : "WhyGenesysId"
  WhyGenesysCapability }o--|| Capability : "CapabilityId"
  WhyGenesysChallenge }o--|| WhyGenesys : "WhyGenesysId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| WhyGenesysStatus | Deprecated, Draft, Production |

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()` / `CurrDateTime()`; `_ToggleActive` flips `Is_Active`; `_Delete` is a hard delete and raises `<Entity>NotFound` if missing. No validation and no role check.
`WhyGenesys` has an extra approval flag `Is_Approved` (mandatory Boolean) next to `Is_Active` and a status (Draft, Production, Deprecated); `OpportunityId` (Salesforce Opportunity FK) and `AccountId`. `WhyGenesysCallout.Icon` is **mandatory Binary Data** (an image per callout, in the same entity) and `Statement` Text(128). `WhyGenesysCapability.WhyGenesysId` is Delete (cascade); `WhyGenesysCallout` and `WhyGenesysChallenge` are Protect. `WhyGenesysCapability_ToggleActive` takes `WhyGenesysCapabilityID` (capital D, naming drift).
