# CVP App Cost Analysis

Source: Dev (gcsi-dev) `.oml` read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). 1 module (`CVP_CostAnalysis`, Reactive, version 11.55.87, last modified 2026-09-16). Data model: [../01-data-model/CVP_CostAnalysis.md](../01-data-model/CVP_CostAnalysis.md). Core: [cvp-core-costanalysis.md](cvp-core-costanalysis.md), [cvp-core-value-proposition.md](cvp-core-value-proposition.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** UI of the total-cost-of-ownership (TCO) analysis: creates a Value Proposition session, then cost analyses with current/future cost structures and cost items, and shows 5-year totals, projection and savings; all writes and calculations through `CVP_CostAnalysis_CS` / `_BL`.

## 1. Purpose
Value Engineering builds a TCO comparison for an account/opportunity: an analysis session (`ExerciseSession` of the Value Proposition Core) holds one or more **cost analyses**; each analysis has **cost structures** (e.g. current and future platform), each with **cost items** by category / sub-category / group, start/end month-year and growth rate. The user picks which two structures form the **projection** (current vs future) and sees the per-year schedule, sub-category comparison and cumulative savings. No timers, no REST/SOAP, no Advanced SQL, no site properties besides `TenantId`/`TenantName`.

## 2. Module
| Module | Type | Theme | Holds |
|---|---|---|---|
| CVP_CostAnalysis | Reactive (End-User) | `GenesysSpark_TH`; menu `MainMenu.CostAnalysis` on Dashboard, `MainMenu.ValuePropositions` on the 5 other screens | 6 screens, 23 blocks, 4 server actions, 1 client action, 1 static entity (`TotalCostNavigatorItem`), 2 dummy structures; UI flows `ExerciseSessions`, `ExerciseSessionListOfAnalyses`, `CostAnalysis`, `CostStructureFlow`, `CostItemFlow`, `SummaryFlow`, `TotalCostCommon` (global `OnException`) |

## 3. Screens and what the user does
| Screen (flow) | Inputs | Roles | What the user does |
|---|---|---|---|
| Dashboard (ExerciseSessions, default) | ExerciseTypeId | Registered | Navigator (Dashboard / Analysis Sessions) and "New Total Cost Analysis" popup `ExerciseSessionCreate` (name) → `CVP_ValueProposition_BL.ValuePropositionCreateSession(ExerciseTypeId)` |
| ExerciseSessionList (ExerciseSessions) | ExerciseTypeId | Registered | Table of analysis sessions with account / opportunity, filters keyword (name, key, account, opportunity, 18-digit ids) and status, sort, pagination; create a new session; open a session |
| Session_AnalysesList (ExerciseSessionListOfAnalyses) | ExerciseSessionId | Registered | Session header `Session_Information` (account, opportunity, links to Salesforce), list of the session's cost analyses (search, sort, pagination), "New cost analysis" popup `Session_CreateCostAnalysis` (name) → open it |
| CostAnalysisOpen (CostAnalysis) | CostAnalysisId | Registered | Edit name/details (`CostAnalysis_CreateOrUpdate`), activate/deactivate (`CostAnalysis_SetActive` / `_ToggleActive`), switch current/future of the projection (`CostAnalysisProjection_CreateOrUpdate`), see projection (`CostAnalysis_GetProjection`) and schedule preview; manage structures in `CostStructures` (create new or attach existing `CostStructure_Create`, clone `CostStructure_Clone`) |
| CostStructureDetail (CostStructureFlow) | CostStructureId, CostAnalysisId | Registered | Cost item tree `CostItemTable` → `CostItemCategories` → `CostItemSubCategories` (with totals) → `CostItemGroups` → `CostItemList` (5 year columns, month drill-down); add/edit item in `CostItemEdit` (type Simple/Calculated, quantity, unit cost, discount, overhead, time allocation → `CalculateAnnualCost`, start/end month-year, growth rate, group create/rename, sub-category custom label) |
| CostAnalysisSummary (CostAnalysis) | CostAnalysisId | Registered | `Summary_Comparison` (current vs future per category → sub-category → totals with %) and `Summary_Savings` (year-over-year and cumulative savings) |

```mermaid
flowchart LR
  D[Dashboard] -->|New Total Cost Analysis| VPS[ValuePropositionCreateSession]
  D --> SL[ExerciseSessionList]
  SL --> SA[Session_AnalysesList]
  SA -->|New cost analysis| CA[CostAnalysisOpen]
  SA -->|open| CA
  CA -->|create / attach / clone structure| CS[CostStructures block]
  CS --> SD[CostStructureDetail]
  SD -->|add / edit item| CIE[CostItemEdit popup]
  CA -->|projection current vs future| CA
  CA --> SUM[CostAnalysisSummary]
  SA -. Salesforce links .-> SF[(Salesforce Lightning)]
```

## 4. Roles and authorisation
- Only system roles; all 6 screens require `Registered`.
- No `Check<Role>` and no ownership filter: `ExerciseSessionList` lists **every** Value Proposition session of every user and of every exercise type (the `ExerciseTypeId` input is not used in the aggregate), with account and opportunity names; `CostAnalysisOpen`, `CostStructureDetail`, `CostAnalysisSummary` open any record by the Id in the URL; writes by Id with no owner check (Core has none, [cvp-core-costanalysis.md](cvp-core-costanalysis.md)).

## 5. Core actions consumed and data created
| Producer (app) | Read | Written / calculated |
|---|---|---|
| CVP_CostAnalysis_CS ([CostAnalysis](cvp-core-costanalysis.md)) | CostAnalysis, CostAnalysisProjection, CostAnalysisStatus, CostAnalysisStructure, CostItem, CostItemCategory/SubCategory/Type, CostItemGroup, CostStructure, SubCategoryCustomLabel | `CostAnalysis_CreateOrUpdate`, `CostAnalysis_SetActive`, `CostAnalysis_ToggleActive`, `CostAnalysisProjection_CreateOrUpdate`, `CostAnalysisStructure_CreateRelation`, `CostStructure_CreateOrUpdate`, `CostStructure_Clone`, `CostItem_CreateOrUpdate`, `CostItemGroup_CreateOrUpdate`, `CostItemGroup_Validate`, `SubCategory_ChangeLabel`, `GetYearList`; entity action `GetCostStructure` |
| CVP_CostAnalysis_BL | | `CalculateAnnualCost`, `GetCalculatedCostItems`, `CostStructure_GetTotal`, `GetTotalsProjectionBySubCategory`, `CostAnalysis_GetProjection`, `CostAnalysis_GetSavings`, `BusinessCase__GetProjection` |
| CVP_ValueProposition_CS/_BL ([Value Proposition](cvp-core-value-proposition.md)) | ExerciseSession, ExerciseType, ExerciseStatus, ExerciseActivityStatus, ProfileSalesforce | `ValuePropositionCreateSession(ExerciseTypeId)` (session created) |
| CVP_Salesforce_CS, CVP_System_CS | Account, Opportunity (+ Competitor, Partner, Person referenced, unused); Country, Region, OperationSize, SalesforceIndustry/Vertical | none |
| Theme / Forge | GenesysSpark_TH (`OpenURLOnOtherTab`), GenesysSpark_LIB, OutSystemsUI, Users | none |

Local server actions: `CostStructure_EditOrCreate` (attach existing structure or create new), `GetTotals` (loops sub-categories calling `CostStructure_GetTotal`), `CostItemGetTotalPerYear` (ListFilter over the item's `YearCosts`), `CostItemSubCategory_GetName` (custom label or default). External systems: Salesforce only as browser links (`https://genesys.lightning.force.com/lightning/r/Opportunity|Account/<id>/view`, hardcoded). No Service Actions, no REST. Consumers of this module: none (`oml map impact`).

## 6. Business rules found in the UI
- Cost item save: growth rate must be empty or a valid decimal; group name validated unique (`CostItemGroup_Validate`) before create; annual cost recalculated on the client through the BL call.
- 5-year horizon fixed in the UI (`GetYearList(NumberOfYears = 5)`, 5 `CostItemYearTotal` columns).
- Deactivating the active analysis calls `CostAnalysis_ToggleActive`; activating calls `CostAnalysis_SetActive` (one active analysis per session, Core rule).
- Projection switch swaps current and future structure ids on the client record and saves it.

## 7. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | Whole app | No roles, no ownership: any `Registered` user lists all VP sessions (account/opportunity names) and opens/changes any analysis, structure or item by Id (§6 IDOR). | Filter sessions by owner/team and type; check ownership in the `_CS` wrappers. |
| MAJOR | `Session_CreateCostAnalysis` | Session_AnalysesList passes `ExerciseSessionId` into the input named `CostAnalysisId`; `Save` writes `CostAnalysis` with only `Name`, never `ExerciseSessionId`: the new analysis is not linked to the session and will not appear in the session's list *(runtime effect unverified)*. | Input `ExerciseSessionId`, assign it before `CostAnalysis_CreateOrUpdate`. |
| MAJOR | `CostItemList` / `CostItemYearTotal` | 5 year blocks per cost item, each a Data Action calling server action `CostItemGetTotalPerYear` that only filters data already on the client (sends the item with its 60 monthly values): 5 server calls per item. Nested tree adds Data Actions / aggregates per category, sub-category (`GetSubCategoriesOnAfterFetch` → `GetTotals` loop) and group; Summary adds one `GetTotalsProjectionBySubCategory` call per sub-category (N+1, §4). | Compute totals once per structure in one BL action; use client functions for filtering. |
| MAJOR | `CostAnalysisOpen/SaveDetail`, `ChangeProjection`, `CostItemEdit/Save` | Whole client-held aggregate records saved through wrappers (mass assignment: `ExerciseSessionId`, `Is_Active`, audit fields can be changed by the client) (§6). | Pass only editable fields; re-read on the server. |
| MAJOR | `ExerciseSessionList` | `ExerciseTypeId` input not applied to the aggregate; the TCO app shows sessions of all exercise types. | Add `ExerciseSession.ExerciseTypeId = ExerciseTypeId`. |
| MAJOR | `Session_Information` | Hardcoded production Salesforce URLs (§2). | Site property. |
| MINOR | Menu | Dashboard highlights `MainMenu.CostAnalysis`, the other screens `MainMenu.ValuePropositions`. | One menu item. |
| MINOR | Leftovers | `DummyData` structures, unused `CostStructureDropdownOnChange` and one unused query, form named `NewBusinessCaseForm` (copied from Business Case), `GetCategories2`, `GetCostAnalysiById`, `ToogleShowMonthList`; consumes `BusinessCase__GetProjection` (double underscore). | Clean up. |
| MINOR | Queries | Single-record aggregates with `max 50`; 4 public elements without description; inline styles. | `max 1`, descriptions, theme classes. |

## 8. Open questions
1. Which `ExerciseType` is the TCO type and should the list be filtered to it and to the user's sessions?
2. Does creating a cost analysis from the session list really leave `ExerciseSessionId` empty in Dev (check a recent row)?
3. Is this app still in use next to the TCO apps (CloudCXTCO, CXEvolutionTCO, PureBridgeTCO) that also use `CVP_CostAnalysis_CS`?

## Observed conventions
| Area | Convention | Examples | Evidence n/total | New / Matches / Contradicts |
|---|---|---|---|---|
| UI flows | Per-concept flows `<Concept>Flow` (CostItemFlow, CostStructureFlow, SummaryFlow) instead of `<Concept>Blocks<Category>` | CostItemFlow | 3/6 flows | Matches TC-OTHER-05 (per-capability flows); differs from TC-UI-01 |
| Navigator | `<App>NavigatorItem` static + `Navigator<App>` block with `Navigate` event | TotalCostNavigatorItem, NavigatorTotalCost | 1/1 | Matches TC-UI-02 (block name order differs) |
| Lists | `StartIndex`, `MaxRecords`, `TableSort`, `OnSort`, `OnPaginationNavigate` | ExerciseSessionList, Session_AnalysesList, CostStructures | 3/3 | New (same as Benchmarks / CI) |
| Popups | `Toggle<X>Popup` / `Show<X>Popup` booleans + `ClosePopup` event | ToggleCreateCostStructurePopup, ShowCostItemEdit, ShowSavingsPopup | 5 | Matches TC-UI-03 (popup part) |
| Exceptions | `TotalCostCommon/OnException` | OnException | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Analysis session | Value Proposition `ExerciseSession` that groups cost analyses for an account/opportunity | ExerciseSessionList, Session_AnalysesList |
| Cost analysis | TCO analysis in a session; one active per session | CostAnalysisOpen |
| Cost structure | Set of cost items (current or future platform) attached to an analysis; can be cloned or reused | CostStructures, CostStructure_Create |
| Projection | Choice of current vs future structure and the 5-year difference | CostAnalysisOpen, Summary_Comparison |
