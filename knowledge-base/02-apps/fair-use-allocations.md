# Fair Use Allocations

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 1 module (`FairUseAllocations`, Reactive), last modified 2026-09-16. Core data: [cvp-core-fair-use.md](cvp-core-fair-use.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Customer-facing calculator that shows what a Genesys Cloud licence mix includes under fair use (monthly allotments per resource for GCX1-GCX4, Communicate and hourly-interacting) and what the overages would cost per currency; can be saved to a Salesforce opportunity and downloaded as PDF.

## 1. Purpose
A seller picks a licence level and type (Named / Concurrent), number of licences, optional add-ons (WEM, Speech and Text Analytics, Agent Copilot, hourly interacting WEM), or a preset template, and a currency. The app multiplies the per-licence allotments from the Core master data by the quantities and shows the totals per resource plus the overage prices, so the customer sees the "free" capacity they get. It is the *allocation* side of fair use; the *bill projection* from usage is [fair-use-bill-projection.md](fair-use-bill-projection.md).

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| FairUseAllocations | Reactive web (CrossDevice) | End-User | 4 screens, 2 own blocks (`AnalysisLinks`, `FairUseAddOn`), 5 server actions, 3 client actions, 3 UI flows, site property `ExerciseType`; no entities |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Licence configuration (`LicenseConfiguration`) | Level (GCX1..4 / Communicate), type (Named / Concurrent), number of licences, additional UC endpoints, hourly-interacting hours, currency |
| Allotment record (`ComparativeRecord`) | Total included amount per resource: APIOnDemand, BasicRoutingIVR, BYOC, DataStorage, VoiceTranscription, BYOSMS, WorkItems, JourneyManagement, AIExperience |
| Overages (`ComparativeOverages`) | Price per unit above the allotment, by availability zone (currency) |
| Template | Preset licence mix from `FairUseTemplates` |

### Business rules found in logic
1. Allotment per resource = Core monthly amount x **NumberOfLicenses** for GCX levels; x **AdditionalUCEndpoints** for the *Communicate* level; x **HourlyInteractingHours** for hourly-interacting rows (`BuildRecord`).
2. Records for the chosen type include rows where the type is "Neither" (apply to both).
3. Communicate allotments are always shown next to the chosen level (separate query `GetCommunciateAllocationRecords`).
4. Add-ons: WEM hourly amount is read from `FairUseHourlyInteractingAddOn` of feature WEM.
5. Choosing a currency (`Dropdown_ZoneOnChange`) sets the currency symbol by **hard-coded availability-zone Id** (1 A$, 2 C$, 3 $, 4 NZ$, 5/7/8 other symbols, 6 R, 9 R$) and loads the overage prices of that zone.
6. Download: if the session is not saved the user gets "These selections must be saved before..." and a profile pop-up; otherwise the screen saves, shows "Your report is being produced...", calls `PDFGenerationService.PDFDownload` on `AllocationAsset?Key=<key>` and downloads.

## 4. Roles and authorisation
| Screen | Roles |
|---|---|
| Allocations(Key, SessionId) | Registered |
| Mobile | Registered (scaffold stub) |
| AllocationAsset(Key) | Anonymous, Registered (print page for the headless browser) |
| AssetProducer(Key) | Anonymous, Registered |
No custom roles. The Asset screens are reachable by anyone who has the session Key.

## 5. How it works
### Screens and flows
```mermaid
flowchart LR
  S["entry link with Key (inferred)"] --> A[Allocations]
  A -->|Save profile| P[Save to Opportunity pop-up]
  A -->|Download PDF| AP[AssetProducer] --> AA[AllocationAsset PDF]
```
| Screen | What the user does |
|---|---|
| Allocations | Choose template, level, type, quantities, add-ons and currency; sees GCX, Communicate, hourly-interacting allotments and overages; saves (JSON in the session); downloads the PDF; `AnalysisLinks` block shows links to related analyses |
| AssetProducer / AllocationAsset | Print flow: producer calls `PDFDownload`; Asset renders the same numbers with `UltimatePDF` (`ScreenToPDF_OnInitialize`, `OnApplicationReady_UltimatePDF`) |

### Core calls
| Producer | Elements |
|---|---|
| CVP_FairUse_CS | `FairUseAllocations`, `FairUseHourlyInteractingAllocation`, `FairUseHourlyInteractingAddOn`, `Overages`, `AvailabilityZones`, `FairUseTemplates`, structures `ComparativeRecord`, `ComparativeOverages`, `FairUseAddOnStruct` |
| CVP_ValueProposition_BL / _CS / _CW | `ValuePropositionCreateSession`, `ValuePropositionLoadData`, `ExerciseActivityLogVisit/Interaction`, `ExerciseActivitySessionCreate/Open/Complete`, `ValuePropositonSave` block and `ValuePropositionProfile` block; session JSON labels (TC-OTHER-03) saved by `SaveAnalysisData` / loaded by `LoadAnalysisData` |
| CVP_Salesforce_CS | Account, Opportunity, Person, Partner, Competitor (profile attach) |
| CVP_System_CS | LevelOfLicensing, TypeOfLicensing, Country, Region, OperationSize, industry/vertical |
| PDFGenerationService, UltimatePDF | PDF |
| InputMaskReact | `MaskNumber` |

- Site Property: `ExerciseType` (ExerciseType Identifier) = the exercise type of this app; `GetSiteExerciseType` returns it.
- Theme: `GenesysGlobalWeb_TH` (`LayoutGlobalWebGrey`, `LayoutTopMenu`, `Login`, `InvalidPermissions`), OutSystems UI.
- External systems: none directly (Salesforce data comes through Core, which fills it from Snowflake).
- Data created: a Value Proposition session (`ExerciseSession`, `ExerciseData` rows) through Core BL; no own tables.

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_FairUse_CS, CVP_Salesforce_CS, CVP_System_CS, CVP_ValueProposition_BL/_CS/_CW | see above |
| Consumes | PDFGenerationService, UltimatePDF, InputMaskReact, GenesysGlobalWeb_TH/_LIB, OutSystemsUI, Users | utilities |
| Consumed by | none | end-user app |

## 6. Data owned
None.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR | Allocations (`BuildRecord`, `Dropdown_ZoneOnChange`) | Business calculation and **hard-coded availability-zone Ids and currency symbols** (`IntegerToIdentifier(3)` etc.) live in the screen actions (§1 no business logic in End-User; §2 no literals): changing a zone in the Core table silently breaks the symbol. | Move calculation to a `CVP_FairUse_BL` and add `CurrencySymbol` to `AvailabilityZones`. |
| MAJOR | `BuildRecord` | Nine nested Ifs with the same formula copied per resource. | One generic structure or a map keyed by resource. |
| MINOR | currency symbol literals | Some symbol characters are stored with non-ASCII bytes that show as `?` in the export: encoding is fragile *(inferred)*. | Use Core data. |
| MINOR | Asset screens | Anonymous access keyed only by the session Key (also `Length(Key)<>16` check in `AssetProducer`) | Keep Keys unguessable; see [cvp-service-pdf.md](cvp-service-pdf.md). |
| MINOR | scaffold | `Mobile` screen and `Common` pages left from template. | Delete. |
| MINOR | queries | Several aggregates use `Max Records 50` for reference data; fine today (9 resources) but silent truncation if data grows. | Raise or paginate. |

## 8. Open questions
1. Is `Allocations` entered from Salesforce (a link with `Key`)? How is the first session created?
2. Which of the 9 availability zones is "Id 3"?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Session apps | State saved as JSON through `ValuePropositionSaveData`, labels as text; `GetSiteExerciseType` reads site property `ExerciseType` | FairUseAllocations, FairUseBillProjection, EmissionsEvaluator | 3/3 | Matches TC-OTHER-03 |
| Client actions | Wrapper events `ValuePropositionProfileEditEvent`, `ValuePropositonSaveFromPublicSaveEvent` / `...CancelEvent` (typo `Proposito**n**`) copied between apps | FairUseAllocations, FairUseBillProjection, EmissionsEvaluator | 3/3 | New |
| PDF | `AssetProducer` + `<X>Asset` | AllocationAsset | 3/3 apps | New (extends TC-UI-03) |
| Error handling | `Common` flow with `OnException` | FairUseAllocations | 3/3 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| GCX1..GCX4 | Genesys Cloud CX licence levels | LevelOfLicensing |
| Communicate | Lower-priced UC-style licence level whose allotments scale with additional UC endpoints | BuildRecord |
| Named / Concurrent | Licence type | TypeOfLicensing |
| BYOC / BYOSMS | Bring-your-own carrier / SMS | FairUseResource |
