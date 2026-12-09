# VAL-64 — KPI Improvement Screen - Adjustments — Technical Design

Status: Approved (v0.7) by the developer on 2026-12-09 (in conversation), with the four choices of section 12 (existing inline styles edited in place; new classes for the divider and the blue KPI name; the 28 px below the line as top padding on the container; the empty row removed). Sections up to v0.6 were implemented in v8569.
Version: 0.7
Approved by: Paulo Resende (developer) — v0.7 (section 12, S5) on 2026-12-09 (in conversation); v0.5 on 2026-12-09 (in conversation, remove the unused input); v0.4 on 2026-12-09 (in conversation); v0.2 on 2026-12-08, v0.3 (section 3.3, how the channel headers are built) on 2026-12-09, in conversation
Based on: 01-spec.md v0.6

Change: v0.7 — slice S5 (R9, R10, R11; section 12): title in two parts with a divider and the KPI in blue (`KPIReconciliation`), one divider moved from the right panel to the left panel (`KPIReconciliation`), equal 28 px spacing around the line under the cards (`KPIReconciliationDetails`). Style sheet and widget properties only. S5 builds on S4 (published v8569) in the same blocks. Not yet checked against v8569 (see section 12, first part).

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

## 12. Slice S5 (v0.7): title in two parts, one panel divider, spacing under the cards (R9, R10, R11)
Path: Lite (style sheet and widget properties only; no UX step, the previews were approved by the developer on 2026-12-09, `evidence/private/s5-previews/`). S5 builds on S4 (published v8569) in the same blocks `KPIReconciliation` and `KPIReconciliationDetails`; it edits what S3 and S4 created (`SelectedKPITitle`, `kpi-detail-title`) and removes the empty row left by S4.

### 12.1 Model basis (verified 2026-12-09)
- Checked with `oml studio pull UseCaseValueProposition --version published`: the published version is **v8570**, not v8569. v8570 (2026-12-09 17:11, Paulo Resende) is the dependency republish of the VAL deployment plan (`docs/deployment-plan.md`); its content for these blocks is the same as v8569. **S5 is built on v8570.** The Studio MCP was not used; oml only.
- Verified on that pull (`oml tree`, `oml export`):
  - List `SelectedKPITitleList` > Container `SelectedKPITitle` (style `kpi-detail-title`, `role="heading"`, `aria-level="2"`, visible when `KPIId = SelectedKPI`) > one Expression with the `If(ChannelName = "", KPIName, ChannelName + ": " + KPIName)` text. Matches the design.
  - Left panel `Container[1]/Container[0]`: `border-style: solid; border-width: 0px; margin-right: 0px; padding: 0px 20px 0px 0px;`. Right panel `Container[1]/Container[1]`: `border-color: #c3c6c8; border-style: none none none solid; border-width: 0px 0px 0px 1px; margin-bottom: 10px; padding: 0px 0px 0px 20px;`. Outer `Container[1]`: `border-color: #23272c;`. Matches 12.3 (R10).
  - `KPIReconciliationDetails`: `benefit-kpi-chart-container` has `margin-top: 20px;`; its first child `Container[0]` holds only one empty nested Container (no text, no expression), so it can be **removed** (R11). The table header row has `font-size: 16px; font-weight: bold; margin-top: 10px;`. Matches 12.3 (R11).
- Still to confirm at QA: the live 28 / 28 px measurement (TC-30) and that the removed row was the 21 px element (the model shows only empty containers, the live DOM measured 21 px).

