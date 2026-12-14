# Test plan and results — Closed Pipeline: filter by opportunity type

Executed 2026-12-11 on Dev by os-qa-tester (Playwright, script kept in the session scratchpad as `qa-s1.js`), after the developer published S1.2. Evidence: `evidence/private/visual/after/` (screenshots, `results.json`; git-ignored, shows real account names).

| ID | Spec | Test | Result |
|---|---|---|---|
| T0 | R1 none selected | Filter closed, summary "All types", 10 rows on page 1 | PASS |
| T1 | BR3 | Panel opens; 6 options, sorted, none contains "|" (distinct values from the whole Pipeline) | PASS |
| T2 | NFR accessibility | `aria-expanded`, group labelled, every label linked to its checkbox | PASS |
| T3 | R1 | Click on the option text ticks it; "1 selected" | PASS |
| T4 | R1 one type | Only that type; panel closes; page 1 | PASS |
| T5 | R1 several | Only the two types (OR) | PASS |
| T6 | R1 combined | With Minimum ACV 10,000 every row matches both (AND) | PASS |
| T7 | R1 clear | Unticked, "All types", panel closed, list equals the start | PASS |
| T8 | NFR keyboard | Enter on the toggle opens the panel | PASS |
| T9 | NFR | Panel stays inside the card width | PASS |
| T-OVERLAP | NFR usability | Filter button reachable while the panel is open | **Accepted by the developer 2026-12-14** (overlay kept) and mitigated in S1.3: click outside closes the panel (T11). The Filter button is still under the panel while it is open; one click away first |

Console errors: 0.
Not tested yet: total count and pagination across pages; Won/Lost and keyword combined with the type; empty options list; rows with an empty type (BR: only under "All types"); manual check of the real layout.

## S1.3 results (published in Dev v418, 2026-12-14; run by os-qa-tester logic, scripts kept in the session scratchpad)
Regression T0-T9: all PASS again, 0 console errors. T-OVERLAP: see above.
| ID | Check | Result |
|---|---|---|
| T10 | Toggle looks like "Wins or Losses" (height, padding, border, radius, font, colour, width compared by computed style) | PASS, 0 differences |
| T11 | Click outside (on the table) closes the open panel | PASS |
| T11b | Filter button reachable after the panel closes | PASS |
| T12 | Ticks kept after click-away, grid not filtered until Filter | PASS (needs a realistic pause between the tick and the click-away; a click within ~ms of the tick skipped the recount, not reproducible by a person) |
| T13 | While open, Filter sits under the panel (accepted) | INFO |
| T13b | Filter applies New Logo only | PASS |
| T14 / T14b | Toggle opens/closes; click outside while closed does nothing | PASS |
| T15 | Clear resets | PASS |
| T16 | Keyboard Enter opens; Escape does not close | PASS (known limit) |
| T17 | Import popup sits above the filter column | PASS |
| T18 | No console errors | PASS |
Evidence: `evidence/private/visual/after-s1_3/`, `after-s1_3-regression/`. Not tested yet: tablet/phone width, side menu open, Detail popup and tooltip stacking, total count across pages, Won/Lost and keyword combined, empty options list.
