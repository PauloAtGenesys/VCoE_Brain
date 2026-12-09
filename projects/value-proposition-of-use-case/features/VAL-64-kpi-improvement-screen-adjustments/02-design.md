# VAL-64 — KPI Improvement Screen - Adjustments — Technical Design

Status: Approved (v0.6) by the developer on 2026-12-09 (v0.5 implemented in v8568)
Version: 0.6
Approved by: Paulo Resende (developer) — v0.5 on 2026-12-09 (in conversation, remove the unused input); v0.4 on 2026-12-09 (in conversation); v0.2 on 2026-12-08, v0.3 (section 3.3, how the channel headers are built) on 2026-12-09, in conversation
Based on: 01-spec.md v0.5

Change: v0.6 — slice S4 (R8): CSS tweaks in `KPIReconciliation` (smaller header, selected KPI blue and no bar); a title above the cards built in `KPIReconciliation` from the selected row of `GetPerformanceMetrics` (`ChannelName`, `KPIName`); in `KPIReconciliationDetails` the "Channel:" container is removed and the two column headers renamed; the two headers renamed in `KPIReconciliationDetailsPDF` (its "Channel:" line stays). No data, query or signature change.
Change: v0.5 — after the first staged S3, the input `PerformanceMetricImpactionDirectionId` of `KPIReconciliationRowDetail` is no longer read (UnusedElement warning). The developer chose to remove it: delete the input and the argument in the two callers (`KPIReconciliationDetails`, `KPIReconciliationDetailsPDF`). No behaviour change; the block is private to the module.
Change: v0.4 — slice S3 (R6, R7): new CSS for the channel header, the KPI indent and the selected-KPI marker (§3.3); the sign removed in `KPIReconciliationRowDetail` and in the report Target (§3.1, §3.2). `KPIReconciliationRowDetail` is shared by the popup and the report, so one change serves both. Touch list grows by that block and the module CSS.
Change: v0.3 — §3.3: the channel headers cannot be built by comparing each row with the previous one (the oml expression parser rejects `List.Get(...)`, and Service Studio has no per-row access to the previous row in an expression). Instead: a second aggregate `GetKPIChannels` (one row per channel, no-channel last) drives an outer list of channels; inside each channel an inner list over `GetPerformanceMetrics` shows only the rows of that channel. Same touch list (block `KPIReconciliation`), same behaviour (R3), no change to the data or to the other blocks; one more aggregate to refresh in `OnParametersChanged`.
Change: v0.2 — Max. Records is mandatory on a Reactive aggregate (found by `oml apply`: "Required Property Value: Max. Records must be set"), so "remove Max Records" becomes "set Max. Records to 100" (was 50) on both aggregates.
Model read: `UseCaseValueProposition` published v8565 (Dev, 2026-12-08), read only with `oml`. Lite path: spec and design stay short; no UX step (no new component, only titles, sign and grouping).

## Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| UseCaseValueProposition | End-User (Reactive Web) | Block `KPIReconciliationDetails` (changed) | 4 card titles; Target expression without the "-" prefix and with `Abs`; Max. Records of `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` from 50 to 100 |
| UseCaseValueProposition | End-User | Block `KPIReconciliationDetailsPDF` (changed) | 4 card titles only |
| UseCaseValueProposition | End-User | Block `KPIReconciliation` (changed) | Aggregate `GetPerformanceMetrics`: join `EngagementChannel`, group by channel, sort, Max. Records 50 → 100; list with channel headers |
| UseCaseValueProposition | End-User | Block `KPIReconciliationRowDetail` (changed, v0.4) | Improvement expression without the "-" prefix, absolute value; v0.5: input `PerformanceMetricImpactionDirectionId` removed, and the argument removed from the instances in `KPIReconciliationDetails` and `KPIReconciliationDetailsPDF` |
| UseCaseValueProposition | End-User | Block `KPIReconciliationDetailsPDF` (v0.4, also) | Target card: no "-" prefix, `Abs(ImprovementMath)` |
| UseCaseValueProposition | End-User | Module CSS / block stylesheet (changed, v0.4) | Classes `kpi-list-group` (restyled), `kpi-list-item` (indent), selected-item modifier |

No other module, entity, public action or role changes. No Core, no Advanced SQL, no new dependency (`EngagementChannel` already comes from `CVP_VF_Channel_CS`, used by the same block). Consumers: `KPIReconciliation` only from `Summary` (`PopUpKPI`); `KPIReconciliationDetailsPDF` only from `AnalysisAsset` *(read in the model)*. The signatures of the blocks do not change.

