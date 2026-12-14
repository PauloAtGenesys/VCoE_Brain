# AHA-TBD — Closed Pipeline: filter by opportunity type — Design

Status: Approved
Version: 0.4
Approved by: Paulo Resende (developer) — 0.4 (look as other filters + click-away backdrop) on 2026-12-14; 0.1 on 2026-12-11; 0.2 (native checkbox list) and 0.3 (dropdown-style panel) on 2026-12-11, all in conversation
Spec: 01-spec.md v1.0 (approved 2026-12-11)
KB read: 02-apps/cvp-app-competitive-intel.md, 01-data-model/CVP_Salesforce_CS.md. Model read: `CVP_CompetitiveIntel` v416 (published), 2026-12-11.

## 1. Touch list
| Module | Element | Change |
|---|---|---|
| CVP_CompetitiveIntel | Block `ClosedPipeline` | see §2. Nothing else (no Core, no entity, no public element) |

Consumers of `ClosedPipeline`: none outside its screen (`oml map impact`, KB: no consumer of the module). No signature change.

## 2. Design (all inside `ClosedPipeline`)
| Part | Decision |
|---|---|
| Local | `FilterOpportunityTypes: Text List`, plus `FilterOpportunityTypesKey: Text` (selection joined with `|` and wrapped in `|`, e.g. `|New|Upsell|`), set in `OnFilter` before the refresh. Empty selection gives empty key |
| Options | Aggregate `GetOpportunityTypeFilterOptions` on `Pipeline`: distinct non-empty `OpportunityType`, ordered ascending. Fallback if the aggregate cannot group: read-only Advanced SQL `SELECT DISTINCT` tested in the SQL Sandbox first |
| Where line (new, in `GetClosedPipeline`) | `If(FilterOpportunityTypesKey<>"", Index(FilterOpportunityTypesKey, "|" + Pipeline.OpportunityType + "|") >= 0, True)` (same `If(..., True)` pattern as the other filters; pagination `Count` uses the same query) |
| UI | New Container `OpportunityTypeFilter` in `FiltersParameters`, between `WinLossFilter` and `KeywordFilter`, with a label "Opportunity Type" and the multi-select widget bound to `FilterOpportunityTypes` and `GetOpportunityTypeFilterOptions` |
| Widget | OutSystems UI **Dropdown Tags** (native, already the platform's look). If it is not available in the referenced `OutSystemsUI`, fall back to Forge `MultiSelect_ReactAndMob` (already in the environment), and tell the developer before adding a dependency |
| Clear | `OnClearFilters` also empties `FilterOpportunityTypes` and the key |
| Styles | No inline style. A class in the block style sheet only if spacing needs it |
| Security | Read-only filter. The key is only used as a parameter inside the aggregate (no string-built SQL). No new data exposure |
| Performance | One extra small options read per load of the block; the list query adds a `CHARINDEX`-style predicate on one column |

## 3. Decisions to flag
1. Selection is joined with `|` for an in-query match. Salesforce values with a `|` would break it. The baseline check will list the distinct values to confirm none contains one.
2. Choice of widget (above) depends on what the module can reference; the apply step will confirm it.
No ADR needed (no architectural decision).

## 4. Risks
- Widget not available: fallback above.
- Parallel work: none `In development`; `oml studio versions CVP_CompetitiveIntel` must still show v416 before the apply.

## 5. Test notes (for os-qa-tester)
Baseline: row count and first page with no filter, distinct types. After: each scenario of R1 (none, one, several, combined, clear, empty-type rows).

## 6. Change v0.2 (2026-12-11, approved by the developer in conversation)
`oml apply` cannot add the OutSystems UI `DropdownTags` block to the module (blocks of `OutSystemsUI` cannot be copied; `oml` has no add-dependency command), so §2 "Widget" and "Options" change. Chosen by the developer: **native checkbox list**, no new dependency.
| Part | v0.2 |
|---|---|
| New structure | `OpportunityTypeOption` (`Value` Text, `IsSelected` Boolean), private, in `CVP_CompetitiveIntel` |
| New server action | `GetOpportunityTypeFilterItems -> Items: List of OpportunityTypeOption` (aggregate grouped by `Pipeline.OpportunityType`, non-empty, ascending; uses `(System).ListAppend`) |
| Block locals / data | `OpportunityTypeOptions` (List), `FilterOpportunityTypeKey` (Text); data action `GetOpportunityTypeItems` (calls the server action; after fetch `FillOpportunityTypeOptions` copies it into the local) |
| Key | `ApplyOpportunityTypeKey` builds `|a|b|` from the checked options; called from `OnFilter` right after `StartIndex = 0` |
| UI | Container `OpportunityTypeFilter` between Won/Lost and Keyword: label, scrollable container (class `opportunity-type-list`, max-height 160px, block style sheet, no inline style), List of checkboxes bound to `OpportunityTypeOptions.Current.IsSelected` |
| Clear | `OnClearFilters` sets every `IsSelected` to False and empties the key |
Touch list changes: also **new structure** `OpportunityTypeOption` and **new server action** `GetOpportunityTypeFilterItems` (both private, no consumer). Everything else as in §1.

## 7. Change v0.3 (2026-12-11, approved by the developer in conversation)
The developer asked for a **dropdown** multi-select instead of an always-visible checkbox list. `DropdownTags` still cannot be added by `oml`, so the dropdown is built from native widgets (no new dependency). Also fixes review finding MAJOR 1 (accessibility).
| Part | v0.3 |
|---|---|
| UI | Container `OpportunityTypeDropdown` (relative) with a Button `OpportunityTypeToggle` (summary "All types" or "N selected", `aria-haspopup`, `aria-expanded`) and a Container `OpportunityTypePanel` (visible while `OpportunityTypeOpen`, `role="group"`, `aria-labelledby` the filter label) holding the List of rows: Checkbox + Label linked to it (`targetWidget`) |
| New block locals | `OpportunityTypeOpen: Boolean`, `OpportunityTypeSelectedCount: Integer` |
| New block actions | `ToggleOpportunityType` (open/close), `OpportunityTypeOnChange` (recount, called by each checkbox); `ApplyOpportunityTypeKey` also closes the panel; `OnClearFilters` also resets count and closes |
| Styles | Classes `opportunity-type-dropdown`, `-toggle`, `-panel`, `-row` in the block style sheet, OutSystems UI tokens, no inline style |
| Known limit | The panel does not close on a click outside it (only on the toggle, Filter or Clear) |
Touch list: unchanged from v0.2.

## 8. Change v0.4 (2026-12-14, approved by the developer in conversation)
Why: after S1.2 went live (v417) the developer found (a) the toggle does not look like the other filters and (b) the open panel
does not close on an outside click. Cause of (a): the toggle only had layout CSS, so the browser's default button look showed.
Rule from the developer: a new control must look like the existing ones (always).
- **Look (same as `WinLossDropdown`, read from the live page):** height 40px, padding 0 16px, border 1px `--color-neutral-5`, radius
  `--border-radius-soft`, background `--color-neutral-0`, text `--color-neutral-9` 14px weight 400, chevron `--color-neutral-7`.
  `form-control` class removed from the toggle (it had no effect on a button). 16px (`--space-base`) gap below the field, as between the other filters.
- **Panel:** same width as the field (the filters column clips anything wider), text 14px weight 400, no heavier than other labels.
- **Close on outside click:** new widget `OpportunityTypeBackdrop` (transparent full-screen `Button`, only rendered while open, `aria-hidden`,
  `tabindex=-1`) as first child of `OpportunityTypeDropdown`, `OnClick` = new action `CloseOpportunityType` (sets `OpportunityTypeOpen = False`).
  The dropdown container gets `z-index` so toggle and panel stay above it. No JavaScript, no global listener.
- **Known limit:** the click that closes the panel is consumed by the backdrop (a second click is needed for what was clicked). Escape and
  Tab-out still do not close it. Using JS would avoid both but needs a document listener, which `oml` guidance advises against.
- Spec of the change: `spec/s2.json`. Preview (CSS injected locally on the live page): `evidence/private/visual/preview-s1_3/`.
