# CVP_Collaboration_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Collaboration ([../02-apps/cvp-core-collaboration.md](../02-apps/cvp-core-collaboration.md)). Service module. Last entity change (Dev): 2026-05-04T19:13:01.
Purpose: people (collaborators, internal or external) who are invited to work on a Value Proposition exercise session, with the rights they hold (ReadOnly / ReadWrite) and an authentication challenge log (email/text token).

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### CollaborationEngagementLog (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| CollaboratorEngagementId | CollaboratorEngagement Identifier |  | Protect |
| EngagementDate | Date Time |  |  |
| EngagementToken | Text(6) |  |  |
| EngagementTokenExpiration | Date Time |  |  |
| EngagementHasAuthenticated | Boolean |  |  |
Indexes: AutoIndex_CollaboratorEngage

### CollaborationMessageBoard (Not public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Date | Date Time | Yes |  |
| Message | Text(512) |  |  |
| CollaboratorId | Collaborator Identifier |  | Protect |
| UserId | User Identifier |  | Protect |
Indexes: AutoIndex_UserId, AutoIndex_CollaboratorId

### Collaborator (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(50) | Yes |  |
| Email | Email(250) | Yes |  |
| PhoneNumber | Phone Number(20) |  |  |
| RequiresAuthentication | Boolean |  |  |
| AuthenticationMethodId | CollaboratorAuthenticationType Identifier |  | Protect |
| CollaboratorType | CollaboratorIndividualType Identifier | Yes | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_CollaboratorType, AutoIndex_AuthenticationMeth, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### CollaboratorAuthenticationType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CollaboratorEngagement (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| EngagementTypeId | CollaboratorEngagementType Identifier |  | Protect |
| EngagementRightsId | CollaboratorEngagementRights Identifier | Yes | Protect |
| UserId | User Identifier |  | Protect |
| CollaboratorId | Collaborator Identifier | Yes | Protect |
| ExerciseSessionId | ExerciseSession Identifier | Yes | Protect |
| Role | Text(256) |  |  |
| RoleLevel | Text(256) |  |  |
| BusinessUnit | Text(256) |  |  |
| Order | Integer | Yes |  |
| Key | Text(50) |  |  |
| Is_Active | Boolean | Yes |  |
| ExpirationDate | Date |  |  |
| TimesUsed | Integer |  |  |
| ShouldAlert | Boolean | Yes |  |
| RequiresSignOff | Boolean | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedByInternal | User Identifier |  | Protect |
| UpdatedByExternal | Collaborator Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
Indexes: AutoIndex_CollaboratorId, AutoIndex_UpdatedByInternal, AutoIndex_UserId, AutoIndex_UpdatedByExternal, AutoIndex_ExerciseSessionId, AutoIndex_CreatedBy, AutoIndex_EngagementRightsId, AutoIndex_EngagementTypeId

### CollaboratorEngagementRights (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CollaboratorEngagementType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### CollaboratorIndividualType (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  CollaborationEngagementLog }o--o| CollaboratorEngagement : "CollaboratorEngagementId"
  CollaborationMessageBoard }o--o| Collaborator : "CollaboratorId"
  Collaborator }o--o| CollaboratorAuthenticationType : "AuthenticationMethodId"
  Collaborator }o--|| CollaboratorIndividualType : "CollaboratorType"
  CollaboratorEngagement }o--o| CollaboratorEngagementType : "EngagementTypeId"
  CollaboratorEngagement }o--|| CollaboratorEngagementRights : "EngagementRightsId"
  CollaboratorEngagement }o--|| Collaborator : "CollaboratorId"
  CollaboratorEngagement }o--|| ExerciseSession : "ExerciseSessionId"
  CollaboratorEngagement }o--o| Collaborator : "UpdatedByExternal"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| CollaboratorAuthenticationType | Email, Text |
| CollaboratorEngagementRights | ReadOnly, ReadWrite |
| CollaboratorEngagementType | External, Internal |
| CollaboratorIndividualType | Consultant, Customer, Employee, Partner, Prospect |

## Logic
Public actions: `Collaborator_CreateOrUpdate(Collaborator) -> CollaboratorId` and `CollaboratorEngagement_CreateOrUpdate(CollaboratorEngagement) -> CollaboratorEngagementId`. Both only call the entity CreateOrUpdate: **they do not stamp CreatedBy/CreatedOn/UpdatedBy/UpdatedOn** (unlike the template used in the other `_CS` modules), no validation, no role check. No Delete/ToggleActive wrappers.
`CollaborationEngagementLog` and `CollaborationMessageBoard` have no wrapper and no reader or writer in the map (neither read nor written inside the module; `CollaborationMessageBoard` is not public). Writers outside the map are unknown.
The module references `CVP_ValueProposition_CS` (entities `ExerciseSession`, `ExerciseType`, statics `ExerciseStatus`, `ExerciseActivityStatus`) as weak references; `CollaboratorEngagement.ExerciseSessionId` is a mandatory FK to `ExerciseSession`.
