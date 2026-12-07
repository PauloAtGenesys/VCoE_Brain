# CVP_EnhancedWire_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Enhanced Wire ([../02-apps/cvp-core-enhanced-wire.md](../02-apps/cvp-core-enhanced-wire.md)). Service module. Last entity change (Dev): 2025-06-13T02:21:29.
Purpose: the **Enhanced Wire**: a win/loss write-up attached to a Salesforce Opportunity (why we won, challenges, lessons learned, use cases, resources, capabilities) that goes through an editorial workflow before becoming sales content.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### EnhancedWire (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| OpportunityId | Opportunity Identifier | Yes | Protect |
| WhyWeWon | Text(250) |  |  |
| Challenges | Text(250) |  |  |
| LessonsLearned | Text(250) |  |  |
| UseCases | Text(250) |  |  |
| EnhancedWireStatusId | EnhancedWireStatus Identifier |  | Protect |
| IsNew | Boolean |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_OpportunityId, AutoIndex_EnhancedWireStatus, AutoIndex_UpdatedBy

### EnhancedWireActivity (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| EnhancedWireStatusId | EnhancedWireStatus Identifier | Yes | Protect |
| UserId | User Identifier |  | Protect |
| ModuleName | Text(128) | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_EnhancedWireId, AutoIndex_EnhancedWireStatus, AutoIndex_UserId, AutoIndex_CreatedBy

### EnhancedWireCapability (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CapabilityId | Capability Identifier | Yes | Protect |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_EnhancedWireId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_CapabilityId

### EnhancedWireChallenge (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| ChallengeStatement | Text(256) | Yes |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| Notes | Text(256) |  |  |
| IsSlide | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_EnhancedWireId, AutoIndex_UpdatedBy

### EnhancedWireLessonLearned (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| LessonLearnedStatement | Text(256) | Yes |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| Notes | Text(256) |  |  |
| IsSlide | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_EnhancedWireId

### EnhancedWireResource (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) | Yes |  |
| URL | Text(512) |  |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| IsNew | Boolean |  |  |
| Notes | Text(256) |  |  |
| IsSlide | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_EnhancedWireId

### EnhancedWireStatus (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### EnhancedWireUseCase (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| UseCaseStatement | Text(256) | Yes |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| Notes | Text(256) |  |  |
| IsSlide | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_EnhancedWireId

### EnhancedWireWhy (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| WhyStatement | Text(256) | Yes |  |
| EnhancedWireId | EnhancedWire Identifier | Yes | Protect |
| Notes | Text(256) |  |  |
| IsSlide | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy, AutoIndex_EnhancedWireId

```mermaid
erDiagram
  EnhancedWire }o--|| Opportunity : "OpportunityId"
  EnhancedWire }o--o| EnhancedWireStatus : "EnhancedWireStatusId"
  EnhancedWireActivity }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireActivity }o--|| EnhancedWireStatus : "EnhancedWireStatusId"
  EnhancedWireCapability }o--|| Capability : "CapabilityId"
  EnhancedWireCapability }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireChallenge }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireLessonLearned }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireResource }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireUseCase }o--|| EnhancedWire : "EnhancedWireId"
  EnhancedWireWhy }o--|| EnhancedWire : "EnhancedWireId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| EnhancedWireStatus | Aborted, Approved, Deprecated, EditorialReview, SentToCI, SentToOwner |

## Logic
Template CRUD in every `_CS` wrapper: `<Entity>_CreateOrUpdate` (on create stamps CreatedBy/CreatedOn and UpdatedBy/UpdatedOn from `GetUserId()`/`CurrDateTime()`; on update stamps only UpdatedBy/UpdatedOn), `<Entity>_ToggleActive` (flips Is_Active), `<Entity>_Delete` (hard delete, raises `<Entity>NotFound` if missing). No validation and no role check in any wrapper.
Note: the wrappers `EnhancedWire*_CreateOrUpdate` are the template; there are Delete/ToggleActive wrappers for most child entities (the action list in the app file is complete for public names). `EnhancedWire` itself keeps four legacy free-text columns (WhyWeWon, Challenges, LessonsLearned, UseCases, Text 250) next to the structured child entities `EnhancedWireWhy`, `EnhancedWireChallenge`, `EnhancedWireLessonLearned`, `EnhancedWireUseCase` *(inferred: legacy before the child entities were introduced)*. `IsSlide` on each child marks the statements chosen for the generated slide *(inferred)*. `EnhancedWireActivity` is the audit trail of status changes (who, status, entry module name).
The module references `CVP_Salesforce_CS` (Account, Competitor, Opportunity, Partner), `CVP_System_CS` (Industry2, Vertical2, Country, OperationSize, Region) and `CVP_VF_Capability_CS` (Capability) weakly. No attribute in the module stores the Account or Industry directly; they are reached through `Opportunity`.
