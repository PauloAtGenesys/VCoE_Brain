# Fair Use Back Office

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`FairUseBackOffice`, Reactive), last modified 2026-05-31. Core data: [cvp-core-fair-use.md](cvp-core-fair-use.md) and [../01-data-model/CVP_FairUse_CS.md](../01-data-model/CVP_FairUse_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Master-data editor for the Genesys Cloud fair use model: list and detail screens to maintain monthly allocations, add-ons, hourly-interacting allocations and add-ons, and per-currency overage prices that the Fair Use apps calculate with.

## 1. Purpose
Lets the Value Engineering owners change the numbers behind the fair-use calculators without a deployment: how much of each metered resource a licence includes (allocations), what add-ons add, and what each unit above the allotment costs per currency/region (overages). The back office only edits; calculation lives in [fair-use-allocations.md](fair-use-allocations.md) and [fair-use-bill-projection.md](fair-use-bill-projection.md).

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| FairUseBackOffice | Reactive web (CrossDevice) | End-User | 12 screens, 9 template blocks, 2 server actions (`DoLogin`, `DoLogout`), no entities, no roles |

## 3. Business concepts
See the Core file: allocation, add-on, hourly-interacting allocation / add-on, overage, availability zone (currency/region).

## 4. Roles and authorisation
All 10 functional screens require role **Registered** only; `Login` and `InvalidPermissions` are Anonymous+Registered. The module defines **no role of its own** and the `CVP_FairUse_CS` wrappers (`FairUseAllocations_CreateOrUpdate/_Delete`, `FairUseAddOn_CreateOrUpdate/_Delete`, ...) perform no role check. Result: **any logged-in platform user who knows the URL can edit and delete the pricing/allotment master data.**

## 5. How it works
### Screens (all list + detail pairs, MainFlow)
| Screen | What the user does |
|---|---|
| FairUseAllocations / FairUseAllocationDetail(FairUseAllocationId) | List (sortable, server-side pagination) and edit monthly amount per resource, licence type and level |
| FairUseAddOns / FairUseAddOnDetail(FairUseAddOnId) | Add-ons per feature (WEM, Digital, Agent Copilot, Speech and Text Analytics...) |
| FairUseHourlyInteractingAllocations / ...AllocationDetails | Hourly-interacting allocation per level |
| FairUseHourlyInteractingAddOns / ...AddOnDetails | Hourly-interacting add-ons |
| Overages / OverageDetail(OverageId) | Overage price per resource and availability zone (currency) |
| Login, InvalidPermissions (Common flow) | Standard |

```mermaid
flowchart LR
  L[Login] --> A[FairUseAllocations]
  A --> AD[FairUseAllocationDetail]
  A --> AO[FairUseAddOns] --> AOD[FairUseAddOnDetail]
  A --> H[HourlyInteracting lists] --> HD[Detail screens]
  A --> O[Overages] --> OD[OverageDetail]
```

### Integration, settings, theme
- Core producers: `CVP_FairUse_CS` (entities, CRUD wrappers), `CVP_System_CS` (LevelOfLicensing, Region, TypeOfLicensing). Platform `Users` for login.
- Theme: OutSystems UI template layouts (`LayoutTopMenu`, `LayoutSideMenu`, `LayoutBase`, `LayoutBlank`), **not** `GenesysGlobalWeb_TH`. Site Properties: platform only. External systems: none. Data created: the Core fair-use rows through the Core wrappers.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_FairUse_CS | AvailabilityZones, FairUseAddOns, FairUseAllocations, ... and their `_CreateOrUpdate` / `_Delete` wrappers |
| Consumes | CVP_System_CS | LevelOfLicensing, Region, TypeOfLicensing |
| Consumes | OutSystemsUI, Users | UI, login |
| Consumed by | none | end-user app |

## 6. Data owned
None.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| **BLOCKER** (§6) | all screens + Core wrappers | No role beyond Registered and no server-side check: any registered user can write/delete the master data that drives customer bill projections. | Create `FairUseAdmin` role (checked in the screens and in the `CVP_FairUse_CS` wrappers or a `_BL` wrapper), grant to the owners. |
| MINOR | theme | Uses the default OutSystems template, unlike the other CVP apps (`GenesysGlobalWeb_TH`, TC-MOD-02). | Switch to the Genesys theme. |
| MINOR | descriptions | Screens carry the scaffold descriptions ("Simple list screen with a table that is sortable..."). | Replace by real descriptions. |
| MINOR | validation | Detail forms are generated scaffolds; no business validation (negative amounts, duplicates per resource/level/type) was found in the app *(unverified in the Core wrappers)*. | Validate in the wrapper. |
| MINOR | delete | Hard delete of master rows referenced by saved sessions' JSON (no soft delete use in the UI). | Use `Is_Active`. |

## 8. Open questions
1. Who may maintain Fair Use data in practice? Is there a platform group enforcing access outside the app?
2. Does `FairUseAllocations_Delete` check usage?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Screen naming | `<Entity>s` list + `<Entity>Detail` / `<Entity>Details` form | FairUseAllocations / FairUseAllocationDetail | 5/5 pairs (singular `Detail` 3, plural `Details` 2) | New (inconsistency Detail vs Details) |
| Back-office UI | OutSystems scaffold CRUD over Core wrappers | FairUseBackOffice | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Availability zone | Region/currency used to price overages (`AvailabilityZones` in Core) | FairUseBackOffice.Overages |
| Hourly interacting | Allocation counted per hours of interaction, used for the Communicate/WEM add-ons | FairUseHourlyInteracting* screens |