## S4 touch list (v0.6)
| Element | Change |
|---|---|
| `KPIReconciliation` (CSS and layout) | `.kpi-list-group` font-size about 0.875rem (14px); `.kpi-list-item-selected`: no blue left bar, colour `#0774c1`, still bold; new title container above the `KPIReconciliationDetails` instance: `If(ChannelName = "", KPIName, ChannelName + ": " + KPIName)` for the selected KPI (read the selected row; if the selection is only an id, use a local variable set in `SelectKPI` and in `GetPerformanceMetricsOnAfterFetch`, same place as the first-KPI selection); bold, about 1.25rem, accessible as a heading |
| `KPIReconciliationDetails` | remove the container with "Channel:" and the channel name expression (the aggregate keeps the join, still used by other things? check before removing; do not touch the query); header texts "Capability" → "Contributing capability", "Benefit name" → "Benefit or method" |
| `KPIReconciliationDetailsPDF` | same two header texts only |

## Architecture decisions in this design
None. No ADR needed (presentation change inside one module, same layer).

## 1. Canvas placement
All in the End-User module that already owns the blocks. Nothing moves between layers. No logic is added to a Core module (baseline §4 respected).

## 2. Data model
No change.

## 3. Logic and UI by element

### 3.1 `KPIReconciliationDetails` (slice S1)
- **Titles** (Text widgets in the cards): "Initial Value" → "Baseline"; "Improvement" → "Target"; "Result Value" → "Net Difference"; "% Difference" → "Improvement". The four description texts do not change.
  Note: the block has a "Text value=Improvement" card (becomes "Target") and a "% Difference" card (becomes "Improvement"); make sure each rename is done on the right card.
- **Target value** (R2, BR2): today `If(ImpactDirectionId = Decrease, "-", "") + FormatDecimal(ImprovementMath, ...) + " " + ExpressionUnit`. New: no prefix and `Abs(ImprovementMath)` in both `FormatDecimal` calls (the "secs" branch with 0 decimals and the other with 2 stay). The local variable `ImprovementMath` is **not** changed, because the Net Difference card (old Result Value) and the % card use it, so BR1 holds.
- **Row table** (`KPIReconciliationRowDetail`, v0.4, R7/BR6): the Improvement cell is today `If(Direction = Decrease, "-" + FormatDecimal(If(IsCalculated, Rec, Initial) - Result, 2, ".", ","), FormatDecimal(Result - If(IsCalculated, Rec, Initial), 2, ".", ","))`. New: `FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ".", ",")` in both branches, so no prefix and no sign. The Initial and Result cells are unchanged. The column header "Improvement" stays. The block is also used by the report, so the report rows change with it (R7).
- **Limit** (R4): set Max. Records of `GetBenefitAnalysisCalculatorsByBenefitAnalysiId` to 100 (today 50). It cannot be blank in Reactive. The query stays "on demand" with the same filters.
- Not touched: the `ScreenAction` that sums the improvement, `CalculateTotalMeasureConfidenceLevel`, the Data Evidence Level.

### 3.2 `KPIReconciliationDetailsPDF` (slice S1)
Four title renames (R5, done in v0.3). v0.4 (R7): the Target expression loses the `If(ImpactDirectionId = Decrease, "-", "")` prefix and uses `Abs(ImprovementMath)` in both `FormatDecimal` calls, exactly as in the popup. The maths and `ImprovementMath` stay. The report rows change through `KPIReconciliationRowDetail` (§3.1). Popup and report then agree on the sign.

