# AI Resource Assessment

Source: local Dev `.oml` export (`C:\Users\presende\oml-data\dev-modules\AI Resource Assessment\AIResourceAssessment.oml`), read only with `oml` 2.6.0 (`inspect`, `describe`, `find`) and the `kb` project map, 2026-12-07, os-architect (Wave 3). 1 module, **Reactive** (End-User). Data model: [../01-data-model/AIResourceAssessment.md](../01-data-model/AIResourceAssessment.md) (2 private static entities, 7 structures). The empty Core placeholder `CVPCoreAIResourceAssessment` is described in [cvp-core-resource-assessment.md](cvp-core-resource-assessment.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** AI Resource Assessment Reactive app: a 10+ step wizard where the user enters a customer's Genesys Cloud CX licence (platform CX1-CX4, named/concurrent, agents, volumes) and the AI products to use (voice/digital bots, virtual agents, agent copilot, predictive engagement/routing, social, speech analytics, supervisor copilot, Navigator); the client computes AI units, **tokens** and cost per currency, shows a summary with flow-chart diagrams and discounts, exports a PDF, saves to a Salesforce opportunity and can notify GenAssist (EOP refresh) through a callback URL. State is stored as JSON rows of a Value Proposition exercise session.

## 1. Purpose
Estimate how many Genesys Cloud **AI tokens** (and their cost) a customer will consume under the tokens-based pricing model (link to help.genesys.cloud in the UI), per AI product, with seasonality and Fair Use overages. The analysis is a Value Proposition exercise session (`ExerciseSession` + `ExerciseData` JSON rows) of the exercise type given by the site property `ExerciseType`; it can be imported from the Fair Use "Allocations" app (`ShouldImport`, `ImportKey`), saved to a Salesforce opportunity (shared save popup), downloaded or e-mailed as PDF, and may be pre-filled by the automation pipeline (session status *Automated*, popup message). The Core module `CVPCoreAIResourceAssessment` is empty: **all data of this app is in `CVP_ValueProposition_CS.ExerciseData`** (this answers the open question of [cvp-core-resource-assessment.md](cvp-core-resource-assessment.md)).

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| AIResourceAssessment | Reactive (End-User) | static `FlowChartResourceType`, `TypeOfAnalysis`; 7 structures; 13 server actions (Load*/Save* JSON wrappers, site property readers); 5 client actions (`CalculateCost`, `CalculateTokens`, save-popup events); 7 screens; 17 blocks | UI and calculation of the assessment |

Settings: default theme `GenesysWeb_TH` (GenesysGlobalWeb_TH); server request timeout 180 s; default screen `CustomerOperation` (public screen). Large image set (cost tables, flow-chart diagrams, thumbnails). Charts: OutSystemsCharts (LineChart).

## 3. Screens and flows
| Screen (flow) | Roles | Inputs | What the user does |
|---|---|---|---|
| CustomerOperation (default, public) | Registered | SessionId, Key, ShouldImport, ImportKey | Vertical **wizard** (OutSystems UI Wizard, ~12 steps): License Details (platform CX1-CX4, type of licensing named/concurrent, agents, currency = availability zone), Configuration (product toggles, automation type), Social Listening, Social Messaging, Predictive Engagement, Voice Self-Service, Digital Self-Service, Predictive Routing Voice, Predictive Routing Digital, Agent Copilot, Speech and Text Analytics, then supervisor steps *(inferred from the step list)*. Warning icons show missing inputs; `CheckCompletionCount` enables Next. Every input change saves the whole exercise (`OnInputChange` -> `SaveExercise`). On load: reads the session by Key or creates a new one; shows a version notice when the saved version differs from 1.1; shows the "automated" popup when the session status is Automated. Knowledge Hub popup (`CVP_Knowledge_CW.KnowledgeTrack`). Next on the last step: status Completed, `Calculate`, save, navigate to AnalysisSummary. |
| AnalysisSummary | Registered | SessionId, Key | Results: tokens and cost per AI product, totals, flow-chart diagram (Voice, Digital, Social, AgentSupervisor), video education popup, **settings** popup (`SummarySettings`: type of analysis Token only / Token + Cost / Token + Cost + Discount, currency, one discount applied to all products), annual/monthly toggle, **Download copy** (PDF of AnalysisAsset through `PDFGenerationService.PDFDownload`, then `CVP_ValueProposition_CW.SendExerciseSessionPDF` e-mails/stores it), **Update** (only for Automated sessions: calls the GenAssist callback, see 6), save-to-opportunity popup, back to CustomerOperation. |
| AnalysisAsset | **Anonymous**, Registered | Key | Print layout (UltimatePDF `ScreenToPDF`, landscape legal) of the full analysis, loaded by Key; rendered by the PDF service. |
| AssetProducer | **Anonymous**, Registered | Key | "Get another copy" page from the e-mailed link: checks `Length(Key) = 16`, then downloads the PDF of AnalysisAsset. |
| Mobile | Registered | | Desktop-only message. |
| Screen1, Screen2 | Registered | | **Test screens** (GenesysAccordion demo, empty layout). |

Blocks in use (on the screens read): `FlowChartDiagramUpdated`, `FlowChartVoice`, `FlowChartAgentSupervisor`, `SummarySettings`, `VersionChange`, `VideoEducation`, `GenesysAccordion`; not found on the screens read *(possibly unused or used inside other blocks, unverified)*: `AnalysisLinks`, `FlowChartDiagram`, `FlowChartDigital`, `FlowChartSocial`, `Seasonality*` (5), `VideoPlayer`. Shared: `ValuePropositionProfile`, `ValuePropositonSave`, `PopupAutomationMessage` (CVP_ValueProposition_CW), `KnowledgeTrack` and other Knowledge blocks (CVP_Knowledge_CW).

Exception handling: `Common/OnException` per TC-SEC-01 (Login/InvalidPermissions from GenesysGlobalWeb_TH).

```mermaid
flowchart LR
  U([Registered user]) --> CO[CustomerOperation wizard]
  FA([Fair Use Allocations app: ShouldImport + ImportKey]) --> CO
  CO -- no Key --> NS[ValuePropositionCreateSession]
  CO -- each input change --> SV[SaveAIParameters / SaveAISummary / SaveCalculatedParameters / SaveVersionControl -> ExerciseData JSON]
  CO -- Next on last step --> AS[AnalysisSummary]
  AS -- settings: currency, discount, analysis type --> AS
  AS -- Download copy --> PDF[PDFGenerationService renders AnalysisAsset] --> MAIL[SendExerciseSessionPDF]
  AS -- Save --> SP[ValuePropositonSave: Salesforce opportunity]
  AS -- Update, Automated session only --> GA[HTTP GET callback: GenAssist / EOP refresh]
  MAIL -. e-mailed link .-> AP[AssetProducer, anonymous] --> PDF
  AS -- back --> CO
```

## 4. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| AI token | Unit of the Genesys Cloud tokens-based pricing; units per product / price conversion per product | Calculate, LoadTokenPricing |
| AI unit | Monthly consumption per product (bot sessions, virtual agent sessions, copilot agents, evaluations, delegations) | AISummary "AI Units" |
| Licence volume / parameters | Customer operation inputs and per-product assumptions | LicenseVolume, LicenseParameters (CVP_TokenAnalysis_CS structures) |
| Product toggle | Which AI products are in scope | AIProductToggle |
| Platform / level of licensing | Genesys Cloud CX1..CX4; named or concurrent | CVP_System_CS Platform, LevelOfLicensing, TypeOfLicensing |
| Availability zone | Used as **currency** (A$, NZ$, R, ...) and for overage prices | CVP_FairUse_CS AvailabilityZones, Overages |
| CX4 entitlement | Tokens included with CX4: 30 per agent (named) or 39 (concurrent) | Calculate (hardcoded) |
| Fair use allotment / Navigator | Navigator pricing per level of licensing | FairUseNavigatorPricing |
| Type of analysis | Token only, Token + Cost, Token + Cost + Discount | static TypeOfAnalysis |
| Automated session | Session created by the automation pipeline; user sees a popup and may trigger "Update" | ExerciseStatus.Automated |
| GenAssist / EOP | Downstream generator of the EOP for an account, notified through the callback endpoint *(inferred: LLM-based assistant, see [cvp-core-automation.md](cvp-core-automation.md))* | UpdateSnowflake message text |

## 5. Business rules found in logic
1. Tokens per product = AI units / price conversion (or x conversion for Copilot, Agent Assist, Speech Analytics, agentic sessions), rounded. Price conversions come from `ConsumptionPricingPerUnitNamed` or `...Concurrent` according to the type of licensing.
2. Copilot tokens = 0 on CX4; Speech and Text Analytics tokens = 0 on CX3 and CX4; Predictive Engagement tokens forced to 0 (formula commented out); AI Summary tokens = 0 when Agent Assist & Copilot is on.
3. CX4 entitlement subtraction = 30 x agents (named) or 39 x agents (concurrent), only for CX4 (same constants as `CVP_TokenAnalysis_BL.CalculateCost`, see Conflicts "Hardcoded business values").
4. Changing the automation type resets Chatbot, Voicebot and Virtual Agent toggles. One discount value is copied to every product discount.
5. Currency symbol chosen by a switch on `IntegerToIdentifier(1..9)` of AvailabilityZones.
6. Version control: current version 1.1; a saved session with another version shows the version-change notice and is upgraded.
7. Moving to the summary sets the session status to Completed unless it is Completed or Automated.
8. Import from Allocations: renames the session and attaches it to `OpportunityProfileId` - but the local variables `OpportunityName` and `OpportunityProfileId` are **never assigned** (probable bug, see 8).
9. AssetProducer accepts only 16-character keys.

## 6. Integrations, site properties, roles
- **Roles:** `Registered` on the work screens; **`Anonymous`** on AnalysisAsset and AssetProducer (needed so the PDF service can render the page without a login). No application role, no ownership check.
- **Site properties:** `ExerciseType` (ExerciseType Identifier; note the other apps call it `ExerciseTypeId`), `TenantId`, `TenantName`. A second mechanism resolves the exercise type from the URL (`ValuePropositionTypeGetIdByURL(GetOwnerURLPath())`) and reads exercise parameters (`AppKnowledge`, `AppCallbackHandler`).
- **External systems:**
  - **GenAssist / Snowflake callback** (`AnalysisSummary.UpdateSnowflake`): URL from `ExerciseParameter` tag `AppCallbackHandler`, placeholders `{SessionKey}` and `{Immediate}` replaced, called with `ardoHTTP.HTTPGet` (Forge HTTP), **no authentication header**, response ignored. User message: GenAssist is told in 5-10 minutes and an updated EOP can be generated in GenAssist. No direct LLM call in this module.
  - **PDF:** `PDFGenerationService.PDFDownload(URL = GetOwnerURLPath() + "AnalysisAsset?Key=" + Key)` and UltimatePDF.
  - **E-mail:** through `CVP_ValueProposition_CW.SendExerciseSessionPDF` *(e-mail content unverified)*.
  - **Salesforce:** only via the shared save popup (ProfileSalesforce). No Eloqua.
- **REST/SOAP exposed / Advanced SQL / timers:** none.

## 7. Producers consumed and data created
| Producer (app) | Elements used | Use |
|---|---|---|
| CVP_ValueProposition_BL ([Value Proposition](cvp-core-value-proposition.md)) | CreateSession, LoadData, SaveData, RenameSession, AttachSalesforceOpportunity, UpdateSessionStatus, TypeGetIdByURL, TypeGetParameter | Session lifecycle and **all persistence** (JSON rows) |
| CVP_ValueProposition_CS | ExerciseSession, **ExerciseData** (read directly in `LoadVersionControl`, bypassing the BL), ExerciseParameter(+Tag/Type), ExerciseType, ExerciseStatus, ProfileSalesforce, VersionControl, SessionData | Session read by Key, parameters |
| CVP_ValueProposition_CW | PopupAutomationMessage, SendExerciseSessionPDF, ValuePropositionProfile, ValuePropositonSave | Save, PDF send, automated popup |
| CVP_TokenAnalysis_CS ([Token Analysis](cvp-core-token-analysis.md)) | 23: pricing entities (ConsumptionPricingPerUnitNamed / Concurrent, AutomationTypes) and calculation structures (LicenseVolume, LicenseParameters, AISummary, AITotals, CalculatedParameters*, AIProductToggle, ...) | Inputs, prices, shapes of the JSON |
| CVP_FairUse_CS ([Fair Use](cvp-core-fair-use.md)) | AvailabilityZones, Overages, FairUseResource, FairUseNavigatorPricing, LicenseConfiguration, AnalysisSummary, ... | Currency, overage and Navigator pricing |
| CVP_System_CS ([System](cvp-core-system.md)) | Platform, LevelOfLicensing, TypeOfLicensing, Vendor, Country, Region, ... | Licence options |
| CVP_Knowledge_CS / _CW ([Knowledge](cvp-core-knowledge.md)) | KnowledgeAsset; KnowledgeTrack, KnowledgeSet, KnowledgeAssetGenie, KnowledgeAssetVideo, ... | Knowledge Hub popup |
| CVP_Salesforce_CS ([Salesforce](cvp-core-salesforce.md)) | Account, Opportunity, Partner, Person, ... | AnalysisAsset header (opportunity / account of the session) |
| PDFGenerationService, UltimatePDF, OutSystemsCharts, InputMaskReact, ardoHTTP, GenesysGlobalWeb_TH/_LIB, OutSystemsUI, Users | | Platform, Forge, theme |

Consumers: none (map). The Core placeholder `CVPCoreAIResourceAssessment` is not referenced.

**Data created through Core wrappers:** ExerciseSession (create, rename, status, Salesforce link) and about 20 `ExerciseData` JSON rows per session through `ValuePropositionSaveData`, Labels: License Volume, License Voicebot, License Chatbot, License AAandCopilot, Social Listening, Social Messaging, Speech And Text Analytics, Supervisor Copilot, Virtual Supervisor, ProductToggle, AI Tokens, AI Costs, AI Units, AI Discounts, AI Settings, Calculated Parameters (+ VA Chatbot, Social Plus, Navigator, Agentic VA), Version Control. PDF stored/sent by `SendExerciseSessionPDF` *(unverified)*.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Anonymous screens `AnalysisAsset` / `AssetProducer` load the full analysis by Key, and the server actions they call (`LoadAIParameters`, `LoadAISummary`, `LoadAISettingDetails`, `LoadCalculatedParameters`) take a **SessionId** from the client: anyone without login can read any session by trying ids | §6 IDOR + anonymous access to customer data | Load by Key on the server only (drop the SessionId input), use a signed short-lived token for the PDF renderer, keep Anonymous only for the render endpoint |
| BLOCKER | `Save*` server actions take `SessionId` from the client with no ownership check (Registered only) | §6: any user can overwrite another user's analysis (see Conflicts "IDOR by design") | Check session owner in a Core façade |
| MAJOR | Unauthenticated GET to the GenAssist callback (`AppCallbackHandler` parameter), response and errors ignored | §6/§7: state change by GET without auth, same pattern as Conflicts "CVP_Automation_SVC REST" | Authenticated POST through an `_IS`, handle errors |
| MAJOR | Pricing and token rules (CX4 entitlement 30/39, product exclusions, currency symbols by id) coded in UI client actions, duplicated across CustomerOperation, AnalysisSummary and AnalysisAsset and with `CVP_TokenAnalysis_BL` | §1/§5 business logic in End-User, duplicated; §2 literals | One calculation in a Core `_BL`; constants in static entities / settings |
| MAJOR | Every input change runs `SaveExercise` = 4 server actions and ~20 `ValuePropositionSaveData` writes; loading = 10 + 3 + 2 + 5 reads | §4 chatty server calls | Save on step change or debounce; one JSON document per session |
| MAJOR | **Probable bug:** import from Allocations attaches the session to `OpportunityProfileId` and renames it to `OpportunityName`, but both variables are never assigned | Imported sessions are not linked to the opportunity *(runtime unverified)* | Load the source session's profile by `ImportKey` |
| MAJOR | Server calls in `AnalysisAsset.OnInitialize` (`LoadData`) | §4 | Data action |
| MAJOR | `LoadVersionControl` queries `ExerciseData` directly (bypassing `CVP_ValueProposition_BL`) | Bypasses the owning Core API | Use ValuePropositionLoadData |
| MINOR | Block `AnalysisLinks` lists every ExerciseSession of type `IntegerToIdentifier(4)` (all users) - not found on any screen read | Data exposure if used; hardcoded id | Delete |
| MINOR | Test screens `Screen1`, `Screen2` published; dead branch `if not True` in DownloadCopyOnClick; unused blocks (see 3) | Noise in Prod | Delete |
| MINOR | Two ways to get the exercise type (site property `ExerciseType` and URL lookup); site property name differs from other apps (`ExerciseTypeId`) | Configuration drift | One mechanism |
| MINOR | Inline styles, hardcoded external help URL in two screens | §4 / config | Theme classes; site property for URLs |
| INFO | Core module `CVPCoreAIResourceAssessment` is empty; this app keeps no own data | See [cvp-core-resource-assessment.md](cvp-core-resource-assessment.md) | Retire the placeholder or move the calculation there |

## 9. Open questions
1. What exactly does the GenAssist callback do, and who owns the endpoint stored in `ExerciseParameter` (AppCallbackHandler)?
2. Is anonymous access to AnalysisAsset required only for `PDFGenerationService`? Could the PDF be rendered with a service account or a token?
3. Where should `OpportunityName` / `OpportunityProfileId` come from on import (the Allocations session)?
4. Are `AnalysisLinks`, `FlowChartDiagram`, `Seasonality*` blocks and `Screen1/2` still needed?
5. Should the token calculation live in `CVP_TokenAnalysis_BL` (single source of truth with the automation pipeline)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Session state | One `Load<X>` / `Save<X>` server action pair per data group, each serialising structures to `ExerciseData` rows with a text Label | AIResourceAssessment -> LoadAIParameters / SaveAIParameters, LoadAISummary / SaveAISummary | 5 pairs + LoadSeasonality | Matches TC-OTHER-03 / TC-OTHER-05 |
| Save popup | `ValuePropositionPopUp(Type)` + `ValuePropositonSaveFromPublicSaveEvent/CancelEvent`, `ValuePropositionProfileEditEvent` | CustomerOperation, AnalysisSummary | 2/3 apps; map: 15 modules | New |
| UI template | `IsPhone() or IsTablet()` -> `Mobile`, `LayoutGlobalWebGrey`, copyright footer | CustomerOperation.OnReady | 3/3 apps | New |
| PDF | Print screen `AnalysisAsset(Key)` (Anonymous) rendered by `PDFGenerationService.PDFDownload`, sent by `SendExerciseSessionPDF`; `AssetProducer` for re-download | AnalysisAsset, AssetProducer | 1 app here (UseCaseValueProposition has `AnalysisAsset` too, TC-UI-03) | Matches TC-UI-03 (PDF) |
| Popups | `IsPopupOn_<X>` booleans + `Popup<X>Toggle` | IsPopupOn_AutomationMessage / PopupAutomationMessageToggle, IsPopupOn_KnowledgeHub | 3/3 | Matches TC-UI-03 |
| Hardcoded ids | `IntegerToIdentifier(n)` for static records (currency 1-9, exercise type 4) | ChangeCurrency, AnalysisLinks | 2/3 apps | Inconsistency (contradicts §2) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| AI Resource Assessment | Token and cost estimate of Genesys Cloud AI products for a customer | app title |
| AI token | Consumption unit of the Genesys Cloud tokens-based pricing model | help link, Calculate |
| CX4 entitlement | Tokens included per agent on Genesys Cloud CX4 (30 named / 39 concurrent) | Calculate |
| GenAssist | Tool that generates the EOP for an account; notified by the "Update" callback | UpdateSnowflake message |
| Automated session | Exercise session created by the automation pipeline | ExerciseStatus.Automated |
| Asset producer | Page that regenerates the PDF from an e-mailed 16-character key | AssetProducer |
