# CVP Core Fair Use

Source: local Dev `.oml` export (last modified 2026-12-04), read only with `oml` 2.6.0 and the `kb` project map, 2026-12-07, os-architect (Wave 2b, full depth). 1 module (Service). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_FairUse_CS.md](../01-data-model/CVP_FairUse_CS.md).

**Function (landscape row):** Master data of the Genesys Cloud "fair use" model: free monthly allotments per resource and licence level, add-ons, hourly-interacting allotments, preset licence templates and overage prices per currency; consumed by the Fair Use back office, Token Analysis and Amazon Connect.

## 1. Purpose
Stores the numbers behind the **Fair Use policy**: for each licence level (GCX1..GCX4) and type (Named / Concurrent) how much of nine metered resources (BYOC Cloud, Data Storage, Basic Routing/IVR, API On-demand, Voice Transcription, BYO SMS, Work Items, Journey Management, AI Experience) is included, what add-ons (WEM, Digital, Agent Copilot, Speech and Text Analytics...) add, and what **overage** costs per resource and currency/region. The structures in the module are the contract for a Fair Use / bill-projection analysis that is *not* calculated here. No UI, no roles.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_FairUse_CS | Service (`_CS`, Core) | 5 entities, 5 statics (+ 9 resources, 9 currencies/regions, 7 features), 8 structures, 10 wrappers | Fair Use allotments, add-ons, overages and analysis structures |

## 3. Business concepts
| Concept | Meaning (as modelled) |
|---|---|
| Fair Use resource | One of nine metered resources included in a licence |
| Allocation | Monthly included amount of a resource per licence level and type (`FairUseAllocations`); hourly variant for "hourly interacting" (`FairUseHourlyInteractingAllocation`) |
| Add-on | Extra monthly or hourly amount bought with a feature (WEM, Digital, Agent Copilot, STA...) |
| Overage | Price per unit above the allotment, per resource and currency (`Overages` to `AvailabilityZones`) |
| Template | Five preset licence mixes to start a scenario |
| Navigator pricing | Allotment values per CX level for Genesys Navigator (`FairUseNavigatorPricing`) |
| Analysis structures | Monthly demand, allocation, balance, growth potential and overage (`AnalysisSummary`) |

## 4. Business rules found in logic
- None enforced: the 10 wrappers only stamp audit fields; no uniqueness (one allocation per level/type/resource), no non-negative check on amounts.
- The module has no logic to compute demand, balance or overage; this is done by consumers (`FairUseBackOffice`, `CVP_TokenAnalysis_BL`, possibly UI apps) *(unverified)*.

## 5. Integrations, timers, site properties, roles
None. Site properties only `TenantId`, `TenantName`. No roles, no REST/SOAP, no Advanced SQL, no timers.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Produces to | CVP_System_CS (consumed) | 3 statics: LevelOfLicensing, TypeOfLicensing, Region |
| Consumed by | `FairUseBackOffice` (UI) | calls all 10 wrappers (10 calls) |
| Consumed by | `CVP_TokenAnalysis_BL`, `CVP_TokenAnalysis_CS` (CVP Core Token Analysis) | 1 element each (Navigator allotment / FairUse structures) |
| Consumed by | `CVP_AmazonConnect_CS` (CVP Core Amazon Connect) | 4 elements |
| Consumed by | `CVP_Automation_AnalysisTokens_BL` | via `CVP_FairUse_CS` reference (recon) |
The five entities are written only by this module's wrappers and read by no flow in the map: reads happen in UI aggregates (not mapped, *unverified*).

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role or ownership check in any wrapper (`_CreateOrUpdate`, `_Delete`) | Any referencing module can change prices and allotments (os-standards §6) | Add a FairUse admin role and check in each wrapper |
| MAJOR | Business values in static entities and records (`FairUseTemplates`, `FairUseNavigatorPricing`) | Changing a template or allotment needs a code publish | Move to normal entities with a back-office wrapper, or accept as design (INFO) |
| MINOR | No `Is_Active`/soft delete; hard `_Delete` on pricing data; no `_ToggleActive` | Loses history of prices | Add `Is_Active` and audit-friendly deactivate |
| MINOR | FK attributes optional, no unique index on (level, type, resource) | Duplicate allocations possible | Mandatory FKs + unique index |
| MINOR | Copy-pasted descriptions ("exercise data"), parameter name drift (`FairUseHourlyInteractingAllocationsId`), `AvailabilityZones` holds currencies, `JourneyMangement` typo, truncated acronym "BRL - Brazilian Rend" | Misleading documentation | Rename/describe |
| INFO | Structures with Decimal for most fields but `ComparativeRecord` mixes Long and Decimal | Rounding differences | Align |

## 8. Open questions
1. Who calculates overage and balance (UI or a BL not in this app)?
2. Are the FX/region rows in `AvailabilityZones` kept in sync with `CVP_System_CS.Region` and with the currency conversion hardcoded in `CVP_TokenAnalysis_BL.CalculateCost`?
3. Who owns the pricing data and how often does it change?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CRUD wrapper | `<Entity>_CreateOrUpdate` + `_Delete`, audit set on `Id = NullIdentifier()` | CVP_FairUse_CS -> Overages_* | 5/5 entities | Matches TC-ACT-01, TC-ACT-04 |
| Entity audit | CreatedBy/On, UpdatedBy/On on every entity, no `Is_Active` | CVP_FairUse_CS -> all 5 entities | 5/5 | Matches TC-ENT-02 (partly: Is_Active missing) |
| Static entity | Label 50, Order, Is_Active | FairUseResource, TypeOfFeature | 5/5 | Matches TC-ENT-03 |
| Structures as calculation contract | Analysis inputs/outputs modelled as Public structures in the `_CS` | AnalysisSummary, CustomerOperation | 8/8 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Fair Use | Policy of included monthly amounts of metered resources per licence | FairUseAllocations |
| Overage | Charge for usage above the Fair Use allotment | Overages entity |
| GCX1..GCX4 / CX1..CX4 | Genesys Cloud licence levels | LevelOfLicensing, FairUseNavigatorPricing |
| Named / Concurrent | Licence types | TypeOfLicensing, FairUseTemplates |
| Hourly interacting | Hour-based allotment model for some add-ons (WEM) | FairUseHourlyInteracting* |
