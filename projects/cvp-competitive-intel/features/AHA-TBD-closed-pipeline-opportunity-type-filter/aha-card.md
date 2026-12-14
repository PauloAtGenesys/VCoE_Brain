FEATURE: AHA-TBD — Closed Pipeline: filter by opportunity type
STATUS: Done in Dev — ready for deploy (module `CVP_CompetitiveIntel` v418; pending the pull request and the manual test script)

SUMMARY
New multi-select filter "Opportunity Type" on the Closed Pipeline tab of the Competitive Intel Backoffice, next to the existing filters. One or more types can be ticked; the grid shows only those types, combined (AND) with the other filters.

BUSINESS VALUE
The CI team can narrow the closed pipeline to, for example, New Logo or Renewal deals without scanning the whole list. Requested for the CI team (PO: Desiree).

WHAT CHANGED
- CVP_CompetitiveIntel — block `ClosedPipeline`: new filter (dropdown-style panel with checkboxes), aggregate `GetClosedPipeline` filtered by the ticked types, Clear resets it; closes on an outside click; same look as the "Wins or Losses" filter.
- CVP_CompetitiveIntel — new private structure `OpportunityTypeOption` and server action `GetOpportunityTypeFilterItems` (distinct non-empty types, alphabetical).
- No change to Core modules, entities, roles or integrations.

BEFORE / AFTER
- Before: filters by keyword, won/lost, close date and minimum ACV only → After: plus Opportunity Type (multi-select). Screenshots (contain real account names, kept private): `evidence/private/visual/before-filters-el1.png` → `evidence/private/visual/after-s1_3/t10-closed.png`, `t11-open.png`.

TEST RESULTS
- Spec scenarios (none, one, several types, combined with other filters, Clear, empty type): PASS (T0-T9, T12, T13b, T15), automated in Dev.
- Look matches the neighbour filter (T10), closes on outside click (T11), popups above the filter (T17): PASS. 0 console errors.
- Not tested yet: tablet/phone width, side menu open, Detail popup/tooltips stacking, total count across pages, empty options list (manual script `08-manual-test-script.md`).
- Regression: ClosedPipeline scenarios T0-T9 re-run after the last publish, PASS. Index: `projects/cvp-competitive-intel/regression.md`.

REVIEW
os-reviewer: APPROVED WITH COMMENTS (Review 3, 2026-12-14); accepted findings: toggle semantics (`aria-haspopup`, accessible name), Escape/Tab-out do not close the panel, the click that closes the panel is consumed, no empty-state message, options load once per page view, no index on `Pipeline.OpportunityType`.

DEPLOYMENT NOTES
Deploy `CVP_CompetitiveIntel` only (no Core module changed, no site property, role or data migration). Dev version 418.

RISKS & FOLLOW-UPS
- A type value containing `|` would break the filter key; none exists today.
- With the panel open, the Filter button is under it: close it with a click outside first.
- Follow-up (optional): replace the native panel by OutSystems UI `DropdownTags` when `oml` can add it; Escape/Tab-out closing; align the older filters' labels/aria.
- Conventions TC-UI-04 and TC-CSS-02 proposed (Paulo to confirm in the PR review of `.claude/`).
