# Discovery

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). 3 modules (v11.54.86, last modified 2024-12-11; `Discovery_Layout_CW` v11.14, 2021). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Not to be confused with `CVP Core Value Discovery` / `CVP App Value Discovery` (business value discovery, see [cvp-core-value-discovery.md](cvp-core-value-discovery.md)).

**Function (landscape row):** Architecture-governance tool (the OutSystems "Discovery" Forge component): imports the applications, modules and references of the factory from LifeTime, classifies them into layers and domains, and reports canvas violations, cycles and dependency graphs with periodic snapshots.

## 1. Purpose
For architects: shows which application references which (big picture, application dependencies, cyclic dependencies, consumers), checks each module against the 4-layer canvas (**upper**, **side** and **cyclic** violations, `CollectModuleViolations`) and against domain rules (`DomainTrespassingsDetails`), and keeps JSON **snapshots** (daily timer) so trends can be shown. Layers come from a prefix / suffix configuration (`SuffixPrefixStruct`, bootstrap from `Layers.xlsx` by `BootstrapModuleLayer`) and manual assignment (`AssignLayer`, `MoveApp`, `ModuleCanvas`). Used as the factory's equivalent of Architecture Dashboard *(inferred)*.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| Discovery | Traditional web app (WebResponsive) | End-User | 38 screens, 39 blocks, 44 server actions, 19 structures, 4 static entities (Category, Comparator, MenuItem, MenuSubItem), 2 timers (`CreateSnapshot` daily 00:00, `LoadSnapshot`), 2 roles, 8 site properties |
| DiscoveryProbe | Traditional web (data + logic) | Core (data + services, no UI) | 34 entities (30 public), 163 server actions, 24 structures, REST `DiscoveryAPI`, 8 timers, 2 roles, 13 site properties |
| Discovery_Layout_CW | Traditional web (layout) | Foundation / widgets | 2 blocks (`CustomMS`, `JS`); a clone of the Silk UI patterns so Discovery does not depend on `WebPatterns` |

## 3. Data model (DiscoveryProbe, main entities)
| Entity | Purpose |
|---|---|
| ApplicationDef (17 attributes), ModuleDef (22), ModuleLayer (11), Domain (19), Reference (5), ReferenceKind (static, 12: Action, Entity, Role, Process, Image, Script, ClientAction, ...) | Catalogue of apps, modules, layers, domains and module-to-module references |
| ApplicationNode, ModuleNode, ElementNode, ApplicationReference, DomainReference(+Application, +Module, +NameKind) | Graph tables for the dependency charts |
| SnapShot, Snapshot_json, SnapshotToLoad, SnapShot_Stats(+Applications, +Domain, +Modules) | Snapshots and their statistics (`MaxSnapshootsToKeep`, `MaxAgeSnapshootsToKeep`) |
| Configuration (11), DomainLayer (static: Horizontal, Vertical), SystemApps (static, platform apps ignored, e.g. AppFeedback, DataGrid, DublinTemplate, EmbeddedProcessAutomation ...), LifeTimeServiceUsers | Settings, domain kind, LifeTime users |
| ImportMap_*, OldReference, SnapshotModuleDefTmp, ModuleEffort | Staging tables for the import and effort tracking |

## 4. Logic and rules
- Import: `Applications_Reload`, `Applications_Classify`, `AutoClassifyModules`, `Application_CheckViolations`, counts of producers / consumers per application and per module.
- Violations: `CollectAllModuleViolations` / `CollectModuleViolations` write `FindingExport` records of three types (upper, side, cyclic) with source/target application, module and layer. Verified: the target lookup is a query **inside a for-each over the target modules** (N+1; acceptable for a back-office tool but slow on large factories).
- Snapshots: timer `SnapShot_StartCreate` builds the JSON snapshot, `WakeGenerateNewSnapshot` re-runs it, `LoadSnapshot_timer` loads it.
- REST `DiscoveryAPI.GetLatestSnapshotJSON(NewSnapshotIfOlderThan = 120 min)` returns the freshest snapshot, or the last one plus an asynchronous refresh when stale. No authentication callback was seen *(unverified)*.
- LifeTime access uses `LifeTimeAutenticationService` / `LifeTimeTeamManagementService` site properties and AES helpers from `Discovery_Lib` (encrypts the stored LifeTime credentials *(inferred)*). `PlatformPasswordUtils.GenerateSaltedMD5Hash` is referenced.

