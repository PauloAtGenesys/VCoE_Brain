# CVP_CustomerQuote_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Customer Advocacy ([../02-apps/cvp-core-customer-advocacy.md](../02-apps/cvp-core-customer-advocacy.md)). Service module. Last entity change (Dev): 2025-10-28T13:32:09.
Purpose: standalone **customer quotes** (person, position, optional photo, quote text, type) linked to Value Framework capabilities.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CustomerQuote (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| AccountId | Account Identifier |  | Protect |
| IndividualName | Text(64) | Yes |  |
| IndividualPosition | Text(128) |  |  |
| IndividualPhoto | Binary Data |  |  |
| Quote | Text(1024) |  |  |
| QuoteTypeId | CustomerQuoteType Identifier |  | Protect |
| IsKey | Boolean | Yes |  |
| IsPhotoLoaded | Boolean |  |  |
| isToShowLogo | Boolean |  |  |
| QuoteDate | Date | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_QuoteTypeId, AutoIndex_AccountId, AutoIndex_UpdatedBy

### CustomerQuoteCapability (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerQuoteId | CustomerQuote Identifier | Yes | Protect |
| CapabilityId | Capability Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_CustomerQuoteId, AutoIndex_CapabilityId, AutoIndex_UpdatedBy

### CustomerQuoteType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  CustomerQuote }o--o| Account : "AccountId"
  CustomerQuote }o--o| CustomerQuoteType : "QuoteTypeId"
  CustomerQuoteCapability }o--|| CustomerQuote : "CustomerQuoteId"
  CustomerQuoteCapability }o--|| Capability : "CapabilityId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| CustomerQuoteType | CaseStudy, ClosedDeal, PeerReview, PressRelease |

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()` / `CurrDateTime()`; `_ToggleActive` flips `Is_Active`; `_Delete` is a hard delete and raises `<Entity>NotFound` if missing. No validation and no role check.
`CustomerQuote_TogglePrimary` flips **`IsKey`** (key quote) and raises `CustomerQuoteNotFound`. `CustomerQuote.QuoteTypeId` is nullable; types CaseStudy, ClosedDeal, PeerReview, PressRelease. `IndividualPhoto` (Binary Data) lives in the quote entity; `isToShowLogo` (lower-case i) and `IsPhotoLoaded` are flags. `QuoteDate` is a Date. The same shape also exists inside a story (`CustomerStoryQuote`): two quote models coexist, joined by `CustomerStoryCustomerQuote`.
