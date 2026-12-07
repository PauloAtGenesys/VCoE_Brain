# CVP Customer Intent

Source: local Dev `.oml` export (`C:\Users\presende\oml-data\dev-modules\CVP Customer Intent\CustomerIntent.oml`), read only with `oml` 2.6.0 (`inspect`, `describe`) and the `kb` project map, 2026-12-07, os-architect (Wave 3). 1 module, **Reactive** (End-User). Data model: [../01-data-model/CustomerIntent.md](../01-data-model/CustomerIntent.md) (one private static entity). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** "Self-Service Assessment" Reactive app: the user picks an industry vertical, then a customer journey and stage, ticks the customer intents (from the intent catalogue) that apply, adjusts the share of volume, voice/digital status and source per intent, and gets an estimated automation opportunity (monthly interactions); state is saved as a Value Proposition exercise session and written to `SelfServiceValueDesign` / `SelfServiceValueDesignIntent` (Core Value Design).

## 1. Purpose
Desktop tool for Value Engineering / sellers to size the **self-service (containment) opportunity** of a customer: from the intent catalogue of [CVP Core Benchmark](cvp-core-benchmark.md) (`CVP_CustomerIntent_CS`: Intent, IntentStrategy) filtered to the *Omnichannel / Fulfilment* strategy, the user selects intents and their volume percentage; the app multiplies the total selected percentage by the average monthly interactions to show the "Estimated Opportunity". The analysis is a Value Proposition **exercise session** (key + id in the URL) that can be saved to a Salesforce opportunity through the shared save popup of [CVP Core Value Proposition](cvp-core-value-proposition.md). Module description: "Self-serivce Assessment" [sic].

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CustomerIntent | Reactive (End-User) | static `DataFormStatus` (private, "Copied from UseCaseValueProposition module"; not used in the flows read); 5 private structures; 4 server actions, 8 client actions; 6 screens; 12 blocks (3 business, rest layout/menu template) | UI of the Self-Service Assessment |

Settings: default theme `GenesysWeb_TH` (from `GenesysGlobalWeb_TH`); own theme `Intent` (OutSystems UI base, only brand colour variables `--color-primary: #006442`) *(which theme the screens use: they render `LayoutGlobalWebGrey` from GenesysGlobalWeb_TH)*; server request timeout 180 s; default screen `Introduction`.

## 3. Screens and flows
| Screen (flow) | Roles | Inputs | What the user does |
|---|---|---|---|
| Introduction (MainFlow, default) | Registered | Key, SessionId | Welcome page ("Welcome <user name>!"). Without `Key`: creates a new exercise session (`ValuePropositionCreateSession` with the site property `ExerciseTypeId`) and saves an empty session control. With `Key`: loads the session. User hovers/clicks an **industry sector** (list of IndustrySector) to see its **verticals**, clicks a vertical: the app creates a `SelfServiceValueDesign` (ValueDesignTypeId = 2, hardcoded), stores its id in the session control JSON and navigates to Calculate. Disclaimer text. Save/edit profile popup available. |
| Calculate (MainFlow) | Registered | Key, SessionId | Main work screen "Intents and Benchmarks". Filters on the right: Industry (vertical), Customer Journey, Journey Stage, Average Monthly Interactions. Left: list of journey stages (max 50), each with block `CustomerIntentByJourneyStage` listing the intents (block `CustomerIntent`). Per intent the user ticks the checkbox (attach / detach the intent to the value design), clicks the pencil to edit the **actual volume %**, voice status, digital status (`Status`: In Place / Opportunity / N/A, *inferred* from [cvp-core-value-design.md](cvp-core-value-design.md)), input source (Benchmark / Industry / Assumption / Customer data, colour legend) and notes, then Save or Discard. Right panel shows **Estimated Opportunity** = Round(sum of selected VolumePercentage x AverageMonthlyInteractions / 100). "Save Analysis" opens the shared save popup (save to Salesforce opportunity, clone). |
| Error (MainFlow) | Registered | | Static message "called without proper configuration parameters", contact ValueCoE mailbox. Not navigated to in the flows read. |
| Mobile (MainFlow) | Registered | | Shown when `IsPhone() or IsTablet()`: app is desktop only. |
| Login, InvalidPermissions (Common) | Anonymous, Registered | | Local copies of the template screens (the other CVP apps reference them from `GenesysGlobalWeb_TH`). |