### 12.2 S5 touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| UseCaseValueProposition | End-User (Reactive Web) | Block `KPIReconciliation`, container `SelectedKPITitle` inside List `SelectedKPITitleList` (changed, S4 element, verified on v8570) | R9: content becomes channel Expression + divider Container + KPI Expression |
| UseCaseValueProposition | End-User | Block `KPIReconciliation`, style sheet (changed) | R9: two new classes `kpi-detail-title-divider`, `kpi-detail-title-kpi` |
| UseCaseValueProposition | End-User | Block `KPIReconciliation`, left panel container (unnamed, `inlineStyle`) (changed) | R10: add right border |
| UseCaseValueProposition | End-User | Block `KPIReconciliation`, right panel container (unnamed, `inlineStyle`, instance of `KPIReconciliationDetails`) (changed) | R10: border colour to transparent (width kept 1px) |
| UseCaseValueProposition | End-User | Block `KPIReconciliationDetails`, container `benefit-kpi-chart-container` (`inlineStyle`) (changed) | R11: space above and below the line |
| UseCaseValueProposition | End-User | Block `KPIReconciliationDetails`, empty row (first child of `benefit-kpi-chart-container`) (removed or hidden) | R11 |
| UseCaseValueProposition | End-User | Block `KPIReconciliationDetails`, table header row container (`inlineStyle`) (changed) | R11: margin-top 10px to 0px |

No other module, entity, action, role or signature. `KPIReconciliationDetailsPDF` is not touched (own sheet, no title, no panels). No ADR.

### 12.3 Key decisions and changes in detail
1. One slice, one publish. R9 and R10 live in `KPIReconciliation`; R11 in `KPIReconciliationDetails`.
2. New elements (divider, blue KPI) use **classes in the block style sheet** (baseline: no inline styles). Existing containers that already carry `inlineStyle` (panels, line container, header row) are **edited in place**: inline wins over the class, so the values must be edited where they are.
3. The line under the cards is the `border-top: 1px solid var(--gux-grey-40)` of the class `.benefit-kpi-chart-container` (sheet of `KPIReconciliationDetails`, also `padding: 15px`). The class is **not** edited (its name may also exist in other block sheets); the inline style of the widget overrides it.

**R9 — Title (block `KPIReconciliation`).** Current (published v8569, per S4, *unverified*): List `SelectedKPITitleList` (source `GetPerformanceMetrics.List`) > Container `SelectedKPITitle` (style `kpi-detail-title`, `role="heading"`, `aria-level="2"`, visible when `...Current.KPIId = SelectedKPI`) > one Expression `If(...ChannelName = "", ...KPIName, ...ChannelName + ": " + ...KPIName)`. Class `.kpi-detail-title` (1.25rem, bold, margin-bottom 12px) is in the sheet.
New content of `SelectedKPITitle` (container, its style, role and aria-level stay), three children in this order, `Current` = `GetPerformanceMetrics.List.Current`:
| # | Widget | Type | Style | Visible | Value |
|---|---|---|---|---|---|
| 1 | channel | Expression | none (inherits the current dark text colour) | `Current.ChannelName <> ""` | `Current.ChannelName` |
| 2 | divider | Container, attribute `aria-hidden="true"` | `kpi-detail-title-divider` | `Current.ChannelName <> ""` | empty |
| 3 | KPI | Expression | `kpi-detail-title-kpi` | always | `Current.KPIName` |
Set the margin-left of the two Expressions to `0px` (the model shows `Adaptive` on the Expressions of this module, which may add a space; the gap must be exactly 12 px from the divider margin). The old single Expression (with the ":") is deleted. With no channel only widget 3 renders: the KPI name in `#0774c1`, no line.
CSS appended to the style sheet of `KPIReconciliation` (the rest of the sheet untouched; one edit, lesson of S2):
```
.kpi-detail-title-divider {
  display: inline-block;
  height: 1.1em;
  border-left: 2px solid #7a8794;
  margin: 0 12px;
  vertical-align: text-bottom;
}
.kpi-detail-title-kpi { color: #0774c1; }
```
`display: inline-block` is needed because a Container is a `div`. Heights and margin as measured in the approved preview; `#0774c1` is the same fixed value already used in `.kpi-list-item-selected` and `.card-value--positive` (no theme token exists).

