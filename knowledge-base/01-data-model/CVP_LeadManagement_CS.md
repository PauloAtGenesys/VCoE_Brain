# CVP_LeadManagement_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Lead ([../02-apps/cvp-core-lead.md](../02-apps/cvp-core-lead.md)). Service module. Last entity change (Dev): 2023-03-08T01:14:49.
Purpose: lead generation capture: **campaigns** (landing pages that offer an asset in exchange for contact data, with Eloqua posting settings), **lead sessions** (one visit, with progress and activity statuses), **lead contacts** (personal data), captured session data (calculator inputs), UTM sources and destinations.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### Campaign (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) | Yes |  |
| Description | Text(256) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
| PostURL | Text(256) | Yes |  |
| Formname | Text(50) | Yes |  |
| SiteId | Text(20) | Yes |  |
| CampaignId | Text(50) | Yes |  |
| AutoResponder | Text(50) |  |  |
| LeadViewerURL | Text(256) |  |  |
| DownloadableAssetURL | Text(256) |  |  |
| InstructionalVideoURL | Text(256) |  |  |
| Brief | Text(8192) |  |  |
| SynchronousDownload | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### CampaignAnswer (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CampaignQuestionId | CampaignQuestion Identifier |  | Protect |
| LeadSessionId | LeadSession Identifier |  | Protect |
| CampaignId | Campaign Identifier |  | Protect |
| Answer | Text(1024) |  |  |
Indexes: AutoIndex_LeadSessionId, AutoIndex_CampaignId, AutoIndex_CampaignQuestionId

### CampaignDestination (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CampaignId | Campaign Identifier |  | Protect |
| DestinationId | Destination Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_DestinationId, AutoIndex_CampaignId

### CampaignObjectionHandling (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Objection | Text(256) | Yes |  |
| Handling | Text(2048) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### CampaignQuestion (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Question | Text(256) | Yes |  |
| CampaignId | Campaign Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CampaignId, AutoIndex_CreatedBy

### CampaignSource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CampaignId | Campaign Identifier | Yes | Protect |
| SourceId | Source Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CampaignId, AutoIndex_CreatedBy, AutoIndex_SourceId

### Destination (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) |  |  |
| URL | Text(512) |  |  |
| Key | Text(16) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### DestinationUtilization (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LeadSessionId | LeadSession Identifier | Yes | Protect |
| DestinationId | Destination Identifier | Yes | Protect |
| UsedWhen | Date Time | Yes |  |
Indexes: AutoIndex_LeadSessionId, AutoIndex_DestinationId

### InterestLevel (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) |  |  |

### LeadActivityStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### LeadContact (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CampaignId | Campaign Identifier |  | Protect |
| SessionId | LeadSession Identifier |  | Protect |
| FirstName | Text(50) | Yes |  |
| LastName | Text(50) |  |  |
| Company | Text(50) |  |  |
| Email | Email(250) |  |  |
| PhoneNumber | Phone Number(20) |  |  |
| IndustryId | IndustryForLeadgen Identifier |  | Protect |
| StateId | State Identifier |  | Protect |
| CountryId | Country Identifier |  | Protect |
| JobLevelId | JobLevel Identifier |  | Protect |
| JobFunctionId | JobFunction Identifier |  | Protect |
| InterestLevelId | InterestLevel Identifier |  | Protect |
| OperationSizeId | OperationSize Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
| GivenConsent | Boolean | Yes |  |
Indexes: AutoIndex_IndustryId, AutoIndex_StateId, AutoIndex_UpdatedBy, AutoIndex_OperationSizeId, AutoIndex_CountryId, AutoIndex_CreatedBy, AutoIndex_CampaignId, AutoIndex_JobFunctionId, AutoIndex_JobLevelId, AutoIndex_InterestLevelId, AutoIndex_SessionId

### LeadData (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| SessionId | LeadSession Identifier |  | Protect |
| Label | Text(50) |  |  |
| Data | Text(1024) |  |  |
| CreatedOn | Date Time | Yes |  |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_SessionId

### LeadSession (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CampaignId | Campaign Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
| StepProgression | Integer |  |  |
| Status | LeadActivityStatus Identifier |  | Protect |
| ReportDownloadStatus | LeadActivityStatus Identifier |  | Protect |
| ReportEmailStatus | LeadActivityStatus Identifier |  | Protect |
| LeadTransferStatus | LeadActivityStatus Identifier |  | Protect |
| Key | Text(16) |  |  |
| PostingURL | Text(2048) |  |  |
| NumberOfDownloads | Integer |  |  |
Indexes: AutoIndex_ReportDownloadStat, AutoIndex_LeadTransferStatus, AutoIndex_Status, KeyIndex, AutoIndex_ReportEmailStatus, AutoIndex_CampaignId

