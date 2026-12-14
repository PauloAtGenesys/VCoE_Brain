# AHA-TBD — Closed Pipeline: filter by opportunity type — Spec

Status: Approved
Version: 1.0
Approved by: Paulo Resende (developer) + Desiree (PO, relayed by the developer) — 2026-12-11 (in conversation)
Source card: none (card step skipped by the developer, 2026-12-11)

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-11 | Draft: single dropdown | — |
| 1.0 | 2026-12-11 | Multi-select instead of single dropdown (developer's answer) | Paulo Resende + Desiree (PO) |

## 1. Context & Goal
The Closed Pipeline tab of the CI Backoffice lists closed Salesforce opportunities and already filters by keyword, won/lost, close dates and minimum Gross ACV. The grid shows an "Opportunity Type" column (`Pipeline.OpportunityType`, Text 50) but the CI team cannot filter by it. Goal: let the team narrow the list to one or more opportunity types.

## 2. Scope (in / out)
- In: one new multi-select filter "Opportunity Type" on `CVP_CompetitiveIntel.ClosedPipeline`, behaving like the existing filters.
- Out: the "Type/Competition" column (`OpportunityRecordType`), the keyword search, sorting, any other tab, any Core module or entity.

## 3. Roles & Permissions
No change. Same access as the Closed Pipeline tab today (`Registered`).

## 4. Requirements and acceptance criteria
### R1 — Filter the closed pipeline by opportunity type
As a CI team member, I want to pick one or more opportunity types in the Closed Pipeline filters, so that I only see the closed deals of those types.

Scenario: nothing selected
  Given no opportunity type is selected
  When I open the tab or press Filter
  Then the list is the same as today (no type restriction)

Scenario: one type
  Given I select one type and press Filter
  Then only rows whose Opportunity Type equals that type are listed, the page starts at 1 and the total count and pagination match

Scenario: several types
  Given I select two or more types and press Filter
  Then rows of any of the selected types are listed (OR within this filter)

Scenario: combined with other filters
  Given I also set Won/Lost, close dates, minimum ACV or keyword
  Then only rows that match all active filters are listed (AND between filters)

Scenario: clear
  Given a selection is made
  When I press Clear
  Then the selection is emptied and the list is unfiltered

Scenario: rows with no type
  Given a row has an empty Opportunity Type
  Then it is listed only when nothing is selected

Business rules: BR1, BR2, BR3

## 5. Business Rules
- BR1: nothing selected means no restriction on type.
- BR2: within the filter, the match is on exact value of `Pipeline.OpportunityType`, any of the selected (OR). Between filters, AND.
- BR3: the options are the distinct non-empty `Pipeline.OpportunityType` values present in the pipeline, sorted alphabetically.

## 6. Data Impact
None. No entity or attribute changes; no data written.

## 7. Integrations
None.

## 8. Non-functional
- Same look and behaviour as the other filters (label, position, Filter/Clear buttons); keyboard usable.
- No inline style (team rule).
- Options query must be cheap (distinct on one column); the list query keeps its pagination.

## 9. Slices
| Slice | Requirements / AC | Delivers (testable end to end) | Modules | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R1 (all scenarios) | Working multi-select filter in the Closed Pipeline tab | CVP_CompetitiveIntel | none | < 1 day |

## 10. Assumptions
- "Opportunity type" means the grid's "Opportunity Type" column (`Pipeline.OpportunityType`), not the "Type/Competition" column.
- Option labels are the Salesforce values as stored (no translation).

## 11. Open questions (non-blocking)
1. Should empty types be selectable as "(No type)"? Not in v1.0.
