# CVP_ValueProposition_CS — data model

Source: Dev (gcsi-dev) export in `oml-data/dev-modules`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Value Proposition ([../02-apps/cvp-core-value-proposition.md](../02-apps/cvp-core-value-proposition.md)). Last modified in the export: 2026-09-14 (Giuliano daSilva, catalog). Service module. Entity indexes were not readable with `oml query` (unverified).
Purpose: persistence of **Value Proposition "exercises"** (sessions). An **ExerciseType** is a registered calculator/analysis app (name, URLs, parameters, required profiles). An **ExerciseSession** is one run of that app by a user (public random Key, status, download/email status). Everything the app wants to remember during the session goes into **ExerciseData** as key/value rows (label + JSON text). Optional per-session **profiles** (customer, finance, localization, Salesforce) hold structured context. **ExerciseActivity** is the usage log.

## Entities (all Public, Expose Read Only = Yes, except ExerciseTypeContent which is not public)
### ExerciseType (Id is Integer, auto; entity Label = Name, Is Active = Is_Active)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | PK | auto number (differs from TC-ENT-01: Integer, not Long) |
| Name | Text 50 | Yes | |
| Description | Text 1024 | No | |
| AppURL | Text 256 | No | matched by `like '%'+URL+'%'` in `ValuePropositionTypeGetIdByURL` |
| AssetURL | Text 256 | No | base URL of the report; session e-mail link = AssetURL + "Key=" + session Key |
| InstructionalVideoURL | Text 256 | No | |
| ExerciseLogo | Binary Data | No | stored in the same entity (baseline §3 prefers a 1:1 binary entity) |
| Tags | Text 256 | No | |
| RequiresProfileCustomer / Finance / Localization / Salesforce | Boolean | Yes | decide which profile entities `ValuePropositionCreateProfile` creates |
| CreatedBy/UpdatedBy | User Id | No | Protect |
| CreatedOn/UpdatedOn | DateTime | Yes | |
| Is_Active | Boolean | Yes | |

### ExerciseSession
Physical table in Dev: `OSUSR_25G_VALUEPROPOSITIONSESSION` (the entity was renamed after the table was created; relevant for read-only checks in the SQL Sandbox, which cannot resolve `{ExerciseSession}` in a module that has no full reference to it).

| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| Key | Text 16 | No | `GeneratePassword(16, True)` on create; the shareable access key (URL `Key=`) |
| Name | Text 128 | No | set by the Save block (`ValuePropositionRenameSession`) |
| ExerciseTypeId | ExerciseType Id | Yes | FK, Protect |
| SessionStatus | ExerciseStatus Id | No | FK static, Protect |
| DownloadStatus, EmailStatus | ExerciseActivityStatus Id | No | FK static, Protect |
| NumberOfDownloads | Integer | No | |
| RequiresCustomerPorfile, RequiresFinanceProfile, RequiresLocalizationProfile, RequiresSalesforceProfile | Boolean | Yes | (typo "Porfile" in two names) |
| HasCustomerPorfile, HasFinanceProfile, HasLocalizationProfile, HasSalesforceProfile | Boolean | Yes | |
| CreatedBy/UpdatedBy, CreatedOn/UpdatedOn | User Id / DateTime | By optional, On mandatory | no `Is_Active` (hard delete) |

### ExerciseData (session key/value store)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer, auto | PK | |
| ExerciseSessionId | ExerciseSession Id | Yes | FK, Protect |
| Label | Text 50 | No | e.g. "Session Control", "BenefitId", "Save Options" |
| Data | Text 1024 | No | JSON text. 1024 is small for large payloads (inferred risk: truncation/failure for big JSON) |
| audit | CreatedBy/On, UpdatedBy/On | | |

### ExerciseActivity (usage log)
Id (Long), UserId, ExerciseTypeId, ExerciseSessionId (FKs, all **Delete Rule Ignore**), ExerciseActivityTypeId (mandatory, Ignore), Context Text 50, ContextDetail_L1 Text 50, ContextDetail_L2 Text 50, audit. Used for Visit / Navigation / SessionCreate / SessionOpen / DataChange / DownloadAsset etc.; read by Backoffice for the activity-log download.

