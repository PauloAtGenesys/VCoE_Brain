# CVP_AppAnalytics_CS — data model

Source: local `.oml` (Dev export, last modified 2026-05-31), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core App Analytics ([../02-apps/cvp-core-app-analytics.md](../02-apps/cvp-core-app-analytics.md)). Service module.
Purpose: minimal data model for **in-app usage analytics**: which application an event belongs to and how the event is classified (category / subcategory). The event log itself is not in this module.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entity
| Entity | Public | Attributes |
|---|---|---|
| Application | **no (private)** | Id Long Integer; Name Text 50; Description Text 255; Tag Text 20 (all optional; no audit, no Is_Active) |
The project map shows `Application` **read by the module `DiscoveryProbe`** (a UI module of another app). A private entity cannot be referenced from another module in OutSystems, so this is either a name match with another module's own entity or a stale map *(unverified; to check in DiscoveryProbe)*.

## Static entities (names not public)
| Entity | Extra | Records |
|---|---|---|
| ActivityCategory | | OnScreen(1), Navigation(2) |
| ActivitySubcategory | ActivityCategoryId (-> ActivityCategory) | SameScreen(1), DifferentScreen(2), DataChange(3), Interaction(4) |
The records suggest an event taxonomy: on-screen actions (same screen, data change, interaction) and navigation (to a different screen). Parent of each subcategory not read.

```mermaid
erDiagram
  ActivitySubcategory }o--|| ActivityCategory : ActivityCategoryId
  Application
```
No server actions, no structures with content, no roles, no timers, no REST. Site properties `TenantId`, `TenantName`.
