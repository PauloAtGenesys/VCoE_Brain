# Fair Use Bill Projection

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`FairUseBillProjection`, Reactive), last modified 2026-09-16. Core data: [cvp-core-fair-use.md](cvp-core-fair-use.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Multi-step calculator that projects the monthly (and seasonal) fair-use overage bill of a customer from its voice/digital operation figures: converts calls, IVR, AHT, recording and API usage into demand per metered resource, subtracts the licence allotments and prices the excess per currency; saves to a session / Salesforce opportunity and prints a PDF.

## 1. Purpose
Answers "given how this customer operates, will it exceed the fair-use allotments and what will the overage cost?". Complements [fair-use-allocations.md](fair-use-allocations.md) (what is included) with usage-based demand. Output is a customer-facing PDF analysis (`GenesysFairUseOperationAnalysis.PDF`).

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| FairUseBillProjection | Reactive web (CrossDevice) | End-User | 7 screens, 15 blocks, 7 server actions, 3 client actions, 4 structures, 3 UI flows, site property `ExerciseType`; no entities |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| CustomerOperation | Inputs: inbound/outbound calls per month, % handled by IVR, IVR containment rate, AHT per call type, % recorded, retention months for call and screen recordings, API usage, transcription % |
| CustomerResourceNeeds | Derived minutes and counts: IVR minutes, agent minutes, outbound minutes, inbound minutes, API calls, voice-transcription minutes |
| LicenseConfiguration | Level, type, number of licences, Communicate endpoints, currency |
| AnalysisSummary | Per resource: monthly demand, GCX allocations, Communicate allocations, overage units, balance (overage x price) |
| Seasonality | Month-by-month demand/allotment/cost (Jan-Dec) when the customer's load varies (`MonthlyAnalysis`, `MonthlyLicenses`) |

### Business rules found in logic
1. IVR minutes = calls x %IVR x (containment x contained-AHT + (1-containment) x AHT-before-transfer) / 60 (`Calculate`).
2. Agent minutes = calls x (1-%IVR) x bypass-AHT + calls x %IVR x (1-containment) x agent-AHT-from-IVR, / 60.
3. API calls = AppFoundry API usage x calls x %IVR x containment (older, commented variants with decision-making data dips remain in the logic).
4. Voice-transcription minutes = (transfer + bypass agent minutes) x inbound transcription % + outbound minutes x outbound transcription %.
5. Storage demand uses a constant **0.00000237 GB per second of call** x % recorded x retention months, with holds capped at 12 months (`CalculateStorageDemand`).
6. Overage units per resource = max(0, demand - (GCX + Communicate allocations)); balance = units x overage price of the chosen availability zone (`CalculateAndLoadOverages`).
7. Seasonality sums months per resource and re-prices each month.
8. A session must be saved before the next step ("These selections must be saved before they can be used for pruposes of projecting a bill").
9. Completion sets the session status `Completed` (`ValuePropositionUpdateSessionStatus`).

## 4. Roles and authorisation
| Screen | Roles |
|---|---|
| CustomerOperation (default, public) | Registered |
| AnalysisSummary | Registered |
| Screen1, Screen2, Mobile | Registered (scaffold stubs) |
| AnalysisAsset(Key), AssetProducer(Key) | Anonymous, Registered |
No custom roles. `CustomerOperation` accepts `ShouldImport` + `ImportKey` to **import the licence configuration of a [Fair Use Allocations](fair-use-allocations.md) session**: `ImportAllocationAnalysis(ImportKey)` finds the session by key and loads its "License Configuration" JSON without an ownership check *(an unguessable 16-character key is the only protection; unverified)*.

## 5. How it works
### Screens and flows
```mermaid
flowchart LR
  I[Import key from Allocations] --> C
  S[New session / Key] --> C[CustomerOperation wizard: operation, resource needs, license config]
  C -->|Next, saved| A[AnalysisSummary: demand vs allotment, overages, seasonality, charts]
  A -->|Download| P[AssetProducer] --> AA[AnalysisAsset PDF]
  A -->|Save to opportunity / Clone| C
```
| Screen | What the user does |
|---|---|
| CustomerOperation | Wizard steps (WizardItemOnClick): enters operation figures, sees derived resource needs and license configuration; pop-ups with explanation per cost (`CostPopUps`), video education; save to a Salesforce opportunity (`ValuePropositionAttachSalesforceOpportunity`) or session profile |
| AnalysisSummary | Totals and per-resource accordions (`DetailAPIOnDemand`, `DetailBasicRoutingIVR`, `DetailBYOC`, `DetailDataStorage`, `DetailVoiceTranscription`), seasonality blocks (`SeasonalityAnalysis`, `...Block*`, `SeasonalityChart` with OutSystems Charts, `SeasonalityCost`, `SeasonalityOverage`), currency switch, restart, clone, PDF download; on download it also calls `CVP_ValueProposition_CW.SendExerciseSessionPDF` (sends the PDF to the user, *inferred from the name*) |
| AssetProducer / AnalysisAsset | PDF flow (see [cvp-service-pdf.md](cvp-service-pdf.md)) |

### Core and platform calls
| Producer | Elements |
|---|---|
| CVP_FairUse_CS | `AvailabilityZones`, `Overages`, allocations, structures `AnalysisBaseStructure`, `AnalysisSummary`, `CustomerOperation`, `CustomerResourceNeeds`, `ComparativeRecord`, `ComparativeOverages` |
| CVP_ValueProposition_BL | `ValuePropositionCreateSession`, `...RenameSession`, `...AttachSalesforceOpportunity`, `...GetSalesforceOpportunity`, `...LoadData`, `...SaveData`, `...UpdateSessionStatus` |
| CVP_ValueProposition_CW | `ValuePropositionProfile`, `ValuePropositonSave`, `SendExerciseSessionPDF` |
| CVP_Salesforce_CS, CVP_System_CS | Account, Opportunity, Person, Partner, Competitor; Country, Region, OperationSize, LevelOfLicensing, TypeOfLicensing |
| PDFGenerationService, UltimatePDF, InputMaskReact, OutSystemsCharts, GenesysGlobalWeb_TH/_LIB, OutSystemsUI, Users | PDF, masks, charts, theme, login |

- Session JSON labels saved: "Customer Operations", "Customer Resource Needs", "License Configuration", "Analysis Summary", "Seasonality BasicRoutingIVR / BYOCCloud / DataStorage / APIOnDemand / VoiceTranscription / GCXLicense / CommunicateLicense / Summary / Overage Costs" (TC-OTHER-03).
- Site Property: `ExerciseType`. External systems: none direct. Data created: Value Proposition session and `ExerciseData` rows via Core BL.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_FairUse_CS, CVP_Salesforce_CS, CVP_System_CS, CVP_ValueProposition_BL/_CS/_CW | above |
| Consumes | PDFGenerationService, UltimatePDF, InputMaskReact, OutSystemsCharts, theme | utilities |
| Consumed by | none | |

## 6. Data owned
None (structures only: `CostPopUps`, `MonthlyAnalysis`, `MonthlyLicenses`, `VideoAccordion`).

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | CustomerOperation / AnalysisSummary screen actions | All business formulas (demand, storage, overage, seasonality; 110 KB and 140 KB screen definitions) sit in End-User screens (§1: no reusable business logic in End-User; also duplicated in `AnalysisAsset`, 108 KB). | Extract a `CVP_FairUse_BL` with `CalculateResourceNeeds`, `CalculateOverages`, `CalculateSeasonality`; call from screen and Asset. |
| MAJOR | formulas | Constants and thresholds in the logic (0.00000237 GB/s, 12-month cap, unit divisors) and commented-out older formulas. | Settings / static entity; remove dead comments. |
| MAJOR | `ImportAllocationAnalysis`, Asset screens | Anonymous Asset screens and an import by key with no ownership check (IDOR depends on key secrecy, §6). | Verify key entropy, add `GetUserId` ownership or expire keys. |
| MINOR | `SeasonalityBlock*` | 12-month structures `Jan..Dec` and per-month copy/paste of formulas (months x 8 resources). | Use a list of months. |
| MINOR | scaffold | `Screen1`, `Screen2`, `Mobile` unused stubs; message typo "pruposes". | Delete / fix. |
| MINOR | queries | `GetAllocationRecords` etc. Max 50 on reference data (9 resources). | Acceptable; document. |

## 8. Open questions
1. Is the 0.00000237 GB/s figure (GB of recording per second of call) validated by Genesys pricing owners?
2. Same owner for the three Fair Use apps and the Core data?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Structures | Per-resource record named by resource (`APIOnDemand`, `BasicRoutingIVR`, `BYOCCloud`, `DataStorage`, `VoiceTranscription`, `BYOSMS`, `JourneyManagement`, `AIExperience`) repeated as attribute set in many structures | ComparativeRecord, MonthlyAnalysis | 4/4 structures | New |
| Detail blocks | `Detail<Resource>` blocks with `isPDF` input and `PopUp` event: UI twin for PDF | DetailBYOC, SeasonalityBlockDemand | 8/8 | Matches TC-UI-03 (variant: boolean `isPDF` instead of `<Block>PDF` twin) |
| Session | Wizard `WizardItemOnClick(StepNumber)` and save-before-next | CustomerOperation | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Overage | Units used above the fair-use allotment, billed per unit | AnalysisSummary |
| Seasonality | Monthly variation of demand over a year | SeasonalityAnalysis |
| AHT | Average handle time (seconds) | CustomerOperation structure |
| IVR containment | Share of IVR calls fully handled without an agent | Calculate |
