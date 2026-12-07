# Value of BeyondCX

Source: local Dev `.oml` export in `oml-data/dev-modules/Value of BeyondCX` (1 module, `ValueOfBeyondCX`, Reactive Web CrossDevice, 3,611 model nodes), read only with `oml` 2.6.0 (`inspect`, `describe` of every screen, block and action), 2026-12-07, os-architect (Wave 3, full depth). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly. Figures marked "computed" are derived from the formulas and default values, not read from data.
Related: [leadgen-beyondcx.md](leadgen-beyondcx.md) (the public lead-capture twin), [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (sessions and `ExerciseData`), [value-proposition-of-use-case.md](value-proposition-of-use-case.md) (other session-key calculator on the same engine), [cvp-app-value-propositions.md](cvp-app-value-propositions.md).

**Function (landscape row):** Three-step savings calculator for the BeyondCX eLearning program (productivity, attrition, first contact resolution) for a logged-in user: set the sliders, see the yearly savings per lever and in total, save the analysis to a Salesforce opportunity and download a branded PDF.

## 1. Purpose
Sales tool of the "Value of ..." family that estimates what **BeyondCX** (Genesys immersive soft-skills eLearning program) could save a contact center, from three levers with fixed expected improvements (5% handle time, 3% attrition, 5% repeat interactions). It uses the Value Proposition session engine (one `ExerciseSession` with a 16-character Key; one `ExerciseData` row per lever) but **no Benefit Analysis**: the maths is in the screens. It is the internal (SSO) sibling of the public lead-capture app [leadgen-beyondcx.md](leadgen-beyondcx.md); the structure `AttritionData`, `FirstContactData` and `ProductivityData` is shared from `CVP_LeadManagement_CS`.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| ValueOfBeyondCX | Reactive Web (CrossDevice), End-User layer (name does not follow `CVP_*`, TC-MOD-01) | `LeadgenBeyondCX` (layouts from `GenesysGlobalWeb_TH`) | 9 screens, 2 blocks (`SliderQuestion`, `VideoPlayer`), 4 server actions (`DoLogin`, `DoLogout`, `GetSiteExerciseType`, `PrintPDF`), 4 client actions, 1 own structure (`Result`), 2 UI flows (`MainFlow`, `Common` with global `OnException`), site properties `ExerciseTypeId` (Exercise Type Identifier) and the two system ones, request timeout 180 s |
Default screen `Introduction`. No entities of its own.

## 3. Screens, roles and flows
| Screen (inputs) | Roles | What the user does |
|---|---|---|
| `Introduction` (Key, SessionId) | Registered | Explains BeyondCX and the three levers; **Get Started**. With no Key it creates a new session of the exercise type set in the site property (`GetSiteExerciseType` then `ValuePropositionCreateSession`); with a Key it reads the session and checks for a linked Salesforce opportunity (`ValuePropositionGetSalesforceOpportunity`), which sets "saved". Clears the client variables first. |
| `Productivity` (Key, SessionId) | Registered | Three sliders (below) and live **Annual Cost Savings** and "Reduced Average Handle Time: n secs"; an embedded video; **Next**. Saves the lever as "Productivity" when the screen is left. |
| `Attrition` (Key, SessionId) | Registered | Three sliders, live savings and "Employees Retained"; saves "Attrition". |
| `FirstContact` (Key, SessionId) | Registered | One slider (repeat rate), live savings and "Interactions Avoided"; note "based on the monthly interactions you provided in the first section"; saves "FirstContact". |
| `Results` (Key, SessionId) | Registered | "Take a look at your savings!": the three savings and **Total Value**, a donut chart, **Back**, **Download My Report** and **Save My Analysis** (opens the profile popup). On load it marks the session **Completed** and saves "Results" (`ProductivityValue`, `AttritionValue`, `FirstContactValue`, `TotalValue` rounded to dollars) on leave. |
| `Confirmation` (Key) | **Anonymous**, Registered | "You're all set!": on ready it asks `PDFGenerationService.PDFDownload` for `Asset?Key=` and downloads the PDF; `OnDestroy` clears the client variables. |
| `Asset` (Key) | **Anonymous**, Registered | Print layout of the report (UltimatePDF, file name `BeyondCXValueReport.PDF`): header "Reference ID: <Key> - <opportunity 18-digit id>", generation date, MIT "Customer Experience and the Future of Work" quote, the three levers with the figures, **Total Annual Value** and a donut chart. Reads the three `ExerciseData` rows by session. |
| `AssetProducer` (Key) | **Anonymous**, Registered | Re-download endpoint from the e-mailed link: `Length(Key) <> 16` shows "Something went wrong"; otherwise downloads the PDF again ("You're all set"). |
| `Mobile` | Registered | Desktop recommended notice (shown for phone / tablet). |
No menu. The saved-analysis popup (`CVP_ValueProposition_CW.ValuePropositonSave` / `ValuePropositionProfile`) links the session to a Salesforce opportunity (`ProfileSalesforce`) and may clone it, with the same `Client.IsPopUpOn` / `IsProfileEditting` / `IsSessionSaved` flags as the other Value Proposition apps. Each lever screen embeds one YouTube video through the `VideoPlayer` block (hard-coded embed URLs, three in total).

### 3.1 Journey
```mermaid
flowchart TD
  I[Introduction: create session from site property ExerciseTypeId] -->|Get Started| P[Productivity: 3 sliders]
  P -->|Next| A[Attrition: 3 sliders]
  A -->|Next| F[FirstContact: 1 slider]
  F -->|Next| R[Results: 3 savings and total, status Completed]
  R -->|Back| F
  R -->|Save My Analysis| S[Profile popup: link to Salesforce opportunity]
  R -->|Download My Report| C[Confirmation: PDF download]
  C --> AS[Asset: PDF layout, anonymous]
  AS -.-> E[E-mailed link]
  E --> AP[AssetProducer: re-download by Key]
```

## 4. Sliders, defaults and formulas
Defaults apply when the session has no saved data; when it has, the three input values are reloaded and the improvement percentage is **reset to its fixed value** (5, 3 and 5).
| Lever | Slider (field) | Range | Step | Default |
|---|---|---|---|---|
| Productivity | Total number of **monthly** interactions (`NumberOfInteractions`) | 2,000 to 1,000,000 | 1,000 | 100,000 |
| Productivity | Average handle time in seconds (`AverageHandleTime`) | 30 to 900 | 10 | 600 |
| Productivity | Average agent salary, currency (`AverageAgentSalary`) | 25,000 to 90,000 | 5,000 | 40,000 |
| Productivity | Estimated improvement (`EstimatedImprovement`), **not a slider** | fixed | | 5 (%) |
| Attrition | Number of agents (`NumberOfAgents`) | 10 to 10,000 | 10 | 200 |
| Attrition | Turnover rate % (`TurnoverRate`) | 5 to 65 | 1 | 30 |
| Attrition | Cost to replace an agent, currency (`AgentReplacementCost`) | 5,000 to 75,000 | 1,000 | 6,000 |
| Attrition | Reduction rate % (`AttritionReductionRate`), **not a slider** | fixed | | 3 |
| First contact | Repeat interactions % (`RepeatInteractionRate`) | 10 to 80 | 1 | 15 |
| First contact | Improvement rate % (`ImprovementRate`), **not a slider** | fixed | | 5 |
All maths runs in the screen action `Calculate` and is rounded to 8 decimals on leaving the screen:
- **Productivity:** `TotalWorkloadInSeconds = interactions x 12 x AHT`; `ImprovementInSeconds = workload x improvement/100`; `WorkforceCostPerSecond = salary / 52 / 40 / 60 / 60`; **`ImprovementValue = ImprovementInSeconds x cost per second`**; `SavedHandleTime = ImprovementInSeconds / interactions / 12`; `InteractionCost = AHT x cost per second`. Computed at the defaults: about $192,308 a year, 30 s saved per interaction.
- **Attrition:** `ImpactedAgents = agents x turnover/100`; `CostToReplaceAgent = impacted x replacement cost`; **`ImprovementValue = cost to replace x reduction/100`**; `AvoidedTurnover = impacted x reduction/100`. Computed at the defaults: 60 impacted, $360,000, saving $10,800 and 1.8 employees retained.
- **First contact:** `NumberOfRepeats = monthly interactions x repeat%/100`; `ReducedRepeats = repeats x improvement/100`; **`ImprovementValue = ReducedRepeats x InteractionCost`**. Computed at the defaults: 15,000 repeats, 750 avoided, about $2,404.
- **Total** = rounded sum of the three values.

## 5. Roles and who may open what
| Who | Access |
|---|---|
| Registered (SSO, `Users` unified login) | `Introduction`, `Productivity`, `Attrition`, `FirstContact`, `Results`, `Mobile`; no module roles, so every logged-in employee can use it |
| Anonymous | `Asset`, `AssetProducer`, `Confirmation` (report and download), key-based |
`DoLogin` / `DoLogout` call the standard `Users` actions (unified login / logout URL).

## 6. Core services, systems and data
| Item | Detail |
|---|---|
| Core consumed | `CVP_ValueProposition_BL`: `ValuePropositionCreateSession`, `ValuePropositionGetSalesforceOpportunity`, `ValuePropositionLoadData`, `ValuePropositionSaveData`, `ValuePropositionUpdateSessionStatus`. `CVP_ValueProposition_CW`: `ValuePropositonSave`, `ValuePropositionProfile`. Entities read: `ExerciseSession`, `ExerciseData`, `ExerciseType`, `ExerciseStatus`, `ProfileSalesforce`, `CVP_Salesforce_CS.Opportunity` (and Account, Competitor, Partner, Person types referenced). `CVP_LeadManagement_CS` structures; `CVP_LeadCapture_CW.TypeOfInput` (slider format Integer / Percentage / Currency); `CVP_System_CS` Country, Region, OperationSize (referenced, unused in the printed flows). |
| Data created | `ExerciseSession` (Key) and `ExerciseData` rows labelled "Productivity", "Attrition", "FirstContact", "Results" (JSON), status Completed, and (through the popup) `ProfileSalesforce`. No `BenefitAnalysis`, no activity log (the `ExerciseActivityLog*` actions of the use-case app are **not** called here). |
| Site properties | `ExerciseTypeId` (which exercise type the sessions belong to; value not read) |
| External systems | Salesforce (opportunity link and reference id only), YouTube embeds, PDF service. No Eloqua, Snowflake or LLM call. |
| Libraries | `GenesysGlobalWeb_LIB` / `_TH`, `OutSystemsUI` (`RangeSlider`, columns), `OutSystemsCharts` (`DonutChart_v1`), `UltimatePDF`, `PDFGenerationService`, `Users` |

## 7. Business rules
1. Fixed assumptions: 5% handle-time improvement, 3% attrition reduction, 5% repeat-interaction reduction. The only user inputs are the seven sliders.
2. Salary is converted to a per-second cost assuming 52 weeks x 40 hours.
3. Productivity multiplies **monthly** interactions by 12 (annualised); the first-contact value uses the **monthly** interactions without the 12 (see deviations).
4. A session is **Completed** as soon as `Results` is opened.
5. The report URL is the 16-character session Key (`Length(Key) <> 16` is an error).
6. Reference id of the report is `Key - Opportunity.EighteenDigitId` (empty when not linked).

## 8. Producer / consumer
| Producer | Consumer |
|---|---|
| `CVP_ValueProposition_BL` / `_CS` / `_CW`, `CVP_LeadManagement_CS`, `CVP_LeadCapture_CW`, `CVP_Salesforce_CS` | `ValueOfBeyondCX` |
| `ValueOfBeyondCX` | no module references it; reached by URL (`ExerciseType.AppURL + Key`) from the Value Propositions hub and MyWork, and by the PDF service for `Asset` |

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | **Unit inconsistency in the first-contact value**: `NumberOfRepeats` uses the monthly interactions and the result is labelled "Annual Cost Savings" and summed into "Total Annual Value", while productivity multiplies by 12; at the defaults the first-contact figure is 12 times too small (about $2,404 instead of about $28,846, computed) | Wrong customer-facing number | Multiply by 12 in `FirstContact.Calculate` (or relabel) after confirming with the Value COE; move the formulas to a shared BL used by this app and [leadgen-beyondcx.md](leadgen-beyondcx.md) |
| MAJOR | Business calculation in screen actions (three `Calculate` actions, duplicated in the public `BeyondCX` app) and the assumptions (5, 3, 5%) are literals | §4 logic in Core; two apps can diverge | A `CVP_LeadManagement_BL.BeyondCXValue_Calculate` service action; assumptions in a site property or exercise parameters |
| MAJOR | `Asset` (anonymous) reads the three `ExerciseData` rows by Key and renders customer figures; `AssetProducer` and `Confirmation` are anonymous too. The 16-character Key is the only protection | §6 report by guessable-by-leak key (e-mail, history, referrer) | Signed, expiring token for the report; keep sessions private to the owner |
| MAJOR | No ownership check: every Registered user who has a Key can open `Productivity`, `Attrition`, `FirstContact`, `Results` of another user's session and overwrite its data (`SessionId` is also a screen input) | IDOR | Verify the creator against `GetUserId()` in the BL wrappers |
| MINOR | `Asset.DeserializeDataAfterFetch` tests `GetAttritionData` and `GetProductivityData` twice and **never** `GetFirstContactData` | Missing check; blank first-contact figures would not raise the "Error loading data!" message | Test the three lists once |
| MINOR | `AssetProducer` runs an unfiltered `ExerciseSession` aggregate (max 50) only to trigger the download in its after-fetch | Wasteful query per request | Fetch by Key or use `OnReady` |
| MINOR | `Introduction` reads `GetExerciseSessionsByKey` **on demand** and uses its current row when a Key is supplied, with no visible refresh in the printed flow *(unverified)* | Possible empty `SessionId` for reopened sessions | Refresh the aggregate before use |
| MINOR | The server action `PrintPDF` only calls an element with the same name (apparent self-recursion) and no caller was seen *(unverified)* | Dead or looping stub | Delete |
| MINOR | Copy of the public text: the Results page says "if you'd like to be contacted by a BeyondCX representative for a free trial, click Download My Report" although the app requires login | Confusing copy | Adapt the wording |
| MINOR | Hard-coded: copyright 2026 and address, YouTube URLs, `$` currency format (`FormatCurrency(..., "$", ...)`), statistics and quotes; `Round(...,8)` clutter | Maintenance | Resources / site properties |
| MINOR | Module name `ValueOfBeyondCX` without the `CVP_` prefix and the theme `LeadgenBeyondCX` shared with the public app | TC-MOD-01 | Rename at next major change |
| MINOR | No audit trail of who ran the analysis (no `ExerciseActivityLog*` calls) while the use-case app logs every step | Inconsistent analytics | Add the log calls of `CVP_ValueProposition_BL` |
| MINOR | Exception handler `Common.OnException` present; message content not read | §6 raw messages | Check |
| INFO | Slider reaction triggers `Calculate` on every change in the browser; there is no server call per slider move | Good for performance | |

## 10. Open questions
1. Who uses this app: sellers presenting to customers, or logged-in customers? The copy mixes both.
2. Is the first-contact value meant to be annual (then add the factor 12) or monthly (then relabel)?
3. Is the value of the site property `ExerciseTypeId` the same row used by the public `BeyondCX` app?
4. Which of the two (public vs internal) is the one to keep maintaining, and is the shared formula to move to Core?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Session state | One JSON `ExerciseData` row per lever, saved on `OnDestroy`, loaded on `OnInitialize` | Productivity, Attrition, FirstContact, Results | 4/4 | Matches TC-OTHER-03 |
| Report | Anonymous `Asset` screen rendered by `PDFGenerationService`, `AssetProducer` for re-download, 16-character key check | Asset, AssetProducer, Confirmation | 3/3 | Matches TC-UI-03 (print layout) |
| Calculators in screens | Slider block `SliderQuestion(FieldName, Question, RangeBottom, RangeTop, PresentationFormat, Precision, Step, CurrentValue)` raising `SliderValueChange(Field, Value)` and a single `UpdateHandler` | SliderQuestion | 7 instances | New |
| Save-popup protocol | `Client.IsPopUpOn / IsProfileEditting / IsSessionSaved` client variables and `ValuePropositionPopUp(Type)` | Introduction, Productivity, Attrition, FirstContact, Results | 5 screens | New |
| Desktop-only | `IsPhone() or IsTablet()` -> `Mobile` | every working screen | 6/6 | New |
| Module naming | `ValueOfBeyondCX` (no `CVP_`) | | 1/1 | Contradicts TC-MOD-01 |
| Exception flow | `Common.OnException` | Common | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| BeyondCX | Genesys immersive, continuous eLearning program for CX soft skills | Introduction text |
| FCR / First Contact Resolution | Share of interactions resolved without a repeat contact; the third lever | `FirstContactData` |
| Handle time (AHT) | Average seconds an agent spends on an interaction | `AverageHandleTime` |
| Turnover / attrition rate | Percentage of agents who leave in a year | `TurnoverRate` |
| Avoided turnover | Agents retained thanks to the reduction rate | `AttritionData.AvoidedTurnover` |
| Reference ID | `Key - OpportunityEighteenDigitId` printed on the report | `Asset` |
