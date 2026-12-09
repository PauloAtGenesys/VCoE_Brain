# Value Proposition of Use Case

Source: local Dev `.oml` export in `oml-data/dev-modules/Value Proposition of Use Case` (1 module, `UseCaseValueProposition`, Reactive Web CrossDevice, header version 11.55.x, about 9 MB, 41,244 model nodes), read only with `oml` 2.6.0 (`inspect`, `describe` of all 131 elements), 2026-12-07, os-architect (Wave 3, full depth). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly. `describe` prints a merged flow when branches rejoin, so a few loops are only partly visible (noted where it matters).
Updated 2026-12-09 (feature VAL-64, project Value Proposition of Use Case; published v8569): section 3.4 describes the KPI Improvement popup as it is now, checked in the published model (v8569) and in Dev (session 7977).
Related: [../01-data-model/UseCaseValueProposition.md](../01-data-model/UseCaseValueProposition.md) (this module's 7 static entities and structures), [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (sessions, `ExerciseData`, activity log), [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md) (analysis entities and the confidence/measure model), [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md) (`RecalculateAll`), [cvp-core-value-framework.md](cvp-core-value-framework.md) (calculators, capabilities, use cases), [cvp-app-value-propositions.md](cvp-app-value-propositions.md) (the hub that lists and opens these sessions), [value-of-beyondcx.md](value-of-beyondcx.md) (the other session-key app that uses the same engine).

**Function (landscape row):** Guided calculator that lets a seller (or the customer through a shared link) build a business-value analysis for one use case or solution: choose the calculators, edit their input measures, see annual value, 3 or 5-year NPV, ROI and payback against the entered investment, and download a branded PDF report.

## 1. Purpose
This is the **calculator application behind several `ExerciseType` rows** of the Value Proposition engine (the type decides name, category, intro text, taxonomy and driver through parameter tags `AppName`, `AppCategory`, `AppIntroText`, `AppShowTaxonomy`, `AppValueDriver`, `AppKnowledge`, `AppUseCases`). One module serves two modes selected by `AppValueDriver` (`SessionControl.AppDriver`):
- **AppDriver = "1"** (use-case driven): the narrative (name, context, challenge, solution, summary) is taken from the Value Framework `FunctionalUseCase` of the type, the user is **not** asked to write it. Wizard: Welcome -> Configuration -> Calculations -> Summary (3 steps, navigator `WizardNavigatorUseCase`).
- **Otherwise** (solution / product-taxonomy driven): the user writes the narrative. Wizard: Welcome -> Narrative -> Configuration -> Calculations -> Summary (4 steps, `WizardNavigatorSolution`).
Everything is per **session** (`ExerciseSession`, 16-character `Key`); the real data is a `BenefitAnalysis` in Core plus JSON rows in `ExerciseData`. Desktop only: every working screen redirects phones and tablets to `Mobile`.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| UseCaseValueProposition | Reactive Web (CrossDevice), End-User layer (name does not follow `CVP_*` TC-MOD-01) | `GenesysWeb_TH` (via `GenesysGlobalWeb_TH`, layout `LayoutGlobalWebGrey`, not `GenesysSpark_TH`) | 11 screens, 70 blocks, 24 server actions, 26 client actions, 7 private static entities, 30 structures, 5 UI flows (`ApplicationFlow`, `BlocksCalculators`, `BlocksSupport`, `Common` with global `OnException`, `Emails`), 1 e-mail screen, 2 external-site elements (`NavigateToURL`, `RedirectToURL`), 1 client variable `LastURL`, site property `ShowBenchmarks` |
Default screen `Welcome`. Request timeout 180 s.

## 3. Screens, roles and flows
| Screen (inputs) | Roles | What the user does |
|---|---|---|
| `Welcome` (Key, SessionId, ExerciseType) | Registered | Landing of the type: logs a visit (`ExerciseActivityLogVisit`), loads the type parameters (name, category, intro text, driver, taxonomy, knowledge hub), shows the intro and the disclaimer, and **Start the Value Analysis** (`ValueAnalysisSetup`: creates the session and an empty `BenefitAnalysis`, saves "BenefitId" and "Session Control"). With a Key it reopens the session (`ExerciseActivitySessionOpen`) and jumps to the next step. With no ExerciseType it goes to `Error`. |
| `Narrative` (Key, SessionId) | Registered | Only when AppDriver is not "1". Form: Story Name, Draft switch (a draft story is left out of the report), Business Context, Business Challenge, Business Solution, Summary (with help texts). Autosave every 50 changes and on navigation (`SaveBusinessDetails`). **Save this analysis** opens the profile popup (`ValuePropositonSave` block, see below). |
| `Configuration` (Key, SessionId) | Registered | Pick the calculators of the analysis: list grouped by capability (taxonomy mode) or by functional use case, with six filters (engagement channel, KPI / performance metric, functional use case, business use case, capability area, XO level) saved per session as "Filter ..." rows; "Selected only" toggle; lock switch; per-calculator toggle with confirmation (`CalculatorToggleConfirmation`). Opens a notice popup when the session status is **Automated** (created by the automation pipeline). Next -> `BenefitAnalysisSetupAndClientSessionSave` (`BenefitAnalysisInputsSetup`, save session control) -> `Calculations`. |
| `ConfigurationView` (Key, SessionId) | **Anonymous**, Registered | Read-style version of Configuration for sharing: filters, list of calculators, **Submit** (`BenefitAnalysisInputsSetup` + save session control). A calculator opens `Calculations`. |
| `Calculations` (Key, SessionId) | Registered | One calculator at a time (navigator of calculators with previous/next/jump): input sliders with confidence, transformations (Conservative / Likely / Optimistic values), time to realize, KPI reconciliation; popups: list of calculators, calculation details, input parameters, analysis settings, customer stories, workforce validation, remove calculation. On open and on leave it runs `CVP_BenefitAnalysis_CS.BenefitAnalysisCheckMissingInputs` and `CVP_CalculatorRunner_BL.RecalculateAll`. Last calculator -> `Summary`. |
| `Summary` (Key, SessionId) | Registered | Results: business value projections by capability or functional use case (annual and after-years totals), buttons **Settings** (hurdle rate, implementation and schedule duration, currency, payback method), **Investment** (cost table by type and year, popup), **ROI** (comparison chart), **Benefit Schedule**, **Cost of Delay**, **KPI Improvement**, **Download the report** (report-configuration popup then PDF), **Save this analysis**, **Update EOP** (only for Automated sessions). Visiting it for a saved (named) session marks the session **Completed** (the full condition is cut off in the dump: `status <> Completed and ...`). |
| `AnalysisInputs` (Key, SessionId, **IsAdmin**) | **Anonymous**, Registered | The customer data form: review and edit the measure values by category and subcategory, choose the source, add notes. See deviations (the `IsAdmin` URL parameter). |
| `AnalysisAsset` (Key) | **Anonymous**, Registered | Print layout of the report (UltimatePDF), rendered by the PDF service. Sections are switched by `ReportConfiguration`: executive narrative, value canvas, benefit projections/schedule/distribution chart, investment projection/schedule/chart, ROI comparison chart, KPI improvement, benefit inputs and details, business KPI impact calculations, business impact benchmarks, experience orchestration level, customer story, cost of delay, page count. |
| `AssetProducer` (Key, SessionId) | **Anonymous**, Registered | Download endpoint of the e-mail link: with a 16-character key it asks `PDFGenerationService.PDFDownload` for `AnalysisAsset?Key=` and downloads the file ("You're all set" or "Something went wrong"). |
| `Mobile`, `Error` | Registered | Desktop-only notice; "called without proper configuration parameters". |
Menu: none found in the module *(inferred: no menu block is placed)*; the app is entered through the `ExerciseType.AppURL` of the Value Propositions / MyWork lists with the `Key`.

### 3.1 Journey
```mermaid
flowchart TD
  L[Value Propositions or MyWork: Open analysis = AppURL + Key] --> W[Welcome]
  W -->|Start the Value Analysis: create session + BenefitAnalysis| D{AppDriver = 1?}
  D -->|yes, narrative from FunctionalUseCase| C[Configuration]
  D -->|no| N[Narrative]
  N --> C
  C -->|select calculators and filters| K[Calculations: one calculator at a time]
  K -->|RecalculateAll, previous / next| K
  K --> S[Summary: value, NPV, ROI, payback]
  S -->|Settings / Investment / Cost of Delay / Benefit Schedule| S
  S -->|Save this analysis| P[Profile popup: link to Salesforce opportunity]
  S -->|Download the report| R[Report configuration popup]
  R --> PDF[PDFGenerationService reads AnalysisAsset?Key]
  PDF --> M[E-mail with PDF: SendExerciseSessionPDF]
  M --> AP[AssetProducer?Key: re-download]
  S -->|Update EOP, Automated sessions| SF[GET callback to the Snowflake / GenAssist endpoint]
  C -->|share link| CV[ConfigurationView, anonymous: Submit]
  CV --> AI[AnalysisInputs, anonymous: customer edits measures]
  AI -.-> K
```

### 3.2 Blocks (70)
Grouped by function (names as in the module; all inside `BlocksCalculators` / `BlocksSupport`):
| Group | Blocks |
|---|---|
| Calculator selection | `CalculatorsListByCapability`, `CalculatorsListByFunctionalUseCase`, `CalculatorsListSolutionAll`, `CalculatorNameForList`, `CalculatorNameForSelection`, `CalculatorToggleConfirmation`, `ConfigurationFilterMain`, `AnalysisCalculators`, `AnalysisRemoveCalculation` |
| Calculator detail | `Calculator`, `AnalysisCalculationDetailMain`, `AnalysisCalculationDetailInput`, `AnalysisCalculationConfidenceLevels`, `AnalysisInputsByCategory`, `AnalysisInputsPageBySubCategory`, `MeasureEditAnalysisPage`, `Transformation*` (`TransformationsBlock`, `TransformationEdit`, `TransformationSingleValue`, `SliderTransformation`, `AnalysisDefaultTransformations`, `AnalysisIconDefaultTransformations`), `Slider`, `SliderInputs`, `SliderQuestion`, `RangeSliderCustom`, `KPIReconciliation`, `KPIReconciliationDetails`, `KPIReconciliationRowDetail`, `AnalysisSettings` |
| Summary and charts | `SummaryCalculatorsByCapability` (+ `ThreeYearSummary`, `FiveYearSummary`), `SummaryCalculatorsByFunctionalUseCase` (+ same), `SummaryTransformation`, `ChartBenefit`, `ChartBenefitFunctionalUseCase`, `ChartComparison`, `ChartCost`, `BenefitSchedule`, `Schedule`, `ROIScheduleEdit`, `ROIScheduleSummary`, `CostOfDelay`, `ModelingNew` |
| Report (PDF twins, TC-UI-03) | `AnalysisCalculationDetailPDF`, `AnalysisInputsBySubCategoryPDF`, `AnalysisTransformationsPDF`, `AnalysisTransformationsDetailsPDF`, `ChartComparisonPDF`, `ROISchedulePDF`, `ROIScheduleSummaryPDF`, `SummaryCalculatorsByCapabilityPDF` / `...ChartPDF` / `...ThreeYearPDF` / `...FiveYearPDF`, the same four for `FunctionalUseCase`, `KPIReconciliationDetailsPDF`, `ReportConfigurationBlock` |
| Navigation and misc | `WizardNavigatorSolution`, `WizardNavigatorUseCase`, `PopupDisclaimer`, `GenesysAccordion`, `VideoPlayer`, `WorkforceDesign` |
Reused Core blocks: `CVP_ValueProposition_CW.ValuePropositonSave` / `ValuePropositionProfile` / `PopupAutomationMessage`, `CVP_Knowledge_CW` (Knowledge Hub popup), `CVP_ConnectedInsights_CW`, `CVP_Workforce_CW` (workforce validation), `CVP_BenefitsAnalysis_CW` (client actions).

### 3.3 Save-analysis popup (shared `Value Proposition` pattern)
The "Save this analysis" button opens `ValuePropositonSave` (Core `_CW`). The screen only toggles `SessionData.IsPopUpOn`, `IsProfileEditting`, `IsSessionSaved` and logs the click (`ExerciseActivityLogInteraction`, Screen "PROFILE", L1 OPEN / SAVE, L2 CONFIRM / CANCEL). The block links the session to a Salesforce opportunity (`ProfileSalesforce`) and may create a **clone** (`MoveToCloneEvent` -> `NavigateToClone` opens the clone's URL with `Key` and `SessionId` in a script `OpenURL`). Until saved, `Narrative`, `Configuration` etc. treat the session as unnamed (`ExerciseSession.Name = ""`).

### 3.4 KPI Improvement popup (`Summary` -> `PopUpKPI`), as of v8569 (VAL-64)
Blocks (flow `BlocksSupport`): `KPIReconciliation` (list of KPIs + details pane), `KPIReconciliationDetails` (4 cards and the calculators table), `KPIReconciliationRowDetail` (one table row); the report twin `KPIReconciliationDetailsPDF` (used in `AnalysisAsset` when `ReportConfiguration.KPIImprovement` is on). Only `Summary` uses `KPIReconciliation`.
- **List (left), `KPIReconciliation`:** one header per **channel** (`PerformanceMetric.EngagementChannel`; a KPI has one channel), groups sorted by channel name with a "No channel" group last, KPIs sorted by name inside each group. Built from two aggregates: `GetKPIChannels` (one row per channel) and `GetPerformanceMetrics` (one row per KPI, with `ChannelName` and `NoChannel`), both Max. Records 100 (Reactive requires a value; it was 50). An outer list of channels contains an inner list of KPIs that shows only the rows of its channel. Headers carry `role="heading"` and `aria-level="3"`; CSS class `kpi-list-group` in the block's stylesheet. The first KPI of the first group is selected when the popup opens. Click = `SelectKPI`. **Look (v8569, slices 3 and 4):** the channel header (`.kpi-list-group`) is **0.875rem (14px)** bold, navy (`--gux-brand-navy`) on a tint `#e6ebf5`, with a 5px orange left bar, and is not clickable; KPI rows (`.kpi-list-item`) are indented 26px; the **selected KPI** (`.kpi-list-item-selected`) is **bold `#0774c1` with no bar** and a transparent background (a 3px transparent border is reserved on every row, so the list does not move on selection; S3 had a blue bar `#2f6fe0`, removed in S4). The tint and the blue are fixed values, not theme tokens (none found; the theme is not readable by name through `oml`); `#0774c1` is now repeated in three places (`card-value--positive` in `KPIReconciliationDetails`, inline in `KPIReconciliationRowDetail`, and the selected rule in `KPIReconciliation`). The selected state is still not exposed to assistive technology (no `aria-current`, no keyboard access; S2 finding 8 open). The CSS is in the block style sheet of `KPIReconciliation`.
- **Title above the cards (v8569, slice 4):** `<Channel>: <KPI>` (for example "Inbound Voice: Occupancy Rate"; only the KPI name when the KPI has no channel, for example "Cost Per Contact"), built as a List `SelectedKPITitleList` over `GetPerformanceMetrics.List` (no new query, no variable) with a Container `SelectedKPITitle` (class `kpi-detail-title`, 1.25rem bold, `role="heading"`, `aria-level="2"`) visible only for the row whose `KPIId = SelectedKPI`. It follows the selection and is right on first open. Heading outline: the level 2 title sits after the level 3 channel headers in DOM order and the popup title is plain text (S4 review finding 1, open).
- **Cards, `KPIReconciliationDetails`:** titles **Baseline**, **Target**, **Net Difference**, **Improvement** (before VAL-64: Initial Value, Improvement, Result Value, % Difference). Target is the absolute value of the combined improvement (no sign); the calculation itself did not change (see the assessment in `projects/cvp-core-automation/docs/01-kpi-reconciliation-assessment.md`: baseline from the first row, improvement = sum of Result - Initial for Increase and Initial - Result otherwise). The calculators table (aggregate Max. Records 100) keeps its own column header "Improvement"; its **Improvement column (`KPIReconciliationRowDetail`) shows the absolute value, no sign** (`FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ".", ",")`), so a calculator that works against the KPI direction no longer shows as a negative number (BR6). The block input `PerformanceMetricImpactionDirectionId` of `KPIReconciliationRowDetail` was removed because it was no longer read; the block now has six inputs (CalculatorName, CapabilityName, Initial, IsCalculated, Rec, Result) and is used only by `KPIReconciliationDetails` and `KPIReconciliationDetailsPDF` (checked over all 84 flow nodes of v8567). The Data Evidence Level is unchanged. **Table headers (v8569):** "Capability" is now **Contributing capability** and "Benefit name" is **Benefit or method** (the other headers Initial, Result, Improvement are unchanged). The "Channel:" line (label and channel Expression) was **removed from the popup block**; it remains in the report block. The block still holds an empty leftover container pair and the aggregate still left-joins `EngagementChannel` without reading it (S4 review findings 2 and 6, cleanup open).
- **Report twin:** `KPIReconciliationDetailsPDF` has the same four card titles and, since v8568, a Target without sign (`Abs(ImprovementMath)`, as in the popup; its rows use the same `KPIReconciliationRowDetail`); since v8569 the same two header names (**Contributing capability**, **Benefit or method**) and it **keeps** the "Channel:" line. Its aggregate still has Max. Records 50 (not changed by VAL-64). Report rendering at runtime is *unverified*: the report page cannot be opened by URL, only the published block (v8569) was checked statically; the developer's manual check is pending.
- **Known (not changed by VAL-64):** the baseline, sign and % of a KPI come from the first row read after the loop, so an Increase KPI can show a negative improvement and a baseline of 0.00 (finding KR-06); `BenefitAnalysisId` comes from the client with no ownership check (KR-01); `CalculateTotalMeasureConfidenceLevel` runs at every refresh (KR-05).
- **Channel in the popup (v8569):** the right-pane "Channel:" line is gone; the channel is shown in the title above the cards, from the same data as the list (the KPI's own channel), so it no longer depends on the reconciliation rows.

## 4. Roles and who may open what
| Role | Screens |
|---|---|
| Registered (Genesys SSO user) | All 11 screens. No module role beyond Registered / Anonymous: **any employee** with a `Key` can open and change any analysis; there is no owner or collaborator check on any screen *(inferred: no comparison with `GetUserId()` was found in the screens)*. |
| Anonymous | `AnalysisAsset`, `AssetProducer`, `ConfigurationView`, `AnalysisInputs`: reached with the 16-character `Key` only. |
Who is expected to use it: sellers, value consultants (Registered) and the customer (Anonymous, via `ConfigurationView` / `AnalysisInputs` links). Session creation is open to every Registered user.

## 5. Core services consumed
| Core module | What is used |
|---|---|
| `CVP_ValueProposition_BL` | `ValuePropositionCreateSession`, `ValuePropositionLoadData` / `SaveData` (JSON rows by label), `ValuePropositionTypeGetParameter`, `ValuePropositionUpdateSessionStatus`, `ExerciseActivityLogVisit` / `LogInteraction` / `LogNavigation` / `LogDataChange`, `ExerciseActivitySessionCreate` / `Open` / `Complete` |
| `CVP_ValueProposition_CS` | `ExerciseSession`, `ExerciseType`, `ExerciseParameter`, `ExerciseData`, `ExerciseStatus` (incl. Completed, Automated), `ProfileSalesforce` (read in aggregates) |
| `CVP_ValueProposition_CW` | save popup, profile block, automation popup, `SendExerciseSessionPDF` (sends the PDF to `GetUserId()`, e-mail *(inferred)*) |
| `CVP_BenefitAnalysis_CS` | `BenefitAnalysis_CreateOrUpdate` (status New, name `"BenefitAnalysis_" + CurrDateTime()`), `BenefitAnalysisCalculatorAttach` / `Detach` / `_CreateOrUpdate` / `_UpdateTimeToRealize`, `BenefitAnalysisCheckMissingInputs`, `BenefitAnalysisInputsSetup`, `BenefitAnalysisMeasure_ValueUpdate` and `_BulkValueUpdateWithUserDate`, transformation value / confidence updates, `BenefitAnalysisRelationshipsUpdate`; structures `MeasureStructure`, `TransformationValues`, `TotalsPerYear`... |
| `CVP_CalculatorRunner_BL` | `RecalculateAll(BenefitAnalysisId)` (service action) |
| `CVP_Benchmark_BL` | `GetBusinessImpactLevelsForTransformation` (service action) |
| `CVP_VF_*_CS` (Calculator, Capability, FunctionalUseCase, BusinessUseCase, Channel, Measure, Transformation, Relationships, ValueDimension, XOLevel, BusinessPerformance, ExperienceJourney, Vertical) | read-only aggregates of the framework (calculator, capability, channel, KPI, use case, XO level and the link entities) |
| `CVP_Salesforce_CS`, `CVP_System_CS`, `CVP_CustomerStory_CS`, `CVP_CustomerQuote_CS`, `CVP_CompetitiveIntel_CS`, `CVP_ConnectedInsights_CS`, `CVP_EnhancedWire_CS`, `CVP_WhyGenesys_CS` | read-only aggregates (opportunity / account for the report, region, country, customer stories and quotes, competitors, insights) |
Libraries: `GenesysGlobalWeb_LIB` / `_TH`, `OutSystemsUI`, `OutSystemsCharts`, `UltimatePDF`, `PDFGenerationService` (`PDFDownload`), `ardoHTTP` (`HTTPGet`), `Text` (`String_Split`), `Users`, `InputMaskReact`.

## 6. Data created (through Core wrappers)
| Moment | What is written | Through |
|---|---|---|
| Start analysis | `ExerciseSession` (Key, type), activity "session create", `BenefitAnalysis` (status New, creator, date), JSON "BenefitId" and "Session Control" | `ValuePropositionCreateSession`, `BenefitAnalysis_CreateOrUpdate`, `ValuePropositionSaveData` |
| Narrative / Business details | JSON "Business Details" plus 7 legacy per-field labels | `ValuePropositionSaveData` (8 calls per save in `SaveBusinessDetails`) |
| Configuration | JSON "Filter <six>" (`#`-separated), attached calculators (`BenefitAnalysisCalculator`, transformations, measures via `BenefitAnalysisInputsSetup`) | `ValuePropositionSaveData`, `BenefitAnalysisCalculatorAttach` / `Detach`, `BenefitAnalysisInputsSetup` |
| Calculations / Analysis inputs | measure values with user, date, source and notes; transformation values and confidence; time to realize | `BenefitAnalysisMeasure_ValueUpdate`, `_BulkValueUpdateWithUserDate`, `BenefitAnalysisTransformation*Update`, `BenefitAnalysisCalculator_UpdateTimeToRealize`; results of `RecalculateAll` in the Core summary entities |
| Summary | JSON "ROI" (investment per type and year), "Session Control" (hurdle rate, durations, currency, cost of delay), "Data Form Details" (lock), "Report Configuration", "Package Details"; session status Completed | `ValuePropositionSaveData`, `ValuePropositionUpdateSessionStatus` |
| Report | e-mail with the PDF | `SendExerciseSessionPDF` |
All business writes go through Core `_CS` / `_BL` wrappers; the module has no entity of its own that stores analysis data (see the data-model file).

## 7. Site Properties, theme, external systems
| Item | Detail |
|---|---|
| Site property | `ShowBenchmarks` Boolean, default False: shows benchmark columns in the calculation detail and PDF. Read through the server action `GetBenchmarkSiteProperty` inside the blocks. |
| Exercise parameters (data, not site properties) | The type parameters above, plus a **callback endpoint** URL (parameter whose tag starts `AppCa...`, full name not read) held in `ExerciseParameter.ContentText`, with placeholders `{SessionKey}` and `{Immediate}`. No secret was seen. |
| Theme | `GenesysWeb_TH` (Genesys global web), not the portal theme; copyright text "Copyright ©2026 Genesys ... Menlo Park" is hard-coded on every screen. |
| Snowflake / GenAssist | `Summary.UpdateSnowflake` ("Update EOP", visible only for **Automated** sessions): replaces `{SessionKey}` and `{Immediate}=True` in the stored endpoint and calls it with `ardoHTTP.HTTPGet`; message "We have queued your request and will let GenAssist know in the next 5-10 minutes". No response check is visible *(unverified)*. This is the callback of the automation pipeline ([cvp-core-automation.md](cvp-core-automation.md)). |
| Salesforce | Opportunity and account read for the report reference and the profile popup (through `CVP_Salesforce_CS` and `ValuePropositionGetSalesforceOpportunity` in the Core block). No direct call. |
| Eloqua, LLM | none from this module. |
| PDF | `PDFGenerationService.PDFDownload(URL = GetOwnerURLPath() + "AnalysisAsset?Key=" + Key)` (a server-to-server request to the anonymous screen) and the UltimatePDF layout. |

## 8. Business rules
1. A session has one `BenefitAnalysis` created at the first "Start"; `AppDriver = "1"` skips the narrative and takes it from the `FunctionalUseCase` linked to the exercise type.
2. The time axis: the **implementation duration** (1 to 24 months, `ImplementationDuration`) delays the start of value; each calculator has a **time to realize** (0 to 6 months, `RealizationTimes`). `MonthsToDiscount = TimeToRealize + ImplementationDuration`; the first year is reduced by the months not yet earned (`YearsAffected`, `MonthlyValue = Round(AnnualValue / 12, 2)`).
3. Horizon is **3 or 5 years** (`ScheduleDuration`); the year lists have 3 or 5 entries and `ROITypes` carries Year1..Year5.
4. **Present value (NPV of benefits)**: for each year the total is divided by `Power(factor, year - 1)`; the first-year factor is `1 + (HurdleRate / 100 / 12) * ImplementationDuration`, later years `1 + HurdleRate / 100`, "compounded annually" (Summary label "<n>-Year NPV at <rate>% Discount Rate"). *(The loop after the else branch is merged in the dump: the step that applies the later-year factor was not printed; verify.)*
5. **Present cost (NPC)**: the six investment lines (cloud subscription, consumption, maintenance, professional services, training, other) per year are summed per year and discounted the same way.
6. **ROI** = `(NPV - NPC) / NPC x 100` (0 when NPC = 0). **Payback** (months) = `schedule months / (NPV / NPC) + implementation months`. **Break-even** uses `NPV / ProfessionalServices.Year1` for the same formula; shown only when the cost exists. `PaybackMethod` (static in Core) selects the method shown.
7. **Cost of Delay**: NPV is recalculated with the project delayed by N months (1, 2, 3, 4, 6, 9, 12) and the lost value is shown (`NPVDelayed`).
8. The confidence of the whole analysis is the combination of the confidence of every measure (`CalculateTotalMeasureConfidenceLevel`, per calculator `CalculateSingleCalculatorMeasureConfidenceLevel`; labels Exploratory, Indicative, Substantiated, Validated from `DetermineCalculatorMeasureConfidenceLabel`).
9. The report only contains sections switched on in `ReportConfiguration`; a **Draft** narrative is excluded from the report.
10. Opening the Summary of a saved (named) session sets its status to **Completed** (once); status **Automated** sessions show a notice and enable "Update EOP".
11. The customer data form can be **Locked / Unlocked**; locked means the customer cannot edit the measures (enforced in the UI, see deviations).
12. The report is 16-character-key addressed: `Length(Key) <> 16` shows the error state.

## 9. Producer / consumer
| Producer | Consumer |
|---|---|
| `CVP_ValueProposition_*`, `CVP_BenefitAnalysis_CS`, `CVP_CalculatorRunner_BL`, `CVP_VF_*_CS` | `UseCaseValueProposition` (this module) |
| `UseCaseValueProposition` | no module references it. It is opened by URL from `CVP_ValueProposition` hub screens ([cvp-app-value-propositions.md](cvp-app-value-propositions.md)) and `CVP_MyWork` ([cvp-app-mywork.md](cvp-app-mywork.md)) through `ExerciseType.AppURL`, and read by the PDF service and the automation callback through its URLs |

## 10. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | `AnalysisInputs` takes an **`IsAdmin` Boolean URL parameter** on an **Anonymous** screen and, when true, forces `DataFormStatus = Unlocked` and loads the full form; the lock is therefore only a UI convention *(inferred: no server-side check was found in `BenefitAnalysisMeasure_BulkValueUpdateWithUserDate` calls from the block)* | §6 client-controlled privilege; an anonymous user can edit the measure values of a locked analysis by adding `&IsAdmin=True` | Remove the parameter; enforce the lock in a Core wrapper that checks `DataFormDetails` server-side; use a separate role for the internal view |
| BLOCKER | Anonymous screens (`AnalysisInputs`, `ConfigurationView`, `AnalysisAsset`, `AssetProducer`) are protected only by knowing the 16-character Key; `AnalysisInputs` and `ConfigurationView` **write** (measure values with `UpdatedBy = GetUserId()` = anonymous, calculator selection, `BenefitAnalysisInputsSetup`) | §6 write path without server-side authorisation; the Key travels in e-mail links, browser history, referrers and in the callback URL | Time-limited, single-purpose tokens for the customer links, separate from the session Key; authorisation inside the `_CS` wrapper; keep the report URL read-only |
| MAJOR | **No ownership check** on Registered screens: `Welcome`, `Narrative`, `Configuration`, `Calculations`, `Summary` load the session by `Key` (and in places by the `SessionId` parameter) and any employee who has the key can read, change, remove calculators and complete it | IDOR (§6) | Compare creator / collaborators with `GetUserId()` (or a role) in a `_BL` check at the start of every screen and inside the write wrappers |
| MAJOR | Financial logic (present value, present cost, ROI, payback, break-even, cost of delay, yearly totals with months to discount) is in **client actions and screen actions** of the End-User module and is repeated for the screen and the PDF twins; only measure recalculation is in Core | §4 logic belongs in Core; risk that screen, PDF and Snowflake results differ; no unit tests possible | Move to a `CVP_BenefitAnalysis_BL` / `CVP_CalculatorRunner_BL` service action (`AnalysisFinancials_Get`) used by screen, PDF and callback |
| MAJOR | Possible calculation defect *(unverified)*: for year 1 the discount factor `1 + hurdle/12 x implementation months` is raised to the power `year - 1 = 0`, so it has no effect on year 1; the implementation delay is then handled only through `MonthsToDiscount` | Result may double-count or ignore the delay | Confirm with the Value COE and add a test with a known case |
| MAJOR | `AssetProducer` runs `GetExerciseSessions: ExerciseSession max 50` **without filter** only to trigger `OnAfterFetch`, and any anonymous request with a 16-character Key makes the PDF service render the report (no existence or rate check) | Unnecessary query of 50 sessions per request; anonymous cost amplification (PDF rendering) | Fetch by Key (max 1), return 404 when not found, throttle |
| MAJOR | `GetCalculatorsToSave` (4 queries per calculator) and `GetCategorySubCategoryMeasures` (a query per calculator and a `GetMeasureSubcategoryById` query per measure) run queries **inside loops** | N+1, grows with the number of calculators and measures | Fetch with `IN` lists and join to subcategory once |
| MAJOR | `Summary` completes the session and logs it as a side effect of **viewing** the screen for a saved session | State change on a GET-like page load; refresh/prefetch can complete a session | Complete on an explicit action (Download / Save) |
| MAJOR | `UpdateSnowflake` calls a URL read from data with `HTTPGet`, putting the session Key in the URL, without visible error handling or timeout | Secret in URL, silent failures, SSRF-like if the parameter is editable | Call through `CVP_Snowflake_BL` / `CVP_Automation` service with a POST and the API key from Secret Manager; handle the response |
| MINOR | Session data stored as many labelled JSON rows: 8 sequential `ValuePropositionLoadData` calls to load the business details; 8 `SaveData` calls to save them; "Session Control" is saved on every screen leave | Extra round trips; TC-OTHER-03 accepted but costly here | Single label, `ValuePropositionBulkSaveData` (exists in Core) |
| MINOR | Narrative autosaves only every 50 changes (`ChangeCount = 50`) and on navigation | Loss of text on tab close | Save on blur / debounce |
| MINOR | Hard-coded text: copyright 2026, address, disclaimers, "5-10 minutes", report wording in 11 screens and blocks | Maintenance (TC: texts are literals everywhere in the family) | Resources / site property for the year and disclaimer |
| MINOR | Module name `UseCaseValueProposition` and theme `GenesysWeb_TH` do not follow `CVP_*` / `GenesysSpark_TH` of the family; `LastURL` client variable, `TestChartStructure`, `WorkforceDesign` and `ModelingNew` look like leftovers *(unverified)* | TC-MOD-01 | Rename at next major change; remove dead items |
| MINOR | Desktop-only check (`IsPhone() or IsTablet()`) copied to every screen; mobile users cannot open the shared customer links | UX | Responsive customer screens (`ConfigurationView`, `AnalysisInputs`) |
| INFO | The Welcome screen tolerates any `ExerciseType` id in the URL; the type must be active in the Core `GetExerciseTypeById` for the intro but `ValueAnalysisSetup` does not check `Is_Active` *(unverified)* | | Validate the type |

## 11. Open questions
1. Who owns the **Anonymous** customer links (`ConfigurationView`, `AnalysisInputs`) and is the `IsAdmin` parameter used by an internal link today?
2. Which exercise types (ids and names) point their `AppURL` to this module, and which use AppDriver "1"? (the data is in `ExerciseType` / `ExerciseParameter`; Dev read only).
3. Confirm the discounting convention (first-year factor, later years) with the Value COE.
4. Is the Snowflake / GenAssist callback endpoint the same for every type, and what does it return?
5. Should the module be renamed to `CVP_...` and moved to the portal theme?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Session-key apps | Key (16 chars) + `SessionId` as screen inputs; state in `ExerciseData` labels via `ValuePropositionLoad/SaveData` | all wizard screens | 8/11 screens | Matches TC-OTHER-03 |
| Wizard navigation | `WizardNavigatorNavigate(Target)` saves, logs `ExerciseActivityLogNavigation`, then `NavigateToURL(GetOwnerURLPath() + Target)` | Narrative, Configuration, Calculations, Summary | 4/4 | New |
| Save-popup protocol | `ValuePropositionPopUp(Type)` with "C", "E", "S" and logging of OPEN / SAVE / CANCEL, `SessionData` flags | Welcome, Narrative, Configuration, Calculations, Summary, AnalysisInputs | 6 screens | New |
| PDF twin blocks | `<Block>PDF` for each printed block, report sections switched by `ReportConfigurationStructure` | `ChartComparisonPDF`, `ROISchedulePDF`, `SummaryCalculatorsBy*PDF` | 14 twins | Matches TC-UI-03 |
| Popups | `IsPopupOn_<X>` Boolean and `Popup<X>Toggle` screen action | `PopupKnowledgeHub`, `PopupLoadingToggle`, `PopupAutomationMessageToggle` | 3+ per screen | Matches TC-UI-03 |
| Static entities | Id, Label, Order, Is_Active (+ Duration / MonthlyValue) | the 7 private entities | 7/7 | Matches TC-ENT-03 |
| Exception flow | `Common` flow `OnException` global handler | `Common` | 1/1 | Matches TC-SEC-01 |
| Module naming | `UseCaseValueProposition` (no `CVP_` prefix, not a suffix module) | | 1/1 | Contradicts TC-MOD-01 |
| Query in loop | Aggregates inside `for each` | `GetCalculatorsToSave`, `GetCategorySubCategoryMeasures` | 2 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| AppDriver | Exercise-type parameter `AppValueDriver`; "1" means use-case driven (no Narrative step) | `SessionControl.AppDriver`, `Welcome.DetermineNextScreen` |
| Hurdle rate | Required rate of return used as discount rate | Summary tooltip |
| NPV / NPC | Present value of benefits / present cost of the investment | `CalculatePresentValue`, `CalculatePresentCost` |
| ROI, Payback, Break-even | `(NPV - NPC) / NPC`, months to recover the investment, months to cover the professional-services year-1 cost | Summary |
| Cost of Delay | Value lost when the project starts later | `CostOfDelayDuration` |
| Time to realize | Months until a calculator starts to produce value | `RealizationTimes` |
| Confidence level | Exploratory, Indicative, Substantiated, Validated per measure | `DetermineCalculatorMeasureConfidenceLabel` |
| Automated session | `ExerciseStatus.Automated`: session created by the automation pipeline; has the "Update EOP" callback | `Configuration`, `Summary` |
| EOP | Label of the button that pushes the latest analysis to GenAssist (expansion not stated in the module) | `Summary` |
| Data form | Customer-facing page `AnalysisInputs` to confirm the measure values | `DataFormStatus` |
