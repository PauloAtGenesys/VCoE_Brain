# CVP Core Value Discovery

Source: local Dev `.oml` exports (last modified 2026-11-30), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 2 modules (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_ValueDiscovery_CS.md](../01-data-model/CVP_ValueDiscovery_CS.md).

**Function (landscape row):** Data and logic of the Value Discovery engagement: discovery frameworks, scopes and questions, question templates, survey takers and their answers with maturity levels, and the challenges, goals and KPIs captured; consumed by the CVP_ValueDiscovery analyst UI and the IBDSurveyTaker customer survey.

## 1. Purpose
A **Value Discovery** is a guided interview/survey with a customer account. Admins maintain the catalogue (Framework > Scope tiers 1-3 > Question, categorised People / Process / Technology). An analyst creates a Value Discovery for an account (linked to a Value Proposition exercise session), picks frameworks and question templates, and **invites survey takers**. Each survey taker (a customer employee with business unit, role level and role type) answers questions with a maturity level (Great..None, NA); the analyst adds notes, highlights, follow-ups and scores, and records the customer's challenges, goals and KPIs, optionally traced to the answer they came from. Output feeds the sales storyline and the later Value Design / business case *(inferred)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_ValueDiscovery_CS | Service (`_CS`, Core) | 27 server entities (10 link entities, 13 without audit attributes), 5 statics, 2 structures, 55 actions (52 Public, *inferred* 50 + the 2 new), 11 exceptions, 1 site property (+ system `TenantId`, `TenantName`); entities unchanged (32 = 27 + 5 static). Dev v196 on 2026-12-10 (was v195) | Entities and CRUD wrappers; also composite actions (`SurveyTakerSetup`, `Challenge_Setup`, `Goal_Setup`, `KPI_Setup`) that belong to a BL |
| CVP_ValueDiscovery_BL | Service (`_BL`, Core) | 14 actions (12 Public), 4 structures | Template building, default template, scope-tree helpers, creation of the discovery with its session |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Discovery Framework / Scope (Tier 1-3) / Question | Catalogue hierarchy; a scope has a parent scope and optionally a video URL |
| Question Template | Reusable set of scopes and questions assigned to a Value Discovery and its survey takers |
| Survey Taker | Invited customer person; status Invited -> Registered -> Locked; access expiry date |
| Discovery Answer | Answer with maturity, interviewer notes, technology used, priority flags |
| Challenge / Goal / KPI | Items captured per Value Discovery, linked to an answer |
| Inspection Note, Analyst notes and score | Analyst-side annotations |
| Value Discovery status | Not Started, In Progress, Completed |

## 4. Business rules found in logic
1. **Creating a Value Discovery** (`CreateOrUpdateValueDiscovery`): when `Id` is null it looks up the active ExerciseType whose name *like* "%Value Discovery%", calls `CVP_ValueProposition_BL.ValuePropositionCreateSession` and stores `ExerciseSessionId`/`ExerciseSessionKey`; then saves. There is no check that an ExerciseType was found.
2. **Survey taker onboarding** (`SurveyTakerSetup`; changed in v196, 2026-12-10, feature AHA-TBD-ibd-import-survey-takers): first trims Name, Email and Title, calls `SurveyTaker_Validate` and raises `SurveyTakerInvalid` (message = the validation text) when not valid; then requires the ExerciseType named by site property `ValueDiscoveryExerciseTypeName`, else raises `ExerciseTypeNotFound`; requires the Value Discovery, else `ValueDiscoveryNotFound`; refuses an e-mail already used in the same study, active or inactive, compared as `ToLower(Trim(Email))` on another survey taker Id (raises `SurveyTakerEmailAlreadyExists`, message `Email is already in this study.`); saves the survey taker; if no `CVPUser` has the survey taker's e-mail it creates one (`CVPCoreAuthentication_CS.CVPUserSetup`); creates the user's resource link `AppURL + "Key=" + SessionKey + "&SurveyTakerId=" + id` (`SetResource`); assigns the discovery's **default template** and stores the number of questions. The e-mail is the access key of the external survey. New public helpers (folder `SurveyTakerAPIs`, no query): `SurveyTaker_NormalizeEmail(Email) -> NormalizedEmail` (`ToLower(Trim)`) and `SurveyTaker_Validate(SurveyTaker) -> IsValid, ErrorMessage` (Email required, max 250, own format check because `EmailAddressValid` is not in the oml expression set; Name required, max 256; Title max 50; messages joined with "; "). The limits are literals mirroring the attribute lengths. The two user exceptions have no description. `SurveyTaker_CreateOrUpdate` (used by the edit path of the form) does **not** call the validation or the duplicate check (known gap KG-1 of the feature: an edit to a duplicate e-mail is accepted) *(from the feature test run, not re-read in the model)*.
3. **Templates**: `SetupQuestionsToTemplate(template, scope, tier1Scope)` adds all questions of the scope to the template, adds the scope link if absent, and records the tier-one scope; `RemoveQuestionsToTemplate` / `DeleteQuestionsFromTemplate` remove them and clean parent scope links when no sibling is left (tier 2/3 logic).
4. **Default template**: `SetTemplateAsDefault` clears `IsDefault` on the previous default and sets it on the chosen one; `LinkTemplateToSurveyTaker` counts questions and links the template to the discovery if not yet linked.
5. **Scope helpers**: `DiscoveryScope_GetStructure/GetStructureName/GetParentScope/GetTierLevel` resolve the three-tier path of any scope.
6. **Deactivation**: `DeactivateBusinessUnit` returns `IsSuccess=False` if missing; `DeactivateValueDiscovery` (private) sets `Is_Active = False`.
7. Challenge/Goal/KPI `_CreateLink` creates the link only when none exists for the (discovery, item) pair; `_Setup` = save item + link.
8. Hard delete for catalogue and link records; soft delete (`_ToggleActive`) only on main entities.

