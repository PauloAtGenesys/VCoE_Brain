# CVP_CustomerStory_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Customer Advocacy ([../02-apps/cvp-core-customer-advocacy.md](../02-apps/cvp-core-customer-advocacy.md)). Service module. Last entity change (Dev): 2026-08-03T05:43:41.
Purpose: the **Customer Story** library (case studies of Genesys customers) with its callouts, challenges, quotes, partners, competitors, capabilities, use cases, videos and support resources.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CustomerStory (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CommonAccountName | Text(50) |  |  |
| AccountId | Account Identifier |  | Protect |
| StoryPostId | Integer |  |  |
| StoryTitle | Text(512) | Yes |  |
| StoryShortTitle | Text(128) |  |  |
| StoryDescription | Text(2048) | Yes |  |
| CaseStudyURL | Text(256) |  |  |
| IsGlobal | Boolean | Yes |  |
| IsNew | Boolean |  |  |
| isKeyStory | Boolean |  |  |
| OperationSize | Integer |  |  |
| CustomerStoryStatusId | CustomerStoryStatus Identifier | Yes | Protect |
| OfferId | Offer Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_AccountId, AutoIndex_UpdatedBy, AutoIndex_OfferId, AutoIndex_CreatedBy, AutoIndex_CustomerStoryStatu

### CustomerStoryBusinessUseCase (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| BusinessUseCaseId | BusinessUseCase Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_BusinessUseCaseId, AutoIndex_UpdatedBy, AutoIndex_CustomerStoryId

### CustomerStoryCallout (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| CalloutHeadline | Text(128) |  |  |
| CalloutDescription | Text(256) |  |  |
| Order | Text(10) |  |  |
| ShowInEOP | Boolean |  |  |
| CapabilityId | Capability Identifier |  | Delete |
| PerformanceMetricId | PerformanceMetric Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CapabilityId, AutoIndex_UpdatedBy, AutoIndex_CustomerStoryId, AutoIndex_CreatedBy, AutoIndex_PerformanceMetricI

### CustomerStoryCapability (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| CapabilityId | Capability Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_CustomerStoryId, AutoIndex_CapabilityId, AutoIndex_UpdatedBy

### CustomerStoryChallenge (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Description | Text(256) |  |  |
| ShouldShow | Boolean | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CustomerStoryId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### CustomerStoryCompetitor (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Protect |
| CompetitorId | Competitor Identifier | Yes | Protect |
| IsPrimary | Boolean | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_CompetitorId, AutoIndex_UpdatedBy, AutoIndex_CustomerStoryId

### CustomerStoryCustomerQuote (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Protect |
| CustomerQuoteId | CustomerQuote Identifier | Yes | Protect |
| IsPrimary | Boolean | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_CustomerStoryId, AutoIndex_CustomerQuoteId, AutoIndex_UpdatedBy

### CustomerStoryPartner (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| PartnerId | Partner Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CustomerStoryId, AutoIndex_UpdatedBy, AutoIndex_PartnerId, AutoIndex_CreatedBy

### CustomerStoryQuote (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| IndividualName | Text(64) | Yes |  |
| IndividualPosition | Text(128) |  |  |
| IndividualPhoto | Binary Data |  |  |
| Quote | Text(1024) |  |  |
| IsPrimary | Boolean | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
| IsPhotoLoaded | Boolean |  |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CustomerStoryId, AutoIndex_CreatedBy

### CustomerStoryRelated (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| AnchorCustomerStoryPostId | Integer | Yes |  |
| RelatedCustomerStoryPostId | Integer | Yes |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### CustomerStoryResource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LinkDescription | Text(512) |  |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Protect |
| SupportResourceId | SupportResource Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_SupportResourceId, AutoIndex_CreatedBy, AutoIndex_CustomerStoryId, AutoIndex_UpdatedBy

### CustomerStoryStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CustomerStoryUseCase (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| FunctionalUseCaseId | FunctionalUseCase Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_FunctionalUseCaseI, AutoIndex_CustomerStoryId

### CustomerStoryVideo (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LinkDescription | Text(512) |  |  |
| CustomerStoryId | CustomerStory Identifier | Yes | Delete |
| CustomerVideoId | CustomerVideo Identifier | Yes | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CustomerStoryId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_CustomerVideoId

### SupportResource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(512) |  |  |
| SupportResourceTypeId | SupportResourceType Identifier | Yes | Protect |
| URL | Text(256) | Yes |  |
| IsNew | Boolean |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_SupportResourceTyp

### SupportResourceType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  CustomerStory }o--o| Account : "AccountId"
  CustomerStory }o--|| CustomerStoryStatus : "CustomerStoryStatusId"
  CustomerStory }o--o| Offer : "OfferId"
  CustomerStoryBusinessUseCase }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryBusinessUseCase }o--|| BusinessUseCase : "BusinessUseCaseId"
  CustomerStoryCallout }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryCallout }o--o| Capability : "CapabilityId"
  CustomerStoryCallout }o--o| PerformanceMetric : "PerformanceMetricId"
  CustomerStoryCapability }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryCapability }o--|| Capability : "CapabilityId"
  CustomerStoryChallenge }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryCompetitor }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryCompetitor }o--|| Competitor : "CompetitorId"
  CustomerStoryCustomerQuote }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryCustomerQuote }o--|| CustomerQuote : "CustomerQuoteId"
  CustomerStoryPartner }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryPartner }o--|| Partner : "PartnerId"
  CustomerStoryQuote }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryResource }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryResource }o--|| SupportResource : "SupportResourceId"
  CustomerStoryUseCase }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryUseCase }o--|| FunctionalUseCase : "FunctionalUseCaseId"
  CustomerStoryVideo }o--|| CustomerStory : "CustomerStoryId"
  CustomerStoryVideo }o--|| CustomerVideo : "CustomerVideoId"
  SupportResource }o--|| SupportResourceType : "SupportResourceTypeId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| CustomerStoryStatus | Anonymized, AnonymizedAIShowcase, ApprovedAIShowcase, Deprecated, Draft, Production |
