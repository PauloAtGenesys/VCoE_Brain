# CVP Core Connected Insights

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 2 modules, both **Service**. Data model: [../01-data-model/CVP_ConnectedInsights_CS.md](../01-data-model/CVP_ConnectedInsights_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly. The UI modules `ConnectedInsights` and `CVP_ConnectedInsights_CW` (Reactive) belong to another application ("Connected Insights") and are not covered here.

**Function (landscape row):** Packages and Themes of the Connected Insights portal: aggregates stories, quotes, videos, landmines, battle cards, enhanced wires, Why Genesys items and business use cases into shareable packages and success themes.

## 1. Purpose
Curation layer on top of the other content Core apps (Customer Advocacy, Competitive Intel, Enhanced Wire, Value Framework). A **Package** is a named bundle of content items, each item being one row of `PackageContent` pointing (by one FK column per kind) to a story, Why Genesys item, battle card, landmine, enhanced wire, quote or business use case. A **Theme** is a named grouping of content (quotes, stories, videos, enhanced wires, landmines, Why Genesys) linked through six link entities. No UI, no roles, no timers, no REST/SOAP, no Advanced SQL.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_ConnectedInsights_CS | Service (Core) | Package, PackageContent, Theme, ThemeCustomerQuote, ThemeCustomerStory, ThemeCustomerVideo, ThemeEnhancedWire, ThemeLandmine, ThemeWhyGenesys; static PackageContentType (8 records), ViewAccess (External, GenesysInternal) | Entities, CRUD wrappers (about 30 public actions), `PackageContentTypeAttach/Detach`, structures ContentType, FilterListBoxStructure, PackageDetails |
| CVP_ConnectedInsights_BL | Service (Core) | none | `ThemeAttach<X>`, `ThemeCanDetach<X>`, `ThemeDetachFrom<X>` for CustomerQuote, CustomerStory, CustomerVideo, Landmine (12 actions) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Package | Named bundle of content (Name 128, Description 512, Is_Active) | Package |
| Package content | One content item inside a package; type from `PackageContentType` | PackageContent |
| Theme | Named grouping of content across kinds | Theme, Theme<Kind> |
| View access | External / GenesysInternal visibility flag (static only; no FK in this module) | ViewAccess |
| ContentType structure | 10 Booleans to choose the kinds to show (CustomerStory, WhyGenesys, EnhancedWire, BattleCard, LandMineStatement, CustomerVideo, ConnectedInsights, CustomerQuote, BusinessUseCase, AIShowcase) | structure ContentType |

## 4. Business rules found in logic
- **Wrapper template** as in the other Core modules (audit stamping, `_ToggleActive`, `_Delete`). `Theme*` link wrappers exist for Quote, Story, Video, Landmine and WhyGenesys; **`ThemeEnhancedWire` has no wrapper** and no BL action (written by consumers or unused *(unverified)*); there is no wrapper for the `PackageContent` pair beyond CreateOrUpdate/Delete/ToggleActive.
- `PackageContentTypeAttach`: finds a PackageContent by (PackageId, Id); if not found creates it active with the given type and FKs. Passing an existing id does not update the type (only creation path read).
- `PackageContentTypeDetach(PackageContentId)`: soft detach (`Is_Active = False`).
- `Theme.Attach<X>`: look up link; create if missing, else reactivate (`Is_Active = True`). `ThemeCanDetach<X>` is **always True**; `ThemeDetachFrom<X>` therefore always hard-deletes (the soft-delete branch is dead).
- Delete rules: only `PackageContent.PackageId` is **Delete** (deleting a package removes its content); everything else Protect.

## 5. Roles, integrations, settings
No roles, no REST/SOAP, no timers, no Advanced SQL. Site properties: only `TenantId`, `TenantName`. No server-side authorisation anywhere.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_CompetitiveIntel_CS | CVP Core Competitive Intel | weak: IntelBattleCard, IntelCategory, IntelLandmine, IntelStatement + 4 statics |
| Producer | CVP_CustomerQuote_CS, CVP_CustomerStory_CS, CVP_CustomerVideo_CS, CVP_WhyGenesys_CS | CVP Core Customer Advocacy | weak |
| Producer | CVP_EnhancedWire_CS | CVP Core Enhanced Wire | weak: EnhancedWire, EnhancedWireStatus |
| Producer | CVP_VF_BusinessUseCase_CS | CVP Core Value Framework | weak |
| Producer | CVP_Salesforce_CS, CVP_System_CS | CVP Core Salesforce / System | weak: Account, Opportunity, Industry2, Vertical2, Country, Offer, Region |
| Consumer | ConnectedInsights, CVP_ConnectedInsights_CW | Connected Insights (Reactive) | strong, 12 and 11 elements: the portal UI |
| Consumer | CVP_CustomerAdvocacy | CVP App Customer Advocacy | strong: BL (6), CS (9) |
| Consumer | CVP_CompetitiveIntel | CVP App Competitive Intel | strong: BL (2), CS (3) |
| Consumer | CVP_Automation_AnalysisInsights_BL (strong, 7), CVP_Automation_Analysis_CS, CVP_Automation_EOP_BL, CVP_Automation_EOP_CS | CVP Core Automation | analysis of insights content |
| Consumer | CVP_ExternalInterface | CVP Core REST | weak, 2 |
| Consumer | DataExportTool, InsightsAutomationCheck, TokenAutomationCheck | Backend Tools | weak, 3 each |
| Consumer | PowerpointGenerationService, UseCaseValueProposition, ai_value_calculator | various | weak, 3 to 4 |
`CVP_ConnectedInsights_CS` is a **fan-in hub**: it references 9 other Core modules (7 content producers) and is referenced by about 15 modules. `oml architecture` reports no cycle involving it. Check the opposite direction before adding any reference from Customer Advocacy / Competitive Intel `_CS` to this app (would create a Core cycle).

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no server-side authorisation in any wrapper or BL action | §6: any referencing module can alter packages shared with customers | Role check in wrappers (e.g. ConnectedInsightsEditor) |
| MAJOR | `PackageContent` has one nullable FK column per content kind (7 FKs, polymorphic by convention): nothing guarantees exactly one FK matches `PackageContentTypeId`; CustomerVideo and OpportunityWire have no column although they exist as types | Data integrity, schema change per new kind | Add a CHECK in the wrapper (type vs FK), or a generic `(ContentType, ContentId)` pair; add the missing columns or remove the unsupported types |
| MAJOR | Core fan-in hub (`_CS` references 9 modules) with strong consumers in 3 apps | Large blast radius per publish; a change in any producer forces a refresh | Keep references weak, consider splitting Theme from Package |
| MAJOR | `ThemeCanDetach*` always True; detach always hard-deletes | Dead branch, rule not implemented | Implement or remove |
| MINOR | `WhyGenesyId` (typo) and `IntelArgumentPairId` (old name) FK names | Confusing public attribute names | Rename or document |
| MINOR | `ThemeEnhancedWire` has no wrapper/BL; `PackageContent_CreateOrUpdate`, `Package_Delete`, `*_ToggleActive` of Theme links unused in the input set | Dead public surface | Confirm and prune |
| MINOR | Theme tables have mandatory CreatedBy/UpdatedBy while other `_CS` modules have optional | Inconsistent audit | Align |
| MINOR | Public elements without description | §2 | Add descriptions |

## 8. Open questions
1. Where is `ViewAccess` (External/GenesysInternal) used (no FK here)?
2. How is "Customer Video in a package" represented (no FK column)?
3. Is `PackageContentTypeAttach` called with an existing PackageContentId to update an item (update path not read)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Links | `<Owner><Kind>` link entity (`ThemeCustomerQuote`) + BL `Theme Attach/CanDetach/DetachFrom <Kind>` | ThemeAttachCustomerStory | 4/4 link kinds with BL | Matches Competitive Intel pattern; New as a team pattern |
| Audit | Created/Updated + Is_Active on all business entities | Package, Theme | 9/9 | Matches Wave 2a |
| Wrapper naming | `<Entity>_CreateOrUpdate/_ToggleActive/_Delete` | Package_* | 8/9 entities | Matches Wave 2a |
| Delete rules | Protect on FKs; Delete only parent-child (Package -> PackageContent) | PackageContent.PackageId | 1 exception in all FKs | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Package | A curated bundle of content items shared from Connected Insights | CVP_ConnectedInsights_CS.Package |
| Theme | Grouping of stories, quotes, videos, landmines, enhanced wires, Why Genesys items | CVP_ConnectedInsights_CS.Theme |
| Connected Insights | Portal that surfaces sales content (stories, intel, wires) | app / module names |
