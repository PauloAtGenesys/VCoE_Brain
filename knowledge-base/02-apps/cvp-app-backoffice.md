# CVP App Backoffice

Status: **draft v0** (wave 1). Author: os-architect. Date: 2026-12-07.
Source: Dev (gcsi-dev), Service Studio read tools only. Nothing edited, merged, published or refreshed.
Reused, not redone: `projects/cvp-core-automation/docs/00-recon.md` (Automation, Snowflake, Timer Controller internals).
Legend: facts unless marked *(inferred)* or *(unverified)*.

## 1. Purpose
Internal administration console of the CVP platform. One Reactive shell (`CVP_Backoffice`) with one screen per
administration area; each screen hosts blocks from an area-specific `_CW` module. The `_CW` modules read the
platform's Core entities directly (aggregates) and write through the Core/BL server actions of the owning apps.
It is the **operator UI** of the automation engine (EOP / RV pipelines, Timer Controller, Snowflake connector) and
the **master-data editor** of the Value Framework, Value Proposition, Knowledge and Salesforce mirror data.
It does not run the pipelines itself: no timers, no exposed REST, no site properties in any of the 11 modules.

## 2. Modules
| Module | Type | Last changed (Dev) | Purpose |
|---|---|---|---|
| CVP_Backoffice | Reactive (shell) | 2026-11-16 Giuliano daSilva | 12 screens in `MainFlow` + `Outputs`; no own entities/logic except `User_GetUnifiedLoginUrl` (template). Theme `GenesysSpark_TH`, menu item `MainMenu.BackOffice`. |
| CVP_Backoffice_AccessManagement_CW | Reactive | 2026-08-31 Paulo Resende | Users (list, detail, filters, Excel export), Groups, API Keys (CRUD via `CVP_REST_CS.API_Key_*`). |
| CVP_Backoffice_Automation_CW | Reactive | 2026-11-16 Giuliano daSilva | Operator UI of CVP Core Automation: activity log, EOP and RV control records, per-account detail, configuration (apps, capability logic, token capability, stories, volume and salary inputs), admin resets/truncates, CSV/Excel downloads. |
| CVP_Backoffice_Knowledge_CW | Reactive | 2026-08-12 Giuliano daSilva | Knowledge assets, tags, sets, tracks, activation log. Writes through **REST loopback** to `CVP_Knowledge_BL`. |
| CVP_Backoffice_Salesforce_CW | Reactive | 2026-10-05 Giuliano daSilva | Salesforce mirror data: accounts, opportunities, closed pipeline, partners, persons, competitors, industries, verticals; on-demand fetch from Salesforce via `CVP_Salesforce_BL`. |
| CVP_Backoffice_Snowflake_CW | Reactive | 2026-08-12 Giuliano daSilva | Snowflake connections (CRUD), connection test that **executes free SQL** (`RunSnowflakeSQL`), Snowflake activity log. |
| CVP_Backoffice_Synchronization_CW | Reactive | 2026-08-12 Giuliano daSilva | Read-only sync activity log (`CVP_Synchronization_CS.SyncActivity`). |
| CVP_Backoffice_System_CW | Reactive | 2026-08-12 Giuliano daSilva | **Empty**: no own blocks, entities or actions. Placeholder for the `SystemSettings` screen *(inferred)*. |
| CVP_Backoffice_TimerController_CW | Reactive | 2026-09-16 Paulo Resende | Timers, timer commands (Trigger URL, order), command parameters, timer activity log. |
| CVP_Backoffice_ValueFramework_CW | Reactive | 2026-11-16 Giuliano daSilva | Editor of the Value Framework (24 `CVP_VF_*_CS` modules): 10 sections / 37 items, entity CRUD, many-to-many links, push to Snowflake (`SP_*`). Largest module (~130 referenced actions). |
| CVP_Backoffice_ValueProposition_CW | Reactive | 2026-11-16 Giuliano daSilva | Exercise types, exercise sessions (clone, delete, status), parameters, activity log, downloads. |

