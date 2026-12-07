# CVPCoreAuthentication_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core Authentication`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core Authentication ([../02-apps/cvp-core-authentication.md](../02-apps/cvp-core-authentication.md)). Module type: **Reactive** module (Core, holds entities). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### CVPUser (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 500 | Yes |  |
| Email | Email 250 | Yes |  |
| PhoneNumber | Phone Number 20 | No |  |
| IsActive | Boolean | Yes |  |

### CVPUserResource (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| CVPUserId | CVPUser Identifier | No | FK `CVPUser`, delete rule Protect |
| ExerciseTypeId | ExerciseType Identifier | No | FK `ExerciseType`, delete rule Protect |
| ExerciseSessionId | ExerciseSession Identifier | No | FK `ExerciseSession`, delete rule Protect |
| ResourceLink | Text 9999 | No |  |
| AccessCode | Text 580 | No |  |
| SessionStartTime | Time | No |  |
Indexes: AutoIndex_CVPUserId, AutoIndex_ExerciseTypeId, AutoIndex_ExerciseSessionId

## ER diagram (foreign keys to other modules shown by name; `User` omitted)
```mermaid
erDiagram
  CVPUserResource }o--|| CVPUser : "CVPUserId"
  CVPUserResource }o--|| ExerciseSession : "ExerciseSessionId"
  CVPUserResource }o--|| ExerciseType : "ExerciseTypeId"
```

## Logic and notes
Public server actions: `CVPUserSetup(CVPUserInput) -> CVPUserId` (find by email, else create; if found, **overwrites** the existing row with the input keeping the Id), `SetResource(CVPUserResourceInput)` (creates the row only if no resource exists for the same CVPUser + ResourceLink; otherwise does nothing, so an existing AccessCode is never refreshed here), `CVPUserResource_CreateOrUpdate`. `CVPUser_CreateOrUpdate` is private. No audit stamping, no validation, no role check, no `NotFound` exceptions, no `Is_Active` flag on resources. Callers: `CVPCoreAuthentication_BL` (OTP + session timer) and `CVP_ValueDiscovery_CS` (`CVPUserSetup`, `SetResource`).

## Notes
- `CVPUser` is a **separate identity table for external survey participants** (not the platform `User`): name, email, phone. Joined by **email** to `SurveyTaker` (`CVP_ValueDiscovery_CS`), not by FK (see BL queries `SurveyTaker.Email = CVPUser.Email`): there is no unique index on `CVPUser.Email`, and `CVPUserSetup` is not atomic, so duplicates under concurrency are possible.
- `CVPUserResource` binds a CVPUser to a Value Proposition `ExerciseSession` / `ExerciseType` and stores `ResourceLink` (Text 9999), `AccessCode` (Text 580; the one-time code, **plain text, no expiry attribute**) and `SessionStartTime` (a **Time**, no date: a session started before midnight is mis-evaluated after midnight).
- Entities have no audit attributes (TC-ENT-02) and no soft delete flag (`CVPUser.IsActive` without underscore, TC-ATTR-01 uses `Is_Active`).
- Public and Expose Read Only = Yes: any referencing module can read all access codes.
