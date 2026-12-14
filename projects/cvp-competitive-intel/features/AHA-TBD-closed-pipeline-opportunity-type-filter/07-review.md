# AHA-TBD Closed Pipeline: filter by opportunity type — Code Review

Reviewer: os-reviewer. Date: 2026-12-11.
Scope: slice S1, staged `evidence/private/staged/CVP_CompetitiveIntel_S1.oml` against published v416 (`evidence/private/working/CVP_CompetitiveIntel_v416.oml`). Spec 01-spec.md v1.0, design 02-design.md v0.2 (touch list in §1 plus §6).
Method: `oml describe` and `oml tree` on the staged file (including the GroupBy part of `GetOpportunityTypeFilterItems` that `oml review` could not read), a line diff of the `ClosedPipeline` description before/after, `oml validate`, `oml check` and `oml check --diff`, plus `review-S1.md`. KB read: `02-apps/cvp-app-competitive-intel.md`, `01-data-model/CVP_Salesforce_CS.md`.

## Review 1

**Verdict:** CHANGES REQUESTED (one MAJOR, accessibility; no BLOCKER)

## Summary
The logic is correct and matches the spec: every scenario of R1 is covered, the new where line is injection-safe and keeps the pagination Count, the options action is a proper grouped aggregate, and OnFilter/OnClearFilters are wired in the right order. Nothing outside the touch list changed and no inline style was added. The one real defect is accessibility: the checkboxes have no label linked to them. There are also a few minor points.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI/UX (accessibility) | CVP_CompetitiveIntel → ClosedPipeline → `OpportunityTypeRow` (`OpportunityTypeCheck` + Expression) | Each row is a Container with a `Checkbox` and a sibling `Expression`. There is no `Label` widget, so the option text is not the accessible name of the checkbox. A screen reader announces an unnamed checkbox, and clicking the text does not toggle it (small hit area). The group label "Opportunity Type" is a plain `Label` with no association to the list. This misses the baseline rule "labels on inputs" (WCAG 1.3.1 / 4.1.2) and the spec's "keyboard usable" intent. Evidence: `describe` shows `Container OpportunityTypeRow > Checkbox OpportunityTypeCheck, Expression`, no Label. | Replace the Container row with a `Label` (class `opportunity-type-row`, Input Widget = `OpportunityTypeCheck`), or put the Expression inside a Label bound to the checkbox. For the group, add `role="group"` and `aria-labelledby` (or `aria-label="Opportunity Type"`) as an extended property on `OpportunityTypeList`. |
| 2 | MINOR | Correctness (unverified assumption) | `GetClosedPipeline` where line, `ApplyOpportunityTypeKey` | The key is `\|a\|b\|`. A Salesforce type that contains `\|` would match other types (e.g. type `A\|B` selects rows `A` and `B`). Design §3.1 promised the baseline would list the distinct values to confirm none contains `\|`. No such evidence is in the feature folder. | Run `SELECT DISTINCT OpportunityType` in the SQL Sandbox and record that no value contains `\|` in `06-implementation.md` / the test plan. If one does, use another delimiter or match on a different key. |
| 3 | MINOR | Correctness / UX | `ClosedPipeline` → `GetOpportunityTypeItems` | (a) No empty state: with no options (empty table), the filter shows the label over an empty box. (b) Options are loaded once, with the block. After `SalesforceImportOpportunityImportDone` / `ImportClosedDone` a new type does not appear until the page reloads. (c) If the data action fails, the global `OnException` shows an error for the whole block even though the list loaded. | (a) Add an `If` with a short "No types available" text. (b) Optionally call `Refresh GetOpportunityTypeItems` in the import-done actions. Note: that would reset the ticks, so only do it if wanted. (c) Acceptable; consider a handled error path. |
| 4 | MINOR | Performance | `GetOpportunityTypeFilterItems` / `GetClosedPipeline` | `Pipeline.OpportunityType` has no index (KB: only auto indexes on FKs). The options query is a GROUP BY over the whole `Pipeline` table on every block load, and the `Index()` predicate is not index-friendly. This is in line with the existing `like "%…%"` filters, and the row count is unknown. | Check the `Pipeline` row count. If it is in the tens of thousands or more, consider an index on `OpportunityType` in `CVP_Salesforce_CS` (a separate change to a Core module, so out of this slice) or cache the options. Otherwise accept. |
| 5 | INFO | Correctness | `GetClosedPipeline` where line | BR2 says "exact value". `Index()` and `GROUP BY` follow the database collation (SQL Server default is case-insensitive), so `new` and `New` would be treated as one. Options come from the same collation, so they are consistent with each other. | None needed. Mention it in the test plan only if mixed-case values exist. |
| 6 | INFO | Maintainability | `GetOpportunityTypeFilterItems` | The aggregate attribute `Total` is calculated but never used. The `GetTypes` aggregate has no Max Records (fine: the result is distinct values). The new block actions have no description. | Optional: remove `Total`, add one-line descriptions to `ApplyOpportunityTypeKey` and `FillOpportunityTypeOptions`. |
| 7 | INFO | Maintainability | Reference `(System)` | `now uses server action ListAppend` is the normal consequence of using the platform action in the new server action. It is not an unused or outdated reference. No warning from `oml validate`. | None. |

