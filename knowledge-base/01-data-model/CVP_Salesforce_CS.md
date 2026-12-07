# CVP_Salesforce_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core Salesforce`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core Salesforce ([../02-apps/cvp-core-salesforce.md](../02-apps/cvp-core-salesforce.md)). Module type: Service (Core Service `_CS`). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### Account (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| EighteenDigitId | Text 50 | Yes |  |
| Name | Text 250 | No |  |
| LogoURL | Text 512 | No |  |
| LogoImage | Binary Data | No |  |
| WebsiteURL | Text 512 | No |  |
| CountryId | Country Identifier | No | FK `Country`, delete rule Protect |
| RegionId | Region Identifier | No | FK `Region`, delete rule Protect |
| IndustryId | SalesforceIndustry Identifier | No | FK `SalesforceIndustry`, delete rule Protect |
| VerticalId | SalesforceVertical Identifier | No | FK `SalesforceVertical`, delete rule Protect |
| CommonAccountName | Text 50 | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_VerticalId, AutoIndex_UpdatedBy, AutoIndex_CountryId, AutoIndex_RegionId, AutoIndex_IndustryId

### Competitor (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 128 | Yes |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### CompetitorToType (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| CompetitorId | Competitor Identifier | Yes | FK `Competitor`, delete rule Protect |
| CompetitorTypeId | CompetitorType Identifier | Yes | FK `CompetitorType`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CompetitorTypeId, AutoIndex_CompetitorId, AutoIndex_CreatedBy

### CompetitorType (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 50 | No |  |
| Description | Text 512 | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### ForecastStatus (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| StatusNumber | Integer | No |  |
| StatusName | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### Opportunity (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| EighteenDigitId | Text 50 | Yes |  |
| NumberId | Text 16 | No |  |
| Name | Text 250 | No |  |
| AccountId | Account Identifier | No | FK `Account`, delete rule Ignore |
| CountryId | Country Identifier | No | FK `Country`, delete rule Ignore |
| RegionId | Region Identifier | No | FK `Region`, delete rule Protect |
| OperationSizeId | OperationSize Identifier | No | FK `OperationSize`, delete rule Ignore |
| CompetitorId | Competitor Identifier | No | FK `Competitor`, delete rule Protect |
| IsDirect | Boolean | No |  |
| PartnerId | Partner Identifier | No | FK `Partner`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_PartnerId, AutoIndex_CompetitorId, AutoIndex_UpdatedBy, AutoIndex_RegionId, AutoIndex_CreatedBy

### OpportunityTeam (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| OpportunityId | Opportunity Identifier | Yes | FK `Opportunity`, delete rule Protect |
| PersonId | Person Identifier | Yes | FK `Person`, delete rule Protect |
| OpportunityTeamRoleId | OpportunityTeamRole Identifier | Yes | FK `OpportunityTeamRole`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_PersonId, AutoIndex_OpportunityId, AutoIndex_OpportunityTeamRol, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### OpportunityTeamRole (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### Partner (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| EighteenDigitId | Text 50 | Yes |  |
| Name | Text 250 | No |  |
| SalesforceName | Text 50 | No |  |
| WebsiteURL | Text 256 | No |  |
| CountryId | Country Identifier | No | FK `Country`, delete rule Protect |
| RegionId | Region Identifier | No | FK `Region`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CountryId, AutoIndex_RegionId, AutoIndex_CreatedBy

### Person (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| EighteenDigitId | Text 18 | Yes |  |
| Name | Text 128 | No |  |
| Email | Email 250 | No |  |
| UserId | User Identifier | No | FK `User`, delete rule Protect |
| PersonTypeId | PersonType Identifier | No | FK `PersonType`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_PersonTypeId, AutoIndex_CreatedBy, AutoIndex_UserId, AutoIndex_UpdatedBy

### PersonType (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### Pipeline (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| AccountEighteenDigitId | Text 20 | No |  |
| OpportunityEighteenDigitId | Text 20 | No |  |
| OpportunityNumber | Text 16 | No |  |
| OpportunityName | Text 256 | No |  |
| OpportunityRecordType | Text 50 | No |  |
| OpportunityType | Text 50 | No |  |
| CloseDate | Date | No |  |
| WinStatus | Text 10 | Yes |  |
| IsTopX | Boolean | Yes |  |
| GrossACV | Decimal 16, 2 dec | Yes |  |
| TCV | Decimal 16, 2 dec | Yes |  |
| CompetitorAtClose | Text 128 | No |  |
| OpportunityId | Opportunity Identifier | No | FK `Opportunity`, delete rule Protect |
| SalesStageId | SalesStage Identifier | No | FK `SalesStage`, delete rule Protect |
| ForecastStatusId | ForecastStatus Identifier | No | FK `ForecastStatus`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_OpportunityId, AutoIndex_SalesStageId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_ForecastStatusId

