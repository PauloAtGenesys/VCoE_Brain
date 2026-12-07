# Cloud Evolution Emissions

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`EmissionsEvaluator`, Reactive), last modified 2026-09-16. Data model: [../01-data-model/EmissionsEvaluator.md](../01-data-model/EmissionsEvaluator.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Sustainability calculator that estimates the CO2e a customer saves annually by moving its contact-centre agents to Genesys Cloud, by cloud region and migration scenario, with equivalents (miles driven, oil barrels, recycling, tree seedlings), saved as a session and printable as PDF.

## 1. Purpose
A seller answers a short questionnaire (scenario, agents, target type, Genesys Cloud region, account name) and the app shows the annual saving in metric tons of CO2e and the "equivalent to" figures. Used in value conversations about environmental benefit.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| EmissionsEvaluator | Reactive web (CrossDevice) | End-User | 10 screens, 11 blocks, 6 server actions, 4 client actions, 3 static entities, 3 structures, site property `ExerciseTypeId` |

## 3. Business concepts / rules
| Concept | Meaning |
|---|---|
| Migration scenario | From on-prem; from on-prem with licence consolidation; directly onboarding on Genesys Cloud |
| Region factors | Per Genesys Cloud (AWS) region: emissions saved per agent and market-based intensity, renewable flag (14 records) |
| Equivalents | miles 2547, barrels of oil 2.3, tons of waste recycled 0.353, tree seedlings 16.5, each per metric ton CO2e (**hard-coded constants in `Calculate`**) |

Rules (`Calculate`):
1. Saved CO2e = `EmissionsSavedPerAgent(region)` x agents on Genesys Cloud (rounded to 4 decimals) for scenarios *From on-prem* and *Onboarding*.
2. *From on-prem with licence consolidation*: add agents consolidated x **0.09015737** (literal).
3. Total annual emissions = `MarketBasedEmissionIntensity(region)` x agents on cloud.
4. Equivalents = saved CO2e x the four constants.
5. Any other scenario leaves the result empty.
6. Every input change recalculates and saves (`InputOnChange` -> `Calculate` -> `DataSave`).

## 4. Roles and authorisation
| Screen | Roles |
|---|---|
| Introduction (default), Calculate, EmissionsSaved, Summary, Confirmation, Mobile | Registered |
| Asset(Key), AssetProducer(Key) | Anonymous, Registered |
| Login, InvalidPermissions | Anonymous, Registered |
No custom roles.

## 5. How it works
```mermaid
flowchart LR
  I[Introduction] --> C[Calculate: scenario, agents, region]
  C --> E[EmissionsSaved: result and equivalents]
  E --> S[Summary]
  S --> F[Confirmation]
  S -->|PDF| AP[AssetProducer] --> A[Asset PDF]
```
| Screen | What the user does |
|---|---|
| Introduction | Starts / opens a session by `Key`/`SessionId`; Knowledge Hub link when enabled *(inferred from `CheckAppParameters`)* (`CheckAppParameters` -> `IsKnowledgeHubEnabled`) |
| Calculate | Answers; blocks `ScenarioEdit`, `GenesysCloudRegionEdit` pop-ups edit the selection |
| EmissionsSaved / Summary | Shows the result; summary and save to a profile (`ValuePropositonSave` block) |
| Confirmation | Done page |

- Producers: `CVP_ValueProposition_BL/_CS/_CW` (`ValuePropositionCreateSession`, `LoadData`, `SaveData`, `UpdateSessionStatus`, `TypeGetParameter`, `ExerciseParameterTag/Type`, profile and save blocks), `CVP_Knowledge_CS` / `CVP_Knowledge_CW` (Knowledge Hub assets, Genie), `CVP_Salesforce_CS`, `CVP_System_CS`, `PDFGenerationService`, `UltimatePDF`, `InputMaskReact`, `GenesysGlobalWeb_TH/_LIB`, `Users`.
- Site Property `ExerciseTypeId`. Theme `GenesysGlobalWeb_TH`. External systems: none. Data created: Value Proposition session + `ExerciseData` (JSON labels via `DataSave`/`DataLoad`) through Core BL.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_ValueProposition_* ([value proposition](cvp-core-value-proposition.md)) | sessions |
| Consumes | CVP_Knowledge_CS / _CW ([knowledge](cvp-core-knowledge.md)) | Knowledge Hub assets |
| Consumes | CVP_Salesforce_CS, CVP_System_CS | account / opportunity, country, vertical |
| Consumes | PDFGenerationService ([pdf](cvp-service-pdf.md)), InputMaskReact ([mask](cvp-service-inputmask.md)) | utilities |
| Consumed by | none | |

## 6. Data owned
Three static entities (see data-model file). No server entities.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | `Calculate` (screen) | Calculation in the End-User screen with literals (2547, 2.3, 0.353, 16.5, 0.09015737) (§1, §2). | Move to `Emissions_BL`; constants as Site Properties or a static entity with source and date. |
| MAJOR | `GenesysCloudRegions` | Emission factors are static-entity values with no source or year; changing them needs a publish. Sustainability figures shown to customers need provenance. | Add source/version columns; owner sign-off. |
| MINOR | Scenario logic | Three nearly identical branches. | Compute once, add the consolidation term conditionally. |
| MINOR | Data | Typos "San Paulo", "Virgina"; attribute `is100PercentRenewable` lower-case (breaks `Is`/`Has` PascalCase rule). | Fix labels and name. |
| MINOR | `Unknown` region | Falls back to an averaged factor `0.0840954`; used silently. | Show a notice. |
| MINOR | Asset screens | Anonymous, keyed by session key (see PDF app). | |

## 8. Open questions
1. Source and date of the region factors and the equivalence constants (EPA-style figures?).
2. Who owns the Knowledge Hub link and `TypeofTarget`'s use (existing customer / prospect) in reports?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Static entities | `Id` Integer, `Label`/`Description`, `Order`, `Is_Active` | GenesysCloudRegions, TypeofTarget | 3/3 | Matches TC-ENT-03 (MigrationScenarios uses `Description` instead of `Label`: variant) |
| Calculator apps | Screens `Introduction -> Calculate -> Summary -> Confirmation` plus `Asset` / `AssetProducer` | EmissionsEvaluator | 1/1 read | New (single sample) |
| Session | `DataSave` / `DataLoad` server actions serialising `UserInput`, `CalculatedResult`, `SessionControl` | EmissionsEvaluator | 1/1 | Matches TC-OTHER-03 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| CO2e | Carbon dioxide equivalent, metric tons | CalculatedResult |
| Market-based emission intensity | Emission factor per agent of a cloud region using purchased renewable energy | GenesysCloudRegions |
| Knowledge Hub | CVP learning hub, embedded via `CVP_Knowledge_CW` | CheckAppParameters |
