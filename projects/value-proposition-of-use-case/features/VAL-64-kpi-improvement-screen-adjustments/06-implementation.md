# VAL-64 — Implementation log

Developer role: os-developer (staged files); the developer merged and published in Service Studio. Module: `UseCaseValueProposition`, Dev.

## Slices
| Slice | Source | Staged (sha256 start) | Review | Published |
|---|---|---|---|---|
| S1 (R1, R2, R4 calculators, R5) | published v8565 | `UseCaseValueProposition_S1.oml` (`b7195630…`) | APPROVED (07-review.md) | v8566, 2026-12-08 23:43 UTC |
| S2 (R3, R4 list) | published v8566 | `UseCaseValueProposition_S2.oml` (`64050ca2…`) | APPROVED WITH COMMENTS (finding 1 accepted by the developer) | v8567, 2026-12-09 00:11 UTC |

Specs applied: `spec/s1.json`, `spec/s2.json`. Each slice: `oml spec check` ok, `oml apply` saved with 0 new errors and 0 new warnings, `oml review` 0 risks, `oml check --diff` 0 introduced, `oml validate` 0 errors (124 warnings, all present before). `oml install` only after the developer's explicit "yes" for that command; backups in `evidence/private/working/*.bak`. `oml publish` and `oml references` were never run. The developer merged and published.
Before each slice: `oml studio versions` showed no publication newer than the one pulled (v8565, then v8566); no module was open in Studio at install time.

## Deviations from the first design, and how they were handled
1. **Max. Records is mandatory** on a Reactive aggregate ("Required Property Value: Max. Records must be set"): "no limit" became 100. Spec v0.3, design v0.2, approved by the developer on 2026-12-08. The PO is to be told.
2. **Channel headers:** the model parser rejects `List.Get(...)`, so a header cannot be shown by comparing a row with the previous one. Design v0.3 builds them with a second aggregate `GetKPIChannels` and nested lists. Approved by the developer on 2026-12-09.
3. **Target expression:** several `set` edits on the same widget in one spec overwrite each other (each reads the original text), so the Target expression is written in a single edit with the whole new text. Found by comparing `oml describe` with the intended result before reviewing.
4. **Sort:** an aggregate "group by" cannot take an `If(...)` expression, so a calculated attribute `NoChannelOrder` is grouped as `NoChannel`; the old single sort on `KPIName` was replaced by `NoChannel, ChannelName, KPIName`.

## TrueChange / warnings
No new error and no new warning in either slice. The 124 warnings of the module existed before and are not part of this feature. `oml review` lists 10 to 11 unreadable parts (a GroupBy cast error in other blocks and screens); they are not compared and are unrelated to the touched blocks.

## Service Studio MCP
Not used. All reads and changes went through `oml`. Studio was started by the developer's permit and left open at the developer's request.

## Reads outside Dev
none. Dev reads: Backoffice "Exercise Sessions" page and the SQL Sandbox (SELECT only) to pick test data; the session 7977 was opened (the developer accepted that opening a named session marks it Completed and logs a visit).

## Knowledge base
Updated `knowledge-base/02-apps/value-proposition-of-use-case.md`: new section 3.4 (KPI Improvement popup as of v8567) and an "Updated 2026-12-09" line. No entity, public action, role or integration changed, so the data-model file and `05-open-questions.md` needed no change.

## Notes for QA (deploy markers)
- S1: `Net Difference` in `scripts/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.mvc.js`.
- S2: `kpi-list-group` in `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css` and `GetKPIChannels` in the matching `.mvc.js`.

