# CX Evolution TCO

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `CXEvolutionTCO` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Sister apps (same template): [purebridge-tco.md](purebridge-tco.md), [leadgen-cloud-cx-tco.md](leadgen-cloud-cx-tco.md), [tco-benchmark-cost-comparison.md](tco-benchmark-cost-comparison.md), [tco-benchmark-cost-projection.md](tco-benchmark-cost-projection.md).

**Function (landscape row):** Internal Reactive web calculator that compares the customer's current cost of running a Genesys legacy platform (PureConnect / PureEngage; cloud, hosted or on-premises) with the cost of moving to Genesys Cloud, using Core TCO benchmarks, and produces a downloadable report tied to a Value Proposition session.

## 1. Purpose
Value-engineering tool to build a "CX Evolution" total-cost-of-ownership case: the user describes the operation (agents, platform, deployment type), the app derives the **current cost** from benchmark cost-per-agent by expense type (software, services, training, facilities, periodic costs, hardware maintenance, personnel), lets the user adjust it, computes the **future cost** from the Genesys Cloud benchmark profiles, and shows **results** (savings, deviation against benchmark, comparative detail). The finished session produces a PDF asset (UltimatePDF / PDFGenerationService). Business logic lives in Core (`CVP Core CostAnalysis`, `CVP Core Benchmark`, `CVP Core Value Proposition`); the app is presentation plus client-side calculation *(inferred from client actions `Recalculate`, `StoreOperationalProfile`)*.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| CXEvolutionTCO | Reactive web app | End-User | 11 screens, 10 blocks, 3 server actions, 6 client actions, 5 structures, 3 static entities, 3 site properties |

## 3. Screens and flows
| Screen (flow) | Roles | What the user does *(inferred from names and event handlers)* |
|---|---|---|
| Introduction (ApplicationFlow) | Registered | Entry page; value-proposition pop-up to open/save a session |
| Operation (ApplicationFlow) | Registered | Enters operational profile: current platform (`CXECurrentPlatform`), deployment type (`CXEDeploymentType`), agent counts; `ProfileProspect`, `ValidateScreen`, `ResetAdjustedCosts`, `SaveToDB` |
| CurrentCost (ApplicationFlow) | Registered | Reviews and adjusts the derived current cost per category (block `CurrentCostDetail`, `Recalculate`) |
| FutureCost (ApplicationFlow) | Registered | Loads the Genesys Cloud benchmark (`LoadDataGCXBenchMark`) and sets the future cost |
| Results (ApplicationFlow) | Registered | Savings, deviation pop-up (`DeviationDetails`), comparative detail, disclaimer |
| Confirmation / Asset / AssetProducer (ApplicationFlow) | Anonymous + Registered | Report download; `Asset` is the printable page rendered to PDF from a session key |
| Mobile (ApplicationFlow) | Registered | Phone variant of the flow |
| Login, InvalidPermissions (Common) | Anonymous + Registered | Platform login (`DoLogin` / `Users` module) |

```mermaid
flowchart LR
  Intro[Introduction] --> Op[Operation] --> Cur[CurrentCost] --> Fut[FutureCost] --> Res[Results] --> Conf[Confirmation / PDF Asset]
```

## 4. Roles
No custom role in the module. Screens allow `Registered` (internal users via `Users` / unified login); only `Asset`, `AssetProducer`, `Confirmation`, `Login`, `InvalidPermissions` also allow `Anonymous` (needed so the PDF renderer can open the asset by key *(inferred)*). Server-side authorisation of data is in Core (not verified here).

## 5. Integrations and Core calls
| Producer (module) | Elements used |
|---|---|
| CVP_ValueProposition_BL / _CS / _CW | `ValuePropositionCreateSession`, `LoadData`, `SaveData`, `UpdateSessionStatus`, `GetSalesforceOpportunity`; ExerciseSession/Type/Data/Status; profile pop-up block. See [cvp-core-value-proposition.md](cvp-core-value-proposition.md) |
| CVP_Benchmark_CS | `BenchmarkCostPerAgent`, `TypeOfExpense`. See [cvp-core-benchmark.md](cvp-core-benchmark.md) |
| CVP_CostAnalysis_CS | `CostItemCategory`, `CostItemSubCategory`. See [cvp-core-costanalysis.md](cvp-core-costanalysis.md) |
| CVP_LeadManagement_CS | Campaign, LeadData, LeadSession, LeadActivityStatus (referenced entities; no LeadCapture_BL call, so no public lead form here). See [cvp-core-lead.md](cvp-core-lead.md) |
| CVP_Salesforce_CS | Account, Opportunity, Person, Partner, Competitor (read). See [cvp-core-salesforce.md](cvp-core-salesforce.md) |
| CVP_System_CS | Country, Region, OperationSize, SalesforceIndustry/Vertical. See [cvp-core-system.md](cvp-core-system.md) |
| Platform / Forge | OutSystemsUI, GenesysGlobalWeb_TH / _LIB (theme), InputMaskReact, UltimatePDF, PDFGenerationService, Users |

