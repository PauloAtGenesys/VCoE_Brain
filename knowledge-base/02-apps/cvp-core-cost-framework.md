# CVP Core Cost Framework

Source: local Dev `.oml` export (last modified 2026-08-31), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_CostFramework_CS.md](../01-data-model/CVP_CostFramework_CS.md).

**Function (landscape row):** Draft Core data model for a cost framework (input categories, per-capability categories); two private entities, no logic, no consumers in the map.

## 1. Purpose
Intended to describe the **cost side** of a business case: categories of cost inputs, and the same categories per capability. Only two entities exist; they are private, unrelated and unused, so the app is a **skeleton** *(inferred)*. The business case cost pages are in `CVP Core CostAnalysis` (separate app, not analysed here).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_CostFramework_CS | Service (`_CS`, Core) | InputCategory, InputCategoryCapability (private) | Cost input categories |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Input Category | Name + description of a group of cost inputs |
| Input Category Capability | Same shape; presumably the category applied to a capability (no FK yet) |

## 4. Business rules found in logic
None (no actions).

## 5. Integrations, timers, site properties, roles
None. Site properties `TenantId`, `TenantName`. No roles.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | CVP_VF_Capability_CS | referenced (3 elements) but **no attribute uses it**: unused reference |
| Consumed by | none | private entities cannot be referenced; no flow in the map |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Unused reference to `CVP_VF_Capability_CS` | os-standards §1 (reference only what you use) | Remove or add the FK |
| MAJOR | Entities private and without wrappers: no way to read or write from other modules, and Core entities should be Public + read only | Dead module | Complete the model or retire |
| MINOR | `InputCategoryCapability` has no FK to InputCategory or Capability; identical attributes to InputCategory | Model incomplete | Add FKs and a unique index |
| MINOR | No descriptions | os-standards §2 | Add |

## 8. Open questions
1. Is this superseded by `CVP Core CostAnalysis`?
2. Planned owner and slice?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Entity audit | CreatedBy/On, UpdatedBy/On, Is_Active | InputCategory | 2/2 | Matches TC-ENT-02 |
| Entity visibility | Private entities in a `_CS` | InputCategory, InputCategoryCapability | 2/2 | Contradicts TC-ENT-05 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Cost Framework | Draft model of cost input categories for the business case | module name; entities |
