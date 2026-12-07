# CVP Core App Analytics

Source: local Dev `.oml` export (last modified 2026-05-31), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_AppAnalytics_CS.md](../01-data-model/CVP_AppAnalytics_CS.md).

**Function (landscape row):** Minimal Core data model for in-app usage analytics: a private Application registry and a two-level activity taxonomy (OnScreen / Navigation, with four subcategories); no logic.

## 1. Purpose
Prepares **usage analytics** of the CVP apps: which application an event comes from (`Application`: Name, Description, Tag) and how events are classified (ActivityCategory: OnScreen, Navigation; ActivitySubcategory: SameScreen, DifferentScreen, DataChange, Interaction). There is **no event/log entity**, no action and no consumer wiring in this module: the taxonomy is a base for another module (probably the `DiscoveryProbe` UI that the map shows reading `Application`) *(inferred, unverified)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_AppAnalytics_CS | Service (`_CS`, Core) | Application (private); statics ActivityCategory, ActivitySubcategory | Application registry and activity taxonomy |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Application | Tracked app, with a Tag (Text 20) |
| Activity category | OnScreen (user acts inside a screen) or Navigation |
| Activity subcategory | SameScreen, DifferentScreen (Navigation), DataChange, Interaction (OnScreen); the parent of each is a data value not read here |

## 4. Business rules found in logic
None (no actions).

## 5. Integrations, timers, site properties, roles
None. Site properties `TenantId`, `TenantName`. No roles.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | none | |
| Consumed by | `DiscoveryProbe` (UI), per the map: reads `Application` | an entity that is **private** cannot be referenced from another module in OutSystems: either the map matches a same-name entity or the entity was made private after the reference; to check in DiscoveryProbe *(unverified)* |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `Application` is private and has no wrapper while another module is reported as reader | Broken or ghost dependency; Core data not exposed | Make Public + read only and add wrappers, or remove the reference |
| MAJOR | Analytics without any event entity or logging action | The module cannot do its stated purpose | Define the event model (what, who, when) with retention and PII rules |
| MINOR | `Application` has no audit attributes, no `Is_Active`; all attributes optional; no unique index on `Tag` | Data quality | Mandatory Name/Tag, unique Tag |
| MINOR | Statics not Public | Not usable by consumers | Public |
| INFO | When events are added: store no PII beyond the user id, apply retention | Privacy | Design with the DPO *(not a finding yet)* |

## 8. Open questions
1. Who consumes this taxonomy (DiscoveryProbe)? Is analytics collected somewhere else (Google Analytics, Snowflake)?
2. Intended retention and purpose of the data.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Static entity | Label 50, Order, Is_Active | ActivityCategory, ActivitySubcategory | 2/2 | Matches TC-ENT-03 |
| Entity visibility | Private entity and statics | Application | 1/1 | Contradicts TC-ENT-05 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Activity category | OnScreen or Navigation classification of a user action | ActivityCategory |
| Tag | Short code identifying an application | Application.Tag |
