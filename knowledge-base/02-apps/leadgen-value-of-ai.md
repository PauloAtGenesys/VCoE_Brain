# Leadgen Value of AI

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `ai_value_calculator` v11.55.90 (Reactive, 9.8 MB, last modified 2026-10-07). Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Public lead-generation Value-of-AI calculator: a 7-step wizard (desktop and mobile variants) where a visitor sizes their operation, selects AI use cases, sees the ROI, leaves contact data and receives a report.

## 1. Purpose
Marketing calculator that estimates the return of applying Genesys AI to voice and digital contact-centre operations. The visitor goes through seven steps (`AppStep` static: Step1..Step7), supplying team sizes, interaction volumes, handle times, salaries, containment and abandon rates; the app turns them into **Benefit Analysis** calculators (Core) and displays totals, subtotals, present value, payback and a benefit chart (`ChartBenefit`, `CalculatePresentValue`, `CalculateFullyLoadedSalary`, `CalculateVolumeOfInteractions`). A package selection (`LoadPackageDetails`, from Core `CVP_ConnectedInsights_CS` packages) and report configuration (`LoadReportConfiguration`) shape the PDF. Lead data and UTM go to Core Lead.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| ai_value_calculator | Reactive web app | End-User | 8 screens, 38 blocks, 12 server actions, 10 client actions, 27 structures, 1 static entity (`AppStep`), 30 site properties |

## 3. Screens and flow
| Screen (flow) | Roles | What the user does |
|---|---|---|
| Homepage (MainFlow) | Anonymous + Registered | Hosts the wizard (`InitialSetup`, `NavigateToNextSection`, `RemoveUnusedCalculators`, `SeeResults`); blocks FirstStep..SeventhStep + slide layouts |
| HomepageMobile, Temporary_Landing_Mobile (MobileFlow) | Anonymous + Registered | Phone variants (`...StepBlockMobile`) |
| Asset (Assets) | Anonymous + Registered | Result page (`GetInputs`, `GetValueDriverCategories2`, `CalculateAfterYearsTotal`) |
| AssetProducer, AssetProducerMobile (Assets) | Anonymous + Registered | PDF producer by session key (`GetLeadSessionsByKey`, `GetLeadLocaleByKey`) |
| Login, InvalidPermissions (Common) | Anonymous + Registered | Platform login |

```mermaid
flowchart LR
  S1[Step1 Start analysis] --> S2[Step2 team size / allocation] --> S3[Step3 operational purpose] --> S4[Step4 totals] --> S5[Step5 totals] --> S6[Step6] --> S7[Step7 results + lead form] --> PDF[Asset / AssetProducer PDF]
```
Step names 4 to 7 are *(inferred)* from block names `FourthStepBlock` ... `SixthStepBlock`; step 7 content unverified.

## 4. Server actions (own)
| Action | Inputs -> outputs | Purpose |
|---|---|---|
| SetupAnalysis | ValueAppId, UTMDetails, CampaignId, BenefitAnalysisId -> BenefitAnalysisIdOut, SessionId, ClientSessionControl, LeadSessionId, IsDownloadSynchornous, SessionKey, LeadSessionKey | Creates the lead session, the Value Proposition session and the Benefit Analysis in one call |
| SetupLead | CampaignId, UTMDetails, ValuePropositionBenefitId, ValuePropositionSessionKey -> LeadSessionId, IsDownloadSynchornous | Lead session creation |
| GetInputValues | -> VoiceInputsIds, DigitalInputsIds, InputsList | Resolves the 30 measure Ids from site properties and loads the inputs |
| GetCategorySubCategoryMeasures | BenefitAnalysisId, CalculatorIds -> measures, categories | Input panels |
| DeleteCalculators, ToggleRevenueCalculators | BenefitAnalysisId (, DeleteVoice / IsService) | Removes unused calculators or toggles revenue calculators |
| LoadBusinessDetails, SaveLanguage, RetrieveCampaignIdentifier, PrintPDF | | Support |

## 5. Core calls
| Producer | Elements |
|---|---|
| CVP_BenefitAnalysis_CS | BenefitAnalysis(+Calculator, Transformation, Measure, Source, Status), AnalysisType, CurrencyType, PaybackMethod. [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md) |
| CVP_CalculatorRunner_BL | `RecalculateAll`. [cvp-core-calculator-runner.md](cvp-core-calculator-runner.md) |
| CVP_Benchmark_BL / _CS | `GetBusinessImpactLevelsForTransformation`, TypeOfWorkforce, WorkforceSalary. [cvp-core-benchmark.md](cvp-core-benchmark.md) |
| CVP_VF_* (Calculator, BusinessPerformance, BusinessUseCase, Capability, Channel, FunctionalUseCase, ImpactStrategy, Measure, Relationships, ExperienceJourney, Transformation ...) | Master data. [cvp-core-value-framework.md](cvp-core-value-framework.md) |
| CVP_LeadCapture_BL / _CW, CVP_LeadManagement_CS | Session and lead creation, form. [cvp-core-lead.md](cvp-core-lead.md) |
| CVP_ValueProposition_BL / _CS | `CreateSession`, `LoadData`, `SaveData`, `UpdateSessionStatus`. [cvp-core-value-proposition.md](cvp-core-value-proposition.md) |
| CVP_ConnectedInsights_CS, CVP_CustomerStory_CS, CVP_CustomerQuote_CS, CVP_CompetitiveIntel_CS, CVP_EnhancedWire_CS | Packages and content shown in the report. [cvp-core-connected-insights.md](cvp-core-connected-insights.md), [cvp-core-customer-advocacy.md](cvp-core-customer-advocacy.md) |
| CVP_AccessRights_LIB | `IdentifyUserType` ([cvp-access-rights.md](cvp-access-rights.md)) |
| CVP_Salesforce_CS, CVP_System_CS | Account/opportunity, country, vertical, offer, languages. [cvp-core-system.md](cvp-core-system.md) |