Blocks: `CustomerIntentByJourneyStage` (stage header + intents of the stage), `CustomerIntent` (one intent row with view/edit modes), `CustomerIntentOriginal` (older version of CustomerIntent, **not used**), plus the OutSystems UI template blocks (Layouts, Menu, MenuIcon, UserInfo, ApplicationTitle). Shared blocks from `CVP_ValueProposition_CW`: `ValuePropositionProfile` (header: opportunity of the saved session, edit event) and `ValuePropositonSave` [sic] (save / cancel / clone popup).

Exception handling: flow `Common` has `OnException` (Security -> InvalidPermissions or unified login URL from `Users.User_GetUnifiedLoginUrl`, else local Login; Communication / All -> error message) - same method as TC-SEC-01, but with local Login/InvalidPermissions screens.

```mermaid
flowchart LR
  U([Registered user]) --> I[Introduction]
  I -- no Key --> NS[CreateSession in CVP_ValueProposition_BL]
  I -- pick sector, then vertical --> VD[SelfServiceValueDesign_CreateOrUpdate]
  VD --> C[Calculate]
  C -- filter vertical / journey / stage --> C
  C -- tick intent --> AT[SelfServiceValueDesignIntentAttach / Detach]
  C -- edit % / status / source / notes --> UP[SelfServiceValueDesignIntent_CreateOrUpdate]
  C -- Save Analysis --> SP[ValuePropositonSave popup: save to Salesforce opportunity / clone]
  SP -- clone --> I
  I -. phone or tablet .-> M[Mobile]
  C -. phone or tablet .-> M
```

## 4. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Self-Service Assessment | One value design of type 2 (*self service*, inferred from the id) per assessment | SelfServiceValueDesign (CVP_ValueDesign_SelfService_CS) |
| Intent / Intent strategy | Reason why a customer contacts the company, per journey stage, with benchmark volume % per containment channel and strategy | Intent, IntentStrategy (CVP_CustomerIntent_CS) |
| Selected intent | Intent attached to the assessment, with actual VolumePercentage, VoiceStatus, DigitalStatus, InputSourceId, Notes | SelfServiceValueDesignIntent |
| Session control | JSON of the user's filters (vertical, journey, stage, average monthly interactions, value design id) stored in `ExerciseData` (Label "Session Control") | structure SessionControl, TC-OTHER-03 |
| Estimated Opportunity | Total selected % x average monthly interactions / 100 (rounded) | Calculate.UpdateTotals (client) |

## 5. Business rules found in logic
1. Only **active** intent strategies with `ContainmentChannelId = 4` (Omnichannel) and `ContainmentStrategyId = 1` (*Deflection or Fulfilment*: the SQL comment says "ominichannel fulfillment"; static ids not verified) are shown. Hardcoded in two Advanced SQL queries and one aggregate.
2. Filters cascade: changing Industry clears Journey and Stage; changing Journey clears Stage. Empty filter = all records (`@X = 0 or ...`).
3. Ticking an intent creates the link with `InputSourceId = Benchmark` (`SelfServiceValueDesignIntentAttach`); unticking calls `SelfServiceValueDesignIntentDetach`.
4. Editing: default input source when no link exists is `IntegerToIdentifier(4)`; notes default to the strategy's notes; the benchmark % of the strategy is shown next to the actual %.
5. A session is "saved" when it has a `ProfileSalesforce` row (Salesforce opportunity link).
6. Desktop only: phone/tablet redirected to `Mobile`.

