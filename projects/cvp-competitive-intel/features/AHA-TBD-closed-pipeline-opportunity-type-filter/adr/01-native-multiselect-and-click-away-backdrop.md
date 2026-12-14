# ADR-01: Build the opportunity-type multi-select from native widgets, and close it with a click-away backdrop
Status: **Accepted — pending team review**
Date: 2026-12-14   Decided by: the developer (Paulo Resende), proposed by os-architect / os-developer   Feature: AHA-TBD closed-pipeline-opportunity-type-filter

## Context
The Closed Pipeline filters needed a multi-select by opportunity type. The OutSystems UI `DropdownTags` block is the natural fit, but `oml apply` cannot add it: OutSystemsUI is a system module, its blocks are not copyable and `oml` has no add-dependency command. The control also had to look like the existing filters and close on an outside click (developer, 2026-12-14).

## Options
| Option | Look / behaviour | Cost / risk |
|---|---|---|
| A. `DropdownTags` | Standard, closes on outside click | Not possible with `oml` today; would need Service Studio by hand |
| B. Always-visible checkbox list (design v0.2) | Not a dropdown, differs from the other filters | Rejected by the developer |
| C. Native widgets: Button toggle + panel Container + List of Checkbox + linked Label, key `|a|b|` in a Text local | Same look as `WinLossDropdown` once its computed styles are copied | Own CSS to maintain; outside click needs a mechanism |
| D. C + JavaScript document listener for outside click and Escape | Closes on Escape and lets the click through | Global listener; `oml` guidance advises against it |
| E. C + transparent full-screen Button (backdrop), only rendered while open | Closes on outside click, no JavaScript | The closing click is consumed; Escape and Tab-out do not close |

## Decision
Option C with E (design v0.3 and v0.4). Filter by a key local `FilterOpportunityTypeKey` shaped `|a|b|` and the aggregate line `If(FilterOpportunityTypeKey<>"", Index(FilterOpportunityTypeKey, "|" + Pipeline.OpportunityType + "|") >= 0, True)`, the same `If(..., True)` pattern as the other filters.

## Consequences
- Revisit if `oml` gains a way to add OutSystemsUI blocks: replace the panel by `DropdownTags` (A) and drop the backdrop and the CSS.
- If Escape/Tab-out closing is requested, use D in a small client action registered when the panel opens.
- A value containing `|` would break the key: checked, none exists in `Pipeline.OpportunityType` today (2026-12-11).