### LeadSessionSource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LeadSessionId | LeadSession Identifier | Yes | Protect |
| utm_medium | Text(50) |  |  |
| utm_source | Text(50) |  |  |
| utm_campaign | Text(50) |  |  |
| utm_content | Text(50) |  |  |
| utm_term | Text(50) |  |  |
Indexes: AutoIndex_LeadSessionId

### Source (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) |  |  |
| utm_medium | Text(50) |  |  |
| utm_source | Text(50) |  |  |
| utm_campaign | Text(50) |  |  |
| utm_content | Text(50) |  |  |
| utm_term | Text(50) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### SourceUtilization (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LeadSessionId | LeadSession Identifier |  | Protect |
| SourceId | Source Identifier | Yes | Protect |
| CreatedOn | Date Time | Yes |  |
Indexes: AutoIndex_SourceId, AutoIndex_LeadSessionId

```mermaid
erDiagram
  CampaignAnswer }o--o| CampaignQuestion : "CampaignQuestionId"
  CampaignAnswer }o--o| LeadSession : "LeadSessionId"
  CampaignAnswer }o--o| Campaign : "CampaignId"
  CampaignDestination }o--o| Campaign : "CampaignId"
  CampaignDestination }o--o| Destination : "DestinationId"
  CampaignQuestion }o--|| Campaign : "CampaignId"
  CampaignSource }o--|| Campaign : "CampaignId"
  CampaignSource }o--o| Source : "SourceId"
  DestinationUtilization }o--|| LeadSession : "LeadSessionId"
  DestinationUtilization }o--|| Destination : "DestinationId"
  LeadContact }o--o| Campaign : "CampaignId"
  LeadContact }o--o| LeadSession : "SessionId"
  LeadContact }o--o| IndustryForLeadgen : "IndustryId"
  LeadContact }o--o| State : "StateId"
  LeadContact }o--o| Country : "CountryId"
  LeadContact }o--o| JobLevel : "JobLevelId"
  LeadContact }o--o| JobFunction : "JobFunctionId"
  LeadContact }o--o| InterestLevel : "InterestLevelId"
  LeadContact }o--o| OperationSize : "OperationSizeId"
  LeadData }o--o| LeadSession : "SessionId"
  LeadSession }o--|| Campaign : "CampaignId"
  LeadSession }o--o| LeadActivityStatus : "Status"
  LeadSession }o--o| LeadActivityStatus : "ReportDownloadStatus"
  LeadSession }o--o| LeadActivityStatus : "ReportEmailStatus"
  LeadSession }o--o| LeadActivityStatus : "LeadTransferStatus"
  LeadSessionSource }o--|| LeadSession : "LeadSessionId"
  SourceUtilization }o--o| LeadSession : "LeadSessionId"
  SourceUtilization }o--|| Source : "SourceId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| LeadActivityStatus | Completed, InProgress, Pending |

## Logic
Template CRUD (only for the entities listed): `<Entity>_CreateOrUpdate` stamps CreatedBy/CreatedOn and UpdatedBy/UpdatedOn from `GetUserId()` / `CurrDateTime()` (for anonymous visitors `GetUserId()` is the anonymous user, *unverified*). No validation, no role check, no Delete wrappers were found (the model has none for LeadContact, LeadSession, Campaign).
Specific actions (all Public, with descriptions "API to ..."):
- `LeadSession_UpdateStatus / UpdateDownloadStatus / UpdateEmailStatus / UpdateLeadTransferStatus / UpdatePostingURL / UpdateProgression(LeadSessionID, value)`: read the session by id (max 1), set the field, save; raise `LeadSessionNotFound` if missing. `UpdateDownloadStatus` also increments `NumberOfDownloads` when status = Completed. `UpdateProgression` only moves forward (`StepProgression < Step`).
- `LeadData_UpdateData(LeadDataId, Data)`: updates the free-text data (raises `LeadDataNotFound`).
- `LeadSession` carries four activity statuses (Status, ReportDownloadStatus, ReportEmailStatus, LeadTransferStatus), each a `LeadActivityStatus` (Pending, InProgress, Completed). `Key` (Text 16) is the public handle of a session; the report URL is `<DownloadableAssetURL>?Key=<Key>`.
- `LeadContact.GivenConsent` (mandatory Boolean) records marketing consent. `LeadContact` holds FirstName, LastName, Company, Email, PhoneNumber plus FKs to master data of `CVP_System_CS` (IndustryForLeadgen, State, Country, JobLevel, JobFunction, OperationSize) and to `InterestLevel` (local, Long Integer id, not static).
- Entities `CampaignAnswer`, `CampaignObjectionHandling`, `DestinationUtilization`, `InterestLevel` have no wrapper in the module *(inferred: written by the consumers directly or unused)*.
Structures for the value calculator (inputs and results of the Lead Generation calculators): AttritionData, FirstContactData, ProductivityData, OperationData, Results, UTMDetails.
