# CVP Core Customer Advocacy

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 9 modules, all **Service**. Data models: [CVP_CustomerStory_CS](../01-data-model/CVP_CustomerStory_CS.md), [CVP_CustomerQuote_CS](../01-data-model/CVP_CustomerQuote_CS.md), [CVP_CustomerVideo_CS](../01-data-model/CVP_CustomerVideo_CS.md), [CVP_SuccessTheme_CS](../01-data-model/CVP_SuccessTheme_CS.md), [CVP_WhyGenesys_CS](../01-data-model/CVP_WhyGenesys_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Customer advocacy content library: customer stories, quotes, videos, "Why Genesys" statements and (unused) success themes, linked to capabilities, use cases, competitors and Salesforce accounts; edited in `CVP_CustomerAdvocacy`, consumed by Connected Insights, Automation, PowerPoint and the calculators.

## 1. Purpose
Governed repository of proof points sellers reuse in business cases: what customers said (**quotes**), how they succeeded (**stories** with callouts, challenges, partners, competitors displaced, capabilities and use cases, videos, resources), why they chose Genesys (**Why Genesys**) and short **videos**. Status lifecycles (Draft, Production, Deprecated, plus anonymised and AI-showcase states for stories) control what may be shown. No UI, no roles, no timers, no REST/SOAP, no Advanced SQL, no site properties besides `TenantId`/`TenantName`.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_CustomerStory_CS | Service (Core) | CustomerStory, CustomerStoryBusinessUseCase, Callout, Capability, Challenge, Competitor, CustomerQuote, Partner, Quote, Related, Resource, UseCase, Video, SupportResource (+ statics CustomerStoryStatus, SupportResourceType) | Story model and 17 CreateOrUpdate wrappers (+ Delete / ToggleActive / TogglePrimary) |
| CVP_CustomerStory_BL | Service (Core) | none | Attach / CanDetach / DetachFrom for Capability, CustomerVideo, Resource, UseCase; primary quote and competitor clean-up; `CustomerStoryGetAccount` (16 actions) |
| CVP_CustomerQuote_CS / _BL | Service (Core) | CustomerQuote, CustomerQuoteCapability (+ static CustomerQuoteType) / none | Quotes and capability link; BL: Attach, CanDetach, DetachFrom Capability |
| CVP_CustomerVideo_CS / _BL | Service (Core) | CustomerVideo, CustomerVideoCapability / none | Videos and capability link; BL same 3 actions |
| CVP_SuccessTheme_CS | Service (Core) | SuccessTheme | One entity, one wrapper; **no consumer** |
| CVP_WhyGenesys_CS / _BL | Service (Core) | WhyGenesys, WhyGenesysCallout, WhyGenesysCapability, WhyGenesysChallenge (+ static WhyGenesysStatus) / none | Statements and capability link; BL: Attach, CanDetach, DetachFrom Capability |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Customer story | Title (512), short title, description (2048), case-study URL, account (Salesforce) or free common name, flags IsGlobal / IsNew / isKeyStory, operation size, offer; **status Anonymized, AnonymizedAIShowcase, ApprovedAIShowcase, Deprecated, Draft, Production** | CustomerStory |
| Callout | Headline + description, order (text), `ShowInEOP`, optional capability and performance metric | CustomerStoryCallout |
| Primary flags | One primary competitor / quote / quote-link per story (`IsPrimary`) | CustomerStoryCompetitor, CustomerStoryQuote, CustomerStoryCustomerQuote |
| Customer quote | Person, position, photo, text, type (CaseStudy, ClosedDeal, PeerReview, PressRelease), `IsKey`, date; shared and linked to stories | CustomerQuote |
| Customer video | Title, embed code, thumbnail, account | CustomerVideo |
| Why Genesys | Quote of a person plus callouts (icon + statement), challenges, capabilities; `Is_Approved` and status Draft/Production/Deprecated; account, opportunity, offer | WhyGenesys |
| Support resource | Name, URL, type (CVPTool, CustomerStory, Document, External, InternalResource, Video) | SupportResource |
| Related story | Link between two external story post ids | CustomerStoryRelated |

## 4. Business rules found in logic
- **Links**: `Attach<X>` creates the link or reactivates it (`Is_Active = True`); `CanDetach<X>` is **always True** for all 10 families, so `DetachFrom<X>` always hard-deletes (the soft-delete branch is dead).
- **Primary handling**: `CustomerStoryCompetitorPrimaryCleanUp(StoryId)` sets all primary competitors of the story to `IsPrimary = False` (loop with one save per row); `CustomerStoryPrimaryQuoteCleanUp(StoryId)` does the same for quote links; `CustomerStoryPrimaryQuoteSet(LinkId)` sets one primary (does **not** call the clean-up: the caller must). `TogglePrimary` actions in `_CS` simply invert the flag (they can leave 2 primary rows). `CustomerQuote_TogglePrimary` toggles `IsKey`.
- `CustomerStoryGetAccount(StoryId) -> AccountId` returns the account FK or null.
- **DATA BUG 1, `CustomerStoryAttachCustomerVideo`** looks up the link by `CustomerStoryId` **only** (not by video). If the story already has any video, the first existing link is **reactivated and the new video is not attached**; and `CustomerStoryDetachFromCustomerVideo` also queries by story only, so it **deletes the first video link of the story whichever video was requested**. A story can effectively hold one video.
- **DATA BUG 2, `WhyGenesysDetachFromCapability(WhyGenesysId, CapabilityId)`** queries `WhyGenesysCapability` by `CapabilityId` **only**: it deletes the **first link of that capability in any Why Genesys item**, not the one of the given `WhyGenesysId` (verified in logic; the other capability link families filter by both ids).
- Wrapper rules: audit stamping; `<Entity>NotFound` user exceptions on Toggle/Delete.
- The three BL modules for Quote, Video and Why Genesys are copy-paste of the same capability-link logic.

## 5. Roles and authorisation
No roles, no ownership checks. Content status (Draft/Production) is not enforced in any action: filtering by status is the consumers' duty.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_Salesforce_CS | CVP Core Salesforce | weak: Account, Competitor, Partner, Opportunity |
| Producer | CVP_System_CS | CVP Core System | weak: Offer, industries and other masters |
| Producer | CVP_VF_Capability_CS, CVP_VF_BusinessPerformance_CS, CVP_VF_BusinessUseCase_CS, CVP_VF_FunctionalUseCase_CS, CVP_VF_Channel_CS, CVP_VF_ValueDimension_CS | CVP Core Value Framework | weak |
| Producer | **CVP_Capability_CS**, **CVP_VF_BusinessPerformance**, **CVP_VF_Vertical_CS** | not found in the Dev set ("external") | stale references from the BLs and `CustomerStory_CS` *(verify)* |
| Internal | CustomerStory_BL -> CustomerStory_CS (strong, 24), CustomerQuote_BL -> CustomerQuote_CS, CustomerVideo_BL -> CustomerVideo_CS, WhyGenesys_BL -> WhyGenesys_CS (strong); CustomerStory_CS -> CustomerQuote_CS, CustomerVideo_CS (weak); SuccessTheme_CS -> CustomerVideo_CS (weak, 1) | | story depends on quote and video modules (one direction) |
| Consumer | CVP_CustomerAdvocacy | CVP App Customer Advocacy (Reactive) | strong on all BL and CS: 60 elements |
| Consumer | CVP_ConnectedInsights_CS, _BL, CVP_ConnectedInsights_CW, ConnectedInsights | Connected Insights | weak |
| Consumer | CVP_Automation_AnalysisInsights_BL, _EOP_BL, _EOP_CS, CVP_Automation_SVC | CVP Core Automation | weak |
| Consumer | CVP_ExternalInterface | CVP Core REST | weak: 11 + 2 + 1 (stories, quotes, videos exposed in the REST API) |
| Consumer | CVP_Backoffice, CVP_Backoffice_Automation_CW, _Salesforce_CW, _ValueFramework_CW | CVP App Backoffice | weak |
| Consumer | CVP_VF_Relationships_BL / _CS | CVP Core Value Framework | weak (2 each): **VF `Relationships_CS` depends on CustomerStory_CS** |
| Consumer | DataExportTool, InsightsAutomationCheck, TokenAutomationCheck, PowerpointGenerationService, UseCaseValueProposition, ai_value_calculator | various | weak |
`oml architecture` reports no cycle in this app. `CVP_VF_Relationships_CS` consuming `CustomerStory_CS` while `CustomerStory_CS` consumes the Value Framework (BusinessUseCase, Capability ...) is a **two-way relation between Core apps** *(at module level `VF_Relationships_CS` is a different module from `VF_Capability_CS` etc., so there is no module cycle today)*.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Wrong-record data bugs: `WhyGenesysDetachFromCapability` filters by capability only, `CustomerStoryAttachCustomerVideo` / `...DetachFromCustomerVideo` filter by story only | Deletes or reactivates another record's link; silent data loss in production content | Filter by both ids (as the other families do); add a regression test; review data already damaged |
| BLOCKER | No roles and no server-side authorisation on any write | §6 | Role (e.g. CustomerAdvocacyEditor) in wrappers; second line in consumers |
| MAJOR | Status never enforced: Draft/Deprecated/Anonymized content can be read by any consumer (CustomerAdvocacy REST in `CVP_ExternalInterface`) | Customer-identifying content (account, person name, photo) of **Anonymized** stories sits in the same tables as the identified data | Expose only Production through a read action that applies the status and strips identity fields for anonymised stories |
| MAJOR | Personal data and photos: `IndividualName`, `IndividualPosition`, `IndividualPhoto` in quote tables (3 entities), plus `EmbedCode` (HTML) in videos | PII and XSS surface | Retention and consent flag; sanitise or whitelist embed domains; binary data to 1:1 entities |
| MAJOR | Stale references (`CVP_Capability_CS`, `CVP_VF_BusinessPerformance`, `CVP_VF_Vertical_CS`) | Outdated producers | Refresh references |
| MAJOR | `CanDetach*` always True in 10 families; detach is a hard delete while linked entities carry `Is_Active` | Dead branch / inconsistent delete policy | Implement or remove |
| MINOR | Primary-flag logic is split in three places and unsafe under concurrency | Two primaries possible | Single `SetPrimary` action that clears the others in one transaction |
| MINOR | `CVP_SuccessTheme_CS` unused (overlaps with `Theme` in Connected Insights) and `CustomerStoryBusinessUseCase` has no wrapper | Dead code | Retire or integrate |
| MINOR | Attributes `isKeyStory`, `isToShowLogo` (lower-case i), `WhyGenesyId` elsewhere, `...ID` vs `...Id` output names; `Order` as Text(10) in callouts | Naming | Rename in a controlled change |
| MINOR | `CustomerStoryRelated` links external post ids, not story ids (no FK) | Integrity | Use story FKs |
| MINOR | `WhyGenesys_BL` has a different Attach implementation (local record) than the other families | Inconsistent copy-paste | Share one pattern |

## 8. Open questions
1. What is `StoryPostId` (external CMS post)? Is the story synced from a website?
2. Who sets `Is_Approved` of Why Genesys and how does it relate to status Production?
3. What differs between `Anonymized`, `AnonymizedAIShowcase` and `ApprovedAIShowcase` for consumers (AI showcase content)?
4. Should one story hold several videos (bug 1 suggests only one works)?
5. Are `SuccessTheme` and `Theme` (Connected Insights) meant to merge?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | One `_CS` + one `_BL` per content concept (`CVP_<Content>_CS/_BL`) | CVP_CustomerQuote_CS/BL | 4 pairs (+1 CS only) | Matches Wave 2a/2b |
| Capability link | `<Content>Capability` link + `<Content>AttachCapability` / `CanDetachCapability` / `DetachFromCapability` in `_BL` | CustomerVideoAttachCapability | 4/4 contents | New |
| Primary flag | `IsPrimary` / `IsKey` toggled by `<Entity>_TogglePrimary` | CustomerQuote_TogglePrimary | 4 actions | New |
| Delete rule | Delete on parent-child (story children), Protect on links to shared master data | CustomerStoryChallenge.CustomerStoryId | 9 child FKs Delete, rest Protect | New (Contradicts "Protect preferred" baseline only where child has no meaning alone: acceptable) |
| Status statics | `<Entity>Status` with Draft/Production/Deprecated (+ domain states) | WhyGenesysStatus, CustomerStoryStatus | 2/2 | Matches Competitive Intel and Knowledge |
| Binary data in entity | Images inline in business entities | CustomerQuote.IndividualPhoto, WhyGenesysCallout.Icon | 4 entities | Contradicts baseline §3 (binary in separate 1:1 entity) |
| Attribute casing | Lower-case boolean prefix `isKeyStory`, `isToShowLogo` | CustomerStory | 2 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Customer story | Case study of a Genesys customer | CustomerStory |
| Why Genesys | Customer statement of why they chose Genesys | WhyGenesys |
| Callout | Highlighted headline fact with description | CustomerStoryCallout, WhyGenesysCallout |
| Key quote (IsKey) | Primary quote used by default | CustomerQuote.IsKey |
| EOP (callout flag) | `ShowInEOP`: show in EOP content (acronym unverified) | CustomerStoryCallout.ShowInEOP |
| AI Showcase | Story status family for AI-related showcase content | CustomerStoryStatus |
