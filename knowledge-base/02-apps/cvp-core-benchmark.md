# CVP Core Benchmark

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 4 modules, all **Service**. Data models: [../01-data-model/CVP_Benchmark_CS.md](../01-data-model/CVP_Benchmark_CS.md), [CVP_BenchmarkRaw_CS](../01-data-model/CVP_BenchmarkRaw_CS.md), [CVP_CustomerIntent_CS](../01-data-model/CVP_CustomerIntent_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Benchmark data for the calculators and TCO apps (impact levels per transformation and measure, platform cost per agent, workforce salaries by country and role) plus the customer-intent / containment-strategy catalogue; the raw Mediafly import tables are a one-off landing area.

## 1. Purpose
Provides reference numbers that make the business cases credible: how much a transformation typically moves (Conservative / Likely / Optimistic), what a platform costs per agent per year by category, what a workforce role costs by country (fully loaded), and how customer intents are best contained (deflection, fulfilment, proactive) by channel. No UI, no roles, no timers, no REST/SOAP, no Advanced SQL, no site properties besides `TenantId`/`TenantName`. Authoring is in `CVP_Benchmarks` (Reactive) and in `RewiringModule` (Backend Tools).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_Benchmark_CS | Service (Core) | BenchmarkAnalysisProfile, BenchmarkCostPerAgent, BenchmarkTemplate, BenchmarkTemplateTransformationBenchmark, MeasureBenchmark, PlatformCostBenchmark, TransformationBenchmark, WorkforceSalary + static BenchmarkTypeOfAnalysis (TotalCostComparison, TotalCostProjection), CapabilityQualification (BuiltIt, NativeInUse, NativeNotInUse, NoUse, ThirdParty), TypeOfExpense, TypeOfPlatform (Cloud, Onpremises), TypeOfWorkforce (17 roles) | Data and 7 public actions |
| CVP_Benchmark_BL | Service (Core) | none | `Workforce_GetAverageSalary(RegionId, WorkforceTypeId)`, **Service Action** `GetBusinessImpactLevelsForTransformation(CalculatorId, TransformationId)` |
| CVP_BenchmarkRaw_CS | Service (Core) | CostByAnalysis, MeasureByAnalaysis (both private), TransformationByAnalysis | Raw landing tables from the former Mediafly tool; **file is about 2.2 MB, so it carries data rows** *(inferred)* |
| CVP_CustomerIntent_CS | Service (Core) | ContainmentChannel (Digital, InPerson, Omnichannel, Voice), ContainmentStrategy (Deflection, Fullfilment, Proactive), Intent, IntentComplexity (One..Ten), IntentStrategy | Customer intents and strategies; 2 wrappers (+ Delete / ToggleActive) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Transformation benchmark | Impact levels (Conservative, Likely, Optimistic) of a Calculator x Transformation pair | TransformationBenchmark |
| Measure benchmark | Same three levels for a Measure | MeasureBenchmark |
| Benchmark template | Named set of transformation benchmarks, optionally public | BenchmarkTemplate(+TransformationBenchmark) |
| Platform cost benchmark / cost per agent | Annual cost per agent by cost category and sub-category for a platform or profile tag; type of platform Cloud / On-premises and type of expense (Consumption, Maintenance, Subscription) | PlatformCostBenchmark, BenchmarkCostPerAgent |
| Workforce salary | Salary, overhead rate (%), ratio to United States, per Country and TypeOfWorkforce, with text sources | WorkforceSalary |
| Analysis profile | Account/Opportunity ids (text), agents, analysis type, region, platform | BenchmarkAnalysisProfile |
| Intent / strategy | Reason to contact, journey stage, complexity 1 to 10; strategy per containment channel with recommended flag, volume %, offered, attempt and effective service rates | CVP_CustomerIntent_CS |

## 4. Business rules found in logic
- `Workforce_GetAverageSalary(Region, WorkforceType)`: **average of salary and of overhead rate** over the countries of the region (grouped query), then `Average salary x (1 + average overhead / 100)`; returns 0 when no data (a missing benchmark is silently 0, a calculator may then show a zero cost). Simple average, not weighted by headcount.
- `GetBusinessImpactLevelsForTransformation` (Service Action, separate transaction and weak dependency, used by `ai_value_calculator`, `UseCaseValueProposition`, `CVP_BenefitAnalysis_CS`): returns the 3 levels and `FoundData`; **no max records** on a (Calculator, Transformation) lookup without a unique index (`unverified`) and only the first row is used.
- `TransformationBenchmarkCreateNewRecords`: for each `CalculatorTransformation` creates a benchmark row (initial seeding; no duplicate check); `TransformationBenchmarkDeleteAll`: deletes **all** benchmark rows one by one (no confirmation, no role, public). Both are called by `RewiringModule` (Backend Tools), strong dependency.
- Update actions do **not stamp CreatedBy/UpdatedBy** (`TransformationBenchmarkCreateOrUpdate`, `...UpdateValues`).
- `CVP_CustomerIntent_CS`: template wrappers with audit stamping; no business rule in logic.

## 5. Roles and authorisation
No roles, no authorisation anywhere. `TransformationBenchmarkDeleteAll` is callable by any module that references `CVP_Benchmark_CS`.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_System_CS | CVP Core System | `CVP_Benchmark_BL` strong with 33 referenced elements, `_CS` weak 6, `Raw` weak 2 |
| Producer | CVP_VF_Calculator_CS, CVP_VF_Channel_CS, CVP_VF_Measure_CS, CVP_VF_Transformation_CS, CVP_VF_Journey_CS, **CVP_VF_Relationships_CS** | CVP Core Value Framework | weak |
| Producer | CVP_CostAnalysis_CS | CVP Core CostAnalysis | weak: CostItemCategory/SubCategory statics |
| Producer | **CVP_VF_ExperienceJourney_CS**, **CVP_VF_Vertical_CS** | not found in the Dev set ("external") | referenced by Benchmark_BL/CS/Raw and CustomerIntent_CS; probably renamed or stale modules *(verify)* |
| Consumer | CVP_Benchmarks | CVP App Benchmarks (Reactive) | strong: Benchmark_CS (10), CustomerIntent_CS (8) |
| Consumer | RewiringModule | Backend Tools | strong: 5 (TransformationBenchmark actions) |
| Consumer | CVP_Automation_EOP_BL, CVP_Automation_RV_BL | CVP Core Automation | strong on `Workforce_GetAverageSalary` |
| Consumer | CVP_BenefitAnalysis_CS | CVP Core Benefit Analysis | weak (Service Action) |
| Consumer | CVP_LeadManagement_CS | CVP Core Lead | weak (TypeOfExpense, TypeOfPlatform) |
| Consumer | CVP_ValueDesign_BL, CVP_ValueDesign_SelfService_CS, CustomerIntent | Value Design / CVP Customer Intent | weak (Intent entities) |
| Consumer | CloudCXTCO, CXEvolutionTCO, PureBridgeTCO, TCOBenchmarkCostComparison, TCOBenchmarkCostProjection, SandboxPaulo, SandboxMP1, UseCaseValueProposition, ai_value_calculator | TCO and calculator apps | weak |
**Dependency cycle (reported by `oml architecture`, severity high):** `CVP_Benchmark_BL -> CVP_Benchmark_CS -> CVP_VF_Relationships_CS -> CVP_BenefitAnalysis_CS -> CVP_Benchmark_BL`. The chain passes through weak references (the `GetBusinessImpactLevelsForTransformation` Service Action and `CalculatorTransformation`), so it does not block publishing, but the four modules cannot evolve independently: **BLOCKER by §1 rule 3 (cycle between Core modules)**.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Core dependency cycle `Benchmark_BL -> Benchmark_CS -> VF_Relationships_CS -> BenefitAnalysis_CS -> Benchmark_BL` | §1 rule 3 | Cut `Benchmark_CS -> VF_Relationships_CS` (take the calculator/transformation pairs as a parameter or from a lower module) or move the Service Action out of Benchmark_BL |
| BLOCKER | No authorisation on destructive public actions: `TransformationBenchmarkDeleteAll`, `TransformationBenchmarkCreateNewRecords`, WorkforceSalary Delete | §6; wipes the data behind every business case | Role check, make private, require confirmation parameter |
| MAJOR | `CVP_Benchmark_BL` references 33 elements of `CVP_System_CS` strongly (Industry/Vertical CRUD, GetHostName, many statics) while its logic uses none of them *(inferred from 2 actions)* | §1 reference only what you use; strong coupling to a hub | Remove unused references |
| MAJOR | References to modules not present in Dev (`CVP_VF_ExperienceJourney_CS`, `CVP_VF_Vertical_CS`) | Outdated/missing producers | Refresh references (`oml references`/Service Studio) |
| MAJOR | `CVP_BenchmarkRaw_CS` is a 2 MB module of legacy raw data with one public entity unused by any module | Dead weight, data not governed | Archive the data and retire the module |
| MAJOR | `Workforce_GetAverageSalary` returns 0 silently and averages averages | Wrong cost with no signal | Return `FoundData`, weighted or country-specific average |
| MINOR | `TransformationBenchmarkCreateNewRecords/DeleteAll` loop with one DB operation per row, no `CommitTransaction`/batching | Fine at current volumes (`CalculatorTransformation` count unknown) | Use bulk SQL if volume grows |
| MINOR | Audit inconsistent: Created/Updated dates are `Date` (not Date Time) in MeasureBenchmark, TransformationBenchmark, WorkforceSalary; CreatedBy mandatory in some, optional in others; `BenchmarkCostPerAgent` and `PlatformCostBenchmark` have none | Uneven | Align |
| MINOR | Account/Opportunity ids as text(50) in `BenchmarkAnalysisProfile` with no FK; typo `MeasureByAnalaysis`; descriptions "CostProfileBenchmark" copy-pasted | Naming/data quality | Fix |
| INFO | `BenchmarkTemplate_Delete` and 3 other public actions unused | Dead surface | Prune |

## 8. Open questions
1. What are `CVP_VF_ExperienceJourney_CS` and `CVP_VF_Vertical_CS` (renamed to `CVP_VF_Journey_CS` / another module)?
2. Is `CVP_BenchmarkRaw_CS` still needed after the migration from Mediafly?
3. How are the three scenario levels of `TransformationBenchmark` governed (who approves values)?
4. Is the cycle with `VF_Relationships_CS` / `BenefitAnalysis_CS` acknowledged (see Value Framework notes: 6 non-VF modules produce to `Relationships_CS`)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Scenario triplet | Three Decimal(37) columns `Conservative`, `Likely`, `Optimistic` | TransformationBenchmark, MeasureBenchmark, TransformationByAnalysis | 3/3 entities with scenarios | Matches Value Framework scenarios (Wave 2a) |
| Cross-app lookup | Read-only lookups for other apps exposed as **Service Action** | GetBusinessImpactLevelsForTransformation | 1/1 (also Destination_GetURLFromKey in Lead) | New |
| Static entities | Id Integer, Label 50, Order, Is_Active; extra FK to another static allowed | TypeOfPlatform.TypeOfExpenseId | 5/5 | Matches Wave 2a |
| Delete rule | Protect on all FKs | all | all FKs read | Matches Wave 2a |
| Wrapper naming | Mixed `<Entity>_CreateOrUpdate` and `<Entity>CreateOrUpdate` (no underscore) | TransformationBenchmarkCreateOrUpdate vs WorkforceSalary_CreateOrUpdate | 4 of 7 actions without underscore | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Benchmark (transformation) | Reference impact of a transformation in three scenarios | TransformationBenchmark |
| Mediafly | Former sales-enablement tool whose analysis data is in the Raw tables | MediaflyId |
| Intent | A reason customers contact a company | Intent |
| Containment | Resolving the intent without a live agent (deflection, fulfilment, proactive) | ContainmentStrategy |
| Fully loaded salary | Salary x (1 + overhead rate) | Workforce_GetAverageSalary |

## Update from AIPI-5 (2026-12-17)
- **The cycle in section 3 is broken in Dev since 2026-12-08:** the published `CVP_VF_Relationships_CS` (v265, 2026-12-10) no longer references `CVP_BenefitAnalysis_CS` (the two KPI reconciliation entities moved there). The chain `Benchmark_BL -> Benchmark_CS -> VF_Relationships_CS -> BenefitAnalysis_CS -> Benchmark_BL` therefore does not exist in Dev. PROD not verified (re-run `oml architecture`, see 06-prod-crosscheck.md).
- New consumer: `CVP_CalculatorCatalog_BL` (CVP Core REST) reads `TransformationBenchmark` with a weak entity reference (only active rows, both FKs set).
- `GetBusinessImpactLevelsForTransformation` has **no `Is_Active` filter and no sort** and uses the first row (confirmed in the published model).
