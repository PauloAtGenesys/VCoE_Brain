# CVP_ConnectedInsights_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Connected Insights ([../02-apps/cvp-core-connected-insights.md](../02-apps/cvp-core-connected-insights.md)). Service module. Last entity change (Dev): 2026-01-30T00:59:05.
Purpose: **Packages** (a curated set of content items shared with a customer) and **Themes** (success themes grouping stories, quotes, videos, landmines, enhanced wires and WhyGenesys items) for the Connected Insights portal.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### Package (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(512) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### PackageContent (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| PackageId | Package Identifier | Yes | Delete |
| PackageContentTypeId | PackageContentType Identifier | Yes | Protect |
| CustomerStoryId | CustomerStory Identifier |  | Protect |
| WhyGenesyId | WhyGenesys Identifier |  | Protect |
| IntelBattleCardId | IntelBattleCard Identifier |  | Protect |
| IntelArgumentPairId | IntelLandmine Identifier |  | Protect |
| EnhancedWireId | EnhancedWire Identifier |  | Protect |
| CustomerQuoteId | CustomerQuote Identifier |  | Protect |
| BusinessUseCaseId | BusinessUseCase Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_BusinessUseCaseId, AutoIndex_PackageId, AutoIndex_IntelBattleCardId, AutoIndex_WhyGenesyId, AutoIndex_UpdatedBy, AutoIndex_CustomerStoryId, AutoIndex_CustomerQuoteId, AutoIndex_PackageContentType, AutoIndex_EnhancedWireId, AutoIndex_IntelArgumentPairI, AutoIndex_CreatedBy

### PackageContentType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### Theme (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(512) |  |  |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### ThemeCustomerQuote (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier | Yes | Protect |
| CustomerQuoteId | CustomerQuote Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CustomerQuoteId, AutoIndex_CreatedBy, AutoIndex_ThemeId

### ThemeCustomerStory (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier | Yes | Protect |
| CustomerStoryId | CustomerStory Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_ThemeId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_CustomerStoryId

### ThemeCustomerVideo (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier | Yes | Protect |
| CustomerVideoId | CustomerVideo Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CustomerVideoId, AutoIndex_ThemeId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### ThemeEnhancedWire (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier |  | Protect |
| EnhancedWireId | EnhancedWire Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_ThemeId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_EnhancedWireId

### ThemeLandmine (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier | Yes | Protect |
| LandmineId | IntelLandmine Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_LandmineId, AutoIndex_CreatedBy, AutoIndex_ThemeId, AutoIndex_UpdatedBy

### ThemeWhyGenesys (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ThemeId | Theme Identifier | Yes | Protect |
| WhyGenesysId | WhyGenesys Identifier |  | Protect |
| CreatedBy | User Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_ThemeId, AutoIndex_WhyGenesysId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### ViewAccess (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  PackageContent }o--|| Package : "PackageId"
  PackageContent }o--|| PackageContentType : "PackageContentTypeId"
  PackageContent }o--o| CustomerStory : "CustomerStoryId"
  PackageContent }o--o| WhyGenesys : "WhyGenesyId"
  PackageContent }o--o| IntelBattleCard : "IntelBattleCardId"
  PackageContent }o--o| IntelLandmine : "IntelArgumentPairId"
  PackageContent }o--o| EnhancedWire : "EnhancedWireId"
  PackageContent }o--o| CustomerQuote : "CustomerQuoteId"
  PackageContent }o--o| BusinessUseCase : "BusinessUseCaseId"
  ThemeCustomerQuote }o--|| Theme : "ThemeId"
  ThemeCustomerQuote }o--o| CustomerQuote : "CustomerQuoteId"
  ThemeCustomerStory }o--|| Theme : "ThemeId"
  ThemeCustomerStory }o--o| CustomerStory : "CustomerStoryId"
  ThemeCustomerVideo }o--|| Theme : "ThemeId"
  ThemeCustomerVideo }o--o| CustomerVideo : "CustomerVideoId"
  ThemeEnhancedWire }o--o| Theme : "ThemeId"
  ThemeEnhancedWire }o--o| EnhancedWire : "EnhancedWireId"
  ThemeLandmine }o--|| Theme : "ThemeId"
  ThemeLandmine }o--o| IntelLandmine : "LandmineId"
  ThemeWhyGenesys }o--|| Theme : "ThemeId"
  ThemeWhyGenesys }o--o| WhyGenesys : "WhyGenesysId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| PackageContentType | BattleCard, BusinessUseCase, CustomerQuote, CustomerStory, CustomerVideo, Landmine, OpportunityWire, WhyGenesys |
| ViewAccess | External, GenesysInternal |

## Logic
Template CRUD in every `_CS` wrapper: `<Entity>_CreateOrUpdate` (on create stamps CreatedBy/CreatedOn and UpdatedBy/UpdatedOn from `GetUserId()`/`CurrDateTime()`; on update stamps only UpdatedBy/UpdatedOn), `<Entity>_ToggleActive` (flips Is_Active), `<Entity>_Delete` (hard delete, raises `<Entity>NotFound` if missing). No validation and no role check in any wrapper.
Specific actions: `PackageContentTypeAttach(PackageId, PackageContentId, PackageContentTypeId, 7 optional content Ids)`: looks up the PackageContent by PackageId + Id; if none, creates one with Is_Active = True and the given FKs (one FK per content type, the others stay null); `PackageContentTypeDetach(PackageContentId)`: **soft detach**: sets Is_Active = False. `PackageContent.PackageId` is the only FK with delete rule **Delete** (a package deletion cascades to its content). `PackageContentType` static lists which kind of item a row points to (BattleCard, BusinessUseCase, CustomerQuote, CustomerStory, CustomerVideo, Landmine, OpportunityWire, WhyGenesys). Note: the FK `WhyGenesyId` (typo, one s missing) and `IntelArgumentPairId` (old name of landmine); there is **no FK column for CustomerVideo and no one for OpportunityWire** although both exist as content types *(inferred: a video is probably stored through its own column elsewhere, or not supported yet)*.
Structures: `ContentType` (10 Booleans, one per content kind incl. AIShowcase), `FilterListBoxStructure(Id, Name, isActive)`, `PackageDetails(PackageId)`. `ViewAccess` static (External, GenesysInternal) has no FK in the module *(inferred: used by consumers)*.