## Verification of the requested checks
1. **R1 coverage (all scenarios covered).**
   - None selected: `ApplyOpportunityTypeKey` leaves the key `""`, and the where line `If(FilterOpportunityTypeKey<>"", …, True)` adds no restriction.
   - One or several: the key is `|a|b|`, and a row matches if `|`+type+`|` occurs in it (OR).
   - Combined: the line is one more AND term next to the existing `If(…, True)` terms.
   - Clear: `OnClearFilters` resets every `IsSelected` and the key, then calls `OnFilter`, which rebuilds an empty key and refreshes.
   - Empty type: a row with type "" gives `||`, which never occurs in `|a|b|`, so it is listed only when nothing is selected (BR1). Options exclude empty values (`OpportunityType <> ""`).
2. **Where line.**
   - It is correct for non-empty types.
   - It is injection-safe: the key and column are used inside an aggregate expression, so they are bound parameters. There is no Advanced SQL or Expand Inline.
   - The pagination Count uses the same query as the list, so it is correct.
   - The only weakness is a type containing `|` (finding 2).
3. **`GetOpportunityTypeFilterItems`.**
   - The GroupBy part, read with `oml tree`: `GroupBy` on `Pipeline.OpportunityType` (alias `OpportunityType`), aggregate `Total = Count(Pipeline.Id)`, filter `OpportunityType <> ""`, and the group sort ascending on `OpportunityType` (`CombineSources1/AttributeSort`). BR3 is met.
   - The flow is Start → GetTypes → EachType → SetItem → AddItem → EachType → End.
   - `ListAppend(List = Items, Element = Item)` is correct: `Item` is reset on each pass, and `ListAppend` copies the element.
   - An empty table gives an empty list. A database failure raises an exception that reaches the block's `OnException` handler (finding 3c).
   - It is a private action, called only by the block's data action. It returns only the type texts, so there is no new data exposure.
4. **OnFilter and OnClearFilters (flows verified with `oml tree`).**
   - OnFilter: Start → `StartIndex = 0` → `ApplyKey` → `Refresh GetClosedPipeline` → End.
   - OnClearFilters: Start → Keyword → ClearEach → (cycle ClearOne → ClearEach) → ClearKey → WinLoss → Dates → MinACV → `OnFilter` → End.
   - Assigning to `OpportunityTypeOptions.Current.IsSelected` inside a For Each is valid. `oml validate` reports 0 errors, and the 31 warnings are the same as v416 (`check --diff`: 0 introduced).
   - Pagination (`OnPaginationNavigate`) does not rebuild the key, so ticking a box without pressing Filter does not change page navigation. This is good.
5. **Widgets.**
   - No inline style or `CustomStyle` on any new widget; classes `opportunity-type-list` and `opportunity-type-row` are in the block style sheet.
   - The CSS uses the token `var(--space-s)` and kebab-case class names, like the sheet's other classes. The two fixed values (`max-height: 160px`, `overflow-y: auto`) have no token equivalent.
   - Widget names are descriptive PascalCase (`OpportunityTypeFilter`, `OpportunityTypeList`, `OpportunityTypeItems`, `OpportunityTypeRow`, `OpportunityTypeCheck`). The new locals follow the `Filter*` convention.
   - Accessibility: finding 1. The existing inline styles on other widgets were not touched and are out of scope.
6. **Unrelated parts unchanged.** A line diff of the block before/after shows only the additions listed in the spec (locals, filter line, data action, 2 screen actions, `OnFilter` and `OnClearFilters` steps, the new container, the new server action and the `ListAppend` signature). `oml review`: 2 added, 2 changed, 0 removed or renamed. The module diff shows only the new structure, the server action, the block changes and the reference.
7. **`(System).ListAppend` warning.** Expected and harmless (finding 7).