## 3. Screens and menu
All screens are in `CVP_Backoffice`, role `Registered`, title `CVP Backoffice | <Area>`. Pattern (verified on
`Automation`, inferred for the rest): `PageStructure` (GenesysSpark) + left column `<Area>Navigator` block (sections and
items from a static entity in the `_CW`) + `PageContent` with one `If` per item showing the item's block.
Navigation through block event `NavigateTo(ToSection, ToItem)` setting local `ActiveSection`/`ActiveItem`.

| Screen | Hosted `_CW` | Navigator items (static entity) |
|---|---|---|
| Dashboard | none | Empty page with breadcrumb only. |
| AccessManagement | AccessManagement_CW | Dashboard, Users, Groups, Roles, Organizations, API Keys (Roles/Organizations have no block: not implemented *(inferred)*) |
| Automation | Automation_CW | Activity: Activity Log. EOPs: Application Selections, Token Capability, Capability Logic, Customer Stories, Salary Inputs, Volume Inputs, Control Records. Realized Value: Application Selections, Capability Logic, Salary Inputs, Volume Inputs, Control Records, Summary + Analysis (inactive) |
| Knowledge | Knowledge_CW | Assets, Tags, Sets, Tracks, Activation Log |
| Salesforce | Salesforce_CW | Dashboard, Accounts, Opportunities, Closed Pipeline, Partners, Persons, Competitors, Industries, Verticals |
| SnowflakeConnector | Snowflake_CW | Connection Settings, Activity Log |
| Synchronization | Synchronization_CW | Activity Log |
| SystemSettings | System_CW (empty) | *(unverified)* |
| TimerController | TimerController_CW | Timers, Commands, Activity Log |
| ValueFramework | ValueFramework_CW | Industry (Sectors, Verticals, Business Lines, Industry Framework), Journey (Journeys, Journey Stages, Engagement Channels), Context (Business Goals, Challenges, Impact Strategies, Outcomes), Performance (Categories, Operational, Organizational, Corporate), Solution (Business Use Cases, Functional Use Cases, Operational Tactics, Use Case Resources), Platform (Capability Areas, Capabilities, AppFoundry), Services (Offers), Value (Measure Categories/Subcategories, Operational Measures, Operational Transformations, Benefit Calculators), Narrative (Ideal Customer Profile, Personas, XO Levels, AI Pillars, Value Dimensions), EOP (Value Drivers, Capability Expressions) |
| ValueProposition | ValueProposition_CW | Dashboard, Exercise Types, Exercise Sessions, Activity Log |
| BenefitCalculatorDefinition (flow `Outputs`) | none | PDF print page (UltimatePDF `PrintLayout`) of one benefit calculator: inputs, impacts, transformations, reconciliations, journey; aggregates on `CVP_VF_*` directly in the shell. |

Automation account detail (EOP / RV): blocks `EOP_AccountDetail` with tabs Telemetry, Calculators, Capabilities,
Capability Value, Capability Tokens, Evolution Logic, Services, Stories, Tokens, Volume Inputs, Summary; RV has
Telemetry, Calculators, Capabilities, Capability Value, Driver Value, Translation, Value Logic, Volume Inputs.

## 4. Roles and authorisation
- Every module has only the system roles `Anonymous` and `Registered`. **No application role exists.** All screens
  require `Registered` only.
- Finer access is a **client-side** check on `CVP_AccessRights_LIB` (`EndUserAccessRights.UserTypeId = Employee and
  UserLevelId = Administrator`), seen hiding a container in `ValueProposition_CW/ActivityLog`. It is UI-only.
- Server-side role checks in the called Core/BL wrappers: *(unverified)*; none of the 11 modules has a `Check<Role>`.
- Consequence *(inferred)*: any authenticated platform user who knows the URL `/CVP_Backoffice/...` can run admin
  actions (truncate control/telemetry, edit timer URLs, run Snowflake SQL, read Snowflake passwords, manage API keys,
  edit the Value Framework).

## 5. How it orchestrates
The Backoffice is a **UI over other apps' Core**; all integration is by **strong references** (no Service Actions
consumed, except REST loopback in Knowledge_CW).

