# CVP Core Calculator Runner

Source: Dev (gcsi-dev) export in `oml-data/dev-modules/CVP Core Calculator Runner`, read only with `oml` 2.6.0 (inspect, describe, query, map), 2026-12-07, os-architect (Wave 2b, full depth). 2 modules, both loaded: `CVP_CalculatorRunner_BL` (Service) and `CVP_BenefitsAnalysis_CW` (Reactive, client actions only). Neither owns entities. Statements marked *(inferred)* or *(unverified)* were not read directly. Related: [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md), [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (end-to-end flow in section 6), [cvp-core-calculator-builder.md](cvp-core-calculator-builder.md), [cvp-core-value-framework.md](cvp-core-value-framework.md).

**Function (landscape row):** Calculation engine of the Benefit Analysis: evaluates the formulas of the selected calculators for the Conservative / Likely / Optimistic scenarios, stores results and annual totals in the analysis, and rebuilds the KPI reconciliation; plus the browser-side twin used for live previews.

## 1. Purpose
`CVP_CalculatorRunner_BL` turns the inputs of a **Benefit Analysis** (measure values and impact values, see [../01-data-model/CVP_BenefitAnalysis_CS.md](../01-data-model/CVP_BenefitAnalysis_CS.md)) into numbers by evaluating the **calculation steps** (formulas) that the Value Framework defines for each **calculator** ([../01-data-model/CVP_VF_Calculator_CS.md](../01-data-model/CVP_VF_Calculator_CS.md)). `CVP_BenefitsAnalysis_CW` contains the same maths as client actions so that the end-user apps can show results while the user types, and the shared number formatter. Calculators are *authored* in the Calculator Builder, *stored* in the Value Framework, *instantiated* per analysis in Benefit Analysis and *run* here.

## 2. Modules
| Module | Layer (by suffix) | Owns | Purpose | Last modified in export |
|---|---|---|---|---|
| CVP_CalculatorRunner_BL | Core (`_BL`) | 1 private structure, 4 server actions, 2 service actions, 1 exception, 1 Advanced SQL | Server calculation: `RecalculateAll`, `CalculateCurrent`, `CalculateResult`, `SimpleCalculation`, `GetTags`, KPI reconciliation | 2026-12-07 21:38 UTC (catalog shows 2026-12-04, Paulo Resende: the file in Dev is newer than the last catalogued publish) |
| CVP_BenefitsAnalysis_CW | Core widgets (`_CW`), Reactive, no screens or blocks | 4 client actions, 1 private structure | Client `CalculateResult`, `SimpleCalculation`, `CalculateNetPresentValue`, `FormatNumberDetails` (function) | 2026-03-07 |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Calculation step | A named formula of a calculator. Types: Reconciliation (initial KPI), Impact (the change), Output (the result, tag `OUT.$`) | VF Calculator_CS, TypeOfCalculation |
| Tag | Identifier used inside formulas in brackets: `[IN.n]` input measure, `[TR.n]` transformation, `[REC.n]`, `[IMP.n]`, `[OUT.$]`. Brackets and dots are stripped before evaluation | SimpleCalculation, Builder BL (`IMP.` + next tag) |
| Scenario (TransformationValueType) | Conservative, Likely, Optimistic: the same calculator is run three times, the transformation (impact) value switching per scenario | RecalculateAll |
| KPI reconciliation | Per KPI of the analysis: initial value, improvement, result and % difference (benefit level Likely) | BenefitAnalysisKPIReconciliation_Calculate |
| Voice-only / Digital-only | Filters the calculators of the analysis by engagement channel type (voice-only: channel type is not Digital; digital-only: channel type is not Voice) | RecalculateAll parameters |

## 4. Business rules found in logic
1. **RecalculateAll(BenefitAnalysisId, IsVoiceOnly = False, IsDigitalOnly = False)** (Service Action, public): selects the *active* calculators of the analysis (`BenefitAnalysisCalculator.IsActive`), optionally filtered by channel (IsVoiceOnly: excludes calculators whose channel type is Digital; IsDigitalOnly: excludes channel type Voice; calculators without a channel are probably dropped by the `<>` comparison, unverified). Then for each calculator: loads its measure values (`BenefitAnalysisMeasure`, active calculator measures), its transformations (`BenefitAnalysisCalculatorTransformation`), its KPI mapping (`CalculatorPerformanceMetric`: which step is the reconciliation / impact / result expression) and its active steps ordered by type and tag.
2. For **each active scenario** (`TransformationValueType.Is_Active`, in `Order`): builds the input list = measures (current value) + transformations (the scenario value, Round 1 decimal), de-duplicates, and calls `CalculateResult`. The result of the Output step is stored **x 12** in the transformation total of that scenario (monthly figure annualised, hard-coded).
3. After all scenarios: `BenefitAnalysisCalcTransf_ValuesAndTotalsUpdate` (Benefit Analysis CS) writes values and totals per transformation, then the loop moves to the next calculator. At the end `BenefitAnalysisKPIReconciliation_Calculate` runs.
4. **CalculateResult** (server action, private): seeds `Results` with the inputs; for every step extracts the tags in `[...]` (`GetTags`), picks the matching earlier results/inputs, calls `SimpleCalculation`; for Reconciliation and Impact steps writes the value through `BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate` (per scenario column); when the step is the KPI's impact / result / reconciliation expression writes it also to `CalculatorKPIReconciliationUpdateValues` (VF Relationships_CS); returns the value of the `OUT.$` step.
5. **SimpleCalculation**: strips brackets, removes the dot of prefixes (`IN.` -> `IN`), creates a `Formula` instance (Forge component `Formula`), sets each variable (input values with number format Percentage divided by 100) and evaluates as Decimal. Result carries tag, name, calculator, number format and precision. A `DivisionByZeroException` sets `HasError` + message; **any other exception only shows a Feedback message and returns without setting HasError**.
6. **CalculateCurrent(BenefitAnalysisId, CalculatorStructure)** (Service Action): same maths for one calculator using the structure passed by the UI (not read from the database); unused in the map (`unusedPublic`).
7. **BenefitAnalysisKPIReconciliation_Calculate** (Advanced SQL `GetKPIReconciliationValues`, params `@BenefitAnalysisId`, `@IncreaseDirectionId`): per KPI, InitialValue = most frequent initial value among the calculators that contribute (tie: lowest calculator id; for calculated KPIs the reconciliation expression value, else the analysis measure value); ImprovementValue = sum of (Result - Initial) for Increase KPIs and (Initial - Result) otherwise; ResultValue = Initial +/- Improvement; PercentageDifference = Round(Improvement / Initial x 100, 2), equal to Improvement when Initial = 0; only active calculators and active attachments; the SQL mirrors the KPIReconciliationDetails block of UseCaseValueProposition but without the capability join (that block double-counts a calculator linked to two capabilities, as the SQL comment says). The module upserts the result into `BenefitAnalysisKPIReconciliation` and deletes rows of KPIs no longer in the analysis (`Is_Active = 0` marker in the SQL).
8. **Client twins** (CW): `CalculateResult` / `SimpleCalculation` repeat the tag extraction (JavaScript) and calculation in the browser; `CalculateNetPresentValue(NetCashFlow, HurdleRate, ScheduleDuration)` = `Round(NetCashFlow / (1 + HurdleRate/100/12)^(ScheduleDuration x 12), 2)` (one lump discounted monthly); `FormatNumberDetails(Number, FormatId, Precision, CurrencySymbol)` formats Integer / Decimal / Currency / Percentage (`/100`) with "." decimal and "," thousands (not locale aware).

## 5. Public surface and consumers
| Element | Consumers (map) |
|---|---|
| `RecalculateAll` (Service Action) | UseCaseValueProposition (Calculations screen, load and popups), ai_value_calculator (SeeResults, UpdateStep4AndNavigate, desktop and mobile), `CVP_Automation_AnalysisBenefits_BL.BenefitAnalysis_Session_Execute` (EOP and RV pipelines): 8 call sites |
| `CalculateCurrent` | none |
| `SimpleCalculation`, `GetTags` (server) | internal |
| CW `FormatNumberDetails` | ai_value_calculator, CVP_Benchmarks, UseCaseValueProposition (6 call sites) |
| CW `CalculateResult` | UseCaseValueProposition, WebLeadGenerationCapabilityUseCase |
| CW `CalculateNetPresentValue` | WebLeadGenerationCapabilityUseCase (1 call) |

Note `CVP_Automation_AnalysisBenefits_BL` also has its own NPV and delayed-NPV calculations (see `projects/cvp-core-automation/docs/00-recon.md`), so the NPV formula lives in at least three places (server Automation, client CW, and UI apps).

## 6. Producers consumed (dependencies)
| Producer | Used for |
|---|---|
| CVP_BenefitAnalysis_CS | read/write analysis entities; actions `BenefitAnalysisCalcTransf_ValuesAndTotalsUpdate`, `BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate`; structures `CalculatorStructure`, `Input`, `MeasureStructure`, `TransformationStructure`, `ResultsStructure`, `TotalsPerYear` |
| CVP_VF_Calculator_CS, _Measure_CS, _Transformation_CS, _Channel_CS, _ExperienceJourney_CS (name in the reference; module in VF is `CVP_VF_Journey_CS`, inferred same key), _BusinessPerformance_CS | calculators, steps, measures, transformations (+ value types, confidence levels), engagement channel types, KPIs and impact direction |
| CVP_VF_Relationships_CS | `CalculatorMeasure`, `CalculatorPerformanceMetric`, `CalculatorKPIReconciliation`, `BenefitAnalysisKPIReconciliation` and their writers (`CalculatorKPIReconciliationUpdateValues`, `BenefitAnalysisKPIReconciliation_CreateOrUpdate/_Delete`) |
| CVP_System_CS | NumberFormat, NumberPrecision |
| Formula (Forge), Text (platform), RichWidgets | expression engine, String_Split, Feedback_Message |
Referrers: only the apps listed above call the runner; the runner is not referenced by VF, Benefit Analysis or Value Proposition modules.

## 7. Integrations, timers, settings, roles
No REST/SOAP, no timers, no site properties (system ones only), no secrets, no e-mails. **No roles and no server-side authorisation**: `RecalculateAll` is a public Service Action that accepts any `BenefitAnalysisId` and rewrites that analysis' results.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | `RecalculateAll` / `CalculateCurrent` are public Service Actions with no authentication check and no ownership check on `BenefitAnalysisId` | §6 IDOR and server-side authorisation: any caller can recompute and overwrite any analysis (Service Actions are REST, reachable by other apps) | Check the analysis belongs to the caller's session or role; keep Service Actions only where cross-app is needed |
| MAJOR | Heavy N+1 pattern: per calculator 4 queries, then per scenario x per step: a `RecAndImp` lookup + upsert and a `CalculatorKPIReconciliationUpdateValues` lookup + update; plus per-transformation updates | §4 no queries/writes in loops; cost grows with calculators x 3 scenarios x steps, in one request/transaction | Bulk-load steps/results, compute in memory, write once per analysis |
| MAJOR | Exceptions other than `DivisionByZeroException` are swallowed in `SimpleCalculation` (only a Feedback message, `HasError` stays False) and `RichWidgets.Feedback_Message` is a UI widget called from a Service module (no effect) | §5 never swallow exceptions silently; wrong or empty results look successful | Set HasError/ErrorMessage for all exceptions and log |
| MAJOR | The same calculation logic exists twice (server `CalculateResult`/`SimpleCalculation`, client `CalculateResult`/`SimpleCalculation`) with different tag extraction (`Text.String_Split` vs JavaScript) and NPV in three modules | Divergent results between preview and stored values | One server action as the source of truth; client only formats |
| MAJOR | Single transaction for the whole analysis with `RecalculateAll` also called from the automation pipelines | Timeout / lock risk on analyses with many calculators *(inferred)* | Chunk per calculator or run via timer for batch |
| MINOR | Hard-coded business constants: x 12 annualisation, Round 1 decimal on transformation inputs, benefit level Likely for KPI reconciliation, "." and "," in `FormatNumberDetails` | §2 no literals for business values | Site properties or static entities |
| MINOR | Reference names stale: `CVP_VF_ExperienceJourney_CS` (inferred rename of `CVP_VF_Journey_CS`) | outdated producer name | Refresh references |
| MINOR | `CalculateCurrent`, `GetTags` public but unused outside; public actions without descriptions (only `BenefitAnalysisKPIReconciliation_Calculate` is documented) | §2 descriptions on public elements | Describe or make private |
| INFO | Module changed in Dev on 2026-12-07 after the last catalogued publish (2026-12-04) | KPI reconciliation SQL possibly not yet published | Confirm before relying on the document |

## 9. Open questions
1. Why is the KPI reconciliation fixed to the Likely level and what is shown for the other two scenarios?
2. Is `CalculateCurrent` an older preview path replaced by the client actions?
3. Which of the three NPV implementations is authoritative (CW client, Automation, UI apps)?
4. Is the x 12 annualisation valid for every calculator (are all impacts monthly)?
5. Is the Forge `Formula` component licensed / maintained, and what is its expression security (user-authored formulas are evaluated server side)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_BL` for server logic; `CVP_BenefitsAnalysis_CW` for client widgets | CVP_CalculatorRunner_BL, CVP_BenefitsAnalysis_CW | 2/2 | Matches TC-MOD-01 |
| Orchestration action naming | Public Service Action named by the verb on the aggregate: `RecalculateAll`, `CalculateCurrent` (no `<Entity>_<Verb>`) | CVP_CalculatorRunner_BL | 2/2 | Differs from TC-ACT-07 (`<Analysis>_<Verb>`) |
| Shared tag syntax | Formula tags `IN.`, `TR.`, `REC.`, `IMP.`, `OUT.$` in square brackets | SimpleCalculation, CalculatorBuilder_BL.ImpactCreate | 4 prefixes seen | New |
| Scenario triplet | Switch on `TransformationValueType` writing Optimistic / Likely / Conservative column | CalculateResult, BenefitAnalysisCalculatorRecAndImp_CreateOrUpdate | 3/3 | Matches TC-ENT-07 |
| Documentation in Advanced SQL | Header comment block with purpose, parameters and deviation notes | BenefitAnalysisKPIReconciliation_Calculate | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Recalculate | Re-run of all formulas of an analysis for the three scenarios | RecalculateAll |
| Output step (`OUT.$`) | The calculation step whose value is the calculator result | CalculateResult |
| Reconciliation / Impact expression | Steps that give the initial KPI value and the KPI change, mapped to a KPI by `CalculatorPerformanceMetric` | CalculateResult |
| Annualisation | Result x 12 stored as total per scenario | RecalculateAll |
| Voice-only / digital-only run | Recalculation restricted to non-digital or digital calculators | RecalculateAll |