Spec conformance: only touch-list elements changed (structure, server action, block); nothing in Core or in other blocks; no role or entity change; the extra data action and screen actions are the v0.2 design.

## Positive notes
- Follows the existing `If(…, True)` filter pattern, so the new filter behaves like the others and needs no special pagination handling.
- Small, private, single-purpose actions; no new dependency; no Core change.
- Key is applied only on Filter, so the page, count and rows stay consistent with the filters that were actually applied.
- Clean `oml apply`: 0 errors, 0 new warnings, 0 new `oml check` findings.

## Questions for the author
1. Do distinct `Pipeline.OpportunityType` values contain `|`? (finding 2)
2. Roughly how many rows does `Pipeline` have? (finding 4)
3. Do you accept finding 1 (MAJOR) as is, or will it be fixed in an S1.1 stage before install? Recommendation: fix it, since it is a small change.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| VAR | Filter state in blocks is held in locals named `Filter<Thing>` (`FilterKeyword`, `FilterWinLoss`, `FilterStartDate`, `FilterMinACV`; new `FilterOpportunityTypeKey`) | CVP_CompetitiveIntel → ClosedPipeline | 6/6 filter locals | New (weak: one block) |
| ACT | Screen filters use `OnFilter` / `OnClearFilters` and an aggregate where line `If(<Filter> <> <empty>, <condition>, True)` | CVP_CompetitiveIntel → ClosedPipeline → GetClosedPipeline | 6/6 filter terms | New (weak: one block) |
| CSS | Block-level classes are lower-case kebab-case (`tooltip-fieldname`, `import-opportunity-popup`, `opportunity-type-list`) | CVP_CompetitiveIntel → ClosedPipeline style sheet | 3/3 | New (weak) |
| UI | Existing filter widgets (WinLoss Dropdown, Close Date inputs) have no linked labels or `aria` attributes: inconsistency, not a convention | CVP_CompetitiveIntel → ClosedPipeline filters | 2 of 4 filters affected | Inconsistency observed |


---

## Review 2

Reviewer: os-reviewer. Date: 2026-12-11.
Scope: slice S1 as rebuilt for design v0.3 (dropdown-style panel). Staged `evidence/private/staged/CVP_CompetitiveIntel_S1_2.oml` against published v416 (`evidence/private/working/CVP_CompetitiveIntel_v416.oml`). Spec 01-spec.md v1.0, design 02-design.md v0.3 (§7), apply spec `spec/s1.json`.
Method: `oml describe` of `ClosedPipeline` before and after (text diff), `oml tree` of the six new or changed screen actions, `oml describe --css`, `oml review` (re-run: 2 added, 2 changed, 0 risks, 0 new findings), `oml validate`, `oml check --diff`, and a comparison of `GetOpportunityTypeFilterItems` between S1 and S1_2. KB read: `02-apps/cvp-app-competitive-intel.md`. Nothing was installed, applied or opened in Service Studio.

**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; 4 MINOR, INFO items). The staged file can be installed.

