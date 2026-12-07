# CVP_Backoffice_AccessManagement_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Access management area (users, groups, API keys).

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records (Label = Order) |
|---|---|---|---|
| AccessManagementNavigatorItem | Static | Yes (read only) | Dashboard 1, Users 2, Groups 3, Roles 4, Organizations 5, API Keys 6 (record identifiers unverified; Roles/Organizations have no block) |
| KeyStatus | Static | No | Active 1, Inactive 2 (API key filter) |
| UserStatus | Static | No | Active 1, Inactive 2 (user list filter) |

Business data shown here is owned elsewhere: `(System).User/Group/Role`, `CVP_REST_CS.API_Key`.
