# CVP_ValueDiscovery_CS — data model

Updated 2026-12-10 from the published Dev v196 (read-only `oml studio pull` + `describe`/`inspect`): **no entity, attribute or static entity changed** (32 entities in total, as before); only logic and exceptions (below). Original source: local `.oml` (Dev export, last modified 2026-11-30), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Value Discovery ([../02-apps/cvp-core-value-discovery.md](../02-apps/cvp-core-value-discovery.md)). Service module.
Purpose: a **Value Discovery** is an engagement with a customer account in which invited people (survey takers) answer a catalogue of questions (framework > scope > question), with a maturity level per answer; the analyst records challenges, goals and KPIs derived from the answers. Question sets are packaged as templates.
Limits: Expose Read Only, Delete Rule and indexes are not reported by `oml inspect` (*unverified*; TC-ENT-05 says all are Public + read only). All entities are Public. Audit pattern (TC-ENT-02): `CreatedBy`/`UpdatedBy` User Identifier, `CreatedOn`/`UpdatedOn` mandatory DateTime, `Is_Active` mandatory Boolean on business entities; link entities have none unless noted. Id is Long Integer auto number on all.

## Catalogue (master data edited by admins)
| Entity | Attributes (besides Id/audit/Is_Active) | FK |
|---|---|---|
| DiscoveryFramework | Name Text 256 mandatory; Description Text 512; Order Decimal(8,2) | none |
| DiscoveryScope | Name 256 mandatory; Description 512; Order Decimal(8,2); VideoURL Text 512; DiscoveryTierId mandatory; ParentScopeId optional (self FK); DiscoveryFrameworkId mandatory | DiscoveryTier (static), DiscoveryScope (parent), DiscoveryFramework |
| DiscoveryQuestion | Statement Text 512 mandatory; Reasoning Text 1024; Order Decimal(8,2); QuestionCategoryId mandatory; DiscoveryScopeId mandatory | DiscoveryQuestionCategory (static), DiscoveryScope |
| QuestionTemplate | Name Text 256 | none |
Hierarchy: Framework > Scope Tier 1 > Tier 2 > Tier 3 (`ParentScopeId`, tier given by static `DiscoveryTier`) > Question.

## Engagement
| Entity | Attributes | FK |
|---|---|---|
| ValueDiscovery | ExerciseSessionId mandatory; ExerciseSessionKey Text 16 mandatory; Name Text 582; Brief 2500; AccountName 1500; PrimaryContactName 256; PrimaryContactEmail 582; SalesforceOpportunityURL 2500; NumberOfCollaborators Integer; GenesysLead 582; TargetCloseDate Date | `CVP_ValueProposition_CS.ExerciseSession`; IndustryId -> `CVP_VF_IndustryTaxonomy_CS.IndustrySector`; VerticalId -> IndustryVertical; BusinessLineId -> VerticalBusinessLine; ValueDiscoverySatusId (typo) -> ValueDiscoveryStatus |
| BusinessUnit | Name Text 256 | ValueDiscoveryId |
| RoleLevel | Name Text 256 | none (lookup) |
| RoleType | Name Text 50 | none (lookup) |
| SurveyTaker | Name 256; Email Email(250); Title Text 50; AccessExpirationDate Date | BusinessUnitId, RoleLevelId, RoleTypeId, ValueDiscoveryId, SurveyTakerStatusId (static) |
| DiscoveryAnswer | Answer Text 2500; InterviewerNotes Text 7500; TechnologyUsed Text 2500; IsHighestPriority, IsMarkedForFollowUp, IsHighlight Boolean | MaturityLevelId (static), DiscoveryQuestionId, SurveyTakerId |
| ValueDiscoveryChallenge / ValueDiscoveryGoal / ValueDiscoveryKPI | Name Text 250; Description Text 2500 | none (linked through the Answer links) |
| ValueDiscoveryInspectionNote | Content Text 5000 (no Is_Active) | ValueDiscoveryId |
| ValueDiscoveryDiscoveryQuestion | AnalystNotes Text 7500; AnalystScore Integer | ValueDiscoveryId, DiscoveryQuestionId |

