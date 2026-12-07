# CVP Core Value Exchange

Source: local Dev `.oml` export (last modified 2026-09-16), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_ValueExchange_CS.md](../01-data-model/CVP_ValueExchange_CS.md).

**Function (landscape row):** Draft data model of reusable customer-facing assets, who creates them and at which journey moment (motion x stage) they are created and leveraged; private entities, no logic, no consumers.

## 1. Purpose
Models a **value exchange**: the assets Genesys teams produce for a customer (e.g. proofs of value, business cases) along the sales journey: motion **Land / Expand / Migrate** and stage **Interest, Awareness, Solution, Award, Onboarding, Proof of Value, Use/Grow/Renew**. For each asset: the creation activity and the role that performs it, the assets it depends on, and the moments where it is created and where it is leveraged. The module is a model draft; none of its entities is public *(inferred from entity descriptions and structure)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_ValueExchange_CS | Service (`_CS`, Core) | Asset, AssetCreationActivity, AssetDependencies, AssetMomentCreation, AssetMomentLeveraging (private); Role (Public); statics JourneyMotion, JourneyStage | Asset catalogue and journey placement |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Asset | Something a Genesys team works on and delivers; "Define the assets to be worked on by Genesys teams" |
| Asset creation activity | Activity that produces the asset, by a business Role |
| Asset dependency | Asset that is required by another |
| Moment of creation / leveraging | Journey motion + stage where an asset is made or reused |
| Journey motion / stage | Land, Expand, Migrate; seven stages |

## 4. Business rules found in logic
None (no actions).

## 5. Integrations, timers, site properties, roles
None. Site properties `TenantId`, `TenantName`. The entity named `Role` is a business role, not an OutSystems role; it is the only Public entity.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | none (only System) | |
| Consumed by | `CVP_AccessRights_LIB` (reads an entity named `Role`, per the map) | likely the System `Role`, not this one *(unverified)* |
No other module can reference the private entities.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Entities private, no wrappers, no consumers: dead model, and if later published as is, Core data would be unusable by other modules | os-standards §3 | Finish the model (Public, read only, wrappers) or retire |
| MAJOR | Entity `Role` and static `JourneyStage` duplicate names of other concepts (System `Role`; `CVP_VF_Journey_CS.JourneyStage`) | Ambiguous references, wrong-entity bugs in consumers that reference both | Prefix (`AssetRole`, `AssetJourneyStage`) |
| MINOR | No audit attributes, `IsActive` without underscore (TC-ATTR-01 uses `Is_Active`); Name and Description both Text 50 | Inconsistent; too short for descriptions | Align |
| MINOR | `Role.Name` not unique; no index; no unique constraint on moment links | Duplicates | Unique indexes |

## 8. Open questions
1. Is this the model for the "Value Exchange" initiative and who owns it?
2. Should `JourneyStage` be unified with the Value Framework journey stage?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Boolean active flag | `IsActive` (no underscore) | Asset, AssetCreationActivity | 2/2 | Contradicts TC-ATTR-01 |
| Entity visibility | 5 of 6 entities private | Asset... | 5/6 | Contradicts TC-ENT-05 |
| Audit | none | all 6 | 0/6 | Contradicts TC-ENT-02 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Land / Expand / Migrate | Journey motions: win a new customer, grow, migrate platform | JourneyMotion records |
| Asset | Deliverable produced by Genesys teams for a customer | Asset entity |
| Moment of leveraging | Journey point where an existing asset is reused | AssetMomentLeveraging |