## Team conventions
No new convention (the reviewer's table: none new; the block-level CSS class pattern already exists).

## Slice 3 (R6, R7; spec and design v0.4) — staged 2026-12-09
Source: published v8567 (`oml studio versions` showed nothing newer). Spec `spec/s3.json` (`oml spec check` ok); staged `evidence/private/staged/UseCaseValueProposition_S3.oml`.
| Element | Module | Type | Change |
|---|---|---|---|
| `KPIReconciliation` (block style sheet) | UseCaseValueProposition | CSS | `.kpi-list-group`: 17px bold, navy (`--gux-brand-navy`), background `#e6ebf5`, 5px left bar (`--gux-brand-orange`, fallback `#ff4f1f`), radius 4px, padding 10px 12px, margin 10px 0 4px. `.kpi-list-item`: padding-left 26px, 3px transparent left border. `.kpi-list-item-selected`: bold, navy, left border `#2f6fe0`, transparent background. The style expression of `KPIItem` is unchanged (same selection logic and class names); the header stays a non-clickable container. |
| `KPIReconciliationRowDetail` Improvement cell | UseCaseValueProposition | Expression | `FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ".", ",")` |
| `KPIReconciliationDetailsPDF` Target card | UseCaseValueProposition | Expression | "-" prefix removed; `Abs(ImprovementMath)` in both `FormatDecimal` calls; `ImprovementMath` untouched |
Results: `oml apply` saved, 0 new errors, 1 new warning; `oml review` 3 changes, 0 risks; `oml check --diff` 0 introduced, 0 fixed. Whole new text written in one edit per widget (lesson of S1); the three changes in the review match the intent. `oml install`, `publish` and `references` not run; Studio not touched; baseline S3.0 not captured.
- **New warning (UnusedElement):** input `PerformanceMetricImpactionDirectionId` of `KPIReconciliationRowDetail` is no longer read, because the formula no longer branches on direction. The parameter was not removed (callers pass it; removing it is outside the design touch list). Decision for the developer: accept, or add a design change to remove it and its two callers.
- **Colours:** the theme module is not readable by name through `oml`; only `--gux-brand-navy` and `--gux-brand-orange` are known tokens (already used in the module). The tint `#e6ebf5` and the selection blue `#2f6fe0` are fixed values (no token found).
- Deploy marker for QA: `border-left-color: #2f6fe0` (or `e6ebf5`) in `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`.

### Slice 3, update for design v0.5 (unused input removed) — staged 2026-12-09
Source: published v8567 again (`oml studio versions` showed no newer version; no module open in Studio). Spec `spec/s3b.json` = `spec/s3.json` plus three deletions; staged `evidence/private/staged/UseCaseValueProposition_S3b.oml` (supersedes `UseCaseValueProposition_S3.oml`, which has the warning). `oml spec check --module` ok.
| Element | Module | Type | Change |
|---|---|---|---|
| `KPIReconciliationRowDetail` input `PerformanceMetricImpactionDirectionId` | UseCaseValueProposition | Block input | Removed (block is private; the other six inputs are unchanged) |
| `KPIReconciliationDetails` instance of `KPIReconciliationRowDetail` | UseCaseValueProposition | Block argument | Argument `PerformanceMetricImpactionDirectionId` removed |
| `KPIReconciliationDetailsPDF` instance of `KPIReconciliationRowDetail` | UseCaseValueProposition | Block argument | Argument `PerformanceMetricImpactionDirectionId` removed |
Callers checked: `oml describe` over all 84 flow nodes (screens and blocks) of v8567 found `KPIReconciliationRowDetail` only in `KPIReconciliationDetails` and `KPIReconciliationDetailsPDF`.
Results: `oml apply --user-approved` saved, `newErrors` 0, `newWarnings` 0 (the delete of the input needed approval: given by the developer's v0.5 approval of exactly this removal, recorded in the `02-design.md` header). `oml review`: 4 changed blocks, 1 risk (rule 3, the intended input deletion, private block, no external consumers), `newFindings` 0 (the 11 "unreadable" parts are existing GroupBy aggregates, as in earlier slices). `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged: the UnusedElement warning is gone. `oml describe` of the staged file: the three S3 changes intact (CSS of `KPIReconciliation`, Improvement cell `FormatDecimal(Abs(Result - If(IsCalculated, Rec, Initial)), 2, ".", ",")`, report Target card with `Abs(ImprovementMath)` and no "-" prefix); both callers pass six arguments, none for the removed input. `oml install`, `publish`, `references` not run; Studio not touched; S3.0 baseline still open.
- Supersedes the "Decision for the developer" in the warning note above: removal chosen and done. Manual step for the developer in the merge: expect the deleted input and two deleted arguments in the Compare and Merge.

### Slice 3, update for review finding 2 (font-size in rem) — staged 2026-12-09
Source: published v8567 again (`oml studio versions UseCaseValueProposition` showed v8567 as the newest; no Studio module opened). Spec `spec/s3c.json` = `spec/s3b.json` with one value changed: in the single CSS edit of `KPIReconciliation`, `.kpi-list-group` `font-size: 17px` becomes `font-size: 1.0625rem` (reviewer finding 2, accepted by the developer 2026-12-09). Nothing else changed. `oml spec check --module` ok; staged `evidence/private/staged/UseCaseValueProposition_S3c.oml` (supersedes `UseCaseValueProposition_S3b.oml`).
| Element | Module | Type | Change |
|---|---|---|---|
| `KPIReconciliation` (block style sheet) | UseCaseValueProposition | CSS | `.kpi-list-group` `font-size: 1.0625rem` (was `17px`; same visual size, follows the user's text-size setting) |
Results: `oml apply --user-approved` (only for the input deletion approved in design v0.5) saved, `newErrors` 0, `newWarnings` 0. `oml review`: 4 changed blocks, 1 risk (rule 3, the intended input deletion), `newFindings` 0 (same 11 unreadable GroupBy parts as before). `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. `oml describe --css` of the staged file shows `font-size: 1.0625rem`; the other S3 changes are intact (Improvement cell formula, report Target card with `Abs(ImprovementMath)`, no reference left to the removed input). `oml install`, `publish`, `references` not run; Studio not touched. The deploy marker for QA becomes `1.0625rem` in `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`. S3.0 baseline is being captured separately.

### Slice 3 published — 2026-12-09
Published by the developer as v8568 (uploaded 2026-12-09T14:24:47Z by paulo.resende; v8567 before). Deploy markers `1.0625rem`, `#2f6fe0`, `#e6ebf5` confirmed live in the served block CSS. QA after-checks in `05-test-plan.md` §5.5. `oml install`, `publish`, `references` not run by QA.

### Knowledge base, slice 3 (task S3.8) — 2026-12-09
Updated `knowledge-base/02-apps/value-proposition-of-use-case.md`, section 3.4 and the "Updated" line (module version v8568): channel header style, selected KPI marker, Improvement column without sign, removed input `PerformanceMetricImpactionDirectionId` of `KPIReconciliationRowDetail`, report Target without sign. Marked unverified: the report at runtime (only the published block was checked statically) and the contrast of navy on the tint was computed from live values by QA, not by `oml`. No entity, public action, role or integration changed, so the data-model file and `05-open-questions.md` needed no change. `regression.md` and `aha-card.md` updated in the same task. No model change, no `oml install` or `publish`.

## Slice 4 (R8; spec v0.5 and design v0.6) — staged 2026-12-09
Source: published v8568 (`oml studio versions UseCaseValueProposition` showed v8568 as the newest; no Studio module opened). Pulled to `evidence/private/working/UseCaseValueProposition_v8568.oml`. Spec `spec/s4.json` (`oml spec check --module` ok); staged `evidence/private/staged/UseCaseValueProposition_S4.oml`.
| Element | Module | Type | Change |
|---|---|---|---|
| `KPIReconciliation` (block style sheet) | UseCaseValueProposition | CSS | `.kpi-list-group` `font-size: 0.875rem` (was `1.0625rem`). `.kpi-list-item-selected`: left bar removed (`border-left-color` gone; `.kpi-list-item` keeps its 3px transparent border, so the indent does not move), `color: #0774c1`, still bold, `background-color: transparent`. New class `.kpi-detail-title` (`font-size: 1.25rem`, bold, `margin-bottom: 12px`). One edit for the whole changed part of the sheet. |
| `KPIReconciliation` right-hand container, above the `KPIReconciliationDetails` instance | UseCaseValueProposition | Widgets | New List `SelectedKPITitleList` (source `GetPerformanceMetrics.List`, no new query) with Container `SelectedKPITitle` (style `kpi-detail-title`, `role="heading"`, `aria-level="2"`, visible when `GetPerformanceMetrics.List.Current.KPIId = SelectedKPI`) holding an Expression `If(...ChannelName = "", ...KPIName, ...ChannelName + ": " + ...KPIName)`. No local variable, no change to `SelectKPI` or `GetPerformanceMetricsOnAfterFetch`. |
| `KPIReconciliationDetails` | UseCaseValueProposition | Widgets, Text | Right-aligned container with Text "Channel:" and the channel Expression removed (query untouched; the empty sibling container in that row stays, no style, no height). Header Texts "Capability" to "Contributing capability" and "Benefit name" to "Benefit or method". |
| `KPIReconciliationDetailsPDF` | UseCaseValueProposition | Text | The same two header renames only; its "Channel:" line is kept. |
Results: `oml apply` (no `--user-approved` needed) `saved: true`, `newErrors` 0, `newWarnings` 0. `oml review`: 3 changed blocks, 0 risks, `newFindings` 0 (same 11 unreadable GroupBy parts as before). `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. `oml describe` of the staged file confirms the CSS, the title widget, the removed container and the four header texts; no formula, query or value changed (BR1). `oml install`, `publish`, `references` not run; Studio not touched; S4.0 baseline not captured here.
- **Title wiring:** the selection is held only as the id `SelectedKPI`, and `SelectKPI` receives only the id. To avoid a new variable and a change to the click arguments, the title is a List over the already loaded `GetPerformanceMetrics.List` that renders only the row whose `KPIId = SelectedKPI` (one row: a KPI has one channel). It is right on first open because `GetPerformanceMetricsOnAfterFetch` sets `SelectedKPI` before the render. The List keeps the default style `list list-group`, as `KPIList` does.
- **Colour:** `#0774c1` is a fixed value (also fixed in `card-value--positive` of `KPIReconciliationDetails`); no token exists, so it is repeated in the `KPIReconciliation` sheet.
- **Layout check for QA:** the header row of the calculator table has no inline widths in the model; "Contributing capability" is longer than "Capability" and may wrap in a narrow column. Check alignment with the rows in the popup and the report.
- **Deploy markers for QA:** in `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `0.875rem`, `kpi-detail-title`, `color: #0774c1`; in the compiled scripts of `KPIReconciliationDetails` and `KPIReconciliationDetailsPDF`: the texts `Contributing capability` and `Benefit or method`.
- Manual step for the developer in the merge: expect one removed container in `KPIReconciliationDetails` and one added List in `KPIReconciliation`.

### Slice 4 published — 2026-12-09
Published by the developer as v8569 (uploaded 2026-12-09T15:37:39Z by paulo.resende; v8568 before). Deploy markers `0.875rem`, `kpi-detail-title`, `color: #0774c1` confirmed live in the served block CSS; the two new header texts confirmed in the published module. QA after-checks in `05-test-plan.md` §5.7. `oml install`, `publish`, `references` not run by QA.

### Slice 4 closing documents (S4.8) — 2026-12-09
Docs only (no model touched, no `oml install`/`publish`). **Knowledge base updated:** `knowledge-base/02-apps/value-proposition-of-use-case.md`, section 3.4 and header date: module version v8569; channel titles 14px; selected KPI bold `#0774c1` with no bar; title `<Channel>: <KPI>` above the cards (List over `GetPerformanceMetrics.List` filtered by `SelectedKPI`, `aria-level` 2); "Channel:" line removed from the popup block and kept in the report block; headers `Contributing capability` and `Benefit or method` in popup and report; fixed colour `#0774c1` repeated in three places; report runtime still *unverified*; leftover empty container and unused `EngagementChannel` join noted. Open question in `05-open-questions.md`: none answered. `regression.md` (TC-23..27) and `aha-card.md` (v0.5) updated; `00-feature.md` status and Definition of Done updated.

## Observed conventions
none new

## Slice 5 (R9, R10, R11; spec v0.6 and design v0.7) — staged 2026-12-09
Source: published **v8570** (`oml studio versions UseCaseValueProposition` showed v8570 as the newest; `oml studio tabs` empty, no Studio module opened, Studio MCP not used). Pulled to the scratchpad (`UCVP-v8570.oml`, sha256 `cfd5195763ca84530ab9ef50e74b86a32ba5aace1e0acd08ce5ff06c2adb7ba4`). Spec `spec/s5.json` (`oml spec check --module` ok); staged `evidence/private/staged/UseCaseValueProposition_S5.oml`.
| Element | Module | Type | Change |
|---|---|---|---|
| `KPIReconciliation` (block style sheet) | UseCaseValueProposition | CSS | Appended `.kpi-detail-title-divider` (inline-block, 1.1em, `border-left: 2px solid #7a8794`, margin `0 12px`, `vertical-align: text-bottom`) and `.kpi-detail-title-kpi { color: #0774c1; }` after `.kpi-detail-title`; rest of sheet unchanged. |
| `SelectedKPITitle` (container kept: style, `role="heading"`, `aria-level="2"`, Visible) | UseCaseValueProposition | Widgets | Old single Expression with the ":" removed. New children: Expression `Current.ChannelName` (Visible `ChannelName <> ""`, margin-left 0px); Container `kpi-detail-title-divider` (`aria-hidden="true"`, Visible `ChannelName <> ""`, empty); Expression `Current.KPIName` (style `kpi-detail-title-kpi`, margin-left 0px). |
| Left panel container (unnamed, holds `ChannelList`) | UseCaseValueProposition | inlineStyle | `border-color: #c3c6c8; border-style: solid; border-width: 0px 1px 0px 0px; margin-right: 0px; padding: 0px 20px 0px 0px;` |
| Right panel container (unnamed, holds `KPIReconciliationDetails`) | UseCaseValueProposition | inlineStyle | `border-color: transparent;` (style `none none none solid`, width `0 0 0 1px` kept, so no shift) |
| `benefit-kpi-chart-container` (`KPIReconciliationDetails`) | UseCaseValueProposition | inlineStyle | `margin-top: 20px;` to `margin-top: 28px; padding-top: 28px;` |
| Empty row (first child of `benefit-kpi-chart-container`) | UseCaseValueProposition | Container | **Removed** (not hidden): `oml tree` on v8570 showed one empty child Container with only the default Visible expression, no Text, no Expression, no widget. |
| Table header row | UseCaseValueProposition | inlineStyle | `margin-top: 10px;` to `margin-top: 0px;` |
Real model checked against design 12.3 before the apply: all matched (title structure, panel inline styles, line container `margin-top: 20px`, header row, empty row).

Results: `oml apply` (no `--user-approved` needed) `saved: true`, `newErrors` 0, `newWarnings` 0, `problems` 0. One tool warning, not a TrueChange one: Reactive ignores Visible on an Expression (the channel Expression). No visual effect, because an empty ChannelName renders nothing; the divider carries the real Visible. Kept as in design 12.3; the developer can drop that property in the merge if wanted. `oml review`: 2 changed blocks (`KPIReconciliation`, `KPIReconciliationDetails`), 0 risks, `newFindings` 0 (same 11 unreadable GroupBy parts as before). `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. `oml install`, `publish`, `references` not run; Studio not touched.

### S5.0 baseline (before, live Dev, v8570, session 7977)
`node tools/browser/visual-check.js evidence/private/visual-scenario.local.json --phase before`: 9 shots ok, 2 console errors each (tag manager CORS, as before), the one MISSING text `Channel:Inbound Voice` is expected (removed in S4); screenshots in `evidence/private/visual/before-*.png`. The scenario does not measure geometry, so a one-off script (scratchpad `s5base.js`, via `tools/browser/shot.js` login state) measured all 9 KPIs: `evidence/private/s5-before-values.json`.
- Title: one `span`, text `<Channel>: <KPI>` (or the KPI alone when no channel), colour `rgb(39, 43, 48)`, 20px, weight 700, all in one colour.
- Line under the cards (`benefit-kpi-chart-container`): top border `1px solid rgb(195, 202, 212)`; 20 px from the bottom of the cards to the line, 47 px from the line to the top of the "Contributing capability" text (46 to the header row plus the text offset), same on all 9 KPIs.
- Panels: left panel has no border; right panel `border-left: 1px solid rgb(195, 198, 200)`; left panel x 31.5, width 275.39; right panel x 306.89; right content x 342.89. The left panel is taller than the right one (589 vs 330 to 386 px), so it already stretches to the row height.
After S5, expect 28 above, 28 + header text offset below (about 29), title in two colours, right content x 342.89 + 1 or unchanged to be recorded by QA (A12).

### Deviations from design
None. (Note only: the Visible on the channel Expression is ignored by Reactive, see above.)

### Notes for QA (S5 deploy markers)
- `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `kpi-detail-title-divider`, `7a8794`, `kpi-detail-title-kpi`.
- `scripts/UseCaseValueProposition.BlocksSupport.KPIReconciliation.mvc.js`: `border-width: 0px 1px 0px 0px` and `border-color: transparent`.
- `scripts/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.mvc.js`: `margin-top: 28px` and `padding-top: 28px` (confirm exact spelling after publish).
- Manual step for the developer in the merge: expect in `KPIReconciliation` 3 widgets added and 1 removed under `SelectedKPITitle`, and in `KPIReconciliationDetails` one removed container.
- KB, regression and `aha-card.md` stay untouched until after publish (S5.10).

### Slice 5 rework (design v0.8, 2026-12-09): no inline styling, token check
Two instructions from the developer, 2026-12-09: (1) new team rule **never inline styling**; (2) fix the reviewer's MINOR (no new hard-coded hex where a token exists). Same source (v8570). Spec `spec/s5.json` (v2; v1 kept as `spec/s5-v1-inline.json`); staged `evidence/private/staged/UseCaseValueProposition_S5.oml` (v1 kept as `UseCaseValueProposition_S5-v1-inline.oml` for the review diff). The "Done" table above describes v1; where it differs, this section wins.
| Widget | Was (inline) | Now |
|---|---|---|
| Left panel (`KPIReconciliation`, `Container[1]/Container[0]`) | `border-style: solid; border-width: 0px; margin-right: 0px; padding: 0px 20px 0px 0px;` (+ new right border) | no inline; Style `"kpi-panel-list"`: `border-color: #c3c6c8; border-style: solid; border-width: 0 1px 0 0; margin-right: 0; padding: 0 20px 0 0;` |
| Right panel (`Container[1]/Container[1]`) | `border-color: #c3c6c8; border-style: none none none solid; border-width: 0 0 0 1px; margin-bottom: 10px; padding: 0 0 0 20px;` | no inline; Style `"kpi-panel-detail"`: same, `border-color: transparent` (box unchanged, no shift) |
| Line container (`KPIReconciliationDetails`, `Container[1]`) | `margin-top: 20px;` | no inline; Style `"benefit-kpi-chart-container kpi-detail-line"`; rule `.benefit-kpi-chart-container.kpi-detail-line { margin-top: 28px; padding-top: 28px; }` (compound selector so it beats the `padding: 15px` of the base class whatever the sheet order; base class not edited) |
| Table header row (`Container[1]/Container[1]` of the above) | `font-size: 16px; font-weight: bold; margin-top: 10px;` | no inline; Style `"kpi-detail-table-header"`: `font-size: 16px; font-weight: bold; margin-top: 0;` |
Sheets: the two panel classes go in the sheet of `KPIReconciliation` (after `.kpi-detail-title-kpi`); the two Details classes go in the **own sheet of `KPIReconciliationDetails`** (the one that already holds `.benefit-kpi-chart-container`), appended after `.stat-card--info`. The divider and blue KPI name already used classes (kept).
**Tokens (os-reviewer MINOR).** Read from the live Dev page (all 299 custom properties, computed on `:root`): **no exact token exists for any of the three colours, so all three stay as hex and the look is unchanged.** `#0774c1` (KPI blue; also already hex in `.kpi-list-item-selected` and `.card-value--positive`): nearest `--color-blue` `#1a79cb` / `--color-info` `#017aad`, neither equal; nearest `--gux-*` blue is `--gux-blue-60` `#2a60c8`. `#c3c6c8` (panel line): nearest `--gux-grey-40` `#c3cad4` (the token the line under the cards already uses via `.benefit-kpi-chart-container`). `#7a8794` (title divider): nearest `--gux-black-100` `#77828f`. Developer decision pending: accept the nearest tokens (a small visible colour change) or keep the hex.
Results: `oml spec check --module` ok; `oml apply` `saved: true`, `newErrors` 0, `newWarnings` 0 (same Visible-on-Expression tool note). `oml review`: 2 changed blocks, 0 risks, `newFindings` 0, 2 style sheets changed. `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. `oml export` of the staged file: none of the four touched widgets has an `inlineStyle` left.
**Follow-up (not done, out of S5 scope):** inline styles remain on **14 widgets S5 does not touch**. `KPIReconciliation` (5): `PopupHeader`, `PopupHeader/TitleBox`, `PopupHeader/Container[1]`, `PopupHeader/Container[1]/Container[0]`, outer `Container[1]` (`border-color: #23272c`). `KPIReconciliationDetails` (9): `Container[0]/Container[3]`; header-row cells `Container[1]/Container[1]/Container[2..4]` (3, `text-align: right`); `Container[1]/Container[2]` (list-delimiter) and its `List/.../Container[0]/Container[0]` row (`#c3c6c8` borders); `Container[1]/Container[3]` and its `Expression[2]`; the Tooltip placeholder container (`font-size: 14px`). `KPIReconciliationDetailsPDF` not inspected.
**Deploy markers for QA (v0.8; replace those above).** In `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: `kpi-detail-title-divider`, `7a8794`, `kpi-detail-title-kpi`, `.kpi-panel-list`, `border-width: 0 1px 0 0`, `.kpi-panel-detail`, `border-color: transparent`. In `css/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.css`: `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px`, `.kpi-detail-table-header`. The scripts no longer carry the S5 declarations (they are not inline). Check on the live DOM: the two panels, the line container and the header row have no `style` attribute; the computed values are as in design 12.3 (28 above / 28 below, 1px left border, transparent 1px right-panel border).

## Observed conventions
none new

### S5: install (2026-12-09)
`os-reviewer` second review (v0.8): APPROVED WITH COMMENTS (no BLOCKER or MAJOR; `07-review.md`). Developer's explicit "yes" for `oml install` given in conversation, after the review. `oml install` of `evidence/private/staged/UseCaseValueProposition_S5.oml` into `evidence/private/working/UseCaseValueProposition_v8570.oml` (a copy of the published v8570). Backup: `evidence/private/working/UseCaseValueProposition_v8570.oml.20261209-202841.bak`. sha256 of the installed file: `A38E0C85…55710CE`. `oml publish` and `oml references` not run. Waiting for the developer to open the file, check the Compare-and-Merge (including that the `GetPerformanceMetrics` aggregate shows a

### Slice 5, third pass (design v0.9, 2026-12-09): colour tokens created and used
Developer's instruction: "create tokens from those colors and use them". Spec `spec/s5.json` (v3; v2 kept as `spec/s5-v2-hex.json`); staged `evidence/private/staged/UseCaseValueProposition_S5.oml` (v2 kept as `UseCaseValueProposition_S5-v2-hex.oml`; v1 as `...-v1-inline.oml`). Where this section differs from the two above, this one wins.
**Where defined.** `UseCaseValueProposition` has **no own web theme**: its only theme element is the private `EmailTheme`; the web theme is `GenesysWeb_TH` (shared, not touched). So the tokens are defined in a `:root { ... }` block in the **style sheet of block `KPIReconciliation`**, after `.kpi-detail-title`. No theme module touched, no republish of a theme. Because the definitions load with the block CSS, they are available whenever the popup is on screen. `KPIReconciliationDetails` is also used on the report screen, where `KPIReconciliation` is not loaded: its sheet rules from S5 (`.benefit-kpi-chart-container.kpi-detail-line`, `.kpi-detail-table-header`) are spacing and font only and use **no token** (checked), so the report cannot lose a colour. The existing `.card-value--positive { color: #0774c1 }` in the Details sheet is not S5 and stays hex (a token defined only in `KPIReconciliation` could be missing there).
| Token (new) | Value | Role | Used in |
|---|---|---|---|
| `--ucvp-kpi-accent` | `#0774c1` | KPI accent blue | `.kpi-detail-title-kpi`, `.kpi-list-item-selected` (S4 rule, same value: no visual change) |
| `--ucvp-panel-line` | `#c3c6c8` | divider line between panels | `.kpi-panel-list` (`border-color`) |
| `--ucvp-title-divider` | `#7a8794` | decorative divider in the title | `.kpi-detail-title-divider` (`border-left`) |
Naming: the live page has 299 custom properties by prefix (`--gux-*` 85, `--color-*` 112, `--ggwst-*` 6, `--heading-*`, ...); none starts with `--ucvp-` (checked), so no existing name is reused or overridden and no existing value changed. The prefix `ucvp` namespaces the module (as `ggwst` does for the Genesys web theme) and the rest says the role, not the colour, so a later value change does not make the name a lie. The rules use `var(--ucvp-...)` with no fallback hex (same-sheet definition; a fallback would keep the hex duplicated). `.kpi-panel-detail` keeps `border-color: transparent` (not a token).
Results: `oml spec check --module` ok; `oml apply` `saved: true`, `newErrors` 0, `newWarnings` 0 (same Visible-on-Expression tool note); `oml review`: 2 changed blocks, 2 style sheets, 0 risks, `newFindings` 0; `oml check --diff`: 0 introduced, 0 fixed, 130 unchanged. Other hex values in the sheets (`#e6ebf5`, the `#ff4f1f` fallback, `#0774c1` in the Details sheet) are not S5 and were not touched.
**Deploy markers for QA (v0.9; replace the v0.8 list).** In `css/UseCaseValueProposition.BlocksSupport.KPIReconciliation.css`: definitions `--ucvp-kpi-accent: #0774c1;`, `--ucvp-panel-line: #c3c6c8;`, `--ucvp-title-divider: #7a8794;`; usages `color: var(--ucvp-kpi-accent)` (twice), `border-color: var(--ucvp-panel-line)`, `border-left: 2px solid var(--ucvp-title-divider)`; classes `.kpi-panel-list`, `.kpi-panel-detail`, `kpi-detail-title-divider`, `kpi-detail-title-kpi`. In `css/UseCaseValueProposition.BlocksSupport.KPIReconciliationDetails.css`: `.benefit-kpi-chart-container.kpi-detail-line`, `margin-top: 28px`, `padding-top: 28px`, `.kpi-detail-table-header`. Runtime check: `getComputedStyle(document.documentElement).getPropertyValue('--ucvp-kpi-accent')` (and the other two) must be non-empty; computed colours `rgb(7, 116, 193)`, `rgb(195, 198, 200)`, `rgb(122, 135, 148)`; no `style` attribute on the four touched widgets. `05-test-plan.md` TC-33 updated with these markers; TC-28 to TC-32 keep their expected colours (same values).

## Observed conventions
none new

### S5: install of the token version (2026-12-09)
`os-reviewer` third review (v0.9, tokens): APPROVED WITH COMMENTS (no BLOCKER, MAJOR or MINOR; `07-review.md`). Developer's explicit instruction "install after review", given in conversation. `oml install` of `evidence/private/staged/UseCaseValueProposition_S5.oml` into `evidence/private/working/UseCaseValueProposition_v8570.oml` (this replaces the earlier S5 install of 20:28; no module was open in Studio; published still v8570). Backup: `evidence/private/working/UseCaseValueProposition_v8570.oml.20261209-203734.bak`. sha256: `71EF03DB…A1832F`. `oml publish` and `oml references` not run. Waiting for the developer to open the file, check the Compare-and-Merge, merge and publish.

### Slice 5 published and closed — 2026-12-09 (S5.8 to S5.10)
Published by the developer on 2026-12-09, version number not read (`oml studio` unavailable); deploy markers confirmed live in the served style sheets. **TODO (developer): add the published version number here, in `00-feature.md`, `aha-card.md` and the KB header.** QA (`os-qa-tester`, `05-test-plan.md` §5.8): TC-28 to TC-33 PASS, no defect; the report screen NOT VERIFIABLE (manual script). Review: three `os-reviewer` passes on S5 (v1 inline, v2 classes, v3 tokens), verdict APPROVED WITH COMMENTS (`07-review.md`). This closing task was documents only: no model work, no `oml install`, `publish` or `references`, no Studio, no Studio MCP.
**Closing documents (S5.10):** knowledge base `02-apps/value-proposition-of-use-case.md` (section 3.4 and header; the other KB files only mention the reconciliation data, not the popup, so they are unchanged; no open question in `05-open-questions.md` applies); `regression.md` (S5 row, TC-28..33); `aha-card.md` (refreshed for the whole of VAL-64, S5 note removed); `00-feature.md` (status and Definition of Done). Not verified in the KB: the report screen after S5, the published version number, wrapping of a long title at a narrow width.
**Follow-ups under the new team rule "never inline styling" (suggest one separate card):**
- 14 inline styles on widgets S5 did not touch: 5 in `KPIReconciliation` and 9 in `KPIReconciliationDetails` (paths in "Slice 5 rework" above).
- 16 inline styles in `KPIReconciliationDetailsPDF` (the report twin; not touched by S5).
- Known case to check against the rule: the two panels of `KPIReconciliation` still carry `style="width: 20%"` and `style="width: 80%; margin-left: 0px"`. They are the Reactive Columns layout widths (width and margin properties of the widgets), not S5 declarations and not the `inlineStyle` property. The team decides whether layout widths count as inline styling.
- Colours: `#0774c1` is still hex in `card-value--positive` (Details sheet, which also serves the report) and in `KPIReconciliationRowDetail`; a shared token would need the theme owner (the module has no own web theme).