### Summary
The accessibility defect of Review 1 (MAJOR 1) is fixed: every checkbox now has a linked `Label`, the panel is a labelled group, and the toggle is a native `Button` with `aria-expanded`. The filter logic is unchanged and still covers every R1 scenario. The new locals and actions are small, have no dead ends, and nothing outside the touch list changed. The remaining points are polish (toggle semantics, outside-click behaviour, a visual check of the absolute panel) and the three still-open MINOR items of Review 1.

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI/UX (accessibility) | `ClosedPipeline` → `OpportunityTypeToggle` | The toggle's accessible name comes only from its content ("All types" / "N selected"). The visible field name "Opportunity Type" (`OpportunityTypeLegend`) is not part of it, so a screen reader hears "All types, button" with no field. Also `aria-haspopup="true"` announces a **menu**, but the panel is a group of checkboxes, so users may expect menu keyboard behaviour. There is no `aria-controls` to the panel. Evidence: `Button OpportunityTypeToggle attr aria-haspopup="true" attr aria-expanded=If(OpportunityTypeOpen,"true","false")`. | Follow the disclosure pattern: drop `aria-haspopup`, add `aria-controls = OpportunityTypePanel.Id`, and set `aria-labelledby = OpportunityTypeLegend.Id + " " + OpportunityTypeToggle.Id` so the name reads "Opportunity Type All types". (A plain `for` on the legend would replace the summary text, so use `aria-labelledby`.) Can go in a later small change; not a reason to hold the install. |
| 2 | MINOR | UI/UX | `OpportunityTypePanel` / `ToggleOpportunityType` | Known limit (design §7): the panel closes only on the toggle, Filter, or Clear. There is no close on outside click, Escape, or Tab-out. While it is open it floats over the Keyword field (and possibly the Filter and Clear buttons, depending on the number of options, up to 200px high). There is no dead end: the toggle stays visible and Filter closes it. Closed panel is not rendered (`visible=OpportunityTypeOpen`), so it adds no tab stops. | Accepted by the design. If wanted later: close on `OnBlur` of a wrapper, or a small JS node for Escape/outside click. Record the limit in the test plan (manual check: open, then click Keyword, panel stays open and covers it until toggled). |
| 3 | MINOR | UI/UX (to verify visually) | `.opportunity-type-panel` (absolute, `z-index: 10`) inside `FiltersForm` (`form card`) | Clipping cannot be judged from this module: the `.card` / layout column CSS lives in `OutSystemsUI` / `GenesysSpark_TH`, not in the block. Wrapper `.opportunity-type-dropdown` is `position: relative`, panel is `left:0; right:0`, so width follows the filter column. If any ancestor has `overflow: hidden/auto` the panel would be clipped or add a scrollbar to the card; the panel max-height 200px is small, so risk is low. `form-control` on a `Button` is also unusual. | After the merge, take the before/after screenshot with the panel open (os-visual-check) at desktop width and a narrow width. If clipped, remove `overflow-y` conflicts or raise the panel's parent. Not blocking. |
| 4 | MINOR | Correctness (open from Review 1, item 2) | `GetClosedPipeline` where line, `ApplyOpportunityTypeKey` | The check of distinct `OpportunityType` values for the `\|` character has **not been run**. The key `\|a\|b\|` over-matches only if a type contains `\|` (type `A\|B` would also select `A` and `B`). The impact is a wider result set, not a security issue (the key is a bound parameter). **Does not block install in Dev.** It must be done before QA sign-off and "ready for deploy". | Run `SELECT DISTINCT OpportunityType FROM ...Pipeline` in the SQL Sandbox and record the result in `06-implementation.md` or the test plan. If a value contains `\|`, change the delimiter. |
| 5 | MINOR | Correctness / UX (open from Review 1, item 3) | `GetOpportunityTypeItems`, panel | Unchanged: (a) no empty state, with no options the opened panel is an empty box; (b) options load once with the block, so a type created by an import appears only after reload (and a refresh would clear the ticks); (c) a failing options call raises the block `OnException`. | (a) one `If` with "No types available" inside the panel; (b) accept or document; (c) accept. |
| 6 | MINOR | Performance (open from Review 1, item 4) | `GetOpportunityTypeFilterItems` | Unchanged: GROUP BY over `Pipeline` on every block load and no index on `OpportunityType` (Question 2 of Review 1, row count, still unanswered). | Count the rows. Index only if tens of thousands or more (separate change in `CVP_Salesforce_CS`). |
| 7 | INFO | Correctness (to test) | `OpportunityTypeCheck.OnChange` → `OpportunityTypeOnChange` | The recount assumes that the Reactive Checkbox has already written `IsSelected` to the list when `OnChange` runs. This is the documented Reactive behaviour, but it is the one thing the flow depends on. | QA: tick, untick and Clear, and check the summary shows the right count each time. |
| 8 | INFO | UX | `OpportunityTypeSummary` | The summary counts ticked boxes immediately, while the list changes only on Filter (same as the date and ACV inputs). A user can close the panel with "2 selected" and an unfiltered list until Filter is pressed. | None needed. Mention it in the manual test script. |
| 9 | INFO | Maintainability | Block locals and actions | New names follow the block's `Filter*` and `Toggle*` style, but the open flag `OpportunityTypeOpen` + action `ToggleOpportunityType` differs from TC-UI-03 (`Is<X>Popup` + `Popup<X>Toggle`; the same block already uses `ToggleDetailPopup` for booleans). Count is kept in a second local and a second loop; it could be derived in one place. New actions still have no description. | Optional. |
| 10 | INFO | Review 1 items 5-7 | `GetOpportunityTypeFilterItems`, `(System)` reference | Unchanged and still valid: collation (item 5), unused `Total` and missing descriptions (item 6), `ListAppend` reference (item 7). The server action is identical to S1 (`describe` diff: no change). | None. |