| Area | Reads (aggregates on) | Writes / triggers (server actions called from client actions) |
|---|---|---|
| Access | `(System).User`, `CVP_REST_CS.API_Key` | `CVP_REST_CS.API_Key_CreateOrUpdate/_Delete/_ToggleActive` |
| Automation | `CVP_Automation_CS.AutomationActivity`, `CVP_Automation_EOP_CS` (control, telemetry, analysis, `CVP_EOP_*` outputs, config), `CVP_Automation_RV_CS` (`CVP_SYNC_CONTROL_RV`, `CVP_TELEMETRY_RV`, RV outputs), `CVP_Automation_Analysis_CS`, `CVP_VF_*`, `CVP_CustomerStory_CS` | EOP_BL `Admin_*` (RemoveDataPrep, ResetDates, ResetTo06, RestablishEvolutionStrategy, RevalidateQuality, TruncateControl, TruncateTelemetry), `EOP_Control_*`, `EOP_Telemetry_IngestRecord`, config `_CreateOrUpdate/_Delete`; RV `RV_Admin_*` (04aTo03a, 05a05bTo04a, ResetDates, ResetTo03a, RestablishStrategy, TruncateControl), `RV_Control_*`; `Automation_TruncateActivityLog` |
| Knowledge | `CVP_Knowledge_CS` (assets, sets, tags, tracks, activation) | **Consumed REST** `KnowledgeActionREST`, `KnowledgeAssetREST`, `KnowledgeSetREST`, `KnowledgeSetAssetREST`, `KnowledgeSetTrackREST`, `KnowledgeTagREST`, `KnowledgeTagAssetREST`, `KnowledgeTrackREST` exposed by `CVP_Knowledge_BL` (New/Update, Attach/Detach, UpdateOrder, activation log); Authentication None; BaseURL hardcoded `https://gcsi-dev.outsystemsenterprise.com/CVP_Knowledge_BL/rest/...` |
| Salesforce | `CVP_Salesforce_CS` (Account, Opportunity, OpportunityTeam, Partner, Person, Pipeline, Competitor), `CVP_System_CS` verticals/industries | `CVP_Salesforce_*` `Get*Details`, `GetOpportunitiesClosedBetween`, `IngestSalesforceDetailsForSingleOpportunity`, `UpdateOpportunityDetailsForEighteenDigitId`, `*_CreateOrUpdate` (live Salesforce calls happen in the BL *(inferred)*) |
| Snowflake | `CVP_Snowflake_CS.SnowflakeConnection`, `SnowflakeActivityLogEntry` | `SnowflakeConnection_CreateOrUpdate`, `SnowflakeActivityLogEntry_Delete`, `CVP_Snowflake_BL.RunSnowflakeSQL` (test screen) |
| Synchronization | `CVP_Synchronization_CS.SyncActivity` | none |
| Timer Controller | `CVP_TimerController_CS` (Timer, TimerCommand, TimerCommandParameter, TimerActivity, TimerFrequency) | `Timer_CreateOrUpdate`, `TimerCommand_CreateOrUpdate`, `TimerCommandParameter_*`. These rows drive `CVP_TimerController_SVC.MasterTimer`, which HTTP-GETs `TimerCommand.Trigger` (see recon). |
| Value Framework | 24 `CVP_VF_*_CS`, `CVP_VF_Relationships_CS` (28 link entities), `CVP_BenefitAnalysis_CS`, `CVP_CompetitiveIntel_CS`, `CVP_CustomerStory_CS`, `CVP_System_CS` | `<Entity>_CreateOrUpdate/_Delete/_ToggleActive`, `<A>Attach<B>` / `<A>DetachFrom<B>` / `<A><B>UpdateLink`, and `SP_Calculator/Capability/CapabilityExpression/FunctionalUseCase/ServiceOffer/ValueDriver_CreateOrUpdate` (`CVP_SynchronizationSnowflake_BL`, push to Snowflake) |
| Value Proposition | `CVP_ValueProposition_CS` (ExerciseSession/Type/Parameter/Data/Activity, ProfileSalesforce), Knowledge, VF | `ExerciseType_CreateOrUpdate`, `ExerciseParameter_*`, `ValuePropositionCloneSession/DeleteSession/UpdateSessionStatus/TypeRemove`, `ExerciseActivity_DeleteUntilDate`, Calculator/FunctionalUseCase/KnowledgeSet `Attach/DetachExerciseType` |

