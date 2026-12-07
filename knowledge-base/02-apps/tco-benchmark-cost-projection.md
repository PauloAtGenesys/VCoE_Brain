# TCO Benchmark Cost Projection

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `TCOBenchmarkCostProjection` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Sibling: [tco-benchmark-cost-comparison.md](tco-benchmark-cost-comparison.md).

**Function (landscape row):** Internal Reactive web tool that projects a customer's platform cost over time from the Core cost benchmark (four-level drill-down), without the two-platform comparison.

## 1. Purpose
Subset of [tco-benchmark-cost-comparison.md](tco-benchmark-cost-comparison.md): 6 screens (Introduction, Asset, Confirmation, Mobile, Login, InvalidPermissions), 12 blocks (same L1..L4 cost blocks, `SubCategoryDescription`, disclaimer; no `CostProjectionAnalysis` block), 6 structures (`CostAnalysis`, `CostItemCategoryTotals`, `CustomerCostProjection`, `SubCategories`, `SubCategoryStruct`, `UserInput`). It lacks `P1P2CostAnalysis` and `PlatformComplexity`, so it only projects one platform's cost *(inferred)*.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| TCOBenchmarkCostProjection | Reactive web app | End-User | 6 screens, 12 blocks, 3 server actions (`DoLogin`, `DoLogout`, `GetSiteExerciseType`), 4 client actions, 6 structures, 3 static entities, 3 site properties |

## 3. Roles, Core calls, properties
Same as the comparison app: roles Registered / Anonymous (no custom role); Core producers CVP_Benchmark_CS, CVP_CostAnalysis_CS, CVP_ValueProposition_BL/CS/CW, CVP_System_CS, CVP_Salesforce_CS, CVP_LeadManagement_CS; Site Properties `ExerciseTypeId`, `TenantId`, `TenantName`; theme `GenesysGlobalWeb_TH`. No REST, SOAP, timers, SQL. Data created: Value Proposition sessions via Core wrappers.

## 4. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Clone of the Comparison app with removed features | Duplicate End-User code | Merge or extract blocks |
| MINOR | Unused copied statics (`CXECurrentPlatform`, `CXEDeploymentType`, `BenchmarkProfiles`) | Dead data | Remove |

## 5. Open questions
1. Is Projection a stage of the Comparison journey or a separately sold app?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Cloning | See [purebridge-tco.md](purebridge-tco.md) | TCOBenchmarkCostProjection | 1/1 | New (duplication) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Cost projection | Customer cost per category projected from the benchmark | Structure `CustomerCostProjection` |
