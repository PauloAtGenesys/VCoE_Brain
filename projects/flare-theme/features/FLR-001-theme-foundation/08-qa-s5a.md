# FLR-001 S5 round 1 QA result (2026-12-17)

Published: Flare_TH v10 (actions.css, forms-text.css), FlareShowcase v6 (screen `Actions`). Script `qa/s5-run.js` (results `qa/results-s5a.json`), evidence `evidence/s5a-light.png`, `s5a-dark.png`. Page: https://gcsi-dev.outsystemsenterprise.com/FlareShowcase/Actions

| Check | Result |
|---|---|
| Served theme CSS equals the build | PASS |
| BV-30 / CS-30: all six accents, heights 24/32/40, radius 4px, padding 8px | PASS |
| Default colours = tokens, light and dark, six accents | PASS |
| Hover = tokens, `filter: none`, no underline, light and dark; hover contrast >= 4.5 | PASS (12 of 12) |
| Active (mouse down) = tokens, light and dark | PASS |
| Disabled: tonalMedium background, not-allowed cursor, light and dark | PASS |
| Focus ring (keyboard) 2px, offset 1px | PASS (after the 180ms transition; the first read caught the animation) |
| Text field 32px, radius 4px, padding 12px, border 1px default token | PASS |
| Text area about 98px | PASS |
| Field hover and focus borders = tokens, focus ring visible, light and dark | PASS |
| Validation text colour = helpText-error, light and dark | PASS |
| Disabled field, link colour (dark), field width left to the layout | PASS |
| Console errors | none |

## Findings
- QA-S5-01 (showcase only, MINOR): on the showcase, `style` on an Input widget replaces the platform's `form-control` class, so the error, small and large fields were not styled. With `form-control` added the CSS gives the error border (226,34,69 = token) and the small/large heights. Fix: showcase uses `form-control not-valid`, `form-control input-small`, `form-control input-large` (rides with round 2). In a real app the platform adds `not-valid` itself on validation.
- `::placeholder` cannot be read with `getComputedStyle` in headless Chrome (returns the field's own colour even for a probe rule); the rule is checked in the served CSS and in the screenshot.
- Not run: tablet/phone sizes (decision: OutSystems UI sizes kept), Form widget with validation message (`.form` keeps the message absolute, to check in round 2), manual comparison with Spark.