No REST, SOAP, timers, Advanced SQL or consumed web services. External systems: Salesforce is reached only through the Core mirror (Snowflake-fed, see core-salesforce); no Eloqua or LLM.

## 6. Data
Own static entities only: `BenchmarkProfiles` (CloudConsumption, CloudSubscription, OnPremises; flags IsCloud, IsFullyCapable, ExpenseType), `CXECurrentPlatform` (PureConnect, PureEngage), `CXEDeploymentType` (Cloud, Hosted, OnPremise). All dynamic data (sessions, session data JSON, activity) is created through the Core value-proposition wrappers: the app owns no table.

## 7. Site Properties
| Name | Type | Notes |
|---|---|---|
| ExerciseTypeId | ExerciseType Identifier | Registers this app as an ExerciseType in Core; read by `GetSiteExerciseType` |
| TenantId, TenantName | Tenant Identifier, Text | Platform defaults |

Theme: `GenesysGlobalWeb_TH` (library `GenesysGlobalWeb_LIB`).

## 8. Producers / consumers
| Producer | Consumers seen |
|---|---|
| CXEvolutionTCO (End-User) | none found in the local module set (End-User leaf) *(see the consumer table in [platform-and-forge-components.md](platform-and-forge-components.md) for the components it uses)* |

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | The same `BenchmarkProfiles` static entity, `CostFlags`, `CostRatios`, `CostStructure`, `OperationalProfile`, `SavingsAnalysis` and `ClearOperationalData` / `StoreOperationalProfile` actions are copy-pasted in 5 apps | Fix in one app is not applied to the others; End-User layer holds reusable business structures and calculation logic (canvas §1: no reusable business logic in End-User) | Move structures, benchmark profile and cost calculation to a TCO `_BL` / `_CS` in Core (`CVP Core CostAnalysis`) and keep the UI only |
| MINOR | No role beyond Registered; no `OnException` check beyond the default flow handler *(unverified)* | UX-only gating | Confirm Core wrappers enforce roles |
| MINOR | Module name has no CVP prefix (`CXEvolutionTCO`), unlike the Core modules | Naming inconsistency inside the CVP family | Align with the chosen convention |
| INFO | Block name typo `DislcaimerDetail` | Same typo in 5 apps | Rename in the shared block |

## 10. Open questions
1. Is CX Evolution TCO still the live app, or replaced by `CloudCXTCO` / the Benchmark apps (landscape lists all of them)?
2. Which `ExerciseType` row and AppURL does `ExerciseTypeId` point to in each environment?
3. Where is the TCO cost maths executed (client action `Recalculate` vs `CVP_CostAnalysis_BL`)? Not read.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| App template | Every UI app ships the `DoLogin` / `DoLogout` server actions and `Common/Login` + `InvalidPermissions` screens, flows `Common`, `Layouts`, `ApplicationFlow` or `MainFlow` | CXEvolutionTCO, BeyondCX, CloudCXTCO | all UI modules read | New |
| Registration of calculator apps | Site Property `ExerciseTypeId` + server action `GetSiteExerciseType` (or `RetrieveExerciseTypeIdentifier`) | CXEvolutionTCO, PureBridgeTCO, TCOBenchmarkCost* | 6 of 9 calculator apps | New |
| Session keys | Report page pair `Asset` (rendered) + `AssetProducer` (PDF) + `Confirmation` | CXEvolutionTCO, CloudCXTCO, BeyondCX, ai_value_calculator | 7 of 9 calculator apps | New |
| Naming | Calculator apps are named without `CVP_` prefix and without layer suffix | CXEvolutionTCO, BeyondCX, ai_value_calculator | 9/9 | New (diverges from `CVP_<...>_<suffix>` of Core) |
| Typos | `DislcaimerDetail`, `ValuePropositonSaveFrom...` repeated by copy | 5 TCO apps | 5/5 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| TCO | Total cost of ownership of the contact-centre platform | Structures `CostStructure`, `SavingsAnalysis` |
| PureConnect / PureEngage | Genesys legacy platforms the customer migrates from | Static `CXECurrentPlatform` |
| Deployment type | Cloud, Hosted or On-premise run mode of the current platform | Static `CXEDeploymentType` |
| Benchmark profile | Cost model: Cloud consumption, Cloud subscription, On-premises | Static `BenchmarkProfiles` |
| Exercise type | Registration of the app in Core value proposition | Site property `ExerciseTypeId` |