## 6. Integrations, site properties, roles
- **Roles:** only `Registered` (and Anonymous on Login/InvalidPermissions). No application role, no ownership check.
- **Site properties:** `ExerciseTypeId` (ExerciseType Identifier, read by `GetSiteExerciseType`; value per environment, not read), `TenantId`, `TenantName`.
- **External systems:** none called directly. Salesforce only through the shared Value Proposition save popup (`CVP_ValueProposition_CW`, opportunity profile). No Eloqua, Snowflake or LLM call in this module.
- **REST/SOAP:** none exposed or consumed. Advanced SQL: 2 identical intent queries (screen and block data actions, parameterised, Expand Inline not used) and `GetTotalPercentageVolume` (sum of VolumePercentage; **not called**).

## 7. Producers consumed and data created
| Producer (app) | Elements used | Use |
|---|---|---|
| CVP_ValueProposition_BL ([Value Proposition](cvp-core-value-proposition.md)) | ValuePropositionCreateSession, ValuePropositionSaveData, ValuePropositionLoadData | Create the exercise session; save/load session control JSON (`ExerciseData`) |
| CVP_ValueProposition_CS | ExerciseSession, ProfileSalesforce, ExerciseType, statuses, SessionData | Read session by Key, saved flag |
| CVP_ValueProposition_CW | ValuePropositionProfile, ValuePropositonSave | Save to opportunity / clone popup |
| CVP_ValueDesign_SelfService_CS ([Value Design](cvp-core-value-design.md)) | SelfServiceValueDesign_CreateOrUpdate, SelfServiceValueDesignIntent_CreateOrUpdate, entities, Status | **Writes** the assessment and the per-intent values |
| CVP_ValueDesign_BL | SelfServiceValueDesignIntentAttach, SelfServiceValueDesignIntentDetach | **Writes** intent links |
| CVP_ValueDesign_CS | ValueDesignInputSource, ValueDesignType (static) | Source legend, design type |
| CVP_CustomerIntent_CS ([Core Benchmark](cvp-core-benchmark.md)) | Intent, IntentStrategy, ContainmentChannel, ContainmentStrategy, IntentComplexity | Intent catalogue (read) |
| CVP_VF_IndustryTaxonomy_CS, CVP_VF_Journey_CS ([Value Framework](cvp-core-value-framework.md)) | IndustrySector, IndustryVertical, Journey, JourneyStage | Filters and grouping |
| CVP_Salesforce_CS, CVP_System_CS ([Salesforce](cvp-core-salesforce.md), [System](cvp-core-system.md)) | Account, Competitor, Opportunity, Partner, Person; Country, OperationSize, Region | Only as record types (probably pulled in by the save popup's signatures) *(inferred)* |
| GenesysGlobalWeb_TH / _LIB, OutSystemsUI, InputMaskReact, Users | Layout, menu, masks, login | Platform / theme |

Consumers: none (End-User module; the map shows no caller).

**Data created through Core wrappers:** ExerciseSession (+ ExerciseData rows "Session Control"), SelfServiceValueDesign, SelfServiceValueDesignIntent (create, update, attach, detach). Salesforce link (ProfileSalesforce) through the shared save popup.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No server-side authorisation or ownership: any Registered user can open any session by `Key`, and the writes take `SelfServiceValueDesignId` / `IntentStrategyId` / link ids that come from the client (session JSON, block inputs) | §6 IDOR; the Core wrappers do not check either (see Conflicts "IDOR by design") | Resolve the value design from the session on the server and check the session owner (or a role) in a Core façade |
| MAJOR | **Probable bug:** `ClientSessionControlLoad` (used by Introduction when a Key is given) reads Label `"ClientSessionControl"`, while every save writes Label `"Session Control"` | Reopening a saved session on Introduction loads an empty session control (filters and value design id lost) *(runtime unverified)* | Use one Label constant; remove the duplicate pair `ClientSessionControlLoad/Save` vs `LoadClientSessionControl/SaveClientSessionControl` |
| MAJOR | N+1 and chatty writes on Calculate: up to 50 stages, each block runs its own Advanced SQL; each intent row runs its own aggregate; every block's OnAfterFetch triggers `UpdateTotals`, which saves the session JSON to the server and refreshes an aggregate | Cost grows with stages x intents; many writes on page load | One data action for all stages/intents; compute totals once; save session control only on user change |
| MAJOR | Hardcoded business ids: ContainmentChannelId 4, ContainmentStrategyId 1 (SQL and aggregate), ValueDesignTypeId `IntegerToIdentifier(2)`, InputSource `IntegerToIdentifier(4)` | §2 no literals for business values | Use static entity identifiers (`Entities.ContainmentChannel.Omnichannel`, ...) or SQL parameters |
| MAJOR | Server calls in `Introduction.OnInitialize` (create session, save) | §4 OnInitialize must not call the server | Move to OnReady or a data action |
| MINOR | Advanced SQL where an aggregate is enough, duplicated in screen and block; unused `?` parameter | §3 prefer aggregates | One aggregate in the block |
| MINOR | Dead elements: block `CustomerIntentOriginal`, server action `GetTotalPercentageVolume`, static `DataFormStatus`, screen `Error` never navigated to, menu template blocks | Noise | Delete |
| MINOR | Many inline styles (`inlineStyle` with px and colours) next to theme classes | §4 no inline styles | Move to the theme |
| MINOR | Local Login / InvalidPermissions instead of `GenesysGlobalWeb_TH` ones | Deviates from TC-SEC-01 | Reference the theme screens |
| MINOR | Naming: `AverageMonthlyInternactionInput`, module description "Self-serivce", `ValuePropositonSave` (shared) | Typos | Fix |
| INFO | Desktop only (phone/tablet blocked) | Product decision | Confirm |

## 9. Open questions
1. Is ContainmentStrategy 1 Deflection or Fulfilment? The SQL comment says "fulfillment", the static entity order lists Deflection, Fullfilment, Proactive.
2. Is the Label mismatch "ClientSessionControl" vs "Session Control" known (does reopening a session on Introduction restore it)?
3. Who are the users (Value Engineering only, or sellers)? Should a role be added?
4. Can `CustomerIntentOriginal` and `GetTotalPercentageVolume` be removed?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI template | Value Proposition app template: `IsPhone() or IsTablet()` -> `Mobile` screen, `LayoutGlobalWebGrey`, copyright footer, `Error` screen | CustomerIntent -> Introduction, Calculate, Mobile | 3/3 apps of this wave | New |
| Session state | Filters and ids saved as JSON rows in `ExerciseData` through `ValuePropositionSaveData/LoadData` with a text Label | CustomerIntent -> ClientSessionControlSave ("Session Control") | 2/3 apps (CI, AI RA) | Matches TC-OTHER-03 / TC-OTHER-05 |
| Save popup | `ValuePropositionPopUp(Type)` with "C"/"E"/"S" + client actions `ValuePropositonSaveFromPublicSaveEvent` / `...CancelEvent` / `ValuePropositionProfileEditEvent` | CustomerIntent -> Calculate, Introduction | 2/3 apps; map: 15 modules | New |
| Exception handler | `Common/OnException` as in TC-SEC-01 | CustomerIntent -> OnException | 3/3 apps (CI uses local Login screens) | Matches TC-SEC-01 (partial) |
| Hardcoded ids | `IntegerToIdentifier(n)` / literal ids for static records | Calculate SQL (4, 1), ProceedToNextScreen (2) | 2/3 apps | Inconsistency (contradicts §2) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Self-Service Assessment | App title of CustomerIntent: sizing of self-service automation by intent | screen titles |
| Estimated Opportunity | Selected intents' volume % x average monthly interactions | Calculate.UpdateTotals |
| Input source | Origin of a figure: Benchmark (Default), Industry, Assumption, Customer data | ValueDesignInputSource legend |
| Session control | JSON of a user's selections stored per exercise session | SessionControl structure |
