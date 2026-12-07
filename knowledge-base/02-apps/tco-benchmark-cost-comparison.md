# TCO Benchmark Cost Comparison

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `TCOBenchmarkCostComparison` v11.55.87 (Reactive, last modified 2026-09-16). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Sibling: [tco-benchmark-cost-projection.md](tco-benchmark-cost-projection.md).

**Function (landscape row):** Internal Reactive web tool that compares the customer's cost per platform against the Core platform cost benchmark, level by level (platform, cost category, sub-category, cost detail), and rates the platform complexity.

## 1. Purpose
Benchmark-driven comparison of two platforms' total cost (structure `P1P2CostAnalysis`, `PlatformComplexity`, `CostAnalysis`, `CustomerCostProjection`). The user picks a platform (`PlatformOnChange`), the app loads the benchmark (`PlatformCostBenchmark` / `TypeOfExpense` from `CVP_Benchmark_CS`), the cost categories and sub-categories from `CVP_CostAnalysis_CS`, and renders a four-level drill-down (blocks `L1PlatformCost` -> `L2CostCategories` -> `L3CostDropdown` -> `L4CostDetails`). The `Asset` screen computes `CalculateComplexity` and prints the report.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| TCOBenchmarkCostComparison | Reactive web app | End-User | 6 screens, 13 blocks, 3 server actions, 4 client actions, 8 structures, 3 static entities (`BenchmarkProfiles`, `CXECurrentPlatform`, `CXEDeploymentType`), 3 site properties |

## 3. Screens
| Screen | Roles | What the user does |
|---|---|---|
| Introduction | Anonymous + Registered | Selects platform, toggles description / disclaimer / projection, `SaveData`, `DownloadReport`, opens the value proposition pop-up |
| Asset | Anonymous + Registered | Printable analysis (`LoadBenchmark`, `CalculateComplexity`, sub-category descriptions) |
| Confirmation | Anonymous + Registered | Report download |
| Mobile | Registered | Phone variant |
| Login, InvalidPermissions | Anonymous + Registered | Platform login |

## 4. Core calls, Site Properties, roles
Core: CVP_Benchmark_CS (`PlatformCostBenchmark`, `TypeOfExpense`), CVP_CostAnalysis_CS (`CostItemCategory`, `CostItemSubCategory`), CVP_ValueProposition_BL/CS/CW (session create/load/save/status), CVP_System_CS (Platform, Vendor, Country, Region), CVP_Salesforce_CS, CVP_LeadManagement_CS (entities only). Links: [cvp-core-benchmark.md](cvp-core-benchmark.md), [cvp-core-costanalysis.md](cvp-core-costanalysis.md), [cvp-core-value-proposition.md](cvp-core-value-proposition.md), [cvp-core-system.md](cvp-core-system.md).
Site Properties: `ExerciseTypeId`, `TenantId`, `TenantName`. Roles: none custom (Registered / Anonymous). Theme `GenesysGlobalWeb_TH`. No REST, SOAP, timers, SQL, external systems.

## 5. Data created
Value-proposition sessions and session data through Core wrappers. Own tables: none.

## 6. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Comparison and projection apps share 6 structures and 12 of 13 blocks (copy) | Duplicate End-User logic | Merge into one app with two modes or extract blocks to a `_CW` |
| MAJOR | Complexity and totals are computed in the client / blocks (`CalculateComplexity`, `CalculateTotals`) *(inferred from handler names)* | Business rules in End-User | Move to Core `CVP_CostAnalysis_BL` |
| MINOR | Unused statics copied from CX Evolution (`CXECurrentPlatform`, `CXEDeploymentType`, `BenchmarkProfiles`) *(no reads in map)* | Dead data | Remove if unused |

## 7. Open questions
1. Are both Benchmark apps still published for sales, or merged into one?
2. Why are `Anonymous` roles allowed on `Introduction` (public benchmark)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Block naming | Drill-down levels named `L1..L4<Concept>` | L1PlatformCost, L2CostCategories, L3CostDropdown, L4CostDetails | 4/4 in both Benchmark apps | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Platform complexity | Score of how complex the customer's platform is, used for the comparison | Structure `PlatformComplexity`, handler `CalculateComplexity` |
| P1 / P2 | The two platforms compared | Structure `P1P2CostAnalysis` |