### ExerciseParameter (configuration of an ExerciseType)
Id (Long), ExerciseTypeId (mandatory, Protect), ExerciseParameterTagId (static, Ignore), ContentText Text 2048, ContentBoolean, ContentNumber Decimal 37, ContentBinary Binary Data, ContentIdentifier Long Integer, audit. Which Content* column is used depends on the tag's `ExerciseParameterType`.

### ExerciseTypeContent (not public)
Id, ExercisetypeId (mandatory, Protect), ContentId -> `CVP_Knowledge_CS/KnowledgeAsset` (mandatory, Protect), IsActive (mandatory). **Neither read nor written** by any flow in the map (dead).

### Profiles (1:1 extensions: Id = ExerciseSession Identifier; all FKs Protect)
| Entity | Attributes (type) |
|---|---|
| ProfileCustomer | CustomerTypeId, StakeholderJobFunction (JobFunction), StakeholderJobLevel (JobLevel), OperationSizeId, CustomerMaturityStageId (all `CVP_System_CS` static, optional), audit, Is_Active |
| ProfileFinance | ScheduleDuration (`CVP_System_CS`, **mandatory**), GrowthRate Decimal 37, HurdleRate Decimal 37, audit, Is_Active |
| ProfileLocalization | RegionId, CountryId (`CVP_System_CS`), audit, Is_Active |
| ProfileSalesforce | AccountProfileId (`CVP_Salesforce_CS/Account`), OpportunityProfileId (Opportunity), PartnerProfileId (Partner), OwnerProfileId (Person), audit, Is_Active |

## Static entities (Id Integer, Label 50, Order, Is_Active)
| Entity | Records (Identifier -> Label, Order) |
|---|---|
| ExerciseStatus | Real ids in the Dev table (checked 2026-12-14, SBX-002): 1 InProgress, 2 InternalApproval, 4 Completed, 5 CustomerApproval, 6 Upgraded, 7 Archived, 8 Retired, 9 Abandoned, 10 LeadGenerated "Lead-generated", 11 Automated (id 3 not used). The number listed here before was the record `Order`, not the `Id` (the `Order` of InProgress is 2, of CustomerApproval 4, of Completed 5) |
| ExerciseActivityStatus | NotStarted 1, Pending 2, Completed 3, Archived 4 |
| ExerciseActivityType | Visit 1, Navigation 2, SessionCreate 3, SessionComplete 4, SessionOpen 5, DownloadAsset 6, ChangeData 7, ChangeSetting 8, Interaction 9, Other 10 |
| ExerciseParameterType | Text 1, Number 2, Boolean 3, Image 4, Identifier 5 |
| ExerciseParameterTag (extra attribute ExerciseParameterTypeId) | AppName 1 (Text), AppCategory 2 (Text), AppIntroText 3 (Text), AppIntroImage 4 (Image, inactive), AppCalculators 5 (Boolean), AppUseCases 6 (Boolean), AppBusinessUseCase 7 (Boolean, inactive), AppValueDriver 8 (Identifier), AppShowTaxonomy 9 (Boolean), AppKnowledge "Knowledge Hub" 10 (Boolean), AppProperty 11 (Text), AppCallbackHandler 13 (Text), AppValueNudgeEmailTemplate 14 (Text); the type FK has Delete Rule Ignore |
| ExerciseTypeValueDriver | CustomSolution 1, SelectCalculators 2, FunctionalUseCase 3, BusinessUseCase 4 (how an exercise type chooses its value drivers; no FK uses it in this module, unverified) |

