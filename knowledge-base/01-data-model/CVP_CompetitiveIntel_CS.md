# CVP_CompetitiveIntel_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Competitive Intel ([../02-apps/cvp-core-competitive-intel.md](../02-apps/cvp-core-competitive-intel.md)). Service module. Last entity change (Dev): 2026-01-23T22:05:31.
Purpose: competitive intelligence content for sellers: categorised **Landmines** (argument pairs: two statements, type Advantage/Defend/Disrupt), the competitors and proof resources attached to them, and **Battle Cards** that group landmines.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### IntelBattleCard (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(512) |  |  |
| IntelStatusId | IntelStatus Identifier | Yes | Protect |
| IsNew | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_IntelStatusId, AutoIndex_CreatedBy

### IntelBattleCardContent (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LinkDescription | Text(512) |  |  |
| IntelBattleCardId | IntelBattleCard Identifier | Yes | Protect |
| IntelArgumentPairId | IntelLandmine Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_IntelBattleCardId, AutoIndex_CreatedBy, AutoIndex_IntelArgumentPairI, AutoIndex_UpdatedBy

### IntelCategory (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(256) | Yes |  |
| Description | Text(512) |  |  |
| Order | Decimal(8) |  |  |
| CategoryTierId | IntelCategoryTier Identifier | Yes | Protect |
| ParentCategoryId | IntelCategory Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CategoryTierId, AutoIndex_CreatedBy, AutoIndex_ParentCategoryId, AutoIndex_UpdatedBy

### IntelCategoryTier (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |
| Level | Integer |  |  |

### IntelLandmine (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| ActionOneStatement | IntelStatement Identifier |  | Protect |
| ActionTwoStatement | IntelStatement Identifier |  | Protect |
| IntelCategoryId | IntelCategory Identifier | Yes | Protect |
| IntelTypeId | IntelType Identifier | Yes | Protect |
| IntelStatusId | IntelStatus Identifier |  | Protect |
| IsNew | Boolean | Yes |  |
| Order | Text(10) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_IntelStatusId, AutoIndex_ActionOneStatement, AutoIndex_ActionTwoStatement, AutoIndex_IntelCategoryId, AutoIndex_UpdatedBy, AutoIndex_IntelTypeId, AutoIndex_CreatedBy

### IntelLandMineBusinessUseCase (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| IntelLandmineId | IntelLandmine Identifier | Yes | Protect |
| BusinessUseCaseId | BusinessUseCase Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_IntelLandmineId, AutoIndex_BusinessUseCaseId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### IntelLandmineCompetitor (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| IntelLandmineStatementsId | IntelLandmine Identifier | Yes | Protect |
| CompetitorId | Competitor Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_CompetitorId, AutoIndex_IntelLandmineState

### IntelLandmineProofResource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LinkDescription | Text(512) |  |  |
| IntelLandmineId | IntelLandmine Identifier | Yes | Protect |
| IntelProofResourceId | IntelProofResource Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_IntelProofResource, AutoIndex_IntelLandmineId, AutoIndex_CreatedBy

### IntelProofResource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| Description | Text(512) |  |  |
| IntelProofResourceTypeId | IntelProofResourceType Identifier |  | Protect |
| URL | Text(256) | Yes |  |
| IsNew | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_IntelProofResource

### IntelProofResourceType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### IntelStatement (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Statement | Text(512) | Yes |  |
| Description | Text(1024) |  |  |
| IntelStatementTypeId | IntelStatementType Identifier | Yes | Protect |
| IntelStatusId | IntelStatus Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_IntelStatementType, AutoIndex_IntelStatusId

### IntelStatementType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### IntelStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### IntelType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  IntelBattleCard }o--|| IntelStatus : "IntelStatusId"
  IntelBattleCardContent }o--|| IntelBattleCard : "IntelBattleCardId"
  IntelBattleCardContent }o--|| IntelLandmine : "IntelArgumentPairId"
  IntelCategory }o--|| IntelCategoryTier : "CategoryTierId"
  IntelCategory }o--o| IntelCategory : "ParentCategoryId"
  IntelLandmine }o--o| IntelStatement : "ActionOneStatement"
  IntelLandmine }o--o| IntelStatement : "ActionTwoStatement"
  IntelLandmine }o--|| IntelCategory : "IntelCategoryId"
  IntelLandmine }o--|| IntelType : "IntelTypeId"
  IntelLandmine }o--o| IntelStatus : "IntelStatusId"
  IntelLandMineBusinessUseCase }o--|| IntelLandmine : "IntelLandmineId"
  IntelLandMineBusinessUseCase }o--|| BusinessUseCase : "BusinessUseCaseId"
  IntelLandmineCompetitor }o--|| IntelLandmine : "IntelLandmineStatementsId"
  IntelLandmineCompetitor }o--|| Competitor : "CompetitorId"
  IntelLandmineProofResource }o--|| IntelLandmine : "IntelLandmineId"
  IntelLandmineProofResource }o--|| IntelProofResource : "IntelProofResourceId"
  IntelProofResource }o--o| IntelProofResourceType : "IntelProofResourceTypeId"
  IntelStatement }o--|| IntelStatementType : "IntelStatementTypeId"
  IntelStatement }o--|| IntelStatus : "IntelStatusId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| IntelCategoryTier | TierOne(Level=1), TierThree(Level=3), TierTwo(Level=2) |
| IntelProofResourceType | CVPTool, CustomerStory, Document, External, InternalResource, Video |
| IntelStatementType | Advantage, WeAsk, WeAttack, WeCounter, WeDefend, WeExpand, WeHear, WeJustify, WeSay |
| IntelStatus | Deprecated, Draft, Production, Review |
| IntelType | Advantage, Defend, Disrupt |

## Logic
Template CRUD in every `_CS` wrapper: `<Entity>_CreateOrUpdate` (on create stamps CreatedBy/CreatedOn and UpdatedBy/UpdatedOn from `GetUserId()`/`CurrDateTime()`; on update stamps only UpdatedBy/UpdatedOn), `<Entity>_ToggleActive` (flips Is_Active), `<Entity>_Delete` (hard delete, raises `<Entity>NotFound` if missing). No validation and no role check in any wrapper.
Extra rules: `IntelLandmine_*` raises `IntelLandmineNotFound` (message text still says "IntelArgumentPair": the entity was renamed). Landmine attribute `ActionOneStatement` / `ActionTwoStatement` point to `IntelStatement` (the two halves of the argument pair); `IntelBattleCardContent.IntelArgumentPairId` is an FK to `IntelLandmine` (old name kept). `IntelCategory` is a self-referencing tree (ParentCategoryId) limited by `IntelCategoryTier` (TierOne/Two/Three, Level 1..3). Link entities `IntelLandmineCompetitor`, `IntelLandmineProofResource`, `IntelLandMineBusinessUseCase` (note capital M) have wrappers only for the first two (`IntelLandminetCompetitor_ToggleActive` has a typo). `IntelBattleCard.IsNew` / `IntelLandmine.IsNew` / `IntelProofResource.IsNew` flag new content (meaning of the flag: inferred, "new" badge in the UI).