## 5. Integrations, timers, site properties, roles
- Site property `ValueDiscoveryExerciseTypeName` Text, default "Value Discovery & Design" (used by `SurveyTakerSetup`; `CreateOrUpdateValueDiscovery` uses a literal `like "%Value Discovery%"` instead).
- No REST/SOAP, no Advanced SQL, no timers, **no roles** (only system roles), no role or ownership checks in any action read.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Produces to (consumes from) | CVPCoreAuthentication_CS | CVPUser, CVPUserResource, `CVPUserSetup`, `SetResource` (2 elements) |
| | CVP_Collaboration_CS / _BL | CollaboratorEngagement (6 elements), 1 BL element |
| | CVP_ValueProposition_CS / _BL | ExerciseSession, ExerciseType (4 elements); `ValuePropositionCreateSession` (5 BL elements) |
| | CVP_VF_IndustryTaxonomy_CS | IndustrySector, IndustryVertical, VerticalBusinessLine (3) |
| Consumed by | `CVP_ValueDiscovery` (UI) | 19 calls on the `_CS`, 14 on the `_BL` (2026-12-07 count; v532 adds calls to `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail`, and `SurveyTakerSetup` from the private `ImportSurveyTakerRow`; `oml studio consumers` 2026-12-10: the three actions have exactly one consumer module, `CVP_ValueDiscovery`) |
| Consumed by | `IBDSurveyTaker` (UI, customer-facing survey) | 24 calls on the `_CS`, 8 on the `_BL` |
| Consumed by | `CVPCoreAuthentication_BL` | reads `SurveyTaker` (ConfirmAuthCode, CreateAndSendAuthCode, ValidateSession). `oml studio consumers CVP_ValueDiscovery_CS` (2026-12-10, whole module): `CVPCoreAuthentication_BL`, `CVP_ValueDiscovery`, `CVP_ValueDiscovery_BL`, `IBDSurveyTaker`. After the v196 publish Service Studio showed the warning "Potential Incompatible Consumer" for `CVPCoreAuthentication_BL` *(reported by the developer, unverified: not read here; see open question 31)* |
**Dependency cycle (inferred):** `CVP_ValueDiscovery_CS` references `CVPCoreAuthentication_CS`, and `CVPCoreAuthentication_BL` reads an entity of `CVP_ValueDiscovery_CS`. Module level: acyclic (`Authentication_BL` -> `ValueDiscovery_CS` -> `Authentication_CS`). **Application level:** CVP Core Value Discovery <-> CVP Core Authentication.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Circular application dependency Value Discovery <-> Authentication (inferred from references; verify with the dependency tool) | os-standards §1 rule 5 | Move SurveyTaker access lookup to an interface owned by Authentication (e.g. a service action or an `_IS`-style adapter), or move SurveyTaker identity to Authentication |
| BLOCKER | No role/ownership check anywhere; `SurveyTakerSetup` creates users and resources and is callable by any referencing module; entities with PII (names, e-mails of survey takers and contacts) are Public | §6, IDOR on any id | Role check in wrappers; keep PII reads behind owner filter |
| MAJOR | Business logic (`SurveyTakerSetup`, `*_Setup`) lives in the `_CS` instead of the `_BL` | Layering; larger blast radius | Move to `CVP_ValueDiscovery_BL` |
| MAJOR | `CreateOrUpdateValueDiscovery`: `like "%Value Discovery%"` literal, no empty check; the Site Property is used elsewhere | Fails or picks the wrong exercise type | Use the site property, raise `ExerciseTypeNotFound` |
| MAJOR | Template actions loop with a write per question/scope (`AddQuestionsToTemplate`, `DeleteQuestionsFromTemplate`) and nested queries per scope (`RemoveQuestionsToTemplate`) | N+1 writes and reads | Bulk insert/delete by Advanced SQL or aggregate-based batch |
| MAJOR | `AddQuestionsToTemplate` creates the question link on every call without checking duplicates; scope link built from `Current` of a possibly empty aggregate | Duplicate rows | Existence check; unique index (template, question) |
| MINOR | `Challenge_CreateLink` Public but `Goal_CreateLink`/`KPI_CreateLink` Private | Inconsistent | Align |
| MINOR | `SurveyTakerDiscoveryFramework` and `ValueDiscoveryCollaboratorEngagement` have no wrapper and no reader | Possibly dead | Confirm and remove |
| MINOR | Hard delete on catalogue and link entities; Value Discovery has both `_Delete` and `_ToggleActive` | Policy unclear | Decide |
| MINOR | Typos: `ValueDiscoverySatusId`, `SurveryTakerDiscoveryScopeCreateOrUpdate`, `TempateStructure`; `Description` of `QuestionTemplateDiscoveryQuestion_Delete` truncated | Readability | Rename |
| MINOR | No unique index on (ValueDiscovery, SurveyTaker email), so duplicates by e-mail case are possible | Data quality | Unique index |
| INFO | Descriptions are present and specific on entities and wrappers (good practice, TC) | | Keep |

