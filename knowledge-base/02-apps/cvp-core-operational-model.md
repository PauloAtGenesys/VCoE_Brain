# CVP Core Operational Model

Source: local Dev `.oml` exports (last modified 2026-09-16 and 2026-09-22), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 2 modules (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data models: [../01-data-model/CVP_OperationalOrganization_CS.md](../01-data-model/CVP_OperationalOrganization_CS.md), [../01-data-model/CVP_OperationDesign_CS.md](../01-data-model/CVP_OperationDesign_CS.md).

**Function (landscape row):** Data model of the customer Operational Model: a catalogue of operational inputs (scope > subscope > input, per channel and capability) and the saved Operational Designs (current operation, solution design) with the values entered; no logic, no consumers in the map.

## 1. Purpose
Lets Value Engineering describe **how a customer's contact-centre operation works** (inputs such as volumes, handle times, staffing by channel) and then the **designed future operation**. `CVP_OperationalOrganization_CS` is the catalogue: Scope > Subscope > Input, each input a Measure-like definition (tag, min/max/default, unit, number format) tied to a channel and optionally a capability, categorised as "Current Operation" or "Solution Design". `CVP_OperationDesign_CS` stores a design (version Current Operation / Solution Design / Production, locked flag), its input values (as text) and the capabilities in scope.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_OperationalOrganization_CS | Service (`_CS`, Core) | 5 entities, 1 static, 39 anonymous structures | Catalogue of scopes, subscopes, inputs and their links to channels and capabilities |
| CVP_OperationDesign_CS | Service (`_CS`, Core) | 3 entities, 1 static | Saved designs and entered values; depends on OperationalOrganization_CS |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Operational Design Scope / Subscope | Two-level grouping of inputs |
| Operational Input | Input definition: tag, thresholds, default, unit, channel, category, capability |
| Operational Input Category | Current Operation vs Solution Design (a design decision) |
| Operational Design | A saved model of an operation; version Current / Solution / Production; lock flag |
| Design inputs / capabilities | Values typed per input and capabilities in scope |

## 4. Business rules found in logic
None: neither module has a server action. Rules (threshold checks, number format, locking) must be in the consumers *(not in the map, unverified)*.

## 5. Integrations, timers, site properties, roles
None. Site properties `TenantId`, `TenantName`. No roles.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | CVP_System_CS | NumberFormat, NumberPrecision (26 elements in OperationalOrganization_CS; 2 in OperationDesign_CS) |
| Consumes | CVP_VF_Capability_CS, CVP_VF_Channel_CS | Capability (3), EngagementChannel (1-2) |
| Consumes | CVP_OperationalOrganization_CS | from CVP_OperationDesign_CS (6 elements) |
| Consumed by | none in the map | UI aggregates not mapped (*unverified*); no wrapper exists, so writes happen through generated entity actions in the UI |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No `_CS` wrappers: any consumer writes entities directly with generated entity actions, so no validation, audit stamping or role check (os-standards §3, §6) | Writes can bypass all rules; audit attributes (`CreatedBy/On`) mandatory yet not set by the module | Add `<Entity>_CreateOrUpdate/_Delete/_ToggleActive` with audit and role checks; set entities Expose Read Only |
| MAJOR | `OperationalDesignInputs.Value` is Text 50 while thresholds are Decimal | Numbers stored as text; no type or range validation | Decimal attribute |
| MAJOR | `OperationalDesignScopeCapability` and `...ScopeChannel` carry audit and `Is_Active` while TC-ENT-02 says links have none; FK name typo `OperationalDesignSubsopeId` | Inconsistent; typo propagates to consumers | Rename (data-preserving) |
| MINOR | Typo entity `OperationalDesingCapability` | Readability | Rename |
| MINOR | No unique index on (design, input) and (design, capability) | Duplicate values | Unique indexes |
| MINOR | Overlap with Measure (`CVP_VF_Measure_CS`): two parallel definitions of an input | Duplicated concept | Decide whether Operational Input reuses Measure |
| MINOR | No descriptions | os-standards §2 | Add |

## 8. Open questions
1. Which UI consumes these entities (not in the folder analysed)?
2. Relationship between Operational Input and Calculator Measure.
3. What does version "Production" mean for a design?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Entity audit | CreatedBy/On, UpdatedBy/On, Is_Active (including on links) | all 8 entities | 8/8 | Matches TC-ENT-02 (links with audit: deviation) |
| Wrappers | Missing in both modules | | 0/8 entities with wrapper | Contradicts TC-ACT-01 |
| Version static | `<Concept>Version` static with Current / Solution / Production | OperationalDesignVersion | 1/1 | New |
| Typos in model names | `Desing`, `Subsope` | OperationalDesingCapability | 2 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Operational Design | Saved model of a customer's current or designed operation | OperationalDesign |
| Operational Input | Defined input value (volume, AHT...) of an operation | OperationalInput |
| Solution Design / Current Operation | The two categories of operational inputs | OperationalInputCategory |
