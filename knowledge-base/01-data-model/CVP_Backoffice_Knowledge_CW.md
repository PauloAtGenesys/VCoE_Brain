# CVP_Backoffice_Knowledge_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Knowledge area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| KnowledgeBackofficeNavigatorItem | Static | Yes (read only) | KnowledgeAssets "Assets" 1, KnowledgeTags "Tags" 2, KnowledgeSets "Sets" 3, LearningTracks "Tracks" 4, ActivationLog "Activation Log" 5 |

Business data owned by `CVP_Knowledge_CS`.