## 8. Open questions
1. How does the `IBDSurveyTaker` anonymous session authenticate (code via `CreateAndSendAuthCode`) and are entities exposed to it filtered by survey taker?
2. Is `ValueDiscoveryCollaboratorEngagement` still used (Collaboration)?
3. Where is the survey e-mail sent from (`CVP_ValueDiscovery.SendSurveyEmail`)?
4. How long do survey takers and answers (personal data) stay in the database?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Entity audit | CreatedBy/On, UpdatedBy/On, Is_Active on business entities; none on links | ValueDiscovery, DiscoveryAnswer | 14/27 entities with audit (the 13 others are links/lookups) | Matches TC-ENT-02 |
| Folder names | `<Concept>APIs` for action folders | SurveyTakerAPIs, QuestionTemplateAPIs | 5/5 | Matches TC-OTHER-01 |
| Not-found exception | `<Entity>NotFound` | ValueDiscoveryNotFound | 9/9 | Matches TC-OTHER-02 |
| Link entities | `<EntityA><EntityB>` in folder `RelationshipEntities` | QuestionTemplateSurveyTaker | 10/10 | Matches TC-ENT-04 |
| Entity descriptions | Every entity and wrapper has a specific description | all | 27/27 entities | New (positive) |
| Application-level cross dependency | Auth module reads entities of a domain `_CS` that itself uses Auth | SurveyTaker | 1/1 | New (conflict candidate with canvas §1) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value Discovery | Engagement that gathers a customer's maturity, challenges, goals and KPIs through a survey | ValueDiscovery entity |
| Survey Taker | Customer person invited to answer | SurveyTaker |
| Scope Tier 1/2/3 | Levels of the discovery scope hierarchy | DiscoveryTier |
| Maturity Level | Great, Good, Fair, Poor, None, NA with a numeric score | MaturityLevel |
| Question Template | Selected scopes and questions assigned to survey takers | QuestionTemplate |
| IBD | Prefix of the survey UI (`IBDSurveyTaker`, `IBDDashboard`); meaning unverified | module names |
