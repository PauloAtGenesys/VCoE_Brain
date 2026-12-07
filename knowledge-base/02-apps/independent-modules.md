# Independent Modules

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). 6 modules, v11.54 - v11.55, last modified 2024-05 to 2026-03. Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Catch-all application that groups unrelated stand-alone modules: a calculator application template, a Workforce Design block, and component demos (dropdown tag, charts, maps, sample items).

## 1. Modules
| Module | Type | Content | Notes |
|---|---|---|---|
| ApplicationTemplate | Reactive web | 6 screens (Introduction, Mobile, Results, Confirmation, Asset, AssetProducer), block `VideoPlayer`, actions `GetSiteExerciseType`, `PrintPDF`, value-proposition callbacks | Starter template of a **calculator app**: the same shape as the TCO and lead-gen apps ([cx-evolution-tco.md](cx-evolution-tco.md)). Consumes `CVP_ValueProposition_BL/CS/CW`, `CVP_Salesforce_CS`, `CVP_System_CS`, theme `GenesysGlobalWeb_TH`, UltimatePDF. Modified 2026-03-08. Site Property `ExerciseTypeId` |
| CVPWorkforceDesign_CW | Reactive web | 1 block `WorkforceDesignMain`; theme + OutSystemsCharts | Workforce Design block; named `_CW` but kept as a full app with `DoLogin` / `DoLogout`. Consumed by nobody locally *(see [cvp-core-workforce.md](cvp-core-workforce.md) for the Core Workforce app)* |
| Demo_DropdownTag_KeepSearchText_v3 | Reactive web | Demo screen of the OutSystems UI Dropdown Tag keeping the search text; uses OutSystemsSampleDataDB | Demo |
| SaveMultiselectFromDropdownTagDemo | Reactive web | Entities `UserCertification`, static `CertificationType` (AssociateReactiveWeb, AssociateTechLead, AssociateTraditionalWeb, ExpertTraditionalWeb, MobileDeveloper, ProfessionalTraditionalWeb); screens `UserList`, `AssignCertification` | Demo of saving a multi-select from Dropdown Tag |
| Items | Reactive web | Entity `Item` (2 attributes), structure `Excel_items`, timer `BootstrapItems` (WhenPublished, loads the Excel into the table if empty), OutSystemsMaps | Maps demo data |
| QDR_Chart_v3_0_0_AdvancedFormat | Reactive web | Single demo screen with OutSystemsCharts v3 advanced formats and OutSystemsMaps | Chart demo |

## 2. Roles, settings, integrations
No custom roles (`Registered`, `Anonymous` on login / error screens). Site Properties: only platform ones, plus `ExerciseTypeId` on ApplicationTemplate. No REST, no external system. Data created: ApplicationTemplate would create value-proposition sessions through Core; the others own only demo tables (`Item`, `UserCertification`).

## 3. Producers / consumers
No module of the local set references any module of this application (`CVPWorkforceDesign_CW` and `ApplicationTemplate` included). Platform components used: OutSystemsUI, OutSystemsCharts, OutSystemsMaps, OutSystemsSampleDataDB, UltimatePDF, PDFGenerationService, Users (see [platform-and-forge-components.md](platform-and-forge-components.md)).

## 4. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Business modules and demos live in one application | App-level layer is the highest module layer; demos and a CVP template share a lifecycle and a deployment unit | Split: template and `_CW` in the CVP family; demos in a Demos app |
| MINOR | `CVPWorkforceDesign_CW` is an End-User-typed web module (with login) named `_CW`; no one references it | Naming against canvas, possibly dead | Confirm owner, retire or move to Core Workforce |
| MINOR | Demo modules versions from 2024 with 9 unused layout blocks each | Dead template code | Delete if the demo is no longer needed |

## 5. Open questions
1. Does `ApplicationTemplate` serve as the base to create new calculator apps (the family clones apps instead)?
2. Is `CVPWorkforceDesign_CW` part of the Workforce Design feature in [cvp-core-workforce.md](cvp-core-workforce.md)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Demo naming | Component demos named `<Component>_Demo` / `Demo_<Component>` / `...Demo` | Demo_DropdownTag_KeepSearchText_v3, SaveMultiselectFromDropdownTagDemo | 2/6 | New (inconsistent order) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Application template | Starter module for a calculator app | ApplicationTemplate |
