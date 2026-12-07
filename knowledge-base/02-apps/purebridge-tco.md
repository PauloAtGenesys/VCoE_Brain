# PureBridge TCO

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `PureBridgeTCO` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Internal Reactive web calculator that builds the total-cost-of-ownership and savings case for a PureConnect / PureEngage customer moving to Genesys Cloud (PureBridge offer); structurally a clone of CX Evolution TCO.

## 1. Purpose
Same journey and same Core services as [cx-evolution-tco.md](cx-evolution-tco.md): operational profile, current cost, future cost, results, PDF asset. Which offer or messaging differs (PureBridge) is not visible in the model; the module has the same 11 screens, 10 blocks, 5 structures, 3 server actions and 6 client actions as CXEvolutionTCO. The file diff is limited to the static data: `PureBridgeTCO` owns only `BenchmarkProfiles` (no `CXECurrentPlatform` / `CXEDeploymentType`) *(the platform choice is therefore either fixed or taken from `CVP_Benchmark_CS.TypeOfPlatform`, which this module references)*.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| PureBridgeTCO | Reactive web app | End-User | 11 screens (Introduction, Operation, CurrentCost, FutureCost, Results, Confirmation, Asset, AssetProducer, Mobile, Login, InvalidPermissions), 10 blocks, 3 server actions (`DoLogin`, `DoLogout`, `GetSiteExerciseType`), 3 site properties |

## 3. Screens, roles, flow
Same as CX Evolution TCO: Introduction -> Operation -> CurrentCost -> FutureCost -> Results -> Confirmation. Roles: `Registered` for the journey; `Anonymous` + `Registered` for Asset, AssetProducer, Confirmation, Login, InvalidPermissions. No custom roles.

## 4. Core calls
CVP_ValueProposition_BL/CS/CW (session create/load/save/status, Salesforce opportunity), CVP_Benchmark_CS (`BenchmarkCostPerAgent`, `TypeOfExpense`, `TypeOfPlatform`), CVP_CostAnalysis_CS (cost item category/sub-category), CVP_LeadManagement_CS (entities only), CVP_Salesforce_CS, CVP_System_CS. Platform: OutSystemsUI, GenesysGlobalWeb_TH/LIB, InputMaskReact, UltimatePDF, PDFGenerationService, Users. See the Core files linked in [cx-evolution-tco.md](cx-evolution-tco.md).

## 5. Site Properties
`ExerciseTypeId` (ExerciseType Identifier), `TenantId`, `TenantName`. Theme `GenesysGlobalWeb_TH`. No REST, timers, SQL, external systems. Data created through the Core value-proposition wrappers only (sessions, session data, activity).

## 6. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Copy of CX Evolution TCO (structures, static entity, client actions, 10 blocks) | Duplicate logic in End-User; defects fixed once and forgotten elsewhere | Extract shared TCO UI/logic (see cx-evolution-tco) or parameterise one app by ExerciseType |
| MINOR | Module not prefixed `CVP_` | Inconsistent naming | Align |

## 7. Open questions
1. What is the functional difference to CX Evolution TCO (only copy, branding, ExerciseType)?
2. Is the app live? (listed in the landscape; not checked against Prod usage)

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Cloning | New calculator apps are created by cloning an existing app (identical screen/block/action names) | PureBridgeTCO = CXEvolutionTCO; TCOBenchmarkCostProjection = TCOBenchmarkCostComparison | 5 of 6 TCO apps | New (inconsistency / duplication) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| PureBridge | Genesys migration offer from PureConnect / PureEngage to Genesys Cloud *(inferred from the name and platform statics)* | App and module name |