### Verification of the requested checks
1. **MAJOR 1 of Review 1: fixed.**
   - Row: `Container OpportunityTypeRow > Checkbox OpportunityTypeCheck + Label OpportunityTypeCheckLabel targetWidget=OpportunityTypeCheck`. The label renders `for=<checkbox id>`, so the option text is the accessible name and a click on the text toggles the box. Ids are generated per list row.
   - Group: `Container OpportunityTypePanel attr role="group" attr aria-labelledby=OpportunityTypeLegend.Id`. The expression compiles (`oml validate`: 0 errors). The legend is the visible "Opportunity Type" label.
   - Toggle: a real `Button` (focusable, Enter and Space work, no custom key handling needed) with `aria-expanded` bound to `OpportunityTypeOpen`. Tab order is toggle → checkboxes → Keyword, because the panel follows the toggle in the DOM. Remaining points on the toggle are finding 1.
2. **R1 coverage: unchanged and complete.**
   - Where line: same text as Review 1, `If(FilterOpportunityTypeKey<>"", Index(FilterOpportunityTypeKey, "|"+Pipeline.OpportunityType+"|") >= 0, True)`; it is the only change to the query (the query text is longer by exactly that term).
   - `OnFilter`: `StartIndex = 0` → `ApplyKey` → `Refresh GetClosedPipeline` → End (order as required).
   - `ApplyOpportunityTypeKey`: key `""` → loop, append `Value|` for each ticked → wrap with the leading `|` only when not empty → `OpportunityTypeOpen = False` → End. None ticked gives `""`, so no restriction. One or several give `|a|b|` (OR). Empty-type rows are never matched (`||`) and are not options.
   - `OnClearFilters`: Keyword → loop `IsSelected = False` → key `""`, count `0`, open `False` → WinLoss, dates, MinACV → `OnFilter`, which rebuilds an empty key and refreshes. All four state items are reset.
   - `OnPaginationNavigate` still does not rebuild the key, so unapplied ticks do not affect paging.
3. **New locals and actions: correct.**
   - `OpportunityTypeOnChange`: `Count = 0` → For Each → If ticked → `Count + 1` → back to the loop → End. Every branch returns to the loop; no dead end.
   - `ToggleOpportunityType`: `Open = not Open` → End.
   - `FillOpportunityTypeOptions`: copies the data action output into the local; the data action calls the unchanged server action.
   - `ApplyOpportunityTypeKey` and `OnClearFilters` close the panel. The count is reset in Clear but not recomputed in Apply, which is correct because Apply does not change any tick.
4. **CSS: block style sheet only, no inline style.**
   - The new widgets use `style=` classes only (`opportunity-type-dropdown`, `-toggle`, `-panel`, `-row`; plus the stock `form-control`, `icon`, `checkbox`, `list list-group`); none has `inlineStyle` or `CustomStyle`. Existing inline styles on other widgets (grid cells, Filter and Clear text) were not touched and are out of scope.
   - Tokens used: `--space-s`, `--space-xs`, `--color-neutral-0`, `--color-neutral-5`, `--border-size-s`, `--border-radius-soft`, `--shadow-m`. All are standard OutSystems UI base tokens and the names look right. The sheet already uses `--space-m` and `--space-xs`, so OutSystems UI tokens are loaded in this block. I could not read the theme in this module, so a theme override is unverified (finding 3: check visually; a missing `--color-neutral-0` would give a transparent panel). Fixed values `max-height: 200px`, `z-index: 10`, `width: 100%` have no token equivalent. Class names are kebab-case like the sheet's others.
5. **Touch list and tooling.** `oml review`: 2 added (structure, server action), 2 changed (block `ClosedPipeline`, reference `(System)`), 0 removed, renamed or recreated. The text diff of `ClosedPipeline` shows only the additions of the spec: 4 locals, the where term, the data action, 4 screen actions, `ApplyKey` in `OnFilter`, the clear steps, the new container, the style sheet. Nothing in Core, no entity, role or other block. `oml validate`: 0 errors, 31 warnings (same as v416). `oml check --diff`: 0 introduced, 0 fixed, 81 unchanged. `oml review` still cannot read the GroupBy part of `GetTypes` (tool limit; I read it with `oml tree` in Review 1 and the action is identical to S1).
6. **Outside click, overlap, clipping.** See findings 2 and 3. No BLOCKER-level risk: the toggle is never covered (the panel is placed below it), a visible Filter button closes the panel, and the closed panel is removed from the DOM.
7. **Review 1 items.** MAJOR 1 fixed. MINOR 2 (pipe check): still open, finding 4, not blocking. MINOR 3 and MINOR 4: still open (findings 5 and 6). INFO 5, 6, 7: unchanged (finding 10).

