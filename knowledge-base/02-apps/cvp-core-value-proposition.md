# CVP Core Value Proposition

Source: Dev (gcsi-dev) export in `oml-data/dev-modules/CVP Core Value Proposition`, read only with `oml` 2.6.0 (inspect, describe, query, map), 2026-12-07, os-architect (Wave 2b, full depth). 3 modules: `CVP_ValueProposition_CS` (Service), `CVP_ValueProposition_BL` (Service), `CVP_ValueProposition_CW` (Reactive blocks). All three loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_ValueProposition_CS.md](../01-data-model/CVP_ValueProposition_CS.md). Related: [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md), [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md), [cvp-core-calculator-builder.md](cvp-core-calculator-builder.md), [cvp-core-value-framework.md](cvp-core-value-framework.md).

**Function (landscape row):** Session engine of every Value Proposition / calculator app: registers app types (ExerciseType), creates and stores user sessions (key/value JSON, profiles, Salesforce link, activity log), clones sessions, and offers the shared Save / Clone UI blocks and e-mails; the hub that about 25 apps call to save and load their state.

## 1. Purpose
Every customer-facing calculator or analysis app (Value Proposition of Use Case, AI Resource Assessment, Connected Insights, TCO apps, Fair Use, ...) is registered here as an **ExerciseType**. When a user starts the app a **session** (ExerciseSession) is created with a random 16-character **Key**; the app saves its state as labelled JSON rows (`ValuePropositionSaveData(SessionId, Label, Data)`) and reads it back (`ValuePropositionLoadData`). The module also records usage (activity log), attaches Salesforce account/opportunity to a session, clones a session together with its benefit analysis, and exposes the Save / Clone dialog blocks that apps embed. It has no application of its own: end-users never open it directly.

## 2. Modules
| Module | Layer (by suffix) | Owns | Purpose | Last modified in export |
|---|---|---|---|---|
| CVP_ValueProposition_CS | Core (`_CS`) | 16 entities (10 server, 6 static) | Entities and CRUD wrappers for types, sessions, data, activity, parameters, profiles | 2026-09-14 |
| CVP_ValueProposition_BL | Core (`_BL`) | 5 structures, 43 server actions, 2 exceptions | Session lifecycle, data store API, profiles, Salesforce link, activity log, type maintenance, clone | 2026-11-02 |
| CVP_ValueProposition_CW | Core widgets (`_CW`), Reactive (blocks only) | 2 static entities, 9 blocks, 1 screen, 6 server actions, 8 e-mail screens | Save and Clone dialogs (`ValuePropositonSave`, `PackageSave`), profile blocks, e-mails, redirector | 2026-11-02 |

Dependency direction: CW -> BL -> CS; BL also -> `CVP_BenefitAnalysis_CS` and `CVP_VF_*` (see §6). No upward references seen; one app-level cycle exists with the Value Framework (see §6, deviations).

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Exercise type | A registered app (name, AppURL, AssetURL for the report, logo, tags) plus parameters and the profiles it requires. Looked up by URL (`ValuePropositionTypeGetIdByURL`, `like '%URL%'`) | ExerciseType, ExerciseParameter |
| Exercise parameter / tag | Per-type configuration: AppName, AppCategory, AppIntroText, linked calculators / use cases, Knowledge Hub on/off, show taxonomy, callback handler, value-nudge e-mail template | ExerciseParameterTag (13 tags) |
| Exercise session | One run of an app by a user; Key is the shareable link secret; statuses InProgress -> InternalApproval -> CustomerApproval -> Completed / Upgraded / Archived / Retired / Abandoned / Lead-generated / Automated | ExerciseSession, ExerciseStatus |
| Session data | Key/value JSON rows per session. Standard labels seen: `Session Control` (structure SessionControl: BenefitAnalysisId, benefit level, hurdle rate, schedule, currency, payback method, selected calculator, app name/category), `BenefitId` (`{"BenefitId":n}`), `Save Options` (how the session was saved) | ExerciseData (TC-OTHER-03) |
| Profiles | Optional structured context of the session: customer (type, job function/level, operation size, maturity), finance (schedule duration, growth, hurdle rate), localization (region, country), Salesforce (account, opportunity, partner, owner) | Profile* |
| Activity | Usage log: visit, navigation, session create/open/complete, data/setting change, interaction, asset download | ExerciseActivity |
| Save options | Where a finished session is attached: Salesforce Opportunity (by URL), Salesforce Account (by URL) or Standalone package (Marketing use, Opportunity-without-account, ...); consultants and partners use the standalone path | CW blocks, static TypeOfSave, StandalonePackageType |
| Clone | Copy of a session: new session, copy of all data rows, new BenefitAnalysis with copies of calculators, transformations, measures and rec/imp rows | VP_BL clone actions |

