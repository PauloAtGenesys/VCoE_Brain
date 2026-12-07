# CVP_Snowflake_CS — data model

Source: local `.oml` snapshot of Dev (application folder `CVP Connector Snowflake`), read only with `oml`, 2026-12-07, os-architect (Wave 2b). App: CVP Connector Snowflake ([../02-apps/cvp-connector-snowflake.md](../02-apps/cvp-connector-snowflake.md)). Module type: Service (Core Service `_CS`, but in the Connector application). Last-changed dates are not available from the file: compare with Service Center before trusting details.

## Entities
### SnowflakeActivityLogEntry (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| UserId | User Identifier | No | FK `User`, delete rule Protect |
| ModuleName | Text 128 | Yes |  |
| ConnectionTag | Text 50 | No |  |
| TimeStamp | Date Time | Yes |  |
| SQLStatement | Text 4096 | Yes |  |
| WasSuccessful | Boolean | Yes |  |
| StatusMessage | Text 256 | No |  |
| DataReturned | Binary Data | No |  |
Indexes: AutoIndex_UserId

### SnowflakeConnection (Public=Yes, Expose Read Only=Yes)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long Integer | Yes | PK, auto-number |
| Name | Text 64 | Yes |  |
| Tag | Text 16 | Yes |  |
| Description | Text 512 | Yes |  |
| Database | Text 128 | Yes |  |
| Warehouse | Text 64 | Yes |  |
| Scheme | Text 64 | Yes |  |
| Username | Text 64 | Yes |  |
| Password | Text 512 | Yes |  |
| Account | Text 64 | Yes |  |
| Role | Text 64 | No |  |
| Host | Text 256 | Yes |  |
| Port | Text 16 | No |  |
| ExtraParametersForConnection | Text 256 | No |  |
| CreatedBy | User Identifier | Yes | FK `User`, delete rule Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier | Yes | FK `User`, delete rule Protect |
| UpdatedOn | Date Time | Yes |  |
| CanRead | Boolean | Yes |  |
| CanWrite | Boolean | Yes |  |
Indexes: AutoIndex_UpdatedBy, AutoIndex_CreatedBy

## Logic and notes
4 Public server actions: `SnowflakeConnection_CreateOrUpdate` (stamps audit like the template; **no role check**; no encryption of `Password`), `SnowflakeConnection_Delete`, `SnowflakeActivityLogEntry_CreateOrUpdate`, `SnowflakeActivityLogEntry_Delete`. Exceptions `SnowflakeConnectionNotFound` (also raised by `RunSnowflakeSQL` when the tag is unknown) and `SnowflakeActivityLogEntryNotFound`. Callers: `CVP_Snowflake_BL` (log write), `CVP_Backoffice_Snowflake_CW` (connection edit, log truncate). `SnowflakeConnection_Delete` has no caller. No roles, site properties, timers or SQL.

## Notes
- **Credentials are stored as data**: `SnowflakeConnection.Username` + `Password` (Text 512, plain text, not marked as secret) in a Public entity with Expose Read Only = Yes, so any module that references this module can read them.
- Which rows exist is data. Callers only use the tag `"VCOE"` (literal in every caller). `CanRead` / `CanWrite` exist but no code checks them.
- `SnowflakeActivityLogEntry` keeps the full SQL (Text 4096: longer statements overflow and fail the insert) and the full result as Binary Data for every call; no purge job (only a manual `Admin_SnowflakeTruncateActivityLog` in the Backoffice).
- `Scheme` is the spelling of Snowflake's *schema* (name kept from the connector parameter).
- Entities are not under the folder/naming of the other `_CS` modules (no `Is_Active`, `SnowflakeConnection.CreatedBy` mandatory but not set by `RunSnowflakeSQL`).