## 5. Roles and screens
| Role | Allows |
|---|---|
| Architect | See and validate modules, apps and domains; no "Configurations" tab |
| Configurator | All tabs; changes snapshots schedule, domains and layers |
Screens (flows `MainFlow`, `ApplicationCanvasFlow`, `ModuleCanvasFlow`, `DomainFlow`, `charts`, `Common`): Applications, Consumers, Canvas, ConsumersInfo, ElementSearch (module canvas), Domains / DomainsList / DomainEdit / Consumer (domains), big_picture (+ an `_Old` copy), application_dependencies, cyclic_dependencies, data, Layers / LayerDetail / LayerBulkUpdate, Configurations (Configurator only). All require Architect and/or Configurator; the error screens allow `Anonymous`.

## 6. Site Properties
Discovery: `ElementsPerRow`, `EnableModuleCanvasWithoutFilters`, `ShowImport`, `Top10` (Integer / Boolean), `DecimalSeparator`, `GroupSeparator`. DiscoveryProbe: `LifeTimeAutenticationService`, `LifeTimeTeamManagementService`, `LocalhostIPs`, `CommonFlowScreens`, `CommonFlowScreensReactive` (Text), `DefaultNrModulesToShowInCanvas`, `MaxAgeSnapshootsToKeep`, `MaxSnapshootsToKeep`, `RecentChangeDays`, `RecentEffortDays` (Integer), `MarkRecentReferences` (Boolean). No secret values recorded.

## 7. Producers / consumers
| Producer | Consumers seen |
|---|---|
| DiscoveryProbe | Discovery |
| Discovery_Layout_CW | Discovery |
| Forge / platform: Charts (Charts Web), RichWidgets, Text, BinaryData, HTTPRequestHandler, EnhancedWebReferences, PlatformPasswordUtils | Discovery / DiscoveryProbe (see [platform-and-forge-components.md](platform-and-forge-components.md)) |
No CVP module references Discovery.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `GetLatestSnapshotJSON` exposes the full architecture catalogue; no authentication seen | Information disclosure (module and app names, dependencies) | Add `OnAuthentication` (token / Basic) |
| MAJOR | Public API `ApplicationDefinitionCreate/Update/Delete`, `Applications_Classify` ... (many `*` public actions in DiscoveryProbe) with no role check inside | os-standards §6: wrappers without server-side authorisation | Check `Configurator` role in each, or make them private |
| MINOR | Web (Traditional) technology, last published 2024-12; `big_picture_Old` and 3 `Help` blocks duplicated | Legacy, dead screens | Retire `_Old`, dedupe |
| MINOR | Query in a loop in `CollectModuleViolations` | N+1 | Pre-load target modules |
| INFO | Layers assigned by prefix/suffix and `Layers.xlsx`; the CVP naming (`_CS`, `_BL`, `_CW`, `_Lib`, `_Th`) must be configured there | Reports may misclassify `_LIB`, `_SVC` | Review layer definitions |

## 9. Open questions
1. Is Discovery still used by the team or replaced by AI Mentor Studio (the Dev set also contains AI Mentor Studio)?
2. Which LifeTime user does it run as, and where is the credential stored?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | Tool split into UI + `<Tool>Probe` (data) + `<Tool>_Layout_CW` | Discovery, DiscoveryProbe, Discovery_Layout_CW | 3/3 | New (Forge origin) |
| Flow naming | camelCase / snake_case screens mixed (`big_picture`, `application_dependencies` vs `DomainEdit`) | Discovery | 6/38 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Snapshot | JSON picture of the factory (apps, modules, references) taken daily | Timer `CreateSnapshot` |
| Domain | Group of applications that belong together (horizontal or vertical) | Static `DomainLayer`, entity `Domain` |
| Upper / side / cyclic violation | Canvas rule breaches (upward reference, side reference between same layer, cycle) | `CollectModuleViolations` |
| Trespassing | Application referencing another domain | Structure `DomainTrespassingsDetails` |