### SalesStage (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| StageNumber | Integer | No |  |
| StageName | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

## Static entities (records)
### ForecastStatus (static, Public=Yes)
| Record | StatusNumber | StatusName | Order | Is_Active |
|---|---|---|---|---|
| Booked | 0 | "Booked" | 1 | True |
| Expected | 3 | "Expected" | 4 | True |
| InHand | 1 | "InHand" | 2 | True |
| Omitted | 6 | "Omitted" | 7 | True |
| Pipeline | 5 | "Pipeline" | 6 | True |
| Undefined | 2 | "Undefined" | 3 | True |
| Upside | 4 | "Upside" | 5 | True |

### OpportunityTeamRole (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| CustomerSuccessManager | "Customer Success Manager" | 4 | True |
| Manager | "Manager" | 2 | True |
| Owner | "Owner" | 1 | True |
| SolutionConsultant | "Solution Consultant" | 3 | True |

### PersonType (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| Customer | "Customer" | 3 | True |
| Employee | "Employee" | 1 | True |
| Partner | "Partner" | 2 | True |

### SalesStage (static, Public=Yes)
| Record | StageNumber | StageName | Order | Is_Active |
|---|---|---|---|---|
| Closed | 6 | "Closed Won" | 11 | True |
| ClosedLost | 11 | "Closed Lost" | 13 | True |
| ClosedWonPending | 5 | "Closed Won Pending" | 10 | True |
| DefineRequirements | 2 | "DefineRequirements" | 5 | True |
| DiscoverSolutionAlignment | 2 | "DiscoverSolutionAlignment" | 6 | True |
| NegotiateClose | 4 | "NegotiateClose" | 9 | True |
| OnHold | 3 | "OnHold" | 7 | True |
| QualificationInitialInterest | 1 | "QualificationInitialInterest" | 2 | True |
| RecognizeNeeds | 1 | "RecognizeNeeds" | 3 | True |
| Renewal | 8 | "Renewal" | 12 | True |
| SalesQualifiedLead | 0 | "Sales Qualified Lead" | 1 | True |
| UnderstandNeeds | 1 | "UnderstandNeeds" | 4 | True |
| ValueValidation | 3 | "ValueValidation" | 8 | True |

## ER diagram (foreign keys to other modules shown by name; `User` omitted)
```mermaid
erDiagram
  Account }o--|| Country : "CountryId"
  Account }o--|| Region : "RegionId"
  Account }o--|| SalesforceIndustry : "IndustryId"
  Account }o--|| SalesforceVertical : "VerticalId"
  CompetitorToType }o--|| Competitor : "CompetitorId"
  CompetitorToType }o--|| CompetitorType : "CompetitorTypeId"
  Opportunity }o--|| Account : "AccountId"
  Opportunity }o--|| Competitor : "CompetitorId"
  Opportunity }o--|| Country : "CountryId"
  Opportunity }o--|| OperationSize : "OperationSizeId"
  Opportunity }o--|| Partner : "PartnerId"
  Opportunity }o--|| Region : "RegionId"
  OpportunityTeam }o--|| Opportunity : "OpportunityId"
  OpportunityTeam }o--|| OpportunityTeamRole : "OpportunityTeamRoleId"
  OpportunityTeam }o--|| Person : "PersonId"
  Partner }o--|| Country : "CountryId"
  Partner }o--|| Region : "RegionId"
  Person }o--|| PersonType : "PersonTypeId"
  Pipeline }o--|| ForecastStatus : "ForecastStatusId"
  Pipeline }o--|| Opportunity : "OpportunityId"
  Pipeline }o--|| SalesStage : "SalesStageId"
```

## Logic and notes
All logic is Public, in folders `<Concept>APIs` (TC-OTHER-01): `AccountAPIs`, `CompetitorAPIs`, `CompetitorToTypeAPIs`, `CompetitorTypeAPIs`, `OpportunityAPIs`, `OpportunityTeamAPIs`, `PartnerAPIs`, `PersonAPIs`, `PipelineAPIs`. 29 server actions, no service actions.