External systems reached (indirectly, through the called producers): Snowflake (VCOE connection), Salesforce, the
Timer Controller loopback HTTP calls. Direct external calls from the Backoffice: only the Knowledge REST loopback.

### Dependency table (module -> referenced producers, entities/actions seen)
| Module | Producers |
|---|---|
| CVP_Backoffice | all 10 `_CW`; GenesysSpark_TH/_LIB; OutSystemsUI; UltimatePDF; CVP_VF_* (Calculator, Measure, Relationships, Transformation, Journey, IndustryTaxonomy, BusinessUseCase, Capability, Channel, FunctionalUseCase, ImpactStrategy, Persona, ValueDimension, ValueDrivers, XOLevel, BusinessPerformance); CVP_System_CS; CVP_Salesforce_CS; CVP_Knowledge_CS; CVP_CustomerStory_CS; CVP_ValueProposition_CS; CVP_Automation_EOP_CS; CVP_Automation_RV_CS; CVP_TimerController_CS |
| AccessManagement_CW | (System) (158 entities referenced), CVP_REST_CS, OutSystemsUI, GenesysSpark_TH/_LIB |
| Automation_CW | CVP_Automation_CS/_BL, CVP_Automation_EOP_CS/_BL, CVP_Automation_RV_CS/_BL, CVP_Automation_Analysis_CS, CVP_VF_* (Calculator, Relationships, Capability, Channel, EOP, FunctionalUseCase, Journey, Measure, Services, ValueDrivers), CVP_CustomerStory_CS, CVP_ValueProposition_CS, CVP_System_CS, CVP_Salesforce_CS, CVP_AccessRights_LIB |
| Knowledge_CW | CVP_Knowledge_CS, CVP_System_CS, REST -> CVP_Knowledge_BL |
| Salesforce_CW | CVP_Salesforce_CS/_BL, CVP_System_CS, CVP_CustomerStory_CS, CVP_Automation_PIPELINE_BL *(inferred, for `IngestSalesforceDetailsForSingleOpportunity`)* |
| Snowflake_CW | CVP_Snowflake_CS/_BL, CVP_AccessRights_LIB |
| Synchronization_CW | CVP_Synchronization_CS |
| System_CW | theme only |
| TimerController_CW | CVP_TimerController_CS (and its CRUD wrappers) |
| ValueFramework_CW | 24 CVP_VF_*_CS + CVP_VF_Relationships_CS, CVP_SynchronizationSnowflake_BL, CVP_BenefitAnalysis_CS, CVP_CompetitiveIntel_CS, CVP_CustomerStory_CS, CVP_Salesforce_CS, CVP_System_CS, CVP_AccessRights_LIB, (System) dev/publishing entities |
| ValueProposition_CW | CVP_ValueProposition_CS/_BL, CVP_VF_*, CVP_Knowledge_CS, CVP_Salesforce_CS, CVP_System_CS, CVP_AccessRights_LIB |

Producer module for each referenced action was not resolved one by one: module attributions above come from the
entity references and naming *(partly inferred)*.

## 6. Data owned
Only UI navigation static entities (no business data). Details: `../01-data-model/CVP_Backoffice_<Area>_CW.md` (9 files; Backoffice shell and System_CW own none).

