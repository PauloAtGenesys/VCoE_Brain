# CVP_Synchronization_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core Synchronization`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core Synchronization ([../02-apps/cvp-core-synchronization.md](../02-apps/cvp-core-synchronization.md)). Module type: Service (Core Service `_CS`). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### SyncActivity (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Tag | Text 16 | Yes |  |
| Description | Text 2048 | No |  |
| ModuleName | Text 128 | No |  |
| UserId | User Identifier | No | FK `User`, delete rule Protect |
| SyncActivityTypeId | SyncActivityType Identifier | Yes | FK `SyncActivityType`, delete rule Protect |
| SyncActivityMotionId | SyncActivityMotion Identifier | Yes | FK `SyncActivityMotion`, delete rule Protect |
| WasSuccess | Boolean | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UserId, AutoIndex_CreatedBy, AutoIndex_SyncActivityMotion, AutoIndex_SyncActivityTypeId, AutoIndex_UpdatedBy

### SyncActivityMotion (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### SyncActivityType (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

## Static entities (records)
### SyncActivityMotion (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| Control | "Control" | 3 | True |
| Pull | "Pull" | 2 | True |
| Push | "Push" | 1 | True |

### SyncActivityType (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| OnDemand | "OnDemand" | 2 | True |
| Timed | "Timed" | 1 | True |

## ER diagram (foreign keys to other modules shown by name; `User` omitted)
```mermaid
erDiagram
  SyncActivity }o--|| SyncActivityMotion : "SyncActivityMotionId"
  SyncActivity }o--|| SyncActivityType : "SyncActivityTypeId"
```

## Logic and notes
Public server actions (folder `SyncActivityAPIs`): `SyncActivity_CreateOrUpdate`, `SyncActivity_Delete`, `SyncActivity_ToggleActive`, same template as the other `_CS` modules (TC-ACT-04), exception `SyncActivityNotFound`. Only `SyncActivity_CreateOrUpdate` has a caller (`CVP_Synchronization_BL.LogSyncActivityEntry`); `_Delete` / `_ToggleActive` are unused, and the Backoffice reads the table through `CVP_Backoffice_Synchronization_CW`. No roles, site properties, timers, REST or SQL.

## Notes
- `SyncActivity` is the audit log of pushes to Snowflake: `Tag` is always `VALUE_FRAMEWORK` in the actions read, `Description` carries a human sentence with the ids (e.g. "Update of Calculator definitions for [ ID 12 - Name ]"), `SyncActivityTypeId` is always `OnDemand` in the code read (`Timed` is declared but not set by any action read), `SyncActivityMotionId` is `Push` (`Pull` and `Control` are declared, not used in this app).
- `WasSuccess` is hard-coded `True` by every caller (see the app file): the log cannot show failures.
- `Description` Text(2048) is not trimmed by the callers: names can overflow only if very long (low risk).
- Audit columns are optional here (`CreatedOn`/`UpdatedOn` not mandatory), unlike TC-ENT-02 (mandatory).