| Action | Inputs | Outputs | Behaviour |
|---|---|---|---|
| `<Entity>_CreateOrUpdate` (9 entities) | `<Entity>` record | `<Entity>Id` | If `Id = NullIdentifier()` stamps CreatedBy/CreatedOn, always stamps UpdatedBy/UpdatedOn (`GetUserId()`, `CurrDateTime()`), then entity CreateOrUpdate. No validation, no role check, no uniqueness check on `EighteenDigitId`. |
| `<Entity>_Delete` | `<Entity>Id` | - | Aggregate by id (max 1), raises `<Entity>NotFound` if missing, hard delete. |
| `<Entity>_ToggleActive` | `<Entity>Id` | - | Flips `Is_Active` and saves through the entity action (so UpdatedBy/On are not stamped). |
| `Account_ImportSelectiveUpdate` | Account | AccountId | Upsert used by the Snowflake import. New: delegates to `Account_CreateOrUpdate`. Existing: copies only EighteenDigitId, Name, CountryId, RegionId, IndustryId, VerticalId onto the stored row. `LogoURL`, `LogoImage`, `CommonAccountName` are preserved (manual fields). `WebsiteURL` is **not** copied (inferred omission: `GetAccountDetails` reads it from Snowflake but it is never persisted on update). |
| `Person_GetUserIdByEmail` | Email | UserId | Looks up the platform `User` by trimmed email (max 1). Unused in Dev map. |

User exceptions (all `<Entity>NotFound`, TC-OTHER-02): AccountNotFound, CompetitorNotFound, CompetitorToTypeNotFound, CompetitorTypeNotFound, OpportunityNotFound, OpportunityTeamNotFound, PartnerNotFound, PersonNotFound, PipelineNotFound.

Structures (15, all Public): `Response_Get*` mirror the columns of the Snowflake table functions in UPPER_SNAKE (e.g. `Response_GetOpportunityPeople` 12 attributes: owner / L4 manager / solution consultant / CSM id, name, email; `Response_GetOpportunityAllDetail` 30 attributes; `Response_GetClosedOpportunity` 12). They are Snowflake integration contracts living in a Core `_CS` instead of an `_IS`.

Roles: only system roles. Site properties: none (only TenantId / TenantName). Timers: none. REST: none. Advanced SQL: none (all queries are aggregates).
Per the Dev map (`oml map brief`), 18 public actions have no caller: all 8 `_Delete` (Account, Competitor, CompetitorToType, CompetitorType, Opportunity, Partner, Person, Pipeline), 9 `_ToggleActive` (the same entities plus OpportunityTeam) and `Person_GetUserIdByEmail`.

## Notes
- **Which entities mirror Salesforce** (all keyed by the 18-character Salesforce id in `EighteenDigitId`; the data is copied from Snowflake, never from the Salesforce API): `Account` (customer account), `Partner` (partner account), `Opportunity`, `Pipeline` (closed-opportunity facts: win/loss, Gross ACV, TCV, competitor at close, top-X flag), `Person` (Salesforce user: owner, L4 manager, solution consultant, CSM) and `OpportunityTeam` (person x role per opportunity). `Competitor`, `CompetitorType`, `CompetitorToType` are CVP master data maintained by hand in the Backoffice (no Salesforce source seen).
- `Pipeline` is denormalised: it stores `AccountEighteenDigitId`/`OpportunityEighteenDigitId` text keys **and** an optional `OpportunityId` FK; the FK is filled by `LinkPipelineToOpportunity` after ingestion.
- Audit type inconsistencies: `Account.CreatedOn/UpdatedOn` are `Date`; `Competitor`, `CompetitorToType`, `CompetitorType`, `Partner` have `UpdatedOn` of type `Time` (while `CreatedOn` is Date Time): a time-of-day-only value cannot record when a row changed.
- Delete rules: `Opportunity.AccountId`, `.CountryId`, `.OperationSizeId` use **Ignore** (orphans possible); all other FKs Protect.
- `Opportunity.EighteenDigitId`, `Account.EighteenDigitId`, `Person.EighteenDigitId`, `Partner.EighteenDigitId` have no unique index (only auto indexes on FKs), yet are the lookup keys of every BL action: duplicates possible under concurrency.
- `SalesStage` static has duplicate `StageNumber` values (1 appears for 3 records, 2 for 2, 3 for 2), so `StageNumber` is not a usable key; `Order` is the real ordering. Record names mix PascalCase identifiers with spaced names (`"Closed Won"`) and unspaced names (`"DefineRequirements"`). `ForecastStatus` and `SalesStage` use `StatusName`/`StageName` instead of the team static shape (`Label`) (TC-ENT-03 deviation).