Spec conformance: every R1 scenario is implemented; nothing outside the touch list changed; nothing was built that the spec does not ask for (the dropdown form is the v0.3 design the developer approved).

### Positive notes
- The accessibility fix uses native `Label` + `Checkbox` and a native `Button`, with no new dependency and no JavaScript.
- Filter logic, key building and the options action were left untouched, so Review 1's verification still holds.
- State is clean: the ticks live in the local list, so closing and opening the panel keeps them (the closed panel is not rendered, but the data is).
- Apply-on-Filter behaviour is kept, and Clear resets all four pieces of state.
- Clean `oml apply`: 0 errors, 0 new warnings, 0 new check findings.

### Questions for the author
1. Is the pipe-character check planned before QA sign-off? (finding 4)
2. Row count of `Pipeline`? (finding 6, still open from Review 1)
3. Are you happy to ship the toggle with `aria-haspopup="true"` for now, or fix finding 1 in S1.3 before the merge? Recommendation: it is a two-attribute change, but it does not block the install.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS | Block-level classes are lower-case kebab-case; new component classes share a prefix (`opportunity-type-*`) | CVP_CompetitiveIntel → ClosedPipeline style sheet | 8/8 classes in the sheet (4 old, 4 new) | New (weak: one block; same as Review 1) |
| VAR / ACT | Filter state `Filter<Thing>`, list-block actions `OnFilter` / `OnClearFilters`, `OnPaginationNavigate` | CVP_CompetitiveIntel → ClosedPipeline | 7/7 list blocks per KB | Matches the KB's observed list-block pattern; not yet in `team-conventions.md` |
| UI | Boolean + toggle action for show/hide: this block mixes `Toggle<X>` booleans (`ToggleDetailPopup`, `ToggleImportSalesforce`) with the new `OpportunityTypeOpen` + `ToggleOpportunityType` | CVP_CompetitiveIntel → ClosedPipeline | 3 booleans, 2 styles | Inconsistency vs TC-UI-03 (`Is<X>Popup` + `Popup<X>Toggle`) |
| UI | Existing filters (WinLoss dropdown, date inputs, MinACV) have no linked labels or aria attributes; only the new filter has | CVP_CompetitiveIntel → ClosedPipeline | 3 of 4 old filters | Inconsistency (same as Review 1) |


---

## Review 3

Reviewer: os-reviewer. Date: 2026-12-14.
Scope: slice S1.3 (design v0.4, section 8, approved 2026-12-14). Staged `evidence/private/staged/CVP_CompetitiveIntel_S1_3.oml` against published v417 (`evidence/private/working/CVP_CompetitiveIntel_v417.oml`, = S1.2 live in Dev). Apply spec `spec/s2.json`. KB read: `02-apps/cvp-app-competitive-intel.md`; os-standards and team conventions read.
Method: `oml review`, text diff of `oml describe ClosedPipeline` before/after, `oml describe --css` on the staged file, `oml validate`, `oml check --diff`, and the preview screenshots `evidence/private/visual/preview-s1_3/` (1-closed.png, 2-open.png). Nothing was installed, applied, published or opened in Service Studio.

**Verdict:** APPROVED WITH COMMENTS (no BLOCKER, no MAJOR; 2 MINOR, 5 INFO). The staged file can be installed.