**R10 — One divider, on the left panel (block `KPIReconciliation`).** Both panels are unnamed Containers with `inlineStyle` inside the container with `border-color: #23272c` (read in the v8568-equivalent model; S4 did not touch them, *unverified* for v8569).
| Container | Today | New |
|---|---|---|
| Left (holds `ChannelList`) | `border-style: solid; border-width: 0px; margin-right: 0px; padding: 0px 20px 0px 0px;` | `border-color: #c3c6c8; border-style: solid; border-width: 0px 1px 0px 0px; margin-right: 0px; padding: 0px 20px 0px 0px;` |
| Right (holds `KPIReconciliationDetails`) | `border-color: #c3c6c8; border-style: none none none solid; border-width: 0px 0px 0px 1px; margin-bottom: 10px; padding: 0px 0px 0px 20px;` | same text with `border-color: transparent;` (width 1px and style kept, so the content does not shift) |
Full height: the left panel is a sibling of the right one in the same row, so it stretches to the row height as the old line did (checked in the preview). QA measures it.

**R11 — Spacing under the four cards (block `KPIReconciliationDetails`).** Real structure (v8568-equivalent; the S4 removal of the "Channel:" container is *unverified*):
```
Container benefit-kpi-chart-container  inlineStyle="margin-top: 20px;"      <- class gives border-top 1px (the line) + padding 15px
  Container                                  (row of the old "Channel:" label; unnamed, no style)
    Container                                (empty sibling, unnamed, no style)
    [Container text-align:right "Channel:" + channel Expression: removed by S4, *unverified*]
  Container inlineStyle="font-size: 16px; font-weight: bold; margin-top: 10px;"   <- table header row
  Container list-delimiter ...                (rows)
```
Arithmetic (matches the live measurement): above = `margin-top` 20; below = padding-top 15 + empty row 21 + header margin-top 10 = 46.
| Widget | Change | Result |
|---|---|---|
| `benefit-kpi-chart-container` | `inlineStyle` `margin-top: 20px;` to `margin-top: 28px; padding-top: 28px;` (padding of the other three sides stays 15px from the class) | 28 above the line; 28 of padding below it |
| Empty row (first child) | **Remove** the whole unnamed row Container with its empty child if `oml describe` of the v8569 pull shows no children and no text left in it. If it still holds something that cannot be deleted without data loss (a Text/`&nbsp;`, or any non-empty widget), do not delete: set **Visible = False** (Reactive does not render it, so it takes no space). os-developer states which in `06-implementation.md`. | 0 px |
| Table header row | inline `margin-top: 10px;` to `margin-top: 0px;` (other declarations unchanged) | line to header = 28 |
The 28 px below the line is padding on the container rather than a margin on the header, so it holds for both parts (spec BR9). If the 21 px row turns out not to be this element (it is empty `div`s in the model but 21 px live), the QA measurement fails and the developer reviews with a fresh DOM measurement: do not guess.

**Order of changes (one apply, one publish).** (1) Pull v8569, check `oml studio versions` and `oml studio tabs` (module not open), re-describe both blocks. (2) Style sheet of `KPIReconciliation`. (3) `SelectedKPITitle` content (R9). (4) Panel `inlineStyle` of both containers (R10). (5) `KPIReconciliationDetails`: empty row, container inline, header row inline (R11). (6) `oml apply`, `oml review`, `oml check --diff`: expect 0 new errors/warnings; the review lists changes in exactly two blocks.

### 12.4 Security, accessibility, deployment
- Security: no change (no new input, entry point or role; `Summary` stays `Registered`; Expressions on existing data, escaped by default).
- Accessibility: heading kept (`role="heading"`, `aria-level="2"` stay on `SelectedKPITitle`). The divider is decorative (`aria-hidden="true"`, empty); without ":" the screen reader reads "Inbound Voice Average Handle Time (AHT)" with no pause (a visually hidden separator would be a separate decision, not added). Contrast from the fixed values: `#0774c1` on white about 5.0:1 (AA); the `#7a8794` line is decorative. The panel divider is decorative too. QA re-measures live.
- Deployment: one publish of `UseCaseValueProposition`; no site property, role, data migration or timer. S5 is built on v8569: deploy VAL-64 as one unit (S5 references `SelectedKPITitle` and the S3/S4 sheet). Say it in `aha-card.md`.

