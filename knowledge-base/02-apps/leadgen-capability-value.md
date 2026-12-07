# LeadGen Capability Value

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `WebLeadGenerationCapabilityUseCase` v11.55.88 (Reactive, last modified 2026-09-22). Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Public Reactive calculator where the visitor selects Genesys capabilities / functional use cases, adjusts measure inputs and transformations of the Core calculators, and sees a 3- or 5-year benefit projection (NPV, payback) with a PDF.

## 1. Purpose
Capability-driven business-case calculator: the app reads the Value Framework (Capability -> Calculator -> Measure / Transformation, linked by `Relationships_CS`), creates a **Benefit Analysis** in `CVP_BenefitAnalysis_CS` for the session, lets the user choose calculators per capability (`CalculatorsListByCapability`, `CalculatorToggle`), edit measures (`MeasureEdit`) and confidence/transformation values (`TransformationsBlock`, sliders), set the schedule (`Schedule`, `ModelingNew`: implementation duration 3/6/9/12 months, realization time, 3- or 5-year horizon) and benefit level (Conservative / Likely / Optimistic), then shows the summary (`SummaryCalculatorsByCapability`, chart `BenefitProjectionChart`) and PDF variants (`...ThreeYearPDF`, `...FiveYearPDF`). NPV and results come from `CVP_BenefitsAnalysis_CW` (`CalculateNetPresentValue`, `CalculateResult`).

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| WebLeadGenerationCapabilityUseCase | Reactive web app | End-User | 4 screens, 26 blocks, 5 server actions, 9 client actions, 14 structures, 4 static entities (`BenefitLevel`, `ImplementationDuration`, `RealizationTimes`, `ScheduleDuration`), 2 site properties |

## 3. Screens and flow
| Screen | Roles | What the user does |
|---|---|---|
| Welcome | Registered | Starts value analysis (`StartValueAnalysis`), loads the ExerciseType parameters (`LoadExerciseTypeParameters`) |
| AnalysisAsset | Anonymous + Registered | Capability-by-capability analysis, calculators, inputs, summary (wizard via `WizardNavigator`) |
| AssetProducer | Anonymous + Registered | PDF producer by session key |
| Error | Registered | Error page |

```mermaid
flowchart LR
  W[Welcome] --> A[AnalysisAsset: capabilities > calculators > inputs > schedule > summary] --> P[AssetProducer PDF]
```

## 4. Server actions (own)
| Action | Inputs -> outputs | Purpose |
|---|---|---|
| GetCalculatorsToSave | BenefitAnalysisId, CalculatorId -> CalculatorsToSaveList | Calculators chosen to persist *(inferred)* |
| GetCategorySubCategoryMeasures | BenefitAnalysisId, CalculatorIds -> MeasureStructureList, CategoryList, SubcategoryList | Reads measures grouped by category for the input panels |
| GetSiteExerciseType | -> ExerciseTypeId | Reads the site property that registers the app *(property not found as own SP; unverified)* |

## 5. Core calls
| Producer | Elements |
|---|---|
| CVP_BenefitAnalysis_CS | 21 elements: BenefitAnalysis, BenefitAnalysisCalculator, ...Transformation, ...Measure, ...MeasureSource, ...Status; MeasureStructure, CalculatorStructure, TotalsPerYear. See [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md) |
| CVP_BenefitsAnalysis_CW | `CalculateNetPresentValue`, `CalculateResult`, `FormatNumberDetails` |
| CVP_VF_* (Calculator, Capability, Channel, FunctionalUseCase, Measure, Transformation, Relationships, ExperienceJourney) | Master data read. See [cvp-core-value-framework.md](cvp-core-value-framework.md) |
| CVP_ValueProposition_BL / _CS / _CW | `ValuePropositionCreateSession`, `LoadData`, `SaveData`, `TypeGetParameter`; ExerciseParameterType/Tag, SessionData. See [cvp-core-value-proposition.md](cvp-core-value-proposition.md) |
| CVP_Salesforce_CS, CVP_System_CS, CVP_System_LIB (`FormatNumber`) | Opportunity, Account, formats |
| Platform | OutSystemsCharts, OutSystemsUI (`Steps`), UltimatePDF, PDFGenerationService, InputMaskReact, Users |

No lead-capture calls (no `CVP_LeadCapture_*`): it is not a lead-gen form despite the name; `Anonymous` is only for the asset pages. No REST / timers / SQL. Data created through Core: exercise session / session data, Benefit Analysis with its calculators, measures and transformations.

## 6. Site Properties
`TenantId`, `TenantName` only.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Consumed by another End-User app: `ai_value_calculator` references the blocks `RangeSliderCustom` and `Slider` of this module ([leadgen-value-of-ai.md](leadgen-value-of-ai.md)) | os-standards §1 rule 2 (side reference between End-User modules); this app cannot change those blocks without breaking Value of AI | Extract the sliders to a `_CW` / `_Pat` module |
| MAJOR | References `CVP_VF_ExperienceJourney_CS`, which is not among the 24 Value Framework modules documented (the current one is `CVP_VF_Journey_CS`, used by `CalculatorExport`) | Possible stale / renamed producer, or an outdated reference version | Check in Service Studio (Manage Dependencies); refresh the reference |
| MAJOR | Client-side finance maths (`CreateDataPointsList`, `CalculateTotal`, `CalculateTransformations`, `CalculateAfterYearsTotal`) duplicated in screens and 3 PDF blocks | Business rules in End-User, repeated 4 times | Move to `CVP_BenefitsAnalysis_BL` or Core CW |
| MINOR | Dead structures `aaaTempInput`, `aaaTempTransformation`; duplicate blocks `Transformation` / `Transformation2` | Leftovers | Delete |
| MINOR | Client actions `CheckIfCalculatorIsSaved`, `IsRTL` etc. are function-style helpers copied from other apps | Duplication | Library |

## 8. Producers / consumers
| Producer | Consumers seen |
|---|---|
| WebLeadGenerationCapabilityUseCase (blocks `RangeSliderCustom`, `Slider`) | `ai_value_calculator` |

## 9. Open questions
1. What is the Welcome-to-Analysis relation with `UseCaseValueProposition` (landscape lists both)?
2. Where is `ExerciseTypeId` stored, if not a site property of this module?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| PDF variants | Each summary block exists in screen and `...PDF` variants (`Three/FiveYear`) | SummaryCalculatorsByCapability*, AnalysisInputsBySubCategoryPDF | 4 blocks | New |
| Scratch structures | Prefix `aaa` for throw-away structures | aaaTempInput, aaaTempTransformation | 2/2 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Benefit analysis | Per-session business case: chosen calculators, measure inputs, transformations, yearly totals | `CVP_BenefitAnalysis_CS` entities |
| Benefit level | Conservative / Likely / Optimistic scenario | Static `BenefitLevel` |
| Realization time | Months until a benefit is realised | Static `RealizationTimes` (0 to 6 months) |
| Schedule duration | Projection horizon: 3 or 5 years | Static `ScheduleDuration` |
