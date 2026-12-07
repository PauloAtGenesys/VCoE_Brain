# CVP Core CostAnalysis

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 2 modules, both **Service**. Data model: [../01-data-model/CVP_CostAnalysis_CS.md](../01-data-model/CVP_CostAnalysis_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly. Last entity change in Dev: 2024-02-06.

**Function (landscape row):** Total-cost-of-ownership (TCO) engine: cost analyses with current/future cost structures, monthly cost items, five-year totals and savings; used by the Cost Analysis app, the TCO apps and the Benchmark module.

## 1. Purpose
Models a customer's cost of ownership of a contact-center solution so that Value Engineering can show the saving of moving from a **current** to a **future** cost structure. A `CostAnalysis` (optionally attached to a Value Proposition `ExerciseSession`) owns cost structures; a structure owns cost items classified by category (CapEx, CustomerCosts, PlatformCosts) and sub-category (15 static sub-categories), optionally grouped by user-defined groups. The BL computes monthly and yearly costs over five years, structure totals, projections and savings. No UI, no roles, no timers, no REST/SOAP, no Advanced SQL.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_CostAnalysis_CS | Service (Core) | CostAnalysis, CostAnalysisProjection, CostAnalysisStructure, CostItem, CostItemGroup, CostStructure, SubCategoryCustomLabel; static CostAnalysisStatus (New), CostItemCategory, CostItemSubCategory, CostItemType (Calculated, Simple) | Entities, CRUD wrappers, clone, set-active, labels, month/year helpers (18+ public actions), 9 structures |
| CVP_CostAnalysis_BL | Service (Core) | none | Calculation: annual cost, per-year monthly distribution, totals, projection, savings (9 actions, 1 private) |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Cost analysis | Top-level analysis; one **active** per ExerciseSession; status (only `New` exists) | CostAnalysis |
| Cost structure | A set of cost items (e.g. Current vs Future); has a default `GrowthRate` | CostStructure, CostAnalysisStructure (link analysis x structure) |
| Projection | Pair of structures (Current, Future) chosen for comparison, one per analysis | CostAnalysisProjection |
| Cost item | Cost line: type Simple (AnnualCost typed) or Calculated (quantity x unit cost, discount, overhead, allocation); start/end month and year (plus `StartTotalMonth` / `EndTotalMonth`), optional growth rate and growth-start | CostItem |
| Category / sub-category | CapEx (professional services, third-party software, hardware), CustomerCosts (consumption-based, facilities, hardware infrastructure, networking, periodic cost, personnel, ...), PlatformCosts (professional services, software license subscription, software maintenance, ...) | static entities |
| Custom label | Analysis-specific rename of a sub-category | SubCategoryCustomLabel |
| Group | User-defined group of items inside a sub-category and analysis, unique name | CostItemGroup |
| Savings | Year-over-year and cumulative (with percentage of the current cost) difference Current - Future for 5 years | structures CostAnalysisSaving, SavingYoY, SavingCumulative |

## 4. Business rules found in logic
- `CalculateAnnualCost(Quantity, UnitCost, Discount, Overhead, TimeAllocation)`: `Total = Quantity x UnitCost`; x `TimeAllocation/100`; then + Overhead% ; then - Discount%. (Order matters: overhead is applied after allocation, discount after overhead.) Percent inputs are zero-safe.
- `GetCalculatedCostItems(CostStructureId, CostItemGroupId, CostItemSubCategoryId)`: loads the items of a structure (optionally by group and sub-category) and, for each item, loops years 1 to the item's EndYear calling `GetCalculatedCostItemPerYear` (private; builds 12 monthly values = AnnualCost / 12, zero before start month and after end month, growth rate applied from the growth start). **Items x years loop with function calls per item** (N+1 style, bounded by the number of items and 5 years).
- Growth rate: an item growth rate of `-1` means "use the structure's `GrowthRate`" *(inferred from the If on `GrowthRate <> -1`)*.
- `CostStructure_GetTotal(CostStructureId, CostItemSubCategoryId)`: sums AnnualCost, SubTotal and per-year totals (five ListFilter calls per item).
- `CostStructure_GetProjection(Current, Future)`: `Projection = SubTotal(Current) - SubTotal(Future)` (positive = saving).
- `CostAnalysis_GetProjection`: reads the analysis' projection record (max 1) and delegates. `BusinessCase__GetProjection(CostAnalysisId)`: reads the analysis **only if Is_Active**, returns the projection and the active analysis id (note the double underscore in the name).
- `CostAnalysis_GetSavings(Current, Future)`: per year `Current.YearN - Future.YearN`, cumulative sums and `% of current cost` (guarded against division by zero), plus total.
- `CostAnalysis_SetActive`: deactivates the other active analysis of the same `ExerciseSession` and activates this one (read plus two writes, not locked: two concurrent calls may leave two active analyses).
- `CostAnalysis_CreateOrUpdate` sets status `New` on create; `CostAnalysis_ChangeStatus` raises `CostAnalysisNotFound` when missing.
- `CostStructure_Clone`: copies structure and items (one write per item, one transaction); the clone keeps the original item group ids.
- `CostItemGroup_Validate`: group names unique per (sub-category, analysis).
- Other wrappers follow the Core template (audit stamping, no role check).

## 5. Roles, integrations, settings
No roles, no REST/SOAP, no timers, no Advanced SQL, no site properties other than `TenantId`/`TenantName`. User exception `CostAnalysisNotFound`.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_ValueProposition_CS | CVP Core Value Proposition | weak: ExerciseSession, ExerciseType, ExerciseStatus, ExerciseActivityStatus |
| Consumer | CVP_CostAnalysis | CVP App Cost Analysis (Reactive) | strong, BL (7) and CS (30): the main UI |
| Consumer | CVP_Benchmark_BL, CVP_Benchmark_CS | CVP Core Benchmark | weak, 2 each |
| Consumer | CloudCXTCO, CXEvolutionTCO, PureBridgeTCO, TCOBenchmarkCostComparison, TCOBenchmarkCostProjection, SandboxPaulo | TCO Reactive apps | weak, 2 each (a sandbox app consumes production Core: INFO) |
Benchmark_BL / Benchmark_CS consume CostAnalysis_CS; the cycle reported by `oml architecture` (Benchmark_BL -> Benchmark_CS -> VF_Relationships_CS -> BenefitAnalysis_CS -> Benchmark_BL) does not include this app.

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No roles and no ownership check in any write action (`CostAnalysis_*`, `CostStructure_Clone`, `CostItem_*`): a caller can read/modify/clone any analysis by Id | §6 IDOR and missing server-side authorisation | Check that the analysis belongs to the current user / session owner (via ExerciseSession) in the `_CS` wrappers |
| MAJOR | Calculations in the `_BL` loop per item and per year with nested server action calls and 5 ListFilters per item | Cost grows with items x years; used by dashboards | Compute totals with an aggregate/SQL or cache per structure; avoid calling `GetCalculatedCostItems` twice per projection |
| MAJOR | `CostAnalysis_SetActive` not atomic (read-modify-write) | Possible two active analyses | Single Advanced SQL update or unique index on (ExerciseSessionId, active) |
| MAJOR | `CostAnalysisStructure`, `SubCategoryCustomLabel` have no audit attributes; `CostAnalysisProjection`, `CostItem`, `CostItemGroup` no `Is_Active` (hard delete only for items) | Inconsistent with the template | Align |
| MINOR | `CostStructure_Clone` does not remap group ids, copies items without a transaction boundary note | Clone shares groups with the source | Decide intended behaviour |
| MINOR | `CostAnalysisStatus` has a single record `New`; `ChangeStatus` public but no consumer | Unused workflow | Define statuses or remove |
| MINOR | Month arithmetic helpers duplicated as public actions (`StartTotalMonth`, `GetTotalMonthsByMonthAndYear`) and Decimal(37) precision on rates | Precision and API surface | Use Decimal(18,6) or documented |
| INFO | `CostItemSubCategory` static FK to `CostItemCategory`; public unused actions per `oml` (`CostAnalysis_Delete`, `CostStructure_Delete`, ...) | Dead surface | Prune |

## 8. Open questions
1. Is the Projection record created automatically by the UI or by a consumer?
2. What is the expected scale (items per structure, structures per analysis)? Per-item loops may be costly for large structures.
3. Should `CostAnalysisStatus` have more than `New`?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Wrapper | `<Entity>_CreateOrUpdate` stamping audit on create, `GetUserId()`/`CurrDateTime()` | CostItem_CreateOrUpdate | 7/7 read | Matches Wave 2a |
| API descriptions | Public actions in this module carry model descriptions starting "API to ..." | CostStructure_Clone | 12 of about 20 public actions | New |
| Static entities | Id Integer, Label 50, Order, Is_Active | CostItemCategory | 4/4 | Matches Wave 2a |
| Action naming | `<Entity>_<Verb>` for logic too (not only CRUD) | CostStructure_GetTotal, CostAnalysis_GetSavings | 6/9 BL actions | New (baseline prefers VerbNoun for logic) |
| Naming | Double underscore typo | BusinessCase__GetProjection | 1 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| TCO / Cost analysis | Total cost of ownership comparison between a current and a future cost structure | CostAnalysis, CostStructure |
| Cost structure | Set of cost items representing one scenario (Current or Future) | CostStructure |
| CapEx / CustomerCosts / PlatformCosts | Top-level cost item categories | CostItemCategory |
| Projection | Saving = Current subtotal - Future subtotal | CostStructure_GetProjection |
