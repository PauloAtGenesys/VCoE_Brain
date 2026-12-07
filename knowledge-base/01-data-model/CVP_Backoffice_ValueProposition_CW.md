# CVP_Backoffice_ValueProposition_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Value Proposition area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| ValuePropositionNavigatorItem | Static | Yes (read only) | Dashboard 1, ExerciseTypes "Exercise Types" 2, ExerciseSessions "Exercise Sessions" 3, ActivityLog "Activity Log" 4 |

Business data owned by `CVP_ValueProposition_CS`.
