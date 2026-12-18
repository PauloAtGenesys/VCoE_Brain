# QA, slice S5 round 2 (choice controls, dropdown, segmented, upload, form footer)

- Date: 2026-12-17. Environment: Dev, anonymous `FlareShowcase/Forms` and `/Actions` (Flare_TH v11, FlareShowcase v7).
- Script: `qa/s5b-run.js` (Playwright, light and dark, desktop 1280 / tablet 820 / phone 390). Evidence: `evidence/s5b-forms-{light,dark,tablet,phone}.png`.

## Result: 51 PASS, 0 FAIL after the focus-ring fix (first run 48 PASS, 3 FAIL; Flare_TH v12 and FlareShowcase v8 published)

| Area | Result |
|---|---|
| Checkbox: 16px box, 2px border = clickInput/enabled, checked fill = selected, error border = error (2px), disabled = tonalMedium, mark present | PASS light and dark |
| Radio: 16px circle, border tokens, inner dot when checked, disabled 2px, hover filter none | PASS light and dark (checked state set by script: showcase radios are static HTML) |
| Switch: track token off, selected on, Space toggles | PASS light and dark |
| Dropdown: 32px, radius 4, border/text tokens, disabled | PASS light and dark |
| Segmented control: selected = primary, unselected = ghost, 32px | PASS light and dark |
| Upload border, form footer divider and gap, validation message colour (helpText/error) | PASS |
| Accessible names: every checkbox, switch, radio and select has an aria-label | PASS |
| Tablet and phone: checkbox box 16px, mark centred, dropdown 48px, no horizontal scroll | PASS |
| Actions fix (QA-S5-01 from round 1): error border = error token, small 24 / large 40 | PASS |
| Console clean | PASS |
| CSS served = build | PASS after republishing Flare_TH v12 and FlareShowcase v8 (the consumer serves its own copy) |
| Keyboard focus ring on checkbox (script), radio and switch (manual probe) | PASS after fix (DEF-S5b-01 closed) |

## Defects

- **DEF-S5b-01 (MAJOR, accessibility):** checkbox, radio and switch show no focus ring on keyboard focus (OutSystems UI sets `outline: none`; computed outline none). Fix in `forms-controls.css` (ring on `:before`, 2px, link colour); staged as `Flare_TH.s5b3.staged.oml`, light review 15. Closed: re-tested after publish.

## Not covered (stays open)

- Range slider, calendar (Pikaday) and the dropdown pattern (OutSystems UI blocks) are not on the showcase: their CSS was checked only in the reviewer's harness. A real-widget check is still to do (round-2 follow-up, ideally with the OutSystems UI reference in the showcase).
- Known Spark contrast values kept per BR1: switch off track and slider track 1.71:1, unchecked box border 2.38:1, dark `is-today` 3.88:1; dark event dot 1.89:1 (MINOR, proposed: use the light selected token).
- Checked and disabled checkbox borders are 1px against 2px elsewhere (MINOR, Review 14).
- Showcase notes: radios are static (no binding), checkbox/switch share the `On`/`Off` variables, segmented control has no arrow-key handling.