No REST / SOAP / timers / SQL; no direct LLM call (the "AI" in the name is the subject, not the technology).

## 6. Site Properties (30)
`CampaignId`, `ValueAppId` (Integer) plus 28 Integer **ids of Core measures** (VoiceSalaryId, DigitalAHTId, VoiceAbandonRateId, WFMAgentSalaryId, WebRevenueId, ... InboundVoiceRevenueId, OutboundVoice*Id, WorkItemCasesId, CaseSalaryId, LeadQualificationSalaryId, *InteractionsId ...). Environment-specific ids of master data stored as settings: they differ between Dev and Prod and must be set at each deploy. `TenantId`, `TenantName`. Theme `GenesysGlobalWeb_TH` (library `GenesysGlobalWeb_LIB`); also `InputMaskReact`, `LocaleToolbox` (Forge, language handling), `CVP_WhyGenesys_CS` (Why Genesys content, see [cvp-core-customer-advocacy.md](cvp-core-customer-advocacy.md)).

## 7. Data created
Through Core: LeadSession / LeadData, ExerciseSession + SessionData, BenefitAnalysis with calculators, measures and transformations (language, `ClientSessionControl`), per visitor.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Side reference between End-User modules: reuses blocks `RangeSliderCustom` and `Slider` from `WebLeadGenerationCapabilityUseCase` (see [leadgen-capability-value.md](leadgen-capability-value.md)) | os-standards §1 rule 2: no side references between End-User modules; a publish of one app can break the other | Move the slider blocks to a Core widget module (`_CW`) or a `_Pat` library and reference that from both |
| MAJOR | References `CVP_VF_ExperienceJourney_CS`, `CVP_VF_Vertical_CS` and the Forge `LocaleToolbox`, none of which exists in the local Dev export (the current Value Framework modules are `CVP_VF_Journey_CS` and `CVP_VF_IndustryTaxonomy_CS`) | Stale or renamed producers, or modules published in Dev but missing from the export *(unverified)* | Check Manage Dependencies in Service Studio, refresh references |
| MAJOR | 30 site properties holding primary keys of Core master data | Fragile across environments; deploy checklist risk | Resolve measures by a stable business code (Core `Measure` code / static entity) |
| MAJOR | Finance maths in client actions (`CalculatePresentValue`, `CalculateFullyLoadedSalary`, ...) and in blocks (`CalculateTotals`, `CalculateBoth`) duplicated between desktop and mobile blocks | Business rules in End-User; two copies | Move to `CVP_CalculatorRunner_BL` / `_BenefitsAnalysis_` Core |
| MAJOR | Desktop and mobile step blocks duplicated (about 26 blocks) | Double maintenance | One responsive block set |
| MINOR | `...LEGACY` blocks (`ThirdStepLEGACY`, `ThirdStepBlockMobileLEGACY`) and 8 PDF layouts still in the module | Dead weight in a 9.8 MB module | Remove |
| MINOR | Structures `SessionControl` and `SessionControl3`, `DummyData` | Leftovers | Remove |
| MAJOR | Public pages creating personal data (lead) | Consent depends on Core form | Verify consent field in `LeadData` |

## 9. Open questions
1. Which step shows the lead form and what triggers the Eloqua transfer (`UpdateLeadTransferStatus` is called from the Core, not here)?
2. Who owns the 28 measure ids when a measure is re-created?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Wizard | Step blocks `<Ordinal>StepBlock` and `<Ordinal>StepBlockMobile`, steps in a static entity `AppStep` | FirstStepBlock ... SixthStepBlock | 12 blocks | New |
| Settings | Master-data ids as Integer site properties named `<Measure>Id` | VoiceSalaryId, DigitalAHTId | 28/30 site properties | New |
| Suffix | `LEGACY` kept as block name suffix for retired UI | ThirdStepLEGACY | 2/38 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value of AI | Calculator for the ROI of AI in the contact centre | App name |
| Fully loaded salary | Agent salary plus overhead used in cost calculations | Client action `CalculateFullyLoadedSalary` |
| Containment rate | Share of interactions solved by self-service | Site properties `*SelfserviceContainmentRateId` |
| Agent utilization | Share of time agents are busy | Site properties `*AgentUtilizationRateId` |
