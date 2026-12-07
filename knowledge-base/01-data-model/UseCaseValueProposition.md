# UseCaseValueProposition (UI module) - data model

Source: Dev export, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: Value Proposition of Use Case ([../02-apps/value-proposition-of-use-case.md](../02-apps/value-proposition-of-use-case.md)). Reactive Web (CrossDevice) module, End-User layer, theme `GenesysWeb_TH`. It owns **no business entity**: all analysis data lives in `CVP_BenefitAnalysis_CS`, `CVP_ValueProposition_CS` (sessions and `ExerciseData` JSON) and the Value Framework `CVP_VF_*_CS` modules. The module only holds seven small **static entities**, all private (not Public) and used as option lists, plus structures that are screen / JSON contracts.

## Static entities (7, all private)
All have Id (Integer), `Label` (Text 50), `Order` (Integer), `Is_Active` (Boolean), mandatory, label = `Label`, order = `Order`, active = `Is_Active` (matches TC-ENT-03).

| Entity | Extra attribute | Records (identifier = label or value) | Used for |
|---|---|---|---|
| `CostOfDelayDuration` | `MonthlyValue` Integer | OneMonth 1, TwoMonths 2, ThreeMonths 3, FourMonths 4, SixMonths 6, NineMonths 9, TwelveMonths 12 (order 1-7) | "Cost of Delay" popup on Summary (months the project is delayed) |
| `DataAndImpactLevels` | none | None (1), DataEvidenceOnly (2), ImpactCalibrationOnly (3), BothLevels (4) | Level of data evidence / impact calibration shown in the analysis (stored in `SessionControl.DataAndImpactLevelId`) |
| `DataFormStatus` | none | Unlocked (1), Locked (2) | Lock of the customer input form (`AnalysisInputs`), stored in `DataFormDetails` |
| `ImplementationDuration` | `Duration` Integer (months) | 1, 2, 3, 6, 9, 12, 18, 24 months (order 1-8) | Time to implement before value starts (Settings popup) |
| `RealizationTimes` | `Duration` Integer (months) | ZeroMonths 0 ... SixMonths 6 (7 records) | Time to realize of each calculator |
| `ScheduleDuration` | `Duration` Integer (years, mandatory) | ThreeYear 3 (order 1), FiveYear 5 (order 2) | Horizon of the analysis (3 or 5 years) |
| `WorkforceDesignTab` | none | Tab1, Tab2 (both Order 1, labels "Tab1"/"Tab2") | Tabs of the Workforce Design block (placeholder labels; unverified use) |

Note: `WorkforceDesignTab` records both have `Order = 1` and placeholder labels.

