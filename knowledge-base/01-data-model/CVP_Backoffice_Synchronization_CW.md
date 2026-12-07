# CVP_Backoffice_Synchronization_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Synchronization area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| SyncNavigatorItem | Static | Yes (read only) | ActivityLog "Activity Log" 3 (only record; orders 1-2 unused) |

Business data owned by `CVP_Synchronization_CS` (`SyncActivity`, `SyncActivityMotion`, `SyncActivityType`).