## Link entities (folder `RelationshipEntities`, TC-ENT-04; no audit)
| Entity | Links | Extra |
|---|---|---|
| ValueDiscoveryAnswerChallenge / ...Goal / ...KPI | ValueDiscovery (mandatory) + Challenge/Goal/KPI (mandatory) + DiscoveryAnswer (optional) | optional answer = origin of the item |
| ValueDiscoveryFramework | ValueDiscovery, DiscoveryFramework | Is_Active mandatory |
| ValueDiscoveryQuestionTemplate | ValueDiscovery, QuestionTemplate | IsDefault Boolean (template given to new survey takers) |
| ValueDiscoveryCollaboratorEngagement | ValueDiscovery, `CVP_Collaboration_CS.CollaboratorEngagement` | no wrapper, never read or written in the map *(possibly dead)* |
| QuestionTemplateDiscoveryQuestion | QuestionTemplate, DiscoveryQuestion | |
| QuestionTemplateDiscoveryScope | QuestionTemplate, DiscoveryScope | |
| QuestionTemplateTierOneScope | QuestionTemplate, Tier1ScopeId (DiscoveryScope) | tier-one scopes selected for the template |
| QuestionTemplateSurveyTaker | QuestionTemplate, SurveyTaker | QuestionsTotal, AnswersTotal Integer (progress) |
| SurveyTakerDiscoveryFramework | SurveyTaker, DiscoveryFramework | Priority Integer; no wrapper, never read or written in the map |
| SurveyTakerDiscoveryScope | SurveyTaker, DiscoveryScope | Priority Integer |
All link FKs are optional except where marked mandatory; no unique index known (duplicates prevented only by the look-ups in BL).

## Static entities (Public)
| Entity | Extra | Records |
|---|---|---|
| DiscoveryQuestionCategory | | People(1), Process(2), Technology(3) |
| DiscoveryTier | Level Integer | TierOne("Tier 1",1), TierTwo(2), TierThree(3) |
| MaturityLevel | Score Integer | Great(1), Good(2), Fair(3), Poor(4), None(5), NA(6) |
| SurveyTakerStatus | | Invited(1), Registered(2), Locked(3) |
| ValueDiscoveryStatus | | NotStarted(1), InProgress(2), Completed(3) |

```mermaid
erDiagram
  DiscoveryFramework ||--o{ DiscoveryScope : DiscoveryFrameworkId
  DiscoveryScope }o--o| DiscoveryScope : ParentScopeId
  DiscoveryScope ||--o{ DiscoveryQuestion : DiscoveryScopeId
  ValueDiscovery ||--o{ SurveyTaker : ValueDiscoveryId
  ValueDiscovery ||--o{ BusinessUnit : ValueDiscoveryId
  SurveyTaker ||--o{ DiscoveryAnswer : SurveyTakerId
  DiscoveryQuestion ||--o{ DiscoveryAnswer : DiscoveryQuestionId
  ValueDiscovery ||--o{ ValueDiscoveryAnswerChallenge : links
  ValueDiscoveryChallenge ||--o{ ValueDiscoveryAnswerChallenge : links
  DiscoveryAnswer |o--o{ ValueDiscoveryAnswerChallenge : origin
  QuestionTemplate ||--o{ QuestionTemplateDiscoveryQuestion : has
  QuestionTemplate ||--o{ QuestionTemplateSurveyTaker : assigned
  ValueDiscovery ||--o{ ValueDiscoveryQuestionTemplate : uses
```
(Goal and KPI links mirror Challenge. External FKs: ExerciseSession, IndustrySector/Vertical/BusinessLine, CollaboratorEngagement.)

