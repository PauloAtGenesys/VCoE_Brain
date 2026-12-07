# CVP Core Competitive Intel

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 2 modules, both **Service**. Data model: [../01-data-model/CVP_CompetitiveIntel_CS.md](../01-data-model/CVP_CompetitiveIntel_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Competitive intelligence content: landmines (argument pairs: Advantage / Defend / Disrupt) by category tree, with competitors, proof resources, use cases and battle cards; edited by `CVP_CompetitiveIntel`, read by Connected Insights, Automation and the PowerPoint service.

## 1. Purpose
Master data and light logic for the sales **competitive intel library**. A **Landmine** (renamed from "ArgumentPair") is a named pair of statements (`ActionOneStatement`, `ActionTwoStatement`, each an `IntelStatement` typed WeAsk / WeAttack / WeCounter / WeDefend / WeExpand / WeHear / WeJustify / WeSay / Advantage) in one category of a three-tier tree, of type Advantage / Defend / Disrupt, with a publication status (Draft, Review, Production, Deprecated). Landmines are linked to Salesforce competitors, proof resources (CVP tool, customer story, document, external, internal, video) and Value Framework business use cases. **Battle Cards** group landmines. No UI, no roles.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_CompetitiveIntel_CS | Service (Core) | 9 server entities (IntelBattleCard, IntelBattleCardContent, IntelCategory, IntelLandmine, IntelLandMineBusinessUseCase, IntelLandmineCompetitor, IntelLandmineProofResource, IntelProofResource, IntelStatement) + 5 static (IntelCategoryTier, IntelProofResourceType, IntelStatementType, IntelStatus, IntelType) | Entities and CRUD wrappers (25 public actions) |
| CVP_CompetitiveIntel_BL | Service (Core) | none | Category tree navigation and attach / can-detach / detach of landmine links (9 public actions) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Landmine | Argument pair in a category; type Advantage/Defend/Disrupt; Order is Text(10) | IntelLandmine |
| Statement | Sentence of a given statement type with status; reused as action 1 / action 2 | IntelStatement |
| Category | Tree (self FK ParentCategoryId) with tier TierOne/Two/Three (Level 1/2/3), Order Decimal(8) | IntelCategory |
| Proof resource | Evidence with URL (mandatory) and type | IntelProofResource, IntelLandmineProofResource (+ LinkDescription) |
| Competitor link | Landmine x Salesforce `Competitor` | IntelLandmineCompetitor |
| Battle card | Named set of landmines (`IntelBattleCardContent` with LinkDescription) | IntelBattleCard |
| Status | Draft, Review, Production, Deprecated | IntelStatus |
| IsNew | Flag on battle card, landmine, proof resource *(inferred: "new" badge)* | several |

## 4. Business rules found in logic
- **Wrapper template**: Create stamps CreatedBy/On and UpdatedBy/On with `GetUserId()` / `CurrDateTime()`; update stamps Updated*; `_ToggleActive` flips `Is_Active`; `_Delete` hard deletes and raises `<Entity>NotFound` if missing. No validation, no role check.
- `IntelCategory_GetStructure(IntelCategoryId) -> TierOne, TierTwo, TierThree`: walks up the tree by tier (TierOne returns itself; TierTwo returns itself and its parent; TierThree returns itself, parent and grand-parent) with 1 to 2 extra reads.
- `IntelCategory_GetParentScope`, `IntelCategory_GetTierLevel` (reads Level of the tier static record).
- `IntelLandmineAttachCompetitor / AttachProofResource(IntelLandmineId, X)`: look up the link; if missing, create it; if it exists, **reactivate** (`Is_Active = True`).
- `IntelLandminetDetachFromCompetitor / ...ProofResource`: if link exists, call `IntelLandmineCanDetach...` (**always True**, no rule implemented) then hard delete; else (never reached) soft deactivate. Names carry a typo ("Landminet").
- Landmine -> BusinessUseCase link (`IntelLandMineBusinessUseCase`) and battle card content have no BL; written by consumers directly *(inferred)*.
- No timers, REST, SOAP, Advanced SQL or processes in either module. Site properties: only platform `TenantId`, `TenantName`.

## 5. Roles and authorisation
No roles defined or checked. Authorisation is only in the consumer apps (`CVP_CompetitiveIntel`, Backoffice).

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_Salesforce_CS | CVP Core Salesforce | weak: Competitor |
| Producer | CVP_System_CS | CVP Core System | weak: SalesforceVertical |
| Producer | CVP_VF_BusinessUseCase_CS | CVP Core Value Framework | weak: BusinessUseCase, BusinessUseCaseType |
| Consumer | CVP_CompetitiveIntel | CVP App Competitive Intel (Reactive) | strong on BL (6) and CS (16) |
| Consumer | ConnectedInsights, CVP_ConnectedInsights_CW | Connected Insights (Reactive) | ConnectedInsights also strong on BL (1) |
| Consumer | CVP_ConnectedInsights_CS, CVP_ConnectedInsights_BL | CVP Core Connected Insights | weak, 8 and 1 elements (Package/Theme content) |
| Consumer | CVP_Automation_AnalysisInsights_BL, CVP_Automation_EOP_BL | CVP Core Automation | weak, 8 and 1 |
| Consumer | CVP_ExternalInterface | CVP Core REST | weak, 11 (exposes landmines through REST *(inferred)*) |
| Consumer | CVP_VF_Relationships_CS, CVP_VF_Relationships_BL | CVP Core Value Framework | weak, 3 and 1 |
| Consumer | CVP_Backoffice_ValueFramework_CW | CVP App Backoffice | weak, 3 |
| Consumer | CVP_CustomerAdvocacy, UseCaseValueProposition, ai_value_calculator, PowerpointGenerationService, DataExportTool, InsightsAutomationCheck, TokenAutomationCheck | various Reactive/Service | weak, 2 to 5 each |
Core-to-Core: `CompetitiveIntel_CS -> VF_BusinessUseCase_CS` (weak) and `VF_Relationships_CS -> CompetitiveIntel_CS` (weak). This is a chain, not a cycle, as long as `VF_BusinessUseCase_CS` never references `VF_Relationships_CS`. `oml architecture` (all Dev modules) reports no cycle involving this app.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no server-side authorisation in any wrapper or BL action (writes of competitive content, 34 public actions) | §6 | Add an editor role (e.g. CompetitiveIntelEditor) and check it in the wrappers |
| MAJOR | `IntelLandmineCanDetach*` always True; detach always hard-deletes, so the soft-delete branch is dead and history is lost | Rule not implemented | Implement or remove; decide one delete policy for links |
| MAJOR | Public data-handling surface is large: all 14 entities Public with Expose Read Only (static: Public), 25 wrappers public, 3 BL helpers and `IntelBattleCard*` wrappers have no consumer in the input set (`unused-public`) | Unneeded public API | Make unused actions private after confirming outside consumers |
| MINOR | Naming drift: Landmine vs ArgumentPair (`IntelArgumentPairId` FK, `IntelBattleCardContent.IntelArgumentPairId`, exception message), typos `IntelLandminetCompetitor_ToggleActive`, `IntelLandminetDetachFrom*`, `IntelLandMineBusinessUseCase`, FK `IntelLandmineStatementsId` points to IntelLandmine | Confusing names in a public API | Rename in a major version or add aliases |
| MINOR | AttachX sets fields on `GetLink.List.Current` when the list is empty (works because Current is a default record) | Fragile pattern | Use a local record variable |
| MINOR | 38 public elements without description | §2 | Add descriptions |
| MINOR | Hard delete wrappers for entities referenced by landmines and cards with Protect rules: errors surface as database exceptions | Poor UX | Pre-check usage, return business exception |
| INFO | Core-to-Core refs to `CVP_Salesforce_CS`, `CVP_System_CS`, `VF_BusinessUseCase_CS` are weak and one-directional | OK | none |

## 8. Open questions
1. Is `IsNew` set and cleared by a process (timer) or by the editors?
2. Where are `IntelBattleCardContent` and `IntelLandMineBusinessUseCase` written (no wrapper logic in BL)?
3. Who publishes Landmines from Draft to Production: is there an approval flow outside the module?
4. Are the `Order` columns (Decimal vs Text 10) both used for sorting in the UI?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Audit | CreatedBy/CreatedOn/UpdatedBy/UpdatedOn + `Is_Active` on every business entity | IntelLandmine, IntelStatement | 9/9 server entities (link entities included) | Matches the Wave 2a convention (Value Framework) |
| CRUD wrapper | `<Entity>_CreateOrUpdate`, `_ToggleActive`, `_Delete` with `<Entity>NotFound` exception | IntelLandmine_* | 8/9 entities (IntelLandMineBusinessUseCase has none) | Matches Wave 2a |
| Links | Many-to-many links in the owner `_CS`, behaviour in `_BL` named `<Owner>Attach<X>`, `<Owner>CanDetach<X>`, `<Owner>DetachFrom<X>` (here `Detach` typo) | IntelLandmineAttachCompetitor | 2/2 | New (variant of VF Relationships_BL, here one BL per concept) |
| Static entities | Id Integer, Label 50, Order, Is_Active; extra attribute allowed (Level) | IntelCategoryTier | 5/5 | Matches Wave 2a |
| FK delete | Protect everywhere | all | all FKs read | Matches Wave 2a |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Landmine | A pair of statements (we ask / we attack ...) aimed at a competitor weakness; formerly "argument pair" | IntelLandmine, FK name IntelArgumentPairId |
| Battle card | Curated set of landmines for one competitor or topic | IntelBattleCard |
| Proof resource | Evidence (story, doc, video, tool) backing a landmine | IntelProofResource |
| Intel category tier | Level of the three-tier category tree | IntelCategoryTier |
