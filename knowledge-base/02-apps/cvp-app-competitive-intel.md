# CVP App Competitive Intel

Source: Dev (gcsi-dev) `.oml` read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). 1 module (`CVP_CompetitiveIntel`, Reactive, version 11.55.44, last modified 2026-09-23). Data model: [../01-data-model/CVP_CompetitiveIntel.md](../01-data-model/CVP_CompetitiveIntel.md). Core data: [cvp-core-competitive-intel.md](cvp-core-competitive-intel.md), [cvp-core-enhanced-wire.md](cvp-core-enhanced-wire.md), [cvp-core-connected-insights.md](cvp-core-connected-insights.md), [cvp-core-salesforce.md](cvp-core-salesforce.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Backoffice of the Competitive Intel team: authoring of the intel library (categories, statements, landmines, proof resources, themes) and the **Enhanced Wire** editorial workflow over closed Salesforce pipeline (import closed deals, request/approve/retire wires); writes through CompetitiveIntel, EnhancedWire, ConnectedInsights and Salesforce Core actions.

## 1. Purpose
One Reactive app for the CI team. The library side edits the Competitive Intel Core (landmines = argument pairs of two statements, in a three-tier category tree, linked to competitors and proof resources). The pipeline side lists closed Salesforce opportunities (won/lost), pulls their details from Salesforce on demand, creates an **Enhanced Wire** (a structured win/loss story) for an opportunity and drives its workflow (send to owner, remind, approve and activate, cancel, retire, restore, reactivate in editorial review). Battle Cards and Field Engagement are placeholders. No timers, no REST/SOAP, no Advanced SQL, no site properties besides `TenantId`/`TenantName`.

## 2. Module
| Module | Type | Theme | Holds |
|---|---|---|---|
| CVP_CompetitiveIntel | Reactive (End-User) | `GenesysSpark_TH` (menu `MainMenu.CompetitiveIntel`); `GenesysGlobalWeb_TH` layout for Redirector | 4 screens, 37 blocks, 2 server actions, 1 static entity (`CompetitiveIntelBackofficeNavigatorItem`), 1 structure; UI flows `CompetitiveIntel`, `CompetitiveIntelBackofficeCore/Detail/Extended/Navigator`, `EnhancedWireBackofficeExtended`, `SalesforceBlocks`, `EnhancedHandling`, `CompetitiveIntelCommon` (global `OnException`) |

## 3. Screens and what the user does
| Screen (flow) | Roles | What the user does |
|---|---|---|
| Dashboard (default) | Registered | **Empty** page (breadcrumb + empty `PageContent`) |
| Browse | Registered | **Empty** page *(planned consumer view, inferred)* |
| Backoffice | Registered | Navigator with 9 items (Themes inactive); one `If` per item showing the list block; default item Categories. No link to it found in the module *(URL / menu only, inferred)* |
| Redirector (EnhancedHandling) | **Anonymous**, Registered | Input `URL`; `OnInitialize` JavaScript `window.location.href = URL`. Caller not found in CompetitiveIntel or EnhancedWire modules *(probably e-mail links, unverified)* |

Backoffice items (blocks):
| Item | Block(s) | What the user does | Core writes |
|---|---|---|---|
| Categories | `CategoryList` → `IntelCategoryTier1/2/3` (tree), `IntelCategoryDetail` | Browse and edit the three-tier category tree, show landmines per category | `IntelCategory_CreateOrUpdate` |
| Statements | `StatementList`, `IntelStatementDetail`, `LandminesForStatement` | List/filter statements, edit text/type/status, see landmines using it | `IntelStatement_CreateOrUpdate`, `IntelStatement_ToggleActive` |
| Landmines | `LandmineList` (filters keyword, active, type, status, competitor), `LandmineDetail` (cascading Tier 1/2/3, type, status, name, statement one/two via `LandmineStatementSelection`), `LandmineCompetitorsSelection`, `LandmineProofResourceSelection` | Author a landmine, link two statements, competitors and proof resources | `IntelLandmine_CreateOrUpdate`; BL `IntelLandmineAttachCompetitor/ProofResource`, `IntelLandminetDetachFrom...`; `IntelCategory_GetStructure` |
| BattleCards | `BattleCardList` | **Stub**: empty, "New" button hidden | none |
| Resources | `ProofResourceList`, `ProofResourceDetail` | Edit proof resources (URL, type) | `IntelProofResource_CreateOrUpdate` |
| Enhanced Wire | `EnhancedWireList` (filters, status), `EnhancedWireDetail` (+ `OpportunitySelector`), `EnhancedWireActivity`, `EnhancedWire{Capability,Challenge,LessonLearned,Resource,UseCase,Why}List/Detail` | Run the wire workflow per status: Approve & activate, Cancel request, Send to owner, Remind owner, Retire, Restore, Reactivate, toggle active; edit wire sections | EnhancedWire_BL `EnhancedWireApproveActivate`, `CancelRequest`, `SendToOwner`, `RemindOwner`, `Retire`, `Restore`, `ReactivateInEditorialReview`, `AttachCapability`/`DetachFromCapability`; EnhancedWire_CS `EnhancedWire_CreateOrUpdate/_ToggleActive`, `EnhancedWire{Challenge,LessonLearned,Resource,UseCase,Why}_CreateOrUpdate/_Delete` |
| Field Engagement | `FieldEngagementList` | **Stub**: empty | none |
| Closed Pipeline | `ClosedPipeline` (filters keyword, won/lost, close dates, min Gross ACV, opportunity type multi-select since 2026-12-14, v418), `SalesforceImportOpportunity`, `SalesforceImportOpportunityEighteenDigit` | Import a closed opportunity by Salesforce URL/18-digit id, fetch opportunity + account details and link them to the pipeline row, open the opportunity in Salesforce, create an Enhanced Wire and "send request" | Salesforce_BL `GetOpportunityClosed`, `IngestSalesforceDetailsForSingleOpportunity`, `GetOpportunityDetail`, `GetAccountDetails`, `LinkPipelineToOpportunity`, `LinkOpportunityToAccount`, `GetOpportunityEighteenDigitIdFromURL`, `GetOpportunityIdByEighteenDigitId`; `EnhancedWire_CreateOrUpdate` |
| Themes (inactive) | `ThemesList`, `ThemeDetail`, `ThemeToLandmine` | Edit Connected Insights themes and link landmines | ConnectedInsights_CS `Theme_CreateOrUpdate`; _BL `ThemeAttachLandmine`, `ThemeDetachFromLandmine` |
| (in OpportunitySelector) | | Upload an account logo | Salesforce_CS `Account_CreateOrUpdate` (whole client record) |

Local server actions: `SendRequestToEnhanceWire(OpportunityNumber) -> HadSuccess` (checks a closed pipeline row exists and that `GetOwnerForOpportunityNumber` finds the opportunity-team owner `Person`; **sends nothing**), `GetOwnerForOpportunityNumber(OpportunityNumberId) -> Person`.

## 4. Roles and authorisation
- Only system roles; Backoffice, Browse, Dashboard require `Registered`; Redirector is Anonymous.
- No `Check<Role>`; the Core BL/CS actions called have no role check ([cvp-core-competitive-intel.md](cvp-core-competitive-intel.md) §5, [cvp-core-enhanced-wire.md](cvp-core-enhanced-wire.md)). Any authenticated user can approve, retire or restore wires, edit the CI library and trigger Salesforce fetches.

## 5. Producers consumed and data created
| Producer (app) | Read (aggregates) | Data created / changed |
|---|---|---|
| CVP_CompetitiveIntel_CS/_BL | IntelCategory(+Tier), IntelLandmine(+Competitor, +ProofResource), IntelProofResource(+Type), IntelStatement(+Type), IntelStatus, IntelType | categories, statements, landmines, proof resources, landmine links |
| CVP_EnhancedWire_CS/_BL | EnhancedWire, Activity, Capability, Challenge, LessonLearned, Resource, UseCase, Why, Status | wires, wire sections, workflow transitions (activity log in BL *(inferred)*) |
| CVP_ConnectedInsights_CS/_BL | Theme, ThemeLandmine | themes, theme-landmine links (item inactive) |
| CVP_Salesforce_CS/_BL ([Salesforce](cvp-core-salesforce.md)) | Account, Opportunity, OpportunityTeam(+Role), Pipeline, Person(+Type), Competitor, Partner, SalesStage, ForecastStatus | Salesforce mirror rows (via BL ingest), account logo, pipeline/opportunity/account links |
| CVP_System_CS, CVP_VF_Capability_CS, CVP_VF_Relationships_CS | Country, Region, ActiveFilterOptions, LinkFilterOptions, OperationSize, SalesforceIndustry/Vertical; Capability, CapabilityArea, CapabilityAreaCapability | none |
| Theme / Forge | GenesysSpark_TH (`OpenURLOnOtherTab`), GenesysGlobalWeb_TH/_LIB, OutSystemsUI, InputMaskReact, Users | none |

External systems: **Salesforce**, indirectly through `CVP_Salesforce_BL` (live fetches on button click); direct browser link to `https://genesys.lightning.force.com/lightning/r/Opportunity/<id>/view` (hardcoded). No Service Actions, no REST. Consumers of this module: none (`oml map impact`).

## 6. Business rules found in the UI
- Landmine is valid only with a category, a non-blank name, a type and a status; category chosen through a Tier 1 → Tier 2 → Tier 3 cascade (`IntelCategory_GetStructure` rebuilds the cascade on edit).
- Closed pipeline shows Sales stages `Closed` and `ClosedLost` only; rows ordered by Pipeline Id desc.
- Opportunity type filter (v418): options are the distinct non-empty `Pipeline.OpportunityType` values, alphabetical, loaded once when the block opens; none ticked = no restriction; several = OR within the filter, AND with the other filters; applied only on Filter; Clear unticks all. Filtering uses the key local `FilterOpportunityTypeKey` (`|a|b|`) and `Index(...)` in `GetClosedPipeline`. Rows with an empty type appear only with no type ticked. The panel closes on an outside click through a transparent backdrop button; Escape and Tab-out do not close it.
- Wire actions shown per status (e.g. Approved + active → toggle; buttons per workflow state); messages promise e-mails to the owner ("The owner will be communicated via email").
- `SendRequestToEnhanceWire` fails when the opportunity number has no closed pipeline row or no owner in the opportunity team.

## 7. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | `Redirector` | Anonymous screen sets `window.location.href` from a URL parameter: open redirect, and `javascript:` URLs run script in the app's origin (XSS) (§6). Matches the existing Conflicts entry. | Allow-list of relative paths/hosts, validate server-side, or remove. |
| BLOCKER | Whole app | No application roles; workflow approvals, retire/restore and CI authoring by any `Registered` user; no server-side checks in producers (§6). | CI role (e.g. `CompetitiveIntelEditor`, `WireApprover`) on screens and in the BL/CS actions. |
| MAJOR | `EnhancedWireDetail/CloseOnClick`, `OpportunitySelector/UploadLogoOnChange`, `ClosedPipeline/NewEnhancedWireOnClick` | Whole records held on the client are saved through `EnhancedWire_CreateOrUpdate` / `Account_CreateOrUpdate` (mass assignment: the client can change any attribute, including the Salesforce mirror) (§6). | Server actions that take only the editable fields and re-read the record. |
| MAJOR | `SendRequestToEnhanceWire` / `SendRequestNotificationViaEmail` | Named and messaged as "send request e-mail" but only validates owner and pipeline; no e-mail sent here (sending may happen in EnhancedWire_BL *(unverified)*). In Remind/Send the BL call happens before the check, so a failure still records the transition. | Rename to `ValidateWireRequest` or move notification into one BL action. |
| MAJOR | `ClosedPipeline` Salesforce flows | 6 client actions with several server calls each (`GetSalesforceDetailsOnClick`: 4, `ImportClosedDone`: 2): chatty and non-transactional, partial links on error (§4). | One coarse BL action per user interaction. |
| MAJOR | `ViewOpportunityOnClick` | Hardcoded production Salesforce URL (§2). | Site property in `CVP_Salesforce_*`. |
| MINOR | Dashboard, Browse, BattleCardList, FieldEngagementList, Themes item, hidden "New" buttons | Empty stubs in Dev. | Hide or build. |
| MINOR | Module scope | One app mixes three Core concepts (CI library, Enhanced Wire workflow, Connected Insights themes) plus Salesforce import UI (§1 sizing; 37 blocks). | Consider a separate Enhanced Wire backoffice when it grows. |
| MINOR | 2 detail blocks | `OnInitialize` refreshes aggregates (server call). | Load via fetch-at-start or `OnParametersChanged`. |
| MINOR | Naming | `EnhancedWireRetoreOnClick`, `EnhancedWireRemindOnwerOnClick`, `EnhancedWireLessonLearnedyId`, CategoryList handlers `DiscoveryScopeDetailDone` / `NewDiscoveryScopeOnClick` (copied from Value Discovery), BL `IntelLandminetDetach...`; 6 unused actions, 3 unused queries; 64 public elements without description; inline styles. | Rename/clean. |

## 8. Open questions
1. Who calls `Redirector` (Enhanced Wire e-mails? CVP Opportunity Wire)? Can it be removed?
2. Where is the wire request e-mail actually sent (EnhancedWire_BL `SendToOwner`/`RemindOwner`)?
3. Are Battle Cards, Field Engagement, Browse and Themes planned or obsolete?
4. Who may approve/retire wires (CI team only)?

## Observed conventions
| Area | Convention | Examples | Evidence n/total | New / Matches / Contradicts |
|---|---|---|---|---|
| UI navigation | Backoffice shell + `<App>BackofficeNavigatorItem` + one `If` per item | Backoffice | 1/1 | Matches TC-UI-02 |
| Block flows | `<App>BackofficeCore / Detail / Extended / Navigator` (word order of Backoffice `_CW`, not TC-UI-01) | CompetitiveIntelBackofficeCore, EnhancedWireBackofficeExtended | 5/5 block flows | Matches the "Block folder naming" inconsistency |
| List blocks | `FilterKeyword`, `FilterActive`, `StartIndex`, `MaxRecords`, `TableSort`; `OnFilter`, `OnClearFilters`, `OnSort`, `OnPaginationNavigate`; `New<Entity>OnClick`, `OnEdit`, `<Entity>DetailDone` | LandmineList, StatementList, ProofResourceList, EnhancedWireList, ClosedPipeline | 7/7 list blocks | New |
| Selection blocks | `<A><B>Selection` with `LinkOnClick` / `UnlinkOnClick` / `FilterClearOnClick` | LandmineCompetitorsSelection, LandmineProofResourceSelection, EnhancedWireCapabilityList | 4/4 | New |
| Multi-select filter | native Button toggle + panel + Checkbox list with a `|a|b|` key local and `Index`, click-away backdrop button, classes `opportunity-type-*` copied from the `WinLossDropdown` computed styles | ClosedPipeline | 1/1 | New (see TC-UI-04, TC-CSS-02) |
| Detail popups | detail block input `<Entity>Id`, event `Done`, `ValidateForm` + `isFormValid` (lower-case i) | LandmineDetail, ProofResourceDetail, IntelCategoryDetail, ThemeDetail | 8/9 | New (lower-case local contradicts baseline §2 PascalCase, MINOR) |
| Exceptions | `CompetitiveIntelCommon/OnException` | OnException | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Enhanced Wire | Structured win/loss story for a closed opportunity (challenges, whys, lessons learned, use cases, resources, capabilities) with an editorial workflow | EnhancedWireList / Detail |
| Closed Pipeline | Closed won/lost Salesforce pipeline rows from which wires are requested | ClosedPipeline |
| Landmine | Argument pair of two statements in a category, type Advantage/Defend/Disrupt | LandmineDetail |
| Field Engagement / Battle Card | Planned CI views (empty in Dev) | FieldEngagementList, BattleCardList |