### 12.5 Risks and QA deploy markers
| Risk | Severity | Mitigation |
|---|---|---|
| Block CSS may not deploy | MINOR | Markers in the served file `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `kpi-detail-title-divider`, `7a8794`, `kpi-detail-title-kpi`. Inline styles live in the compiled script: `scripts/UseCaseValueProposition.BlocksSupport.KPIReconciliation.mvc.js` must contain `border-width: 0px 1px 0px 0px` (left panel) and `border-color: transparent`; `scripts/...KPIReconciliationDetails.mvc.js` must contain `margin-top: 28px` and `padding-top: 28px` (QA confirms the exact spelling after publish) |
| The 21 px "empty row" is not the removed container | MEDIUM | Live measure after publish (28 / 28 px); if different, stop and re-measure, do not tune blindly |
| Left panel gains 1 px (border) and the right content shifts 1 px | MINOR | Accepted in spec A12; QA measures x of the right content before and after and records it |
| Left panel not full height | MINOR | QA checks the line spans the list height |
| Long channel + KPI names wrap with the inline divider | MINOR | QA checks a long name once |
| Adaptive margin adds a space around Expressions | MINOR | Margin-left `0px`, QA measures the 12 px gaps |
| `SelectedKPITitle` structure differs from the S4 notes (read from docs, *unverified*) | MEDIUM | Re-describe after the v8569 pull before the apply; raise any deviation |
| The S4 test TC-25 ("Channel: KPI" as one text) fails | MINOR | Updated in the test plan (TC-25 superseded by TC-28) |

### 12.6 Overlap with other features (2026-12-09)
S5 builds on S4 (published v8569) in the same blocks; there is no parallel work on them inside VAL-64. For other features see `00-feature.md`, Overlap check.

### 12.7 Technical debt noted (not fixed here)
Colours repeated as fixed values (`#0774c1`, `#c3c6c8`, `#2f6fe0`, `#e6ebf5`); no theme tokens. Inline styles in the two panels remain. Possible later clean-up, out of scope.

### 12.8 Implementation plan
See `04-tasks.md`, slice S5. Studio MCP use: none.

### 12.9 v0.8 (2026-12-09): developer rule "never inline styling" and token fix
Status: Approved by the developer's instruction (2026-12-09). New team rule: no inline styling. S5 styles live in classes, not in `inlineStyle`: `kpi-panel-list` and `kpi-panel-detail` (sheet of `KPIReconciliation`), `kpi-detail-line` (compound with `benefit-kpi-chart-container`) and `kpi-detail-table-header` (own sheet of `KPIReconciliationDetails`). The touched widgets end with no inline style; 12.3 values are unchanged, so **no change to the visual result**. Token check: no exact `--gux-*` or other token exists for `#0774c1`, `#c3c6c8`, `#7a8794`; they stay as hex (nearest tokens in `06-implementation.md`). Where 12.2, 12.3 and 12.5 say "inlineStyle" for S5, read "class" and, for QA markers, see `06-implementation.md` (S5 rework). Inline styles on 14 untouched widgets are listed there as follow-up.

### 12.10 v0.9 (2026-12-09): colour tokens created and used; no visual change
Status: Approved by the developer's instruction (2026-12-09: "create tokens from those colors and use them"). Three new custom properties in a `:root` block of the `KPIReconciliation` style sheet (the module has no own web theme; `GenesysWeb_TH` is shared and is not touched): `--ucvp-kpi-accent` `#0774c1`, `--ucvp-panel-line` `#c3c6c8`, `--ucvp-title-divider` `#7a8794`. Used by `.kpi-detail-title-kpi`, `.kpi-list-item-selected` (S4 rule, same value), `.kpi-panel-list` and `.kpi-detail-title-divider`. The `KPIReconciliationDetails` sheet rules of S5 use no token (the block is also on the report screen). Where 12.3 shows the hex in these rules, read the token; computed colours are unchanged, so no change to the visual result. Detail and QA markers in `06-implementation.md`.