## Structures (30, none public)
Screen / JSON contracts. The ones persisted as JSON in `ExerciseData` (label in quotes) through `ValuePropositionSaveData`:
| Structure | Attributes (summary) | Saved under label |
|---|---|---|
| `SessionControl` | `Analysis_BenefitLevel`, `Analysis_HurdleRate` Decimal, `Analysis_ImplementationDuration` Int, `Analysis_ScheduleDuration` Int, `ExerciseType_AppCategory`, `ExerciseType_AppName`, `ExerciseType_ExerciseTypeId`, `ExerciseType_ProductTaxonomy` Bool, `ExerciseType_KnowledgeHub` Bool, `Configuration_IsAnyCalculatorSelected`, `AllCalculatorsSaved`, `BenefitAnalysisId`, `AnalysisTypeId`, `AppDriver` Text, `PaybackMethod`, `CurrencyTypeId`, `CurrencySymbol`, `CalculatorSelected`, `CostOfDelayDurationId`, `DataAndImpactLevelId`, `ConfigurationLock` Bool | "Session Control" |
| `BusinessDetails` | `AnalysisName`, `BusinessContext`, `BusinessChallenge`, `BusinessDescription`, `BusinessSolution`, `Summary` (Text), `isDraft` Bool | "Business Details"; also per-field legacy labels "Analysis Name", "Business Context", "Business Challenge", "Business Description", "Business Solution", "Business Summary", "Business isDraft" (via `BusinessSave` / `BusinessIsDraft`) |
| `ROITypes` | `CloudSubscription`, `Consumption`, `Maintenance`, `ProfessionalServices`, `Training`, `Other` (each an `InvestmentSchedule` with Year1..Year5) and `Total` Integer | "ROI" |
| `DataFormDetails` | `DataFormStatus`, `LastEditedBy` User, `LastUpdatedOn` DateTime | "Data Form Details" |
| `ReportConfigurationStructure` | 19 Boolean report switches (ExecutiveNarrative, ValueCanvas, BenefitProjections, BenefitSchedule, BenefitDistributionChart, InvestmentProjection, InvestmentSchedule, InvestmentDistributionChart, ROIComparisonChart, KPIImprovement, BenefitInputs, BenefitDetails, BusinessKPIImpactCalculations, BusinessImpactBenchmarks, ExperienceOrechestrationLevel, CustomerStory, ShowPageCount, ShowInputDetails, CostOfDelay) | "Report Configuration" |
| `PackageDetails` | package choice for customer stories (attributes not read) | "Package Details" |
| `ValueProposition` | `BenefitId` (BenefitAnalysis Identifier) | "BenefitId" (links the session to its `BenefitAnalysis`) |
| `SelectedConfigurationFilters` | six Text fields `EngagementChannel`, `PerformanceMetric`, `FunctionalUseCase`, `BusinessUseCase`, `CapabilityArea`, `XOLevel`, values joined with `#` | six labels "Filter <Name>" (via `FilterSaveLoadStructure`) |
Other structures are view models only (not stored): `CalculatorValues`, `CapabilityStructure`, `CategoryStructure`, `SubCategoryStructure`, `ChannelStructure`, `PerformanceMetricStructure`, `SummaryStructure`, `KPIImprovementStructure`, `CalculatorByExerciseStructure`, `CalculatorListStructure`, `CalculatorLocalStructure`, `CalculatorsToSave`, `SavedCalculators`, `InputParams`, `ComparisonList`, `CurrencyControl`, `AnalysisDetailsFormat`, `AssetBusinessDescriptions`, `TestChartStructure` (name suggests leftover test), `InvestmentSchedule` (Year1..Year5 and Total, Integer).

```mermaid
erDiagram
  SessionControl }o--|| CostOfDelayDuration : "CostOfDelayDurationId"
  SessionControl }o--|| DataAndImpactLevels : "DataAndImpactLevelId"
  DataFormDetails }o--|| DataFormStatus : "DataFormStatus"
  ROITypes ||--|{ InvestmentSchedule : "six cost types x Year1..5"
```
(The first three are logical references in the JSON, not database foreign keys.)

Site properties: `ShowBenchmarks` (Boolean, default False; shows the benchmark columns in `AnalysisCalculationDetailMain` / `PDF`), plus the two system ones. No indexes, no timers, no REST.

## Findings on the data model
| Sev | Finding | Fix |
|---|---|---|
| MINOR | The whole analysis context (`SessionControl`, `ROI`, ...) is JSON in `ExerciseData` rows: no schema, no referential integrity, no query by value (TC-OTHER-03 pattern) | Accepted pattern; document the labels (done above); consider a typed table if reporting is needed |
| MINOR | Business details stored twice (one "Business Details" JSON and seven per-field labels); `LoadBusinessDetails` merges both | Migrate to one label and drop the legacy reads |
| INFO | `WorkforceDesignTab` placeholder records, `TestChartStructure` looks unused | Remove if confirmed unused |

## Observed conventions
| Area | Convention | Examples | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Static entities | Id Integer, `Label` Text 50, `Order`, `Is_Active`, `Duration`/`MonthlyValue` for numeric options | the 7 entities | 7/7 | Matches TC-ENT-03 |
| Session JSON | Typed JSON under named labels in `ExerciseData` | `SessionControl`, `ROITypes`, ... | 7 labels | Matches TC-OTHER-03 |
| Private option entities | UI modules keep their option lists as private static entities | all 7 | 7/7 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Hurdle rate | Minimum required rate of return; used as the discount rate for NPV and present cost | `SessionControl.Analysis_HurdleRate`, Summary tooltip |
| Cost of Delay | Value lost if the project starts N months later | `CostOfDelayDuration` |
| Schedule duration | Horizon of the analysis, 3 or 5 years | `ScheduleDuration` |
| Implementation duration | Months before benefits start to count | `ImplementationDuration` |
| Data form | Customer-facing input page of the analysis, lockable | `DataFormStatus`, `AnalysisInputs` |
