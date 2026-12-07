# CVP Core Value Design

Source: local Dev `.oml` exports (last modified 2026-03-07), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 3 modules (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data models: [../01-data-model/CVP_ValueDesign_CS.md](../01-data-model/CVP_ValueDesign_CS.md), [../01-data-model/CVP_ValueDesign_SelfService_CS.md](../01-data-model/CVP_ValueDesign_SelfService_CS.md).

**Function (landscape row):** Data and logic of the Self-Service Value Design: which customer intents are served by which self-service strategy, with volume share and service rates for voice and digital; consumed by the Customer Intent UI.

## 1. Purpose
Lets Value Engineering design, per customer **intent** (why a customer contacts the company), how much of that volume is offered self-service, attempted and successfully served (`VolumePercentage`, `OfferedRate`, `AttemptRate`, `EffectiveServiceRate`), whether voice and digital are In Place, an Opportunity or N/A, and where each figure comes from (benchmark, customer data, assumption, industry). Intents and strategies belong to the Customer Intent / Benchmark data (`CVP_CustomerIntent_CS`, app Core Benchmark).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_ValueDesign_CS | Service (Core) | statics ValueDesignType, ValueDesignInputSource | Lookups |
| CVP_ValueDesign_SelfService_CS | Service (Core) | SelfServiceValueDesign, SelfServiceValueDesignIntent, static Status; 6 wrappers | Self-service value design and its intent lines |
| CVP_ValueDesign_BL | Service (`_BL`, Core) | 2 actions | Attach / Detach of intent lines |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Value Design Type | Generic or Self Service (only Self Service has a model) |
| Intent / Intent Strategy | Contact reason and the strategy chosen for it (from Customer Intent) |
| Input source | Benchmark, Customer, Assumption, Industry |
| Rates | Volume %, offered rate, attempt rate, effective service rate (Decimal 5,2) per intent line |
| Voice / Digital status | Opportunity, In Place, N/A |

## 4. Business rules found in logic
- `SelfServiceValueDesignIntentAttach(structure)`: looks for an existing line with the same design and strategy; if none, creates it from the structure, if found sets `Is_Active = True` and saves (reactivation, TC-ACT-09 pattern). The lookup keys on design + IntentStrategyId only (IntentId is not in the filter), so two intents of the same design that share a strategy would collide and the second would overwrite/reactivate the first *(inferred from the filter)*.
- `SelfServiceValueDesignIntentDetach(id)`: soft delete (`Is_Active = False`); loads the record **without an existence check**.
- No validation that rates are between 0 and 100 or that volume percentages total 100.

## 5. Integrations, timers, site properties, roles
None (only `TenantId`, `TenantName`). No roles, REST, SOAP, SQL, timers.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Produces to | `CVP_CustomerIntent_CS` (app Core Benchmark) | Intent, IntentStrategy (5 elements) |
| Produces to | `CVP_VF_Journey_CS` (Value Framework) | 1 element |
| Produces to | `CVP_VF_ExperienceJourney_CS` | 1 element, referenced by ValueDesign_BL; **module not present in the Value Framework app list**: possibly renamed/removed *(unverified)* |
| Consumed by | `CustomerIntent` (UI) | 5 calls on SelfService_CS, 4 on ValueDesign_BL |

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role/ownership check in any wrapper or BL action | os-standards §6 | Role check in wrappers |
| MAJOR | `_Detach` uses `Current` of an aggregate without checking `List.Empty` | Fails on an unknown id (NullReference-like behaviour) | Existence check + `...NotFound` |
| MINOR | `_Attach` is a read-modify-write without lock or unique index (design, strategy) | Duplicates under concurrency | Unique index |
| MINOR | `CVP_ValueDesign_CS` holds two statics only; `ValueDesignType.Generic` has no model | Dead concept | Remove or implement |
| MINOR | `Status`/`ValueDesignType` use generic names that clash with other modules' statics (e.g. Status) | Ambiguity in consumers | Prefix |
| MINOR | No descriptions on entities/actions | os-standards §2 | Add |

## 8. Open questions
1. What does `CVP_VF_ExperienceJourney_CS` refer to (renamed `CVP_VF_Journey_CS`)?
2. Are Generic designs planned?
3. Are rates validated in the UI only?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_<Sub>_CS` for sub-concept (`CVP_ValueDesign_SelfService_CS`) | | 1/1 | Matches TC-MOD-01 |
| CRUD wrapper | `_CreateOrUpdate/_Delete/_ToggleActive` | SelfServiceValueDesign_* | 2/2 entities | Matches TC-ACT-01 |
| Attach/Detach in `_BL` | `<Concept>Attach` / `<Concept>Detach` with reactivate-on-attach | SelfServiceValueDesignIntentAttach/Detach | 1/1 | Matches TC-ACT-09 |
| Static input source | `...InputSource` static (Benchmark, Customer, Assumption, Industry) repeated in two modules | ValueDesignInputSource, TokenAnalysisInputSource | 2/2 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Intent | Reason why a customer contacts the contact centre | SelfServiceValueDesignIntent |
| Self Service | Contact handled without an agent (virtual agent, bots) | ValueDesignType |
| Effective service rate | Share of attempts successfully served by self-service | SelfServiceValueDesignIntent |