| SupportResourceType | CVPTool, CustomerStory, Document, External, InternalResource, Video |

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()` / `CurrDateTime()`; `_ToggleActive` flips `Is_Active`; `_Delete` is a hard delete and raises `<Entity>NotFound` if missing. No validation and no role check.
Specific actions: `CustomerStoryCompetitor_TogglePrimary`, `CustomerStoryCustomerQuote_TogglePrimary`, `CustomerStoryQuote_TogglePrimary` flip `IsPrimary` (they do **not** clear the other primary rows; the BL has `...PrimaryCleanUp` for that). Wrappers exist for every child entity except `CustomerStoryBusinessUseCase` (no wrapper, no consumer in the Dev set).
Delete rules: the children `CustomerStoryBusinessUseCase`, `Callout`, `Capability`, `Challenge`, `Partner`, `Quote`, `UseCase`, `Video` use **Delete** on `CustomerStoryId` (deleting a story cascades); the link entities to shared master data (`CustomerStoryCompetitor`, `CustomerStoryCustomerQuote`, `CustomerStoryResource`) use Protect. `CustomerStoryCallout.CapabilityId` is also Delete (deleting a capability deletes the callout).
Notes: `StoryPostId`, `AnchorCustomerStoryPostId`, `RelatedCustomerStoryPostId` are Integer identifiers of an **external post** (inferred: the public customer-story website) with no FK; `CustomerStoryRelated` links two posts, not two stories. `CustomerStory` carries `AccountId` (Salesforce Account FK), `CommonAccountName` (free text, used for anonymised stories), `IsGlobal`, `IsNew`, `isKeyStory` (lower-case i), `OperationSize`, status (Anonymized, AnonymizedAIShowcase, ApprovedAIShowcase, Deprecated, Draft, Production) and `OfferId`. `CustomerStoryQuote.IndividualPhoto` (Binary Data) is stored in the same entity as the quote (`IsPhotoLoaded` flag); `CustomerStoryCallout.ShowInEOP` flags callouts shown in the EOP content (Automation). `SupportResourceType` records (CVPTool, CustomerStory, Document, External, InternalResource, Video) duplicate `IntelProofResourceType` of Competitive Intel.
