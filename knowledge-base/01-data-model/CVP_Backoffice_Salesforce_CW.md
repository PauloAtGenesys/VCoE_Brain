# CVP_Backoffice_Salesforce_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Salesforce mirror data area.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| SalesforceNavigatorItem | Static | Yes (read only) | Dashboard 1, Accounts 2, Opportunities 3, ClosedPipeline "Closed Pipeline" 4, Partners 5, Persons 6, Competitors 7, Industries 8, Verticals 9 |

Business data owned by `CVP_Salesforce_CS` and `CVP_System_CS`.
