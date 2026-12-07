# CVP_Backoffice_Snowflake_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Snowflake connector area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| SnowflakeNavigatorItem | Static | Yes (read only) | ConnectionSettings "Connection Settings" 1, ActivityLog "Activity Log" 2 |

Business data owned by `CVP_Snowflake_CS` (`SnowflakeConnection` incl. plain-text `Password`, `SnowflakeActivityLogEntry`).