### 3.3 `KPIReconciliation` (slice S2)
- **Aggregate `GetPerformanceMetrics`**: add `with or without EngagementChannel on PerformanceMetric.EngagementChannel = EngagementChannel.Id`; a calculated attribute `NoChannelOrder = If(EngagementChannel.Id = NullIdentifier(), 1, 0)`; group by `KPIId`, `KPIName`, `ChannelName = EngagementChannel.Name` and `NoChannel = NoChannelOrder`; Max. Records 100 (today 50). Filters unchanged (analysis, `IsActive`).
- **Sort** (`order groups by`): `NoChannel` ascending (KPIs with a channel first, "No channel" last), then `ChannelName`, then `KPIName`. The old single sort on `KPIName` is replaced. A pre-group `If(...)` cannot be a group-by expression in the model API, hence the calculated attribute.
- **New aggregate `GetKPIChannels`** (same sources, joins and filters as `GetPerformanceMetrics`, grouped by `NoChannel` and `ChannelName`, sorted `NoChannel`, `ChannelName`, Max. Records 100). Refreshed in `OnParametersChanged` after `GetPerformanceMetrics`.
- **List**: the existing flat list is replaced (widgets recreated, same look): an outer `List` over `GetKPIChannels.List`; for each channel a header container (class `kpi-list-group`, `role="heading"`, `aria-level="3"`, text `If(ChannelName = "", "No channel", ChannelName)`) and an inner `List` over `GetPerformanceMetrics.List` whose row container is `visible` only when `GetPerformanceMetrics.List.Current.ChannelName = GetKPIChannels.List.Current.ChannelName`. Each visible row is the same `kpi-list-item` container with the same style expression, the same `SelectKPI(NewKPI = KPIId)` click and the same bold name. Volume: channels × KPIs, a few dozen at most.
- **CSS** (v0.3: class `kpi-list-group`, no inline style). v0.4 (R6, A6): restyle `kpi-list-group`: font-size about 17 px, bold, navy text, tinted background (about #e6ebf5), 5 px orange accent bar on the left, small radius, padding 10 px 12 px, space above. `kpi-list-item` gets about 26 px of left padding (14 px more than the header text) and a transparent 3 px left border. The selected KPI keeps the existing selection logic (style expression) but the class changes: bold, navy text, left border blue (about #2f6fe0), **no background**. Colours and sizes are checked against the module theme and `os-standards` before the apply; if the theme has tokens, use them instead of fixed values.
- **Selection**: `GetPerformanceMetricsOnAfterFetch` already selects the first row; with the new sort that is the first KPI of the first group (R3). `SelectKPI` is unchanged.
- **Accessibility**: header attributes `role="heading"` and `aria-level="3"` (set in the model).

## 4. Integrations
None.

## 5. Security
No new input, no new entry point, roles unchanged. The existing IDOR finding on this popup (KR-01: `BenefitAnalysisId` taken from the client) is **not** introduced or worsened here; it stays open in the KPI reconciliation assessment. Nothing sensitive is logged.

## 6. Performance
- Raising the limits from 50 to 100 lets the queries return more rows: the KPI list returns one row per KPI (tens), the calculators query one row per calculator of a KPI. Both are single aggregates, no query inside a loop. Expected volume is small; the larger risk is already in the existing per-click server call `CalculateTotalMeasureConfidenceLevel` (KR-05), not changed here.
- The new join adds one table (`EngagementChannel`) to a query that already uses it in the Details block.

## 7. Mobile
Desktop only module (phones and tablets are redirected). No change.

## 8. Deployment and configuration
One module publish (`UseCaseValueProposition`). No site property, no data migration, no timer. Publish after S1 and again after S2 (small slices). The developer merges and publishes in Service Studio.

## 9. Risks
| Risk | Severity | Mitigation |
|---|---|---|
| Popup and report differ on the Target sign for Decrease KPIs | MINOR | Resolved in v0.4 (R7): both drop the sign. Until S3 is published the difference remains, documented in `aha-card.md` |
| `KPIReconciliationRowDetail` is shared: the report rows change too | MINOR | Intended (R7); the test plan checks popup and report rows |
| The style expression of the selected KPI is tied to the old background class | MINOR | Read the current expression with `oml describe` before the apply; keep the selection logic, change only the classes |
| Renaming the wrong card ("Improvement" exists before and after the change) | MINOR | The test plan checks the four titles in order, with an example value per card |
| A "Group By" change in the aggregate changes the number of rows (a KPI with two channels) | MINOR | A KPI has one channel in the model (verified); QA compares the KPI count before and after |
| Overlap with `cvp-core-automation/AHA-TBD-kpi-reconciliation-snapshot` (S4 will change the same blocks) | MINOR | No feature is In development today; coordinate the order before either starts |
| Other developers' unpublished changes in the module (v8563 by linus.ng, 2026-12-07) | MINOR | Check `oml studio versions` and ask the developer to merge first, per the team rule |

## 10. Knowledge base
After the feature, `os-developer` updates `knowledge-base/02-apps/value-proposition-of-use-case.md` (the KPI Improvement popup, grouping by channel, the new card titles) and records it in `06-implementation.md`.

## 11. Verification (feeds `05-test-plan.md`)
Baseline before publishing (`os-visual-check`): the popup and a report of the same analysis, with a Decrease KPI and an Increase KPI, and an analysis with more than 50 KPIs if one exists in Dev. After publishing: the same screens; compare values card by card (they must not change, only titles and the Target sign).
