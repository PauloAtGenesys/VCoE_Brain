# CVP IBD Survey Taker

Source: Dev (gcsi-dev) `.oml` read only with `oml` (inspect / describe / map), 2026-12-07, os-architect (Wave 3). 1 module, `IBDSurveyTaker` (Reactive, End-User, last modified in Dev 2026-12-07 04:41 UTC). It owns no entities, so there is no data-model file. All data belongs to [CVP Core Value Discovery](cvp-core-value-discovery.md) ([data model](../01-data-model/CVP_ValueDiscovery_CS.md)). Access uses [CVP Core Authentication](cvp-core-authentication.md), and session state uses [CVP Core Value Proposition](cvp-core-value-proposition.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Customer-facing "Impact by Design Study" survey. An invited participant opens a link, proves their email with a one-time code, rates the CX/EX maturity of each discovery scope, sets scope priorities, links challenges, goals and KPIs to answers, and sees a maturity radar summary.

## 1. Purpose
This is the participant side of a Value Discovery engagement. A Genesys analyst sets up the engagement in `CVP_ValueDiscovery` (IBDDashboard). That module sends the `IBDSurveyEmail` e-mail ("You're Invited to Complete the Impact by Design Survey"), and the link in it goes to this app with `Key` (the ExerciseSession key of the engagement), `SessionId` and `SurveyTakerId`. Participants are **not platform users**: they open the screens as Anonymous. Identity rests only on the email OTP of `CVPCoreAuthentication_BL`. A logged-in Genesys **Employee** (`CVP_AccessRights_LIB.IdentifyUserType`) skips the OTP and goes straight to the survey.

## 2. Modules
| Module | Type / layer | Owns | Purpose |
|---|---|---|---|
| IBDSurveyTaker | Reactive, End-User | 14 screens, 37 blocks, 13 server actions, 4 client actions, 7 structures; no entities | Survey journey UI |

Structures (private): `FrameworkConfiguration` > `ParentScopesConfiguration` > `DiscoveryScopeConfiguration` (framework > tier-1 scope > scope with question, built in memory to drive navigation), `RadarChartStructure`, `DiscoveryScopeMaturityStruct`, `ScopeBasicStructure`, `ViewAccessDropdownStructure`.

## 3. Screens and what the user does
All screens take `Key` + `SessionId` (ExerciseSession Identifier), and some also take `SurveyTakerId`. **13 of 14 screens allow Anonymous** (only `WelcomeLEGACY` requires Registered).

| Flow / Screen | Roles | What the user does | Logic / Core consumed |
|---|---|---|---|
| MainFlow / Welcome | Anonymous, Registered | Reads the study introduction (account and engagement name in the header) and clicks Start. An Employee is redirected to ValueDiscovery. | Aggregate ValueDiscovery by SurveyTakerId; Data Action `IdentifyUserType` |
| MainFlow / Email | Anonymous, Registered | Types their work email, accepts the terms, and sends the code | `CVPCoreAuthentication_BL.CreateAndSendAuthCode`; on success saves `SessionControl` (SurveyTakerId, Email, ValueDiscoveryId) as JSON label "Session Control" through `CVP_ValueProposition_BL.ValuePropositionSaveData` |
| MainFlow / Access | Anonymous, Registered | Types the verification code, or resends it / changes the email | `ConfirmAuthCode` -> navigate to BeforeYouBegin. The OTP gate is **client navigation only** |
| MainFlow / BeforeYouBegin | Anonymous, Registered | Reads the instructions | `ValuePropositionLoadData("Session Control")` in OnInitialize |
| MainFlow / MaturityLevels | Anonymous, Registered | Reads the maturity-level scale | same |
| MainFlow / ValueDiscovery | Anonymous, Registered | Main survey. Steps through framework > scope pages (Back / Next, navigator, progress bar, scope video iframe), answers each question (maturity level dropdown, "highest priority" toggle, technology used), drags scopes to prioritise them, links challenges / goals / KPIs, reviews all frameworks and submits | Data Action `InitialLoad` (builds FrameworkConfiguration, calls `GetSurveyAnalysisTier`, `SetupSurveyTakerDiscoveryScopePriority`, `GetDiscoveryScopeVideo`, `GetNumberOfQandA`); blocks below |
| MainFlow / Summary | Anonymous, Registered | Views the maturity radar chart per framework | Data Action `InitialLoad` + `CVP_ValueDiscovery_BL.DiscoveryScope_GetStructureName` **per answer (N+1)**; OutSystemsCharts |
| MainFlow / Review | Anonymous, Registered | Static review page with a "Submit" button that goes to Confirmation (other button: `Temp`, empty) | none |
| MainFlow / Confirmation | Anonymous, Registered | Thank-you page | none (no status is saved, see section 5) |
| MainFlow / NewValueDiscovery | Anonymous, Registered | Analyst-style setup: picks frameworks, industry / vertical / business line, Salesforce URL | **Writes** `ValueDiscoveryFramework_CreateOrUpdate` / `_Delete`; dropdown inputs are bound but never saved *(legacy, copied from the analyst app, inferred)* |
| MainFlow / OpenValueDiscovery | Anonymous, Registered | Paged, sortable table of **all** ValueDiscovery records with status and creator | Aggregate with no filter (max MaxRecords + Pagination). Row action `OpenValueDiscovery` is empty |
| MainFlow / WelcomeLEGACY | Registered | Old welcome page | aggregate only |
| Common / Login, InvalidPermissions | Anonymous, Registered | Local username/password login (`DoLogin` -> `Users.User_Login`), permission error | template screens |

Main blocks (flow `SupportBlocks`): `QuestionBlock` (one question; saves on `OnParametersChanged` and `OnDestroy` through `SaveQuestionAnswer`), `ChallengesBlock` / `GoalsBlock` / `KPIsBlocks` + `Single<X>Block` (create, edit, delete link, link to answer), `GoalsChallengesKPIsPopupBlock`, `<X>CSV` (list to text), `DiscoveryScopePrioritizationAll` (ReactiveDragDropSort; `UpdateDiscoveryScopePriority`), `DiscoveryScopeReview*` / `DiscoveryFrameworkAllReview` / `...SingleReview` (events `JumpToScope`, `SubmitNow`, `EmailStudyLead`, the last two both mapped to `ToConfirmation`), `NavigatorFrameworkBlock`, `RadarChartBlock`, `PopUpMaturityLevelsBlock` / `PopUpHighestPriority` / `PopUpTechnologyUsed`, `SettingsPopupBlock` and `SendPopupBlock` (both stubs: Send / Create do nothing), `FiltersPopupBlock`.

### Main journey
```mermaid
flowchart LR
  Mail["IBDSurveyEmail link (CVP_ValueDiscovery)"] --> W[Welcome]
  W -->|Employee| VD[ValueDiscovery]
  W -->|external| E[Email]
  E -->|CreateAndSendAuthCode| A[Access]
  A -->|ConfirmAuthCode valid| B[BeforeYouBegin]
  B --> M[MaturityLevels]
  M --> VD
  VD -->|answers, priorities, links| VD
  VD -->|Submit / review page| C[Confirmation]
  R[Review] --> C
  S[Summary] -.-> VD
  N[NewValueDiscovery] -.legacy.-> VD
  O[OpenValueDiscovery] -.legacy.-> O
```

## 4. Data created through Core wrappers
| Data | Core action (module) | Called from |
|---|---|---|
| DiscoveryAnswer (maturity level, highest priority) | `DiscoveryAnswerSave` (CVP_ValueDiscovery_CS) | `SaveQuestionAnswer` <- QuestionBlock |
| QuestionTemplateSurveyTaker (answer counters) | `QuestionTemplateSurveyTaker_CreateOrUpdate`, **in a loop**, one call per template | `SaveQuestionAnswer` |
| SurveyTakerDiscoveryScope (priority) | `SurveryTakerDiscoveryScopeCreateOrUpdate` (looped: one aggregate + one write per scope) | `SetupSurveyTakerDiscoveryScopePriority` (on every ValueDiscovery load), `UpdateDiscoveryScopePriority` (drag-drop, ids parsed from a `&`-separated text) |
| ValueDiscoveryChallenge / Goal / KPI and answer links | `Challenge_/Goal_/KPI_Setup`, `_CreateOrUpdate`, `_LinkAnswer`, `_DeleteLink`, `Challenge_Delete` | Challenges/Goals/KPIs blocks |
| ValueDiscoveryFramework | `ValueDiscoveryFramework_CreateOrUpdate` / `_Delete` | NewValueDiscovery (Anonymous) |
| ExerciseData "Session Control" JSON | `ValuePropositionSaveData` / `LoadData` (CVP_ValueProposition_BL) | Email, then most screens |
| CVPUserResource.AccessCode / SessionStartTime | `CreateAndSendAuthCode`, `ConfirmAuthCode` (CVPCoreAuthentication_BL) | Email, Access |

## 5. Business rules found in logic
- **Tier of the survey** (`GetSurveyAnalysisTier`): the highest `DiscoveryTier` (One / Two / Three) among the scopes of the participant's question templates. Tier One shows questions per tier-1 scope with a video. Tiers Two/Three group by parent scope. The video URL comes from the tier-1 parent scope (`CVP_ValueDiscovery_BL.DiscoveryScope_GetStructure`). The default video is a hardcoded YouTube URL. The nested Ifs use `<> TierTwo or <> TierThree` (always True), so only the order of the rows decides the tier.
- **Question set:** the questions are the active `DiscoveryQuestion` rows of the scopes in the templates linked to the SurveyTaker (`QuestionTemplateSurveyTaker` > `QuestionTemplateDiscoveryScope`), for the engagement whose `ExerciseSessionKey = Key`. The aggregates have **Max Records 50**. A survey with more than 50 questions would be cut silently *(inferred: volume not checked)*.
- **Answer counting:** a question counts as answered when `MaturityLevelId` is set. Progress = answers / questions (`GetNumberOfQandA`, `GetScopeCompletionRate`, `GetFrameworkCompletionRate`). Setting a level for the first time adds +1, clearing it adds -1.
- **Priorities:** at the first load every scope gets a `SurveyTakerDiscoveryScope` row with `Priority = DiscoveryScope.Order`. Drag-drop rewrites `Priority` to the list position.
- **Session validation is switched off.** `ValidateSession` (1-hour sliding session, see [cvp-core-authentication.md](cvp-core-authentication.md)) is wired in 4 OnInitialize flows (BeforeYouBegin, MaturityLevels, Summary, ValueDiscovery) according to `oml map`. But the executed paths do not call it: in Summary the If is `// ValidateSession.IsSessionActive` followed by `True`, and the other three OnInitialize flows only load "Session Control". So once someone has the link (Key + SessionId), the survey works without the OTP.
- **Submission is not recorded.** Submit, Review and Confirmation only navigate. No `SurveyTakerStatus` change and no e-mail to the study lead: the `EmailStudyLead` event is mapped to plain navigation, and `SendPopupBlock.Send` is empty.
- **Employee shortcut:** `IdentifyUserType(GetUserId()) = Employee` -> straight to ValueDiscovery, without the OTP and without a SurveyTaker check.

## 6. Roles, settings, theme, integrations
- **Roles:** no application roles. Only the system roles Anonymous and Registered are used. No server action checks a role or that the SurveyTaker belongs to the caller.
- **Site properties:** only the system ones `TenantId` and `TenantName`.
- **Theme / layout:** `GenesysGlobalWeb_TH` (theme `GenesysWeb_TH`, layout `LayoutGlobalValueOfAI`, Menu/UserInfo), plus `GenesysGlobalWeb_LIB` (logo), OutSystemsUI, OutSystemsCharts (radar), ReactiveDragDropSort. Heavy inline `CustomStyle` (e.g. `color: red; font-size: 14px`).
- **Exception handler:** `Common/OnException` follows the TC-SEC-01 shape, but it uses the module's own `Common/Login` and `Common/InvalidPermissions` instead of the ones in `GenesysGlobalWeb_TH`.
- **External systems:** e-mail only, indirectly (the OTP mail is sent by `CVPCoreAuthentication_BL` -> `CVP_ValueProposition_CW.SendAuthCodeMFA`). YouTube iframes. No REST/SOAP, no Snowflake, no LLM, no timers, no Advanced SQL.

## 7. Dependencies (producer / consumer)
| Direction | Module | App | Elements used |
|---|---|---|---|
| Producer | CVP_ValueDiscovery_CS | CVP Core Value Discovery | 26 entities, 19 wrappers, structures SessionControl, UserInfo |
| Producer | CVP_ValueDiscovery_BL | CVP Core Value Discovery | DiscoveryScope_GetParentScope / _GetStructure / _GetStructureName |
| Producer | CVPCoreAuthentication_BL | CVP Core Authentication | CreateAndSendAuthCode, ConfirmAuthCode, ValidateSession |
| Producer | CVP_ValueProposition_BL / _CS | CVP Core Value Proposition | ValuePropositionLoadData / SaveData / CreateSession, ExerciseActivitySessionCreate; ExerciseSession, SessionData |
| Producer | CVP_AccessRights_LIB | CVP Access Rights | IdentifyUserType, UserType |
| Producer | CVP_Collaboration_CS, CVP_Knowledge_CS / _CW, CVP_VF_IndustryTaxonomy_CS | various | entities / KnowledgeIcon (mostly unused or legacy, *inferred*) |
| Producer | GenesysGlobalWeb_TH / _LIB, OutSystemsUI, OutSystemsCharts, ReactiveDragDropSort, Users, Text | platform / theme | UI |
| Consumer | none | | No module references IBDSurveyTaker (`oml map impact`). It is reached by URL from the `IBDSurveyEmail` e-mail of CVP_ValueDiscovery |

Canvas: End-User -> Core / Foundation only. No upward or side references.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Session/OTP not enforced: `ValidateSession` is disabled (Summary If commented out to `True`, other 3 screens do not call it). 13/14 screens are Anonymous, and server actions (`SaveQuestionAnswer`, `UpdateDiscoveryScopePriority`, `SetupSurveyTakerDiscoveryScopePriority`, Challenge/Goal/KPI wrappers) trust the `SurveyTakerId` / `DiscoveryAnswer` / `ValueDiscoveryId` sent by the client | §6 IDOR: anyone with or guessing a link (sequential SurveyTakerId, SessionId) can read and overwrite another participant's answers. The OTP is a UI step only | Validate the session server-side in every server action and data action (`ValidateSession(SessionId, SurveyTakerId)` plus a check that the SurveyTaker belongs to the ValueDiscovery of `Key`). Derive the SurveyTakerId from the server-side session, not from inputs |
| BLOCKER | `OpenValueDiscovery` (Anonymous) lists **all** Value Discovery engagements (account names, status, creator), and `NewValueDiscovery` (Anonymous) creates / deletes `ValueDiscoveryFramework` links | §6 data exposure and unauthorised writes from a public URL | Delete both legacy screens, or restrict them to an analyst role |
| BLOCKER | Anonymous screen aggregates filtered only by URL inputs (Welcome / Review: `SurveyTaker.Id = SurveyTakerId`, without Key) | Enumerating ids reveals customer account names and engagement names | Filter by Key + SurveyTaker + validated session, ideally in a server-side data action |
| MAJOR | Survey submission not persisted (Review / Confirmation / SubmitNow only navigate; `SendPopupBlock.Send`, `Review.Temp` empty) | The analyst cannot know who finished. Business rule missing *(confirm with the PO)* | Set `SurveyTaker.SurveyTakerStatus = Completed` through a `_CS` wrapper and notify the study lead |
| MAJOR | N+1 and chatty saves: `DiscoveryScope_GetStructureName` per answer (Summary), aggregate + write per scope (priority setup on every load), `QuestionTemplateSurveyTaker_CreateOrUpdate` per template on every answer, nested aggregates in `GetNumberOfQandA`; `SaveAnswers` runs on `OnParametersChanged` / `OnDestroy` | §4 performance: many server round-trips per click | Bulk aggregates, compute priorities once, keep one coarse save action per interaction |
| MAJOR | Max Records 50 on the question and answer aggregates used for navigation and counts | Large templates are silently truncated *(volume unverified)* | Raise the limit to the real maximum, or page by scope |
| MAJOR | Server calls in `OnInitialize` (`ValuePropositionLoadData` on BeforeYouBegin, MaturityLevels, Access) | §4: blocks rendering | Move them to a Data Action / aggregate |
| MAJOR | Hardcoded YouTube default video URL in ValueDiscovery (baseline §2 lists hardcoded URLs as BLOCKER; low risk here because the video is public) | Config in code | Site Property or a field on DiscoveryScope |
| MINOR | Dead/legacy elements: WelcomeLEGACY, Review.Temp, SettingsPopupBlock, SendPopupBlock, FiltersPopupBlock, unused references (CVP_Collaboration_CS, CVP_Knowledge_CS, IndustryTaxonomy) *(inferred unused)* | Maintenance noise, stale dependencies (§1 "reference only what you use") | Remove |
| MINOR | Own `Common/Login` + `InvalidPermissions` instead of the ones in `GenesysGlobalWeb_TH` (TC-SEC-01, Confirmed) | Convention | Point OnException to the theme screens |
| MINOR | Many inline styles; typos in UI text ("receipient", "the on registered"); lowercase booleans (`isCodeCorrect`, `isSame`, `isFirst`) | §4 UI, TC-ATTR-01 | Theme classes, fix text |
| MINOR | Tier If conditions always true (`<> TierTwo or <> TierThree`) | Logic depends on row order | Use `and` / max of tier order |

## 9. Open questions
1. Is the session check disabled on purpose (testing)? Is the app live for customers in Prod?
2. What should "Submit" do: set a SurveyTaker status, e-mail the study lead (`EmailStudyLead`)?
3. Are `NewValueDiscovery` / `OpenValueDiscovery` / `WelcomeLEGACY` still needed?
4. What is the maximum number of questions per survey (Max Records 50)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI state | Screens carry `Key` (Text) + `SessionId` (ExerciseSession Identifier). State is kept as a JSON label in ExerciseData through `ValuePropositionSaveData/LoadData` (label "Session Control") | IBDSurveyTaker -> Email.SendCode, ValueDiscovery.InitialLoad | 12/14 screens | Matches TC-OTHER-03 / TC-OTHER-05 |
| Popups | Boolean `IsPopup<X>` / `Is<X>Popup` + `<X>PopupToggle` screen action | GoalsChallengesKPIsPopupToggle, SettingsPopupToggle, LinkPopupToggle, EditPopupToggle, DeletePopupToggle | 8 pairs | Partly matches TC-UI-03 (TC-UI-03 uses `Popup<X>Toggle`: word order differs) |
| Exceptions | `Common/OnException` global handler in the TC-SEC-01 shape | IBDSurveyTaker -> OnException | 1/1 | Matches TC-SEC-01, except that Login/InvalidPermissions are local |
| Block flows | All support blocks in one flow `SupportBlocks` | QuestionBlock, SingleKPIBlock | 30/37 blocks | Contradicts TC-UI-01 (inconsistency) |
| Booleans | Lowercase `isX` locals/outputs next to `IsX` | isCodeCorrect, isSame, isFirst, isPrioritizationPage vs IsShowVideo, IsAnswerAlreadyFilled | ~9 / ~8 | Inconsistency vs TC-ATTR-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Impact by Design (IBD) Study | Customer survey that benchmarks CX/EX maturity per discovery scope | IBDSurveyTaker screen titles; IBDSurveyEmail |
| Survey taker | Invited participant of a Value Discovery engagement who answers the survey | SurveyTaker entity, screen inputs |
| Discovery tier | Depth of the survey (Tier One / Two / Three) deciding how scopes are grouped | GetSurveyAnalysisTier |
| Maturity level | The rating a participant gives to each question; its Score drives the radar chart | MaturityLevel, Summary |
| Highest priority | Flag on an answer marking the area the participant cares most about | DiscoveryAnswer.IsHighestPriority |
| Session Control | JSON state (SurveyTakerId, Email, ValueDiscoveryId) stored in ExerciseData | Email.SendCode |