## 4. Business rules found in logic
1. **Create session**: status InProgress; Key = `GeneratePassword(16, True)`; audit stamped (`ExerciseSession_CreateOrUpdate`).
2. **Save data** is an upsert on (SessionId, Label) (`ValuePropositionSaveData`); `BulkSaveData` loops over it; `LoadData` returns `HasData` + text.
3. **Open session** by Key returns `FoundSession` + SessionId; there is no owner check: anyone with the Key can open the session *(inferred; consumers' behaviour not verified)*.
4. **Clone session** (`ValuePropositionCloneSession(SessionId, NewName, isStandalone)`): new session InProgress -> copies every ExerciseData row -> reads the `BenefitAnalysisId` from the `Session Control` and `BenefitId` rows -> creates an empty BenefitAnalysis (`GetNewBenefitId`) and rewrites the ids inside both JSON rows -> `BenefitAnalysisClone` copies calculators, transformations, measures and rec/imp rows. Not standalone: re-attaches the original session's Salesforce opportunity to the clone. The measures loop is truncated in the read output; copy of measures *(unverified)*.
5. **Delete session** deletes its ExerciseData rows then the session; profiles and activity are not deleted (`ValuePropositionDeleteProfiles` is private and never called).
6. **Create profile** (`ValuePropositionCreateProfile`): reads the type's `RequiresProfile*` flags and creates the profile entities with Id = SessionId, stamping `Requires*`/`Has*` on the session. The If nesting reads Customer -> Finance -> Localization -> Salesforce: each deeper profile is created only if the shallower one is required *(inferred from nested Ifs; can skip required profiles)*.
7. **Attach Salesforce** account/opportunity: updates `ProfileSalesforce` for the session, raises `SalesforceProfileNotFound` if the profile row does not exist.
8. **Save dialog** (CW block `ValuePropositonSave` / `PackageSave`): validates; saves option JSON as `Save Options`; renames the session; for Opportunity: resolves the 18-digit id from the pasted URL through `CVP_Salesforce_BL`, loads the opportunity and its account, updates the account on the opportunity, attaches the opportunity to the session, e-mails the user a link `AssetURL + "Key=" + SessionKey`; raises "Invalid Opportunity!" / "Invalid Account!". Standalone or Consultant user type: opportunity and account are set to null.
9. **Remove type** deletes parameters, detaches calculators and use cases (through `CVP_VF_Relationships_BL.*DetachFromExerciseType`), then deletes the type. `ValuePropositionTypeHasSessions` is a helper for the Backoffice *(use as a guard inferred)*.
10. **Activity purge**: `ExerciseActivity_DeleteUntilDate` row by row.

## 5. Public surface (what other apps call)
| Group | Actions (module CVP_ValueProposition_BL unless noted) |
|---|---|
| Data store | `ValuePropositionLoadData` (199 call sites), `ValuePropositionSaveData` (131), `BulkSaveData`, `CloneData` |
| Session | `CreateSession`, `OpenSession` (unused in the map), `CloneSession`, `DeleteSession`, `RenameSession`, `UpdateSessionStatus` (23 call sites) |
| Profile / Salesforce | `CreateProfile`, `AttachSalesforceAccount/Opportunity`, `GetSalesforceAccount/Opportunity` |
| Activity | `ExerciseActivityLog{Visit, Navigation, Interaction, DataChange, SettingChange, AssetDownload, OtherActivity}`, `ExerciseActivitySession{Create, Open, Complete}`, `ExerciseActivityProfile{Save, Cancel, Interact}` (several unused) |
| Type | `TypeGetIdByURL`, `TypeGetParameter`, `TypeGetParameterDefinitions`, `TypeHasParameters`, `TypeHasSessions`, `TypeRemove`, `TypeRemoveParameters`, `TypeDetachCalculators/UseCases`, `ValuePropositionSaveParameter` (empty), `DropParameter` |
| Blocks (CW) | `ValuePropositonSave` (typo), `PackageSave`, `PackageIntro`, `ValuePropositionProfile` (events CancelSaveEvent, MoveToCloneEvent, SaveCompleteEvent, EditOpportunityEvent), profile blocks (ProfileCustomer/Finance/Salesforce/ExerciseSession, private), `PopupAutomationMessage` |
| Service actions | none exposed (no `_API`); `CVP_ValueProposition_CW.SendExerciseSessionPDF` (5 call sites from 4 apps) and `SendAuthCodeMFA` (called by `CVPCoreAuthentication_BL`) are public server actions in the CW |

Consumers of `CVP_ValueProposition_BL` (calls summed by the map): UseCaseValueProposition, ConnectedInsights, FairUseAllocations, AIResourceAssessment, FairUseBillProjection, EmissionsEvaluator, ApplicationTemplate, CXEvolutionTCO, PureBridgeTCO, TCOBenchmarkCostComparison/Projection, ValueOfBeyondCX, ai_value_calculator, WebLeadGenerationCapabilityUseCase, CustomerIntent, IBDSurveyTaker, CloudCXTCO, CVP_Workforce_CW, CVP_ConnectedInsights_CW, CVP_ValueProposition_CW, CVP_Backoffice_ValueProposition_CW, CVP_CostAnalysis, CVP_ValueDiscovery_BL, CVP_ValuePropositions, and the Core modules `CVP_Automation_AnalysisBenefits_BL`, `_AnalysisInsights_BL`, `_AnalysisTokens_BL`, `CVP_TokenAnalysis_BL`. `ExerciseData` is also read directly by AIResourceAssessment, FairUseBillProjection, FY26DataExtractor, PowerpointGenerationService, IBDSurveyTaker and others (map "data touchers"), bypassing the BL.

## 6. How a Value Proposition session, a calculator run and a benefit analysis relate
```mermaid
flowchart TD
  subgraph Apps["End-user calculator apps (UseCaseValueProposition, ai_value_calculator, WebLeadGeneration..., Automation)"]
    U[User or Automation pipeline]
  end
  subgraph VP["CVP Core Value Proposition"]
    VPBL[CVP_ValueProposition_BL]
    VPCS[(ExerciseType / ExerciseSession / ExerciseData / Profiles / Activity)]
    VPCW[CVP_ValueProposition_CW Save + Clone blocks]
  end
  subgraph BA["CVP Core Benefit Analysis"]
    BACS[(BenefitAnalysis / Calculator / Measure / Transformation / RecAndImp / Summary)]
  end
  subgraph CR["CVP Core Calculator Runner"]
    RUN[CVP_CalculatorRunner_BL RecalculateAll / CalculateCurrent]
    CRW[CVP_BenefitsAnalysis_CW client calc and number format]
  end
  subgraph VF["CVP Core Value Framework (master data)"]
    VFD[(Calculator, CalculationStep, Measure, Transformation, KPI links)]
  end
  subgraph CB["CVP Core Calculator Builder"]
    CBBL[CVP_CalculatorBuilder_BL + CW blocks]
  end
  U -->|1 CreateSession + Log activity| VPBL --> VPCS
  U -->|2 BenefitAnalysis_CreateOrUpdate| BACS
  U -->|3 SaveData Label BenefitId and Session Control| VPBL
  U -->|4 Attach calculators, InputsSetup, enter inputs| BACS
  BACS -.reads defaults and structure.-> VFD
  U -->|5 RecalculateAll| RUN
  RUN -.reads steps, measures, transformations.-> VFD
  RUN -->|ValuesAndTotalsUpdate, RecAndImp upsert| BACS
  RUN -->|CalculatorKPIReconciliationUpdateValues, KPI reconciliation| VFD
  U -->|6 Save / Clone dialog| VPCW --> VPBL
  VPBL -->|CloneSession: new BenefitAnalysis + copies| BACS
  CBBL -->|defines calculators, steps, formulas| VFD
```
**Step by step** (verified in `UseCaseValueProposition.ValueAnalysisSetup` and in the map's call graph; the same pattern appears in `ai_value_calculator` and `CVP_Automation_AnalysisBenefits_BL.CreateSessionAndAnalysis`):
1. **Session**: the app calls `ValuePropositionCreateSession(ExerciseTypeId)` and `ExerciseActivitySessionCreate`. The Key becomes part of the app URL.
2. **Analysis**: the app calls `CVP_BenefitAnalysis_CS.BenefitAnalysis_CreateOrUpdate` (status New, name "BenefitAnalysis_<datetime>") and stores the new id **in the session** as JSON (`BenefitId` and `SessionControl.BenefitAnalysisId`). The link session -> analysis is therefore data inside `ExerciseData`, not a foreign key (TC-OTHER-03).
3. **Setup**: calculators are attached (`BenefitAnalysisCalculatorAttach`, or `SetupValueOfAI` for functional use cases) and `BenefitAnalysisInputsSetup` creates one `BenefitAnalysisMeasure` per measure of the attached calculators (default values) and one `BenefitAnalysisCalculatorTransformation` per transformation (Conservative / Likely / Optimistic values from the Benchmark app `CVP_Benchmark_BL.GetBusinessImpactLevelsForTransformation` when available, else the transformation's default value; confidence level "Benchmark Based").
4. **Edit**: the user changes input values and impact values; the app saves through `BenefitAnalysisMeasure_*`, `BenefitAnalysisRelationshipsUpdate`, `...TransformationValuesUpdate`.
5. **Run**: `CVP_CalculatorRunner_BL.RecalculateAll(BenefitAnalysisId, IsVoiceOnly, IsDigitalOnly)` (Service Action) reads the attached calculators, their steps/formulas, measures and transformations, evaluates the formulas for each of the three scenarios, writes annual totals (monthly x 12) and Reconciliation/Impact results back into the Benefit Analysis entities, writes per-calculator KPI values into `CalculatorKPIReconciliation`, and rebuilds the per-KPI table `BenefitAnalysisKPIReconciliation` with Advanced SQL (both in `CVP_VF_Relationships_CS`). Details in [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md). The browser-side twin (`CVP_BenefitsAnalysis_CW.CalculateResult`, `CalculateNetPresentValue`) lets the app preview without a server round trip.
6. **Save / share**: `ValuePropositonSave` block stores `Save Options`, names the session, ties it to a Salesforce Opportunity/Account or to a standalone package, e-mails the report link with the session Key. `ValuePropositionUpdateSessionStatus` moves the status (InProgress -> Completed ...).
7. **Clone**: `ValuePropositionCloneSession` duplicates session data and calls `BenefitAnalysisClone`, creating a **new** BenefitAnalysis so that the two sessions diverge independently.
8. **Automation path**: `CVP_Automation_AnalysisBenefits_BL` (EOP / RV pipelines) does the same sequence server-side (create session, create analysis, `BenefitAnalysis_SetCalculator` -> `InputsSetup`, `BenefitAnalysis_Session_Execute` -> `RecalculateAll`, then roll-ups into `BenefitAnalysisCapability/ValueDriver/Solution`), status `Automated` (see [../../projects/cvp-core-automation/docs/00-recon.md](../../projects/cvp-core-automation/docs/00-recon.md)).

**Who owns what:** VP owns *who/when/how the user got there* (session, key, status, saved options, activity); Benefit Analysis owns *the numbers the user entered and the results*; Calculator Runner owns *how results are computed*; Value Framework owns *what a calculator is* (steps, formulas, measures, transformations, KPI definitions); Calculator Builder is the *authoring tool* of VF calculators and is not part of the run path.

### Producer / consumer table
| Producer | Consumers seen |
|---|---|
| CVP_ValueProposition_CS | CVP_ValueProposition_BL (35 calls), CVP_Backoffice_ValueProposition_CW (type, parameter, activity maintenance), `CVP_VF_Relationships_CS` references `ExerciseType` (link entities) |
| CVP_ValueProposition_BL | ~25 apps and Core modules listed in §5 |
| CVP_ValueProposition_CW | AIResourceAssessment, ConnectedInsights, FairUseBillProjection, UseCaseValueProposition (`SendExerciseSessionPDF`), `CVPCoreAuthentication_BL` (`SendAuthCodeMFA`); blocks are embedded in the end-user apps *(inferred; block usage is not traced by the map)* |
| CVP_BenefitAnalysis_CS | consumed by VP_BL (create analysis, clone, load calculators) |
| CVP_VF_Calculator/Channel/Measure/Transformation/FunctionalUseCase_CS, CVP_VF_Relationships_CS/BL | VP_BL (clone of Calculator/Measure/Transformation rows; type detach through `CalculatorDetachFromExerciseType`, `FunctionalUseCaseDetachFromExerciseType`) |
| CVP_Salesforce_CS / `CVP_Salesforce_BL` | VP_CS (profile FKs), VP_BL, VP_CW (opportunity/account lookup by URL, update account on opportunity) |
| CVP_System_CS, CVP_Knowledge_CS, CVP_AccessRights_LIB, GenesysGlobalWeb_LIB / _TH, HTTPRequestHandler, OutSystemsUI | CS (profile static entities, KnowledgeAsset), CW (user type, UI, domain) |

## 7. Integrations, timers, settings, roles
- REST / SOAP: none exposed or consumed. Salesforce data is read through `CVP_Salesforce_BL` (outside this app). No timers, no Advanced SQL, no site properties (system ones only), no secrets. E-mails: `IBDAuthenticationCode` (authentication code mail sent by `SendAuthCodeMFA`, called by `CVPCoreAuthentication_BL`; name suggests the IBD survey app, unverified), `ExerciseSessionSave` (report link), PDF mail (`SendExerciseSessionPDF`; template name not read), 8 e-mail screens in flows `Emails`, `EmailNotifications`, `EmailHandling`.
- **Roles: none defined in any of the three modules.** The only screen, `EmailHandling/Redirector(URL)`, allows Anonymous and Registered. Authorisation relies on the end-user apps and on possession of the session Key.
- Exception handling: no `OnException` handler found in the CW flows (the flows exist but `onException` is not set on them; `UserException1` is raised by the Save block) *(unverified for blocks)*.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no server-side authorisation in any `_CS` wrapper or `_BL` action (session read/write/delete/clone by Id or Key, `ExerciseType_Delete`, parameter writes) | §6: any referencing app can read or delete any user's session; sessions are addressed by Id or a 16-char key that appears in URLs and e-mails (IDOR by design) | Add ownership/role checks in a `_CS` facade; make Id-based actions private; treat Key as the secret only for read-only share links |
| MAJOR | `EmailHandling/Redirector(URL)` is open to Anonymous and navigates to any URL with `window.location.href` | Open redirect (phishing through a company link; §6 input trust) | Allow-list the target host or remove the screen |
| MAJOR | Business logic in the UI module: Salesforce resolution, validation and e-mail sending live in client actions of the `ValuePropositonSave` / `PackageSave` blocks and in `SavePackage`; the two blocks duplicate each other (same events, actions, structure) | §1/§5: reusable logic belongs in `_BL`; duplicates diverge | Move to one `_BL` action `SaveSession(...)`; keep one block |
| MAJOR | App-level cycle with the Value Framework: `CVP_VF_Relationships_CS` references `CVP_ValueProposition_CS` (ExerciseType) while `CVP_ValueProposition_BL` references `CVP_VF_*` (strong: `Relationships_BL` detach actions) | §1 rule 5: no circular app dependencies | Move the three ExerciseType link entities to `_CS` of the VP app, or call VF through service actions |
| MAJOR | The BL is a shared store used by ~25 apps (199 + 131 call sites) with string labels and untyped JSON; `ExerciseData.Data` is Text 1024 | Hidden schema per app; truncation risk; every change is a mass-impact publish | Version the labels, add size, document labels per app; consider typed tables for `Session Control` |
| MAJOR | Session delete leaves profiles and activity rows (Protect / Ignore delete rules; `ValuePropositionDeleteProfiles` never called) | Delete can fail or leave orphans *(inferred)* | Call the profile delete; decide purge policy |
| MAJOR | `ValuePropositionCreateProfile` nests Ifs so a required profile can be skipped; `ValuePropositionTypeGetIdByURL` matches `like '%URL%'` (first partial match) | Wrong profile/type in edge cases | Independent Ifs; exact match on a normalised URL |
| MAJOR | `SendExerciseSessionPDF` / `SendExerciseSessionSave` take `UserId` from the caller and e-mail a link containing the session Key | Spoofable recipient / key leakage by mail *(inferred)* | Use `GetUserId()` inside the action |
| MINOR | Reads of `ExerciseData` outside the BL by other apps (AIResourceAssessment, FairUseBillProjection, FY26DataExtractor, PowerpointGenerationService, ...) | Bypasses the API | Route through `LoadData` |
| MINOR | Dead or unused: `ExerciseTypeContent`, `ValuePropositionOpenSession`, `ValuePropositionSaveParameter` (empty), `SaveProposition`, `CloneProposition` (empty CW actions), 5 `_ToggleActive`, several `ExerciseActivityProfile*`; typos `ValuePropositonSave`, `Porfile`, `UserException1`; descriptions missing on most BL actions | Dead weight | Retire |
| INFO | CW references `GenesysGlobalWeb_LIB/_TH` and the BL/CS carry references named `CVP_VF_ExperienceJourney_CS` (same key as `CVP_VF_Journey_CS`, inferred): outdated reference name | Stale producer name in the references | Refresh references |

## 9. Open questions
1. Is `ValuePropositionOpenSession` used by the apps (the map shows no caller), or do they read `ExerciseSession` by Key directly?
2. Who is allowed to open a session by Key (the creator only, anyone with the link)? Is the Key intended to be a secret?
3. Is the Redirector screen used by any e-mail link, and which hosts does it need to reach?
4. Should `Save Options` and `Session Control` become typed entities (they carry the BenefitAnalysisId)?
5. Is `PackageSave` an older copy of `ValuePropositonSave` (same logic, different intro)?
6. Which retention applies to `ExerciseActivity` (the purge is manual from Backoffice)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_<CS/BL/CW>` | CVP_ValueProposition_CS, _BL, _CW | 3/3 | Matches TC-MOD-01 |
| CRUD wrappers | `<Entity>_CreateOrUpdate/_Delete/_ToggleActive` in folders `<Concept>APIs` | CVP_ValueProposition_CS -> ExerciseSession_CreateOrUpdate, ProfileCustomer_ToggleActive; folders ExerciseSessionAPIs, ProfileCustomerAPIs | 26/26 CS actions | Matches TC-ACT-01, TC-OTHER-01 |
| Audit branch | `If Id = NullIdentifier()` -> CreatedOn/By, then Updated* | ExerciseSession_CreateOrUpdate | 1/1 read in full | Matches TC-ACT-04 |
| Wrapper prefix | `ValueProposition<Verb><Object>` for BL, `ExerciseActivity<Log/Session>...` for the log | ValuePropositionCreateSession, ExerciseActivityLogNavigation | 43/43 BL actions | New |
| BL folders | `DataAPIs`, `SessionAPIs`, `ProfileAPIs`, `TypeAPIs`, `ParameterAPIs`, `ExerciseActivityAPIs` | CVP_ValueProposition_BL | 6/6 | Matches TC-OTHER-01 (variant, concept-by-area) |
| Session store | Per-session JSON key/value rows in ExerciseData with Label | ValuePropositionSaveData(Label "Session Control"/"BenefitId"/"Save Options") | 3 labels read, 25 consumer apps | Matches TC-OTHER-03 |
| Entity naming | static entity Ids Integer with `Label` 50, `Order`, `Is_Active` | ExerciseStatus, ExerciseActivityType, ExerciseParameterTag | 6/6 | Matches TC-ENT-03 |
| Id type | Entity Id Long Integer except `ExerciseType` (Integer) | ExerciseType | 9/10 | Matches TC-ENT-01 (1 outlier) |
| Exceptions | `<Entity>NotFound` | ExerciseSessionNotFound, ProfileSalesforceNotFound | 8/8 + 2 in BL | Matches TC-OTHER-02 |
| Typos kept | Misspelled names stay for compatibility | RequiresCustomerPorfile, ValuePropositonSave | 3 | Inconsistency (not a convention) |
| UI block flows | Flow per capability: `PackageSave`, `ValuePropositionSave`, `ValuePropositionProfile`, `EmailHandling`, `ReusableBlocks` | CVP_ValueProposition_CW | 9/9 flows | Differs from TC-UI-01 (`<Concept>Blocks<Category>`) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Exercise | One use of a Value Proposition / calculator app, stored as an ExerciseSession | CVP_ValueProposition_CS entities |
| Exercise type | Registered app (calculator or analysis) with AppURL, AssetURL and parameters | ExerciseType |
| Session key | 16-character random text identifying a session in URLs and e-mails | ExerciseSession_CreateOrUpdate |
| Session Control | JSON structure kept by each app in ExerciseData (benefit level, hurdle rate, schedule, currency, BenefitAnalysisId, selected calculator) | structure SessionControl |
| Package / standalone package | Save option that is not tied to a Salesforce opportunity (marketing use, consultant, opportunity without account) | TypeOfSave, StandalonePackageType |
| Profile (customer / finance / localization / Salesforce) | Structured context attached 1:1 to a session | Profile* entities |