## 7. Deviations from os-standards (short list)
| Sev | Element | Finding |
|---|---|---|
| BLOCKER | All modules | No application roles; screens `Registered` only; admin actions callable by any authenticated user (§6). Server-side checks in producers unverified. |
| BLOCKER | Snowflake_CW `ConnectionSettingDetail` | `SnowflakeConnection.Password` read by a client aggregate and bound to `Input_Password`: secret sent to the browser (§4, §6). |
| BLOCKER | Snowflake_CW `ConnectionSettingTesting/ExecuteOnClick` | Calls `RunSnowflakeSQL` with user-typed SQL: arbitrary SQL on Snowflake from the UI (§6). |
| BLOCKER | TimerController_CW | Any registered user can edit `TimerCommand.Trigger` URLs that the server timer GETs (SSRF / arbitrary trigger) (§6). |
| MAJOR | Knowledge_CW | REST loopback to own platform's BL, hardcoded Dev BaseURL, Authentication None; should be a direct reference or Service Action, URL per environment (§2, §7). |
| MAJOR | AccessManagement_CW | References 158 `(System)` entities; `ActivateAllUsers` (unused, no role check, activates every inactive user) and `GetUsersToDownload` (unused, all users unbounded) left in the module (§1, §6). |
| MAJOR | `_CW` layer | Modules named Core widgets but hold end-user admin flows and call writes directly; Backoffice-specific `_CW` are not reusable Core (canvas naming mismatch; acceptable as End-User split *(review)*). |
| MAJOR | CVP_Backoffice | Many unused references (Salesforce, Knowledge, EOP, Timer, System entities in the shell), `TimerController_CS/SyncActivity` vs `CVP_Synchronization_CS/SyncActivity` duplicated concept. |
| MINOR | BenefitCalculatorDefinition | Aggregates on `CVP_VF_*` directly in the shell module (logic outside the `_CW` pattern). |
| MINOR | All | No descriptions on screens, blocks, static entities; breadcrumb on Automation links to `/CVP_Backoffice/CustomerStories` (non-existent screen, copy-paste); inline `CustomStyle`. |
| MINOR | System_CW | Empty module referenced by the app. |

## 8. Open questions
1. Who is meant to use the Backoffice (VCoE admins only?) and is the URL restricted at network/IdP level?
2. Do the Core/BL wrappers called here (`Admin_*`, `SnowflakeConnection_CreateOrUpdate`, `API_Key_*`, VF wrappers) check roles server-side? *(unverified)*
3. What is the effective URL of the Knowledge REST consumers in Pre-prod/Prod (Service Center override)? *(unverified)*
4. Is `SystemSettings` / `System_CW` planned or obsolete? Are AccessManagement Roles/Organizations planned?
5. RV "Summary + Analysis" is inactive: retired or pending?
6. Dev vs PROD: Dev changes of 2026-11-16 (Backoffice, Automation, VF, VP) not compared with PROD versions.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| UI navigation | Area navigator static entity `<Area>NavigatorItem` (Id, Label 50, Order, Is_Active), sometimes with `<Area>Section` | Salesforce_CW -> SalesforceNavigatorItem; Timer_CW -> TimerNavigatorItem; Automation_CW -> AutomationItem/AutomationSection | 9/9 UI `_CW` have one; 7/9 named `*NavigatorItem` | New |
| UI structure | Shell screen per area + navigator block + `If` per item; `NavigateTo(ToSection, ToItem)` event; locals `ActiveSection`/`ActiveItem` | CVP_Backoffice -> Automation | 1 read in full, 10/10 screens follow the naming *(inferred)* | New |
| Block folders | UI flows `<Area>CoreBlocks`, `<Area>DetailBlocks`, `<Area>Navigator` (+ `Relationships`, `Extended`) | AccessManagementCoreBlocks, SnowflakeDetailBlocks, TimerNavigator, ValueFrameworkRelationships | 8/9 UI `_CW` | New |
| Link actions | `<A>Attach<B>`, `<A>DetachFrom<B>` (some `Detach<B>`), `<A><B>UpdateLink` | BusinessUseCaseAttachPersona, CalculatorDetachValueDriver, CapabilityValueDriverUpdateLink | ~45 in ValueFramework_CW, ~85% `DetachFrom` | New |
| Export actions | `Get<X>ToDownload` / `Collect<X>ForDownload` server actions returning Excel binary | GetUsersToDownload, GetKPIsForDownload, CollectTelemetryForDownload | 9 across 4 modules (mixed verbs) | Inconsistency (two verbs) |
| Admin actions | `Admin_<Verb><Object>` / `RV_Admin_<Transition>` | Admin_TruncateControl, RV_Admin_05a05bTo04a, Admin_SnowflakeTruncateActivityLog | 14 | New |