### Summary
S1.3 does what the developer asked and nothing more. The toggle now uses the same measurements as `WinLossDropdown`, expressed with design tokens, and a transparent backdrop closes the panel on an outside click. The diff of `ClosedPipeline` is exactly three things: a new screen action `CloseOpportunityType`, a new widget `OpportunityTypeBackdrop`, and the toggle's class (`form-control` removed). The filter logic is untouched. No inline style was added. The backdrop is hidden from assistive technology and has no tab stop, which is acceptable because the toggle stays the keyboard route.

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI/UX | `.opportunity-type-backdrop` / `OpportunityTypeBackdrop` | Known and accepted limit: the closing click is consumed by the backdrop. That includes the Filter and Clear buttons and the table, which sit below `z-index: 10`. With the panel open, the first click on Filter only closes the panel; the user can read it as "Filter did nothing" and has to click again. Escape and Tab-out still do not close the panel (Review 2 finding 2, now narrower, not worse). | Accepted by design 0.4. Write it into the manual test script (open panel, click Filter: panel closes, list unchanged, second click filters). Revisit only if users complain. |
| 2 | MINOR | UI/UX (accessibility) | `OpportunityTypeToggle` | Unchanged from Review 2 finding 1 and still open: `aria-haspopup="true"` announces a menu, no `aria-controls`, and the accessible name omits "Opportunity Type". Not made worse by S1.3 (the new focus-visible rule helps keyboard users). | Same fix as Review 2: drop `aria-haspopup`, add `aria-controls` and `aria-labelledby` (legend id + toggle id). A small slice later; not a reason to hold the install. |
| 3 | INFO | CSS / stacking | `.opportunity-type-dropdown` (position relative, z-index 10) > `.opportunity-type-backdrop` (position fixed, z-index -1) | Verified by reading the CSS and the DOM order. The dropdown is a stacking context, so the `-1` backdrop paints inside it: above the dropdown's own background but below the toggle (in-flow) and the panel (absolute, z auto). So the toggle and panel stay on top, as the live injection showed, and the backdrop cannot go behind the page (it is not at root level). Anything on the page with a higher z-index than 10 (the platform header, popups) stays above the backdrop and is not covered; those are the elements the user should still be able to reach. Residual risk: a `transform`, `filter`, `perspective`, `contain` or `will-change` on an ancestor would make `position: fixed` relative to that ancestor, so the backdrop would only cover that box. Your live test used the real ancestors at desktop width, so it covers the current layout. The preview (2-open.png) shows no sign of it. Not verified at narrow widths (the OutSystems UI layout animates its side menu with transforms on phone and tablet). | QA: repeat "open panel, click outside" at tablet and phone width, and with the side menu open. If the backdrop does not cover the page there, the failure is harmless (the toggle still closes it). |
| 4 | INFO | CSS / stacking | `.opportunity-type-dropdown` | `z-index: 10` is now permanent, also while the panel is closed. It makes the dropdown a stacking context above in-column siblings. The backdrop itself only exists while `OpportunityTypeOpen` is true (`visible=OpportunityTypeOpen`; an invisible widget is not rendered), so nothing is covered permanently. | QA: open the Import and Detail popups and one table tooltip, and confirm they render above the filter column. |
| 5 | INFO | Maintainability | block style sheet | Tokens used: `--border-size-s`, `--border-radius-soft`, `--space-base`, `--space-xs`, `--space-s`, `--color-neutral-0/5/7/9`, `--font-size-s`, `--color-primary`. These are the standard OutSystems UI names, and the preview shows them resolving (white field, grey border, 14px text, grey chevron). I cannot read the theme values from this module, so the numbers are confirmed by the screenshot only. Literals left: `height: 40px`, `font-size: 20px` on the chevron, `outline: 2px`, `margin-top: 4px` on the panel and `max-height: 240px`. `4px` equals `--space-xs` in OutSystems UI, so `margin-top` could use it. The sheet uses class names only, no `!important`, no inline style. | Optional: `margin-top: var(--space-xs)`. The other literals have no token. |
| 6 | INFO | Accessibility | `OpportunityTypeBackdrop` | `aria-hidden="true"` on a focusable element is normally flagged (axe `aria-hidden-focus`), but `tabindex="-1"` removes it from the tab order, which is the accepted way to satisfy that rule. Mouse and touch users can still focus it by clicking, and it disappears on that click. It has no name, which is right for an element hidden from AT, and it is not an operable control for keyboard users because the toggle already closes the panel. Acceptable. The focus-visible style is on the toggle only; the backdrop has no focus ring, which is intended (and it is removed from the DOM after the click). | None. QA: confirm the click on the backdrop does not submit the form (Reactive buttons render `type="button"`, as the toggle does; not read from the .oml). |
| 7 | INFO | Maintainability | `CloseOpportunityType`, `OpportunityTypeBackdrop` | New action has no description. Naming (`OpportunityTypeOpen` + `Toggle...` / `Close...`) differs from TC-UI-03 (`Is<X>Popup` + `Popup<X>Toggle`), as already noted in Review 2 finding 9. The `Expression value=""` child is only there so the Button has content; harmless. | Optional description: "Closes the opportunity type panel (outside click)." |

