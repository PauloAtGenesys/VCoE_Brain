# CVP_Knowledge_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Knowledge ([../02-apps/cvp-core-knowledge.md](../02-apps/cvp-core-knowledge.md)). Service module. Last entity change (Dev): 2026-02-13T18:06:10.
Purpose: the **Knowledge Hub** content model: learning assets (video, document, presentation, Genie learning), grouped in Sets, Sets grouped in Tracks, Tags to find assets from screens, per-user activation (consumption) and favourites.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### KnowledgeActivation (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeAssetId | KnowledgeAsset Identifier | Yes | Protect |
| KnowledgeAssetVersionId | KnowledgeAssetVersion Identifier | Yes | Protect |
| UserId | User Identifier | Yes | Protect |
| HasCompleted | Boolean | Yes |  |
| Count | Integer | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_KnowledgeAssetId, AutoIndex_UserId, AutoIndex_UpdatedBy, AutoIndex_KnowledgeAssetVers

### KnowledgeAsset (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Key | Text(16) | Yes |  |
| Title | Text(128) | Yes |  |
| Description | Text(2048) | Yes |  |
| Cover | Binary Data | Yes |  |
| URL | Text(512) | Yes |  |
| Likes | Long Integer |  |  |
| AssetTypeId | KnowledgeAssetType Identifier | Yes | Protect |
| AssetCategoryId | KnowledgeAssetCategory Identifier | Yes | Protect |
| AssetExposureId | KnowledgeAssetExposure Identifier | Yes | Protect |
| AssetLevelId | KnowledgeAssetLevel Identifier | Yes | Protect |
| AssetStatusId | KnowledgeAssetStatus Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_AssetStatusId, AutoIndex_CreatedBy, AutoIndex_AssetTypeId, AutoIndex_UpdatedBy, AutoIndex_AssetExposureId, AutoIndex_AssetCategoryId, AutoIndex_AssetLevelId

### KnowledgeAssetCategory (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeAssetExposure (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeAssetFavorite (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeAssetId | KnowledgeAsset Identifier | Yes | Protect |
| UserId | User Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_KnowledgeAssetId, AutoIndex_UserId

### KnowledgeAssetLevel (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeAssetStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeAssetType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeAssetVersion (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeAssetId | KnowledgeAsset Identifier | Yes | Protect |
| Version | Text(10) | Yes |  |
| VersionNotes | Text(1024) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_KnowledgeAssetId, AutoIndex_UpdatedBy

### KnowledgeSet (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Key | Text(16) | Yes |  |
| Title | Text(128) | Yes |  |
| Description | Text(2048) | Yes |  |
| SetStatusId | KnowledgeSetStatus Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_SetStatusId

### KnowledgeSetAsset (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeAssetId | KnowledgeAsset Identifier | Yes | Protect |
| KnowledgeSetId | KnowledgeSet Identifier | Yes | Protect |
| Order | Text(10) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
| IsActive | Boolean | Yes |  |
Indexes: AutoIndex_KnowledgeAssetId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_KnowledgeSetId

### KnowledgeSetStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeSetTrack (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeTrackId | KnowledgeTrack Identifier | Yes | Protect |
| KnowledgeSetId | KnowledgeSet Identifier | Yes | Protect |
| Order | Text(10) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
| IsActive | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_KnowledgeTrackId, AutoIndex_KnowledgeSetId

### KnowledgeTag (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Key | Text(16) | Yes |  |
| Title | Text(128) | Yes |  |
| Description | Text(2048) | Yes |  |
| Location | Text(256) |  |  |
| Screenshot | Binary Data |  |  |
| TagStatusId | KnowledgeTagStatus Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_TagStatusId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### KnowledgeTagAsset (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| KnowledgeAssetId | KnowledgeAsset Identifier | Yes | Protect |
| KnowledgeTagId | KnowledgeTag Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
| IsActive | Boolean | Yes |  |
Indexes: AutoIndex_KnowledgeTagId, AutoIndex_CreatedBy, AutoIndex_KnowledgeAssetId, AutoIndex_UpdatedBy

### KnowledgeTagStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### KnowledgeTrack (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Key | Text(16) | Yes |  |
| Title | Text(128) | Yes |  |
| Description | Text(2048) | Yes |  |
| TrackStatusId | KnowledgeTrackStatus Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time |  |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time |  |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_TrackStatusId, AutoIndex_CreatedBy

### KnowledgeTrackStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  KnowledgeActivation }o--|| KnowledgeAsset : "KnowledgeAssetId"
  KnowledgeActivation }o--|| KnowledgeAssetVersion : "KnowledgeAssetVersionId"
  KnowledgeAsset }o--|| KnowledgeAssetType : "AssetTypeId"
  KnowledgeAsset }o--|| KnowledgeAssetCategory : "AssetCategoryId"
  KnowledgeAsset }o--|| KnowledgeAssetExposure : "AssetExposureId"
  KnowledgeAsset }o--|| KnowledgeAssetLevel : "AssetLevelId"
  KnowledgeAsset }o--|| KnowledgeAssetStatus : "AssetStatusId"
  KnowledgeAssetFavorite }o--|| KnowledgeAsset : "KnowledgeAssetId"
  KnowledgeAssetVersion }o--|| KnowledgeAsset : "KnowledgeAssetId"
  KnowledgeSet }o--o| KnowledgeSetStatus : "SetStatusId"
  KnowledgeSetAsset }o--|| KnowledgeAsset : "KnowledgeAssetId"
  KnowledgeSetAsset }o--|| KnowledgeSet : "KnowledgeSetId"
  KnowledgeSetTrack }o--|| KnowledgeTrack : "KnowledgeTrackId"
  KnowledgeSetTrack }o--|| KnowledgeSet : "KnowledgeSetId"
  KnowledgeTag }o--o| KnowledgeTagStatus : "TagStatusId"
  KnowledgeTagAsset }o--|| KnowledgeAsset : "KnowledgeAssetId"
  KnowledgeTagAsset }o--|| KnowledgeTag : "KnowledgeTagId"
  KnowledgeTrack }o--o| KnowledgeTrackStatus : "TrackStatusId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| KnowledgeAssetCategory | BestPractice, Context, GettingStarted, MoveTheNeedle, StrategicStorytelling, Tasks, Walkthrough |
| KnowledgeAssetExposure | ExternalAllowed, InternalOnly, Public |
| KnowledgeAssetLevel | Advanced, Basic, Intermediate |
| KnowledgeAssetStatus | Active, Deprecated, Draft, Inactive |
| KnowledgeAssetType | Audio, Document, GenieDocument, GenieLearning, Presentation, Video, Website |
| KnowledgeSetStatus | Active, Deprecated, Draft, Inactive |
| KnowledgeTagStatus | Active, Deprecated, Draft, Inactive |
| KnowledgeTrackStatus | Active, Deprecated, Draft, Inactive |

## Logic
Template CRUD: `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn on create and UpdatedBy/UpdatedOn on every save from `GetUserId()`/`CurrDateTime()`; `_Delete` raises `<Entity>NotFound` if missing (user exceptions KnowledgeAssetNotFound, KnowledgeSetNotFound, KnowledgeTagNotFound, KnowledgeTrackNotFound). No validation, no role check. Note: the wrapper for favourites is misspelled `KnowledgeFavortie_CreateOrUpdate`.
Specific actions: `KnowledgeAsset_SetStatus`, `KnowledgeSet_SetStatus`, `KnowledgeTag_SetStatus`, `KnowledgeTrack_SetStatus`: read the record, set the status FK, save; raise the `...NotFound` exception otherwise. Status lifecycle (static, identical for Asset, Set, Tag, Track): Draft, Active, Inactive, Deprecated (no transition rule enforced).
`KnowledgeAsset_ToggleActive` (and the equivalents for Set/Tag/Track) toggles the status Active <-> Inactive instead of a flag. Differences from the template: the Knowledge entities have **no `Is_Active`** (status is used instead); link entities `KnowledgeSetAsset`, `KnowledgeSetTrack`, `KnowledgeTagAsset` use `IsActive` (no underscore) and `Order` as **Text(10)**; `CreatedOn`/`UpdatedOn` are **optional** here; `KnowledgeAsset.Cover` (Binary Data, mandatory) lives in the same entity as the asset (not split in a 1:1 entity). `Key` (Text 16) is the business key of Asset, Set, Tag, Track *(no unique index found among the auto indexes; unverified)*.
Private structure `KnowledgeStruct(AssetKey)`. The module also references `ExerciseType` (CVP_ValueProposition_CS) via `ExerciseTypeKnowledgeTrack` (anonymous record in the CW only; the table is owned by Value Proposition).
