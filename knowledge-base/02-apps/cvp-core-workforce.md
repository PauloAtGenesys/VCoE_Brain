# CVP Core Workforce

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 4 modules: 1 **Service** (`_CS`), 1 **Reactive library** of client logic (`_LIB`), 1 **Reactive** block library with screens (`_CW`), 1 **Reactive** back-office app. Data model: [../01-data-model/CVP_Workforce_CS.md](../01-data-model/CVP_Workforce_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Workforce Design (WFD) calculator: validates and derives agent count, occupancy or interaction volume per channel (chat, email, inbound digital, inbound voice) from operational measures tagged per channel; used inside value propositions and benefit analyses.

## 1. Purpose
Helps a seller sanity-check the customer's contact-center numbers while building a business case. The user enters (or accepts defaults for) the demand side (interactions per month, containment and abandon rate, average handle time, occupancy, simultaneous chat sessions) and the workforce side (agents, hours per week, days off per year, utilisation, channel availability). The calculator derives the **third** variable: *number of agents*, *occupancy* or *interaction volume*, depending on the user's selection. Measures come from the Value Framework (`CVP_VF_Measure_CS`), are matched by a **tag** table per channel (`<Channel>MeasureTags`) and stored per benefit analysis (`BenefitAnalysisMeasure`).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_Workforce_CS | Service (Core) | 4 channel tag entities (ChatMeasureTags, EmailMeasureTags, InboundDigitalMeasureTags, InboundVoiceMeasureTags) + static MeasureTags (11), OutboundMeasureTags (9), WFDCalculationOptions (3) | Reference data and 4 CreateOrUpdate wrappers |
| CVP_WorkforceDesign_LIB | Reactive library | 16 public **client actions**, 4 structures | The WFD maths, per channel: `Get_WFD_<Channel>CalculatedParameters`, `...InteractionVolume`, `...NumberOfAgents`, `...Occupancy` for Chat, Email, InboundDigital, InboundVoice |
| CVP_Workforce_CW | Reactive (UI blocks, plus Login/InvalidPermissions screens) | block `WorkforceValidation` (public), `MeasureBlock` (private), `ApplicationTitle`, `UserInfo`; server actions `LoadMeasures`, `SetUpBenefitAnalysisMeasures`, `SaveMeasures` (empty), `DoLogin`, `DoLogout`; flows MainFlow, Common, Layouts, BlockSupport | UI of the validation step, embedded by `UseCaseValueProposition` |
| WorkforceBackOffice | Reactive app (UI) | 8 screens (list + detail for each of the 4 channel tag entities), Login, InvalidPermissions; flows MainFlow, Common, Layouts | Maintenance of the channel tag tables; all screens role **Registered** |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Measure tag | Identifier of an operational input: AHT, AbandonRate, ChannelAvailability, CurrentContainmentRate, DaysOffPerWeek, HoursPerWeek, InteractionsPerMonth, NumberOfAgents, Occupancy, SimultaneousChatSessions, Utilization | static MeasureTags |
| Channel tag table | For each channel: which VF `Measure.Tag` code feeds which measure tag | `<Channel>MeasureTags` (joined with `Measure.Tag = <Channel>MeasureTags.Tag`) |
| Demand inputs / Workforce inputs | See purpose; structures `DemandInputs`, `WorkforceInputs` | LIB structures |
| Calculated parameters | AnnualProductiveHours, Hours/Minutes/SecondsPerDay, Shrinkage, AvailableSecondsPerDay, AllAgents; InteractionsPerYear/Day, contained, uncontained, abandoned, DemandedSeconds | LIB structures |
| WFD calculation option | What the user wants derived: InteractionVolume, NumberOfAgents, OccupancyAndOperationalMetrics | static WFDCalculationOptions; stored in the value-proposition data under label "Channel Id: n WFD Calculation Selection" |

## 4. Business rules found in logic (WFD maths, from `CVP_WorkforceDesign_LIB`)
- `AnnualProductiveHours = HoursPerWeek x 52 - DaysOffPerYear x 8` (8-hour day assumed); `HoursPerDay = AnnualProductiveHours / 52 / 5` (rounded to 8 decimals); seconds per day = hours x 3600.
- `Shrinkage = SecondsPerDay x (1 - Utilization/100)`; `AvailableSecondsPerDay = (SecondsPerDay - Shrinkage) x ChannelAvailability/100`; `AllAgents (seconds) = AvailableSecondsPerDay x NumberOfAgents`.
- Demand (voice, digital): `InteractionsPerDay = InteractionsPerMonth x 12 / 52 / 5`; contained = x ContainmentRate/100; uncontained = rest; abandoned = uncontained x AbandonRate/100; handled = uncontained - abandoned; `DemandedSeconds = handled x AHT`.
- **Chat and Email ignore containment and abandon** (the formulas multiply by 0): `InteractionsContainedPerDay = x0`, `InteractionsAbandoned = x0`; chat additionally multiplies demanded seconds by `SimultaneousChatSessions` (1 when 0) when deriving agents, and divides when deriving volume.
- Derive **agents**: `Round(DemandedSeconds / (Occupancy/100) / AvailableSecondsPerDay, 0)`. Derive **occupancy**: `Round(DemandedSeconds / AllAgents x 100, 2)`. Derive **volume**: `DemandedSeconds = Occupancy/100 x AllAgents`; handled = demanded / AHT; before abandon = handled / (1 - Abandon%); before containment = / (1 - Containment%); per month = x 52 x 5 / 12 (rounded to integer).
- The same ~8 formula lines are copy-pasted 16 times (4 channels x 4 actions): no shared helper, no guard for division by zero (AHT, occupancy, agents, available seconds) in the actions read.
- `WorkforceValidation` (block, `InitialLoad` data action): loads the saved calculation selection (`CVP_ValueProposition_BL.ValuePropositionLoadData`, JSON), loads the engagement channel and picks the tag table **by comparing the channel name with literals** (for example `"Inbound Chat Messaging"`); runs `SetUpBenefitAnalysisMeasures` (inserts missing `BenefitAnalysisMeasure` rows as Active with the VF default value, reactivates Inactive ones; one query per measure inside a loop) and `LoadMeasures` (maps the rows to the Demand/Workforce structures by `MeasureTagId`, remembers the original values). `SaveMeasures` is an empty action.
- **Back office**: simple CRUD list/detail on the 4 tag tables with server-side pagination; no business rules.

## 5. Roles, integrations, settings
No roles defined other than platform `Registered` and `Anonymous` (back office screens: `Registered`). No timers, no consumed/exposed REST/SOAP, no Advanced SQL, no site properties besides `TenantId` / `TenantName`. Login through `Users.User_Login` and unified login/logout URLs in both UI modules.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer (CW) | CVP_BenefitAnalysis_CS | CVP Core Benefit Analysis | strong (8): BenefitAnalysisMeasure and its status |
| Producer (CW) | CVP_ValueProposition_BL / _CS | CVP Core Value Proposition | strong (2) / weak (4): `ValuePropositionLoadData`, ExerciseSession |
| Producer (CW) | CVP_VF_Measure_CS, CVP_VF_Channel_CS, CVP_VF_Journey_CS | CVP Core Value Framework | weak (2, 2, 1) |
| Producer (CW) | CVP_System_CS | CVP Core System | weak (2) |
| Producer (CW) | InputMaskReact | CVP Service InputMask | strong (6) |
| Producer | Users, OutSystemsUI, GenesysGlobalWeb_TH | platform / theme | strong |
| Internal | CW -> WorkforceDesign_LIB (strong, 20); CW -> Workforce_CS (weak, 6); WorkforceBackOffice -> Workforce_CS (strong, 13) | | |
| Consumer | UseCaseValueProposition | Value Proposition of Use Case (Reactive) | strong on `CVP_Workforce_CW` (3): embeds the block |
`CVP_Workforce_CS` has **no consumer outside the app** in the Dev set (finding `unused-public`: `OutboundMeasureTags`).

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `CVP_Workforce_CW` is a Core module that contains screens (Login, InvalidPermissions) and login actions (finding `core-ui`) and depends strongly on `CVP_ValueProposition_BL` and `CVP_BenefitAnalysis_CS` | §1: Core must hold reusable widgets, not app shells; Core-to-Core weight | Remove the screens/layouts from the CW, keep the block only |
| MAJOR | Business logic (WFD formulas) written 16 times in client actions of a library, with no division guards and with `x 0` constants for chat/email | §5 duplication; wrong inputs yield `Infinity`/errors in the UI | Extract common steps into local helper actions and test with BDD scenarios |
| MAJOR | Channel selected by comparing `EngagementChannel.Name` with literals (e.g. "Inbound Chat Messaging") | §2 no literals for business values | Use static record / channel key from `CVP_VF_Channel_CS` |
| MAJOR | `SetUpBenefitAnalysisMeasures` runs a query and a server action per measure in a loop | §4 N+1 | One query for existing rows, bulk create |
| MINOR | Back office screens are open to any `Registered` user (no editor role) and the wrappers have no role check | §6 | Create a role (e.g. WorkforceAdmin) and check it |
| MINOR | Tag tables duplicated 4x (identical structure) | §3 | One entity with a ChannelId |
| MINOR | `SaveMeasures` is an empty public-looking action; `ContentForValuePropositionType`-style leftovers | Dead code | Delete |
| MINOR | Typo in static record `DaysOfPerWeel` and `OutboundMeasureTags` unused; WFD constants (52 weeks, 8 hours) hard-coded | §2 | Fix; move constants to site properties |
| MINOR | 4 wrappers described as "API to create or update a exercise data" | Copy-paste description | Fix |
| INFO | 9 layout/menu blocks public in both UI modules unused by other modules | Dead surface | Make private |

## 8. Open questions
1. Which channels exist in `CVP_VF_Channel_CS` and how do their names map to the 4 tag tables (outbound uses the static `OutboundMeasureTags` instead)?
2. Why do chat and email ignore containment and abandon (constants `x 0`)?
3. Is `SaveMeasures` meant to persist the derived value into `BenefitAnalysisMeasure`?
4. What is the source of the `IN.nnn` tag codes in `OutboundMeasureTags`?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_CS`, `_CW` (widgets), `_LIB` (library), back-office named `<Concept>BackOffice` without prefix | CVP_WorkforceDesign_LIB, WorkforceBackOffice | 4/4 | New (`_LIB` is a Foundation suffix in baseline `_Lib`: case differs) |
| Library actions | `Get_<Prefix>_<Channel><Result>` with underscores | Get_WFD_ChatOccupancy | 16/16 | New (baseline: VerbNoun, no underscores) |
| Static entity with Tag | Tag code stored on the static record | OutboundMeasureTags.Tag | 1/1 | New |
| Generated scaffolding | Login/Layout/Menu blocks and screens left in every UI module (template) | CVP_Workforce_CW, WorkforceBackOffice, CVP_LeadCapture_CW | 3/3 UI modules in this wave | New (also in Lead) |
| Descriptions | "API to create or update ..." copy-pasted | ChatMeasureTag_CreateOrUpdate | 4/4 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| WFD | Workforce Design calculator | module and action names |
| AHT | Average handle time (seconds) | MeasureTags.AHT, DemandInputs.AverageHandleTimeSeconds |
| Occupancy | Share of available agent time spent handling interactions | formulas |
| Shrinkage | Seconds of the day not available (1 - utilisation) | WorkforceCalculatedParameters.Shrinkage |
| Containment rate | Share of interactions resolved without an agent (self-service) | DemandInputs.ContainmentRate |
| Measure tag | Code that links a VF measure to a calculator input | MeasureTags |
