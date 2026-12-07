# CVP Core Knowledge

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 3 modules: 2 **Service**, 1 **Reactive library of blocks** (`_CW`, no screens). Data model: [../01-data-model/CVP_Knowledge_CS.md](../01-data-model/CVP_Knowledge_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Knowledge Hub: learning assets (videos, documents, Genie learning), organised in sets, tracks and tags, with per-user activation tracking and favourites; exposes REST for external authoring and reusable blocks to embed the hub in apps.

## 1. Purpose
Content library used by sellers to learn how to use the CVP tools. An **Asset** is one piece of content (URL, cover image, type, category, level, exposure, status, likes). Assets are grouped in **Sets**, sets in **Tracks**; a track is offered to a Value Proposition exercise type (link table `ExerciseTypeKnowledgeTrack`, owned by Value Proposition) and **Tags** link assets to places in the UI (tag key + location + screenshot) so that a screen can show "help" for the current context. User consumption is recorded in `KnowledgeActivation` (count and completed flag).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_Knowledge_CS | Service (Core) | 10 server entities (KnowledgeActivation, KnowledgeAsset, KnowledgeAssetFavorite, KnowledgeAssetVersion, KnowledgeSet, KnowledgeSetAsset, KnowledgeSetTrack, KnowledgeTag, KnowledgeTagAsset, KnowledgeTrack) + 8 static (AssetCategory, AssetExposure, AssetLevel, AssetStatus, AssetType, SetStatus, TagStatus, TrackStatus) | Entities, CRUD wrappers (about 29), `*_SetStatus` actions |
| CVP_Knowledge_BL | Service (Core) | none; **8 exposed REST services** | Link behaviour (Set/Asset, Set/Track, Tag/Asset), ordering, activation logging, `*NewOrUpdate` (private) and the REST facade |
| CVP_Knowledge_CW | Reactive (`kind` CrossDevice, mobile-flow style `KnowledgeBlocks`) | 6 blocks, no screens, no entities | UI blocks: KnowledgeTrack, KnowledgeSet, KnowledgeIcon, KnowledgeAssetVideo, KnowledgeAssetGenie, ContentForValuePropositionType (private) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Knowledge Asset | Title 128, Description 2048, URL 512, Cover (binary), Key 16; type (Audio, Document, GenieDocument, GenieLearning, Presentation, Video, Website), category (BestPractice, Context, GettingStarted, MoveTheNeedle, StrategicStorytelling, Tasks, Walkthrough), level (Basic, Intermediate, Advanced), exposure (ExternalAllowed, InternalOnly, Public), status (Draft, Active, Inactive, Deprecated) | KnowledgeAsset |
| Version | Version label (10) and notes of an asset | KnowledgeAssetVersion |
| Set / Track | Ordered collections (Order is Text 10) of assets / sets | KnowledgeSet(Asset), KnowledgeTrack, KnowledgeSetTrack |
| Tag | Key, Location (256) and Screenshot binary: a UI context where help applies; links assets (`KnowledgeTagAsset`) | KnowledgeTag |
| Activation | One row per (asset, user, version): `Count` of views, `HasCompleted` | KnowledgeActivation |
| Favorite | (asset, user) | KnowledgeAssetFavorite |
| Genie | Genesys learning platform ("Genie" documents/learning) opened in a new tab | KnowledgeAssetGenie |

## 4. Business rules found in logic
- `KnowledgeAssetActivation_LogActivity(UserId, AssetId, HasCompleted)`: finds the activation of (asset, user); creates with `Count = 1` or increments `Count` and overwrites `HasCompleted`. **The asset version FK is mandatory in the entity, but this action never sets it** (a create through this action would fail with a mandatory-FK error unless the entity default is accepted *(unverified: version FK default is NullIdentifier)*).
- `KnowledgeAssetActivation_CompletionByUser(UserId, AssetId)`: sets `HasCompleted = True` if a record exists; silently nothing otherwise.
- `KnowledgeSetAttachAsset / AttachTrack / Tag.AttachAsset`: look up the link, create, or reactivate (`IsActive = True`). `...UpdateOrder`: sets the Order text of the link. `...CanDetach*` are always True; `...DetachFrom*` therefore always hard-delete (soft-delete branch is dead).
- `KnowledgeAsset/Set/Tag/Track_SetStatus`: change status; `ToggleActive` toggles Active/Inactive.
- Aggregate rules in the CW: `KnowledgeSet` shows only assets of type **Video, GenieDocument or GenieLearning** (max 50) ordered by link Order; `KnowledgeTrack` loads tags by key (join tag > tag asset > asset > set asset > set, max 50) and tracks by ExerciseType (`ExerciseTypeKnowledgeTrack`, max 50). `KnowledgeAssetVideo` renders an `iframe` with the asset URL; `KnowledgeAssetGenie` opens the URL with `window.open`.
- **REST (exposed by `CVP_Knowledge_BL`, base `/rest/<Service>`, all methods POST or PUT):** KnowledgeActionREST (CompletionByUser, LogActivity), KnowledgeAssetREST (New POST, Update PUT), KnowledgeSetREST (New, Update), KnowledgeSetAssetREST (UpdateOrder, AttachAsset, DetachFromAsset), KnowledgeSetTrackREST (AttachTrack, DetachFromTrack, UpdateOrder), KnowledgeTagREST (New, Update), KnowledgeTagAssetREST (AttachAsset, DetachFromAsset), KnowledgeTrackREST (New, Update): 18 methods (`New` and `Update` both call `Knowledge<X>NewOrUpdate`, a private action calling the `_CS` wrapper). Authentication setting not visible with `oml` (Service Studio only; platform default is None, a gateway is assumed *(unverified)*).

## 5. Roles, integrations, settings
No roles. No timers. No consumed REST/SOAP. No Advanced SQL. Site properties in `_CW`: `TenantId`, `TenantName` only. Client variables in `_CW`: `LastURL`, `Username`. The BL module references the external `Users` module (strong, 1 element).

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer (CW) | CVP_ValueProposition_CS | CVP Core Value Proposition | weak (5): ExerciseType, ExerciseSession, ExerciseTypeKnowledgeTrack, statuses |
| Producer (CW) | CVP_Salesforce_CS, CVP_System_CS | Core Salesforce / System | weak (Account etc.) |
| Producer (CW) | CVP_VF_Relationships_CS | Core Value Framework | weak (1) |
| Producer (CW) | GenesysGlobalWeb_TH, OutSystemsUI | theme / external | strong |
| Producer (BL) | Users | external | strong |
| Consumer | CVP_Backoffice_Knowledge_CW, CVP_Backoffice, CVP_Backoffice_ValueProposition_CW | CVP App Backoffice | `_CS` weak (18, 4, 4): authoring UI |
| Consumer | CVP_ValueProposition_CS | Core Value Proposition | weak (6); **it also produces to this app's CW**, so `CVP_Knowledge_CW -> CVP_ValueProposition_CS -> CVP_Knowledge_CS` is a chain (not a cycle: CW and CS are different modules) |
| Consumer | CVP_VF_Relationships_BL / _CS | Core Value Framework | weak (3, 2) |
| Consumer | AIResourceAssessment, ConnectedInsights, EmissionsEvaluator, UseCaseValueProposition, IBDSurveyTaker | various Reactive apps | `_CW` strong blocks (7 each; 1 for IBD) |
`oml architecture` reports no cycle involving this app.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | 18 REST methods that create/update content, attach/detach and log user activity, with no roles and no input validation, no visible authentication; `LogActivity` accepts a `UserId` from the caller (impersonation: any caller can log or complete activity for any user, IDOR) | §6 exposed APIs and IDOR | Derive the user from the authenticated context; require API authentication (OnAuthentication or gateway) and a role for authoring methods |
| BLOCKER | No server-side authorisation on any `_CS`/`_BL` write action | §6 | Add an editor role check in wrappers |
| MAJOR | Exposed REST has no versioning (`/rest/KnowledgeAssetREST`, no `/v1/`) and `_API` logic lives in a `_BL` module (REST in a business-logic module) | §7 `_API` separation | Move to a `CVP_Knowledge_API` and version it |
| MAJOR | `_CW` Core module contains UI blocks and 8 pattern aggregates with `max 50` on single-record lookups (e.g. `GetKnowledgeAssetById max 50`), inline styles (`padding`, `margin`) and a raw `iframe` from a DB URL (XSS/clickjacking surface; whitelist missing) | §4 UI | Use theme classes, max 1, validate host of URL |
| MAJOR | Activation `LogActivity` ignores the mandatory `KnowledgeAssetVersionId` and is not idempotent under concurrency (read, then insert/increment) | Data integrity | Set version, add unique index (AssetId, UserId) |
| MINOR | `KnowledgeAsset.Cover` / `KnowledgeTag.Screenshot` binary data in the main entities, loaded by every query | §3 | Move to 1:1 entities |
| MINOR | `Order` stored as Text(10) (sort order string) in 3 link entities | Lexicographic order bugs ("10" < "2") | Integer |
| MINOR | Misspelled `KnowledgeFavortie_CreateOrUpdate`; `KnowledgeSet_Delete(ContentSetId)` parameter legacy name; `IsActive` vs `Is_Active` mix | Naming | Rename (public API: plan) |
| MINOR | `CanDetach*` always True (dead soft-delete branches) | Unimplemented rule | Implement or remove |
| MINOR | Optional `CreatedOn`/`UpdatedOn` on all Knowledge entities | Audit data may be empty | Make mandatory |
| INFO | 11 BL public actions without consumer in the input set (e.g. `KnowledgeSetAttachAsset`...): used only via REST *(expected)* | n/a | none |

## 8. Open questions
1. Who calls the REST services (a Genie/authoring tool, a Power Automate flow) and how are they authenticated?
2. Is there a unique business key rule on `Key` (Asset, Set, Tag, Track)?
3. How does the UI set the version FK of an activation?
4. Is `CVP_Knowledge_CW`'s `kind` CrossDevice a leftover from Mobile?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_CS/_BL/_CW` | CVP_Knowledge_CS/BL/CW | 3/3 | Matches Wave 2a |
| Status lifecycle | Static `<Entity>Status` with Draft, Active, Inactive, Deprecated; `<Entity>_SetStatus` action | KnowledgeSet_SetStatus | 4/4 content entities | New (also in Competitive Intel: Draft/Review/Production/Deprecated) |
| Audit | CreatedBy/On, UpdatedBy/On (optional dates) | KnowledgeAsset | 10/10 | Partly matches Wave 2a (no Is_Active; optional dates) |
| Link boolean | `IsActive` (no underscore) on links vs `Is_Active` elsewhere | KnowledgeSetAsset.IsActive | 3/3 links | Inconsistency |
| REST in BL | REST services exposed from `_BL`, one service per entity, methods `New` (POST) / `Update` (PUT) | KnowledgeAssetREST | 8/8 services | New |
| Blocks flow | UI blocks in one flow `KnowledgeBlocks`, events `Exit`, `AssetOnClick`, `KnowledgeHubPopup` | KnowledgeTrack | 6/6 blocks | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Knowledge Hub | In-app library of learning content | KnowledgeIcon block ("Knowledge Hub") |
| Asset / Set / Track | Content item; ordered group of assets; ordered group of sets offered to an exercise type | CVP_Knowledge_CS |
| Genie | Genesys learning content type (GenieDocument, GenieLearning) opened externally | KnowledgeAssetType, KnowledgeAssetGenie |
| Tag (knowledge) | Key that links a UI location to assets | KnowledgeTag |
| Activation | A user's consumption record of an asset | KnowledgeActivation |
