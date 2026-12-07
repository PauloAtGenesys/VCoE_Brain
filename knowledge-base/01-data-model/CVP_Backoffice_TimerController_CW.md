# CVP_Backoffice_TimerController_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Timer Controller area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| TimerNavigatorItem | Static | Yes (read only) | Timers 1, Commands 2, ActivityLog "Activity Log" 3 |

Business data owned by `CVP_TimerController_CS` (Timer, TimerCommand, TimerCommandParameter(+Type), TimerActivity, TimerFrequency).
