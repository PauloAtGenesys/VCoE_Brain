# CVP_AccessManagement_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Access Rights`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Access Rights ([../02-apps/cvp-access-rights.md](../02-apps/cvp-access-rights.md)). Module type: Service (Core Service `_CS`). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### MaxDaysOffline (Public=Yes, Expose Read Only=No)
_Entity that stores the information about how many days a user can be offline without loosing access to the environment server._
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| MaxDaysOffline | Integer | Yes |  |

### UserDeadline (Public=Yes, Expose Read Only=No)
_Entity that has user deadline info. This deadline is when the user will loose access to the server._
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| UserId | User Identifier | Yes | FK `User`, delete rule Protect |
| Deadline | Date | No |  |
Indexes: AutoIndex_UserId

## Logic and notes
Public server actions: `CreateUpdate_UserDeadline` (upsert; no audit, no role check; no caller in the Dev map) and `Delete_UserDeadLine` (typo in the name; same). No Create/Update wrappers for `MaxDaysOffline`; the BL writes it with the entity action directly. No site properties here (the default lives in `CVP_AccessManagement_BL`).

## Notes
- `MaxDaysOffline` is meant to be a **single-row settings table** (Id + integer). `Get_MaxDaysOffline` in the BL reads it (max 1) and falls back to the site property; **but the nightly timer ignores it** and compares with `Site.MaxDaysOffline` directly (see the app file): editing the entity has no effect.
- `UserDeadline` stores a hard end date per platform `User`; the nightly timer deactivates users whose `Deadline < CurrDate()`.
- Entities carry descriptions (rare in this codebase) but no audit and no `Is_Active`; naming deviates from the entity template (`Delete_UserDeadLine` capital L, `CreateUpdate_` instead of `_CreateOrUpdate`, TC-ACT-01).
