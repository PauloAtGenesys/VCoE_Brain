# Data Extraction Tool

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`FY26DataExtractor`, Reactive), last modified 2026-09-16. Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** One-screen tool that exports to Excel the voice and digital calculator results (salary, AHT, AHT impact, containment-rate impact, subtotals and totals per scenario) of all saved benefit-analysis sessions for the FY26 reporting.

## 1. Purpose
Finance / Value Engineering reporting: for each Value Proposition session that has a benefit analysis it produces one Excel row with account, opportunity, vertical, region, currency and the averaged **voice** and **digital** results for the chosen benefit level (Conservative / Likely / Optimistic). Named FY26 because the layout was built for the FY26 report.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| FY26DataExtractor | Reactive web (CrossDevice) | End-User | 1 screen, 3 server actions (`ExtractFY26Data`, `SetVoiceValues`, `SetDigitalValues`), 3 structures (`FY26Structure`, `SessionControl`, `VoiceResultsStructure`), no entities, no roles |

## 3. Business concepts / rules
| Concept | Meaning |
|---|---|
| Session control | JSON saved by the calculators in `ExerciseData` (`SessionControl`: BenefitAnalysisId, BenefitLevel, hurdle rate, schedule/implementation duration, app category...) |
| Voice / digital results | Per calculator whose performance metrics belong to channel "Inbound Voice" or "Inbound Digital" |

Rules (`ExtractFY26Data`, `SetVoiceValues`, `SetDigitalValues`):
1. Loop every exercise session (`GetExerciseSessions`); deserialize its `SessionControl` JSON; skip sessions without `BenefitAnalysisId`.
2. For each calculator performance metric of the analysis: channel name **"Inbound Voice"** -> `SetVoiceValues`; **"Inbound Digital"** -> `SetDigitalValues` (string match on the channel name).
3. Each helper finds `Salary` and `AHT` among the analysis measures and the AHT-impact, containment and interactions-per-agent values of the calculator reconciliation/impact records (nine `Switch` cases and several `ListFilter` calls); AHT impact = impact value x interactions per agent for the benefit level.
4. Results of several calculators are summed and then **averaged** by the number of valid calculators (`Round(..., 2)`).
5. Output file = `RecordListToExcel` of `FY26Structure` rows.

## 4. Roles and authorisation
`FY26DataExtractionHomepage`: role Registered only. No custom role; the export contains accounts, opportunity ids and customer volumes of **all** users' sessions (no ownership filter seen in the aggregate header; unverified).

## 5. How it works
- Screen `FY26DataExtractionHomepage` (one screen): session list (`GetExerciseSessions` with status, Salesforce profile, account, region, vertical) and a **Download Excel** button -> `ExtractFY26Data` -> file.
- Producers: `CVP_BenefitAnalysis_CS` (analysis, measures, calculator rec-and-impact), `CVP_VF_Calculator_CS`, `CVP_VF_Channel_CS`, `CVP_VF_Journey_CS`, `CVP_VF_Measure_CS`, `CVP_VF_Relationships_CS`, `CVP_ValueProposition_CS`, `CVP_Salesforce_CS`, `CVP_System_CS`, `GenesysGlobalWeb_TH`, `Users`.
- Site Properties: platform only. External systems: none. Data created: none (read-only export).

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_BenefitAnalysis_CS ([benefit analysis](cvp-core-benefit-analysis.md)) | BenefitAnalysis, Measure, Calculator rec-and-imp |
| Consumes | CVP_VF_* ([value framework](cvp-core-value-framework.md)) | calculators, channels, measures |
| Consumes | CVP_ValueProposition_CS, CVP_Salesforce_CS, CVP_System_CS | sessions, accounts, region |
| Consumed by | none | |

## 6. Data owned
None.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | `ExtractFY26Data` | N+1: for every session it runs `GetExerciseDataByExerciseSessionId`, `GetCurrencyTypeById`, `GetBenefitAnalysiById`, `GetCalculatorPerformanceMetrics` and, per calculator, `SetVoiceValues` / `SetDigitalValues` (each with 2-4 aggregates and ~15 `ListFilter`) (§4/§8). Time grows with the number of sessions; no paging or chunk, one web request. | Bulk aggregate per analysis set, or run as a timer writing a file; add a date filter. |
| MAJOR | authorisation (§6) | Any registered user downloads data of all customers' sessions. | Role `FY26Reporter` checked server-side. |
| MINOR | `SetVoiceValues` / `SetDigitalValues` | Large copy-pasted switch of nine cases identifying the calculator by `Switch` over names; a new calculator breaks silently (`IsValid = False`). | Data-driven mapping (calculator -> measure tags). |
| MINOR | literals | Channel names "Inbound Voice" / "Inbound Digital" as text (§2). | Static entity / Id. |
| MINOR | naming | `GetBenefitAnalysiById` typo (matches the legacy `BenefitAnalysiId` FK spelling noted in TC-ENT-07). | Keep consistent. |
| INFO | lifecycle | FY-specific tool: delete after the reporting year. | |

## 8. Open questions
1. Is the tool still needed for FY27, and who owns the output layout?
2. Is averaging over calculators the intended aggregation, or should it sum?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Naming | Fiscal-year-specific tool modules named `FY<yy>DataExtractor` | FY26DataExtractor | 1/1 | New |
| Session data | Reading calculators' state from `ExerciseData` JSON labels (`SessionControl`) | FY26DataExtractor | 1/1 | Matches TC-OTHER-03 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| FY26 | Genesys fiscal year 2026 (reporting layout of the export) | FY26Structure |
| Benefit level | Conservative / Likely / Optimistic scenario | SessionControl.Analysis_BenefitLevel |
| AHT impact | Reduction in average handle time x interactions per agent | SetVoiceValues |