### Verification of the requested checks
1. **What was asked.**
   - (a) Look: the toggle CSS has `height: 40px`, `padding: 0 var(--space-base)` (16px), `border: var(--border-size-s) solid var(--color-neutral-5)` (1px), `border-radius: var(--border-radius-soft)` (4px), `background: var(--color-neutral-0)`, `color: var(--color-neutral-9)`, 14px (`--font-size-s`), weight 400, chevron `--color-neutral-7`, and `margin-bottom: var(--space-base)` on the wrapper for the 16px gap. These are the values you measured on `WinLossDropdown`, with tokens wherever an exact one exists. 1-closed.png and 2-open.png show the toggle matching the "Wins or Losses" field in height, border, radius and chevron. The panel is the same width as the field (`left: 0; right: 0`), 14px / 400.
   - (b) Outside click: `OpportunityTypeBackdrop` is a first child of `OpportunityTypeDropdown`, `visible=OpportunityTypeOpen`, `onClick=CloseOpportunityType`. The action is one assign: `OpportunityTypeOpen = False`, then end. No dead end, and no other state touched (ticks and count are kept, as with the toggle).
2. **Team rules.** `oml review` shows 1 changed block, 0 added or removed elements, 0 new findings. The text diff of `ClosedPipeline` has three differences only (new action, new widget, toggle class). `OnFilter`, `OnClearFilters`, `ApplyOpportunityTypeKey`, the key, the aggregate and the where line are identical to v417. No `inlineStyle` or `CustomStyle` on any new or changed widget; classes are in the block style sheet. `oml validate`: 0 errors, 31 warnings (same as before). `oml check --diff`: 0 introduced, 0 fixed, 81 unchanged. The `form-control` removal fits the design: it had no effect on a button. Only the toggle's class changed, so no other filter moved.
3. **Stacking and CSS.** See findings 3 and 4. No BLOCKER-level risk. The backdrop exists only while the panel is open, so it cannot cover anything permanently. If it fails (transform ancestor), the failure mode is that the outside click does not close the panel, which is the previous behaviour.
4. **Open items from Review 2 (restated as comments, none worse):**
   - Toggle semantics (`aria-haspopup`, `aria-controls`, accessible name): open, finding 2.
   - Escape and Tab-out do not close: accepted limit, finding 1.
   - Empty state ("No types available"), options loaded once, block-level exception on options failure (Review 2 finding 5): open, MINOR, unchanged.
   - Index and row count of `Pipeline.OpportunityType` (Review 2 finding 6): open, MINOR, unchanged; the row count is still not given.
   - Pipe-character check (Review 2 finding 4): still **not run**. It does not block the install in Dev, but it must be done and recorded before QA sign-off and "ready for deploy".
   - Recount after `OnChange` (Review 2 finding 7) and the summary shown before Filter (finding 8): QA items, unchanged.
   - Clipping of the open panel (Review 2 finding 3): the preview at desktop width shows the panel fully visible beside the card, so that concern is reduced. It is still worth a narrow-width screenshot.
   - Observation from 2-open.png: at this column width, long type names wrap to two or three lines in the panel, and the first ticked box is pale. Cosmetic only; not a finding.

Spec conformance: only `ClosedPipeline` changed (touch list of design section 1 and section 8); both changes are the ones listed in design v0.4; nothing was added that the spec or design does not ask for.

### Positive notes
- Smallest possible change: one action, one widget, one class, no JavaScript and no global listener.
- The root cause of the look problem (a default browser button) was fixed with the real field's values and tokens, not with inline overrides.
- A visible focus style was added to the toggle, which also helps the accessibility finding.
- Clean `oml apply`: saved, 0 new errors, 0 new warnings, 0 new check findings.

### Questions for the author
1. Row count of `Pipeline` and the `|` check: when do you plan to do them (before QA sign-off)?
2. Do you want the toggle semantics (finding 2) in a later slice, or leave them as an accepted MINOR?

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS | A new control copies an existing control's measurements and uses OutSystems UI tokens (`--space-*`, `--color-neutral-*`, `--border-*`, `--font-size-s`) where an exact one exists; literals only for height and icon size | CVP_CompetitiveIntel → ClosedPipeline style sheet (`.opportunity-type-toggle`) | 1 block (weak; developer rule of 2026-12-14) | New (weak) |
| UI | Click-away for a custom dropdown: fixed transparent Button as first child of a stacking-context wrapper, `aria-hidden`, `tabindex=-1`, no JavaScript | CVP_CompetitiveIntel → ClosedPipeline → OpportunityTypeBackdrop | 1 | New (weak, one example) |
| UI | Show/hide boolean named `<Thing>Open` + `Toggle<Thing>` / `Close<Thing>` instead of `Is<X>Popup` + `Popup<X>Toggle` | ClosedPipeline → OpportunityTypeOpen | 3 booleans, 2 styles | Inconsistency vs TC-UI-03 (same as Review 2) |
