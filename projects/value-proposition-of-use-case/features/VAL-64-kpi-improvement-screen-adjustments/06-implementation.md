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