## Logic (55 actions, 52 Public *inferred* as 50 + 2; v196; folders `<Concept>APIs`, TC-OTHER-01)
- Standard `<Entity>_CreateOrUpdate` (TC-ACT-04), `_Delete` (hard delete), `_ToggleActive` (raises `<Entity>NotFound`, TC-ACT-03) for ValueDiscovery, DiscoveryFramework/Scope/Question, ValueDiscoveryFramework, BusinessUnit, RoleLevel/Type, QuestionTemplate*, SurveyTaker.
- `DiscoveryAnswerSave` (Public) wraps the private `DiscoveryAnswer_CreateOrUpdate`.
- Challenge / Goal / KPI: `_CreateOrUpdate`, `_CreateLink` (Private for Goal and KPI, Public for Challenge: inconsistent; creates the link only if none exists), `_LinkAnswer`, `_DeleteLink`, `_Setup` (save the item then link it to the ValueDiscovery and optional answer).
- **`SurveyTaker_NormalizeEmail(Email) -> NormalizedEmail`** (Public, folder `SurveyTakerAPIs`, new in v196): `ToLower(Trim(Email))`, no query. **`SurveyTaker_Validate(SurveyTaker) -> IsValid, ErrorMessage`** (Public, same folder, new in v196): trims, then Email required / max 250 / own format check, Name required / max 256, Title max 50; messages joined with "; "; no query. Both carry the oml warning `PublicServerAction` (confirmed by the developer).
- **`SurveyTakerSetup(SurveyTaker, ValueDiscoveryId)`** (v196: signature unchanged; new first steps: trims Name/Email/Title, `SurveyTaker_Validate` -> raises `SurveyTakerInvalid`; new duplicate check before the save: aggregate `GetSurveyTakersByValueDiscoveryIdAndEmail` on study, `Id <> CurrentSurveyTakerId`, `ToLower(Trim(Email)) = EmailKey`, max 1, active and inactive -> raises `SurveyTakerEmailAlreadyExists`; locals `CurrentSurveyTakerId`, `EmailKey`). Then: finds the ExerciseType named by site property `ValueDiscoveryExerciseTypeName` (default "Value Discovery & Design"; raises `ExerciseTypeNotFound`), loads the ValueDiscovery (raises `ValueDiscoveryNotFound`), saves the survey taker, looks up a `CVPUser` by e-mail and, if absent, creates it with `CVPCoreAuthentication_CS.CVPUserSetup`; creates the `CVPUserResource` (link = ExerciseType.AppURL + "Key=" + ExerciseSessionKey + "&SurveyTakerId=" + id) with `SetResource`; then attaches the default question template to the survey taker and stores `QuestionsTotal`.
- `SurveryTakerDiscoveryScopeCreateOrUpdate` (typo) and `InspectionNote_CreateOrUpdate` (no output).
Exceptions (11): `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` (new in v196, no description; oml 2.6.0 cannot set one), DiscoveryChallengeNotFound, DiscoveryFrameworkNotFound, DiscoveryGoalNotFound, DiscoveryKPINotFound, DiscoveryQuestionNotFound, DiscoveryScopeNotFound, ExerciseTypeNotFound, ValueDiscoveryFrameworkNotFound, ValueDiscoveryNotFound.
Structures: `SessionControl` (ValueDiscoveryId, Email, SurveyTakerId), `UserInfo` (FirstName, LastName, Role, BusinessUnit, RoleLevel, Email).
Site properties: `ValueDiscoveryExerciseTypeName` Text "Value Discovery & Design"; `TenantId`, `TenantName` (system). No roles, no timers, no REST.
Readers per the project map: UIs `CVP_ValueDiscovery`, `IBDSurveyTaker`; `CVP_ValueDiscovery_BL`; `CVPCoreAuthentication_BL` (reads SurveyTaker). Confirmed with `oml studio consumers` 2026-12-10 (same four modules). `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` and `SurveyTakerSetup` are referenced by `CVP_ValueDiscovery` only. No unique index on (study, e-mail) was added: the duplicate rule is in `SurveyTakerSetup` (a concurrent duplicate can still get through, accepted F-03 of the feature).
