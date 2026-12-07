# CVP_TimerController_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Core Timer Controller`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Core Timer Controller ([../02-apps/cvp-core-timer-controller.md](../02-apps/cvp-core-timer-controller.md)). Module type: Service (Core Service `_CS`). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### Timer (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Tag | Text 16 | No |  |
| Name | Text 128 | Yes |  |
| Description | Text 512 | No |  |
| SyncTimerFrequencyId | TimerFrequency Identifier | Yes | FK `TimerFrequency`, delete rule Protect |
| RanLast | Date Time | No |  |
| RunNext | Date Time | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_SyncTimerFrequency, AutoIndex_UpdatedBy

### TimerActivity (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Tag | Text 16 | Yes |  |
| Description | Text 2048 | No |  |
| TimerId | Timer Identifier | No | FK `Timer`, delete rule Protect |
| UserId | User Identifier | No | FK `User`, delete rule Protect |
| WasSuccess | Boolean | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_UserId, AutoIndex_TimerId, AutoIndex_CreatedBy, AutoIndex_UpdatedBy

### TimerCommand (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Tag | Text 16 | Yes |  |
| Description | Text 256 | No |  |
| Trigger | Text 512 | No |  |
| SyncTimerId | Timer Identifier | Yes | FK `Timer`, delete rule Protect |
| Order | Integer | No |  |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_SyncTimerId, AutoIndex_UpdatedBy

### TimerCommandParameter (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Tag | Text 16 | No |  |
| Content_Text | Text 256 | No |  |
| Content_Number | Decimal 37, 8 dec | No |  |
| Content_Boolean | Boolean | No |  |
| TimerCommandParameterTypeId | TimerCommandParameterType Identifier | Yes | FK `TimerCommandParameterType`, delete rule Protect |
| TimerCommandId | TimerCommand Identifier | No | FK `TimerCommand`, delete rule Protect |
| CreatedBy | User Identifier | No | FK `User`, delete rule Protect |
| CreatedOn | Date Time | No |  |
| UpdatedBy | User Identifier | No | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | No |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_TimerCommandId, AutoIndex_UpdatedBy, AutoIndex_TimerCommandParame, AutoIndex_CreatedBy

### TimerCommandParameterType (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### TimerFrequency (Public=Yes, Expose Read Only=No)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Integer | Yes | PK, auto-number |
| Label | Text 50 | Yes |  |
| Order | Integer | Yes |  |
| NextInMinutes | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

## Static entities (records)
### TimerCommandParameterType (static, Public=Yes)
| Record | Label | Order | Is_Active |
|---|---|---|---|
| Boolean | "Boolean" | 3 | True |
| Number | "Number" | 2 | True |
| Text | "Text" | 1 | True |

### TimerFrequency (static, Public=Yes)
| Record | Label | Order | NextInMinutes | Is_Active |
|---|---|---|---|---|
| MinutesFifteen | "15 Minutes" | 1 | 15 | True |
| MinutesFourtyFive | "45 Minutes" | 3 | 45 | True |
| MinutesSixty | "60 Minutes" | 4 | 60 | True |
| MinutesThirty | "30 Minutes" | 2 | 30 | True |
| NinetyMinutes | "90 Minutes" | 5 | 90 | True |
| OneTwentyMinutes | "120 Minutes" | 6 | 120 | True |

## ER diagram (foreign keys to other modules shown by name; `User` omitted)
```mermaid
erDiagram
  Timer }o--|| TimerFrequency : "SyncTimerFrequencyId"
  TimerActivity }o--|| Timer : "TimerId"
  TimerCommand }o--|| Timer : "SyncTimerId"
  TimerCommandParameter }o--|| TimerCommand : "TimerCommandId"
  TimerCommandParameter }o--|| TimerCommandParameterType : "TimerCommandParameterTypeId"
```

## Logic and notes
12 Public server actions, same template for four entities (`Timer_`, `TimerActivity_`, `TimerCommand_`, `TimerCommandParameter_` x `CreateOrUpdate` / `Delete` / `ToggleActive`); exceptions `TimerNotFound`, `TimerActivityNotFound`, `TimerCommandNotFound`, `TimerCommandParameterNotFound`. The Backoffice (`CVP_Backoffice_TimerController_CW`) maintains Timer, TimerCommand and TimerCommandParameter; `CVP_TimerController_BL` writes Timer (reset) and TimerActivity; `_Delete`/`_ToggleActive` of Timer, TimerCommand and TimerActivity have no caller in the Dev map. No roles, site properties, REST or SQL in this module.

## Notes
- Entities are reused from the earlier analysis in `projects/cvp-core-automation/docs/00-recon.md` (Part 2) and now complete: `TimerCommand.Trigger` is a free Text(512) URL with an optional `{CommandTag}` placeholder (replaced by the scheduler); `TimerCommandParameter` is a typed key/value (`Tag`, `Content_Text` 256 / `Content_Number` decimal(37,8) / `Content_Boolean`, selected by `TimerCommandParameterTypeId`), read by the Automation SVC as `BATCH_SIZE`, `PRIORITIZE`.
- The **rows** (which timers and commands exist, their URLs and next run) are data, not in the `.oml`: unverified.
- `Timer.Tag` is optional while `TimerCommand.Tag` and `TimerActivity.Tag` are mandatory; `Command_IsActive` matches on `TimerCommand.Tag` only, with no unique index, so duplicates of a tag make a command ambiguous (only checks existence).
- Audit attributes are all optional (TC-ENT-02 says mandatory). `TimerCommandParameter.Tag` has a truncated auto index name (`AutoIndex_TimerCommandParame`), harmless.
- `TimerFrequency` static has `NextInMinutes` (15, 30, 45, 60, 90, 120). Record identifiers are English words (`MinutesFifteen`, `NinetyMinutes`, `OneTwentyMinutes`): inconsistent spelling pattern.