## Diagram
```mermaid
erDiagram
  ExerciseType ||--o{ ExerciseSession : "ExerciseTypeId"
  ExerciseType ||--o{ ExerciseParameter : "ExerciseTypeId"
  ExerciseType ||--o{ ExerciseTypeContent : "ExercisetypeId"
  ExerciseSession ||--o{ ExerciseData : "ExerciseSessionId"
  ExerciseSession ||--o{ ExerciseActivity : "ExerciseSessionId (Ignore)"
  ExerciseSession ||--o| ProfileCustomer : "Id = session Id"
  ExerciseSession ||--o| ProfileFinance : "Id"
  ExerciseSession ||--o| ProfileLocalization : "Id"
  ExerciseSession ||--o| ProfileSalesforce : "Id"
  ExerciseSession }o--o| ExerciseStatus : SessionStatus
  ExerciseParameter }o--o| ExerciseParameterTag : tag
  ExerciseParameterTag }o--o| ExerciseParameterType : type
  ExerciseActivity }o--|| ExerciseActivityType : type
  ProfileSalesforce }o..o| Account : "CVP_Salesforce_CS"
  ProfileSalesforce }o..o| Opportunity : "CVP_Salesforce_CS"
  ExerciseTypeContent }o..|| KnowledgeAsset : "CVP_Knowledge_CS"
```
Cross-concept links to other apps are **not** foreign keys: the benefit analysis of a session is stored as JSON inside ExerciseData (`BenefitId` and `Session Control`, see [CVP_BenefitAnalysis_CS.md](CVP_BenefitAnalysis_CS.md)). The link entities `CalculatorExerciseType`, `FunctionalUseCaseExerciseType`, `ExerciseTypeKnowledgeTrack` live in `CVP_VF_Relationships_CS` and point back to ExerciseType here.

## Actions (all in folders `<Concept>APIs`, wrappers `_CS`)
| Action | Notes |
|---|---|
| ExerciseSession_CreateOrUpdate(ExerciseSession) -> ExerciseSessionId, ExerciseSessionKey | on create stamps CreatedOn/By and generates the 16-char Key; always stamps Updated*. Key has no uniqueness check (random, `GeneratePassword`) |
| ExerciseSession_Delete(SessionId) | plain entity delete; children are not cascaded (Protect on ExerciseData/profiles) |
| ExerciseData_CreateOrUpdate / _Delete | |
| ExerciseActivity_CreateOrUpdate / _Delete / `ExerciseActivity_DeleteUntilDate(Date)` | the last one loops row by row, no chunking (log retention purge, called by Backoffice) |
| ExerciseType_CreateOrUpdate / _Delete / _ToggleActive; ExerciseTypeContent_CreateOrUpdate / _ToggleActive (no inputs/outputs defined) | |
| ExerciseParameter_CreateOrUpdate / _Delete | input of `_Delete` is named `ExerciseDataId` but typed ExerciseParameter Identifier |
| Profile{Customer,Finance,Localization,Salesforce}_CreateOrUpdate / _Delete / _ToggleActive | `_ToggleActive` is unused; `Is_Active` on profiles never changed |
| User exceptions | ExerciseDataNotFound, ExerciseParameterNotFound, ExerciseSessionNotFound, ExerciseTypeNotFound, Profile{Customer,Finance,Localization,Salesforce}NotFound |

No roles, no timers, no REST, no Advanced SQL, no site properties (only the two system ones).

## Findings specific to this module
| Sev | Finding | Fix |
|---|---|---|
| BLOCKER | Public wrappers write/delete with no role or ownership check; a session is addressed by Id or by the 16-char Key only | add authorisation in `_CS` or a facade |
| MAJOR | Session delete leaves children: profiles (Protect, so delete fails when a profile exists, inferred), ExerciseActivity (Ignore, orphan rows); `ValuePropositionDeleteProfiles` exists but nothing calls it | cascade or call the profile delete first |
| MAJOR | `ExerciseData.Data` Text 1024 holds JSON of any size (SessionControl, BenefitId, per-app data) | enlarge or split |
| MINOR | `ExerciseType.ExerciseLogo` binary in the main entity; ExerciseType Id is Integer; typos `Porfile`; ExerciseActivity FKs use Ignore without justification | align |
| INFO | `ExerciseTypeContent` unused; `ExerciseTypeValueDriver` without an FK in the module | confirm and retire |
