# Flare Theme — Regression index

When a feature touches a module, re-run that module's scenarios. All scenarios below are **planned** (FLR-001 test plan, 2026-12-16): the files are written and the status changes to `ready` when the slice is published in Dev and executed. Dev only. Paths are relative to `projects/flare-theme/`.

| Module | Scenario | Feature | Covers | Status |
|---|---|---|---|---|
| Flare_TH (build output, no publish needed) | `node tools/check-css.js` (clean run) + planted-error cases `features/FLR-001-theme-foundation/qa/planted-errors.js` | FLR-001 | R1 AC3, R8 AC2, BR1, BR2, BR11 (static) | ready (tool exists; planted-error script to write in S1) |
| Flare_TH, Flare_LIB, FlareShowcase | `features/FLR-001-theme-foundation/qa/s1-run.js`, `s2-run.js`, `s3-run.js`, `s3-extra.js`, `s4-run.js`, `s5-run.js`, `s5b-run.js`, `s6-run.js`, `s7-run.js`, `s8-run.js`, `s8b-run.js`, `s11-run.js`, `s12-run.js` (colour, fonts/typography/scales, layout shell at 1440 and 375, icons, served CSS = build) | FLR-001 | R1-R6, BR9, BR12 | automated, anonymous showcase (S1 24 PASS, S2 all PASS, S3 all PASS) |
| Flare_TH | `features/FLR-001-theme-foundation/qa/computed-colour.js` (token vs `tools/tokens/colour.json`, light and dark) | FLR-001 | R1 AC1-AC2, R5 AC1-AC3, BR4 | planned (after S1) |
| Flare_TH | `features/FLR-001-theme-foundation/qa/computed-scales.js` (typography, spacing, size, radius, border, elevation vs `scales.json`) | FLR-001 | R2, R3, R4, BR5-BR7 | planned (after S2) |
| Flare_TH | `features/FLR-001-theme-foundation/qa/contrast.js` (contrast from token pairs, both modes) | FLR-001 | BR12 | planned (after S1) |
| Flare_TH | `features/FLR-001-theme-foundation/qa/layout-breakpoints.js` (viewports 375, 743/744, 1159/1160, 1639/1640, 1440) | FLR-001 | R6, BR9 | planned (after S3) |
| Flare_LIB | `features/FLR-001-theme-foundation/qa/set-colour-mode.js` (SetColourMode, scoped dark, no reload) | FLR-001 | R5, BR8 | planned (after S1) |
| Flare_LIB | `features/FLR-001-theme-foundation/qa/icons.js` (sizes, aria, decorative vs semantic) | FLR-001 | R7, BR10 | planned (after S4) |
| Flare_TH, Flare_LIB | `features/FLR-001-theme-foundation/qa/components-states.js` (default/hover/focus/active/disabled/error per control, computed colours from tokens) | FLR-001 | R8, BR11, BR12 | planned (after S5-S7, one run per group) |
| FlareShowcase | `features/FLR-001-theme-foundation/visual-scenario-s<n>.json` (light and dark screenshots per showcase page, `count` and `expectText` checks) | FLR-001 | R10, visual baseline of every slice | planned (after S1; one file per slice) |
| FlareShowcase | `features/FLR-001-theme-foundation/qa/showcase-coverage.js` (every token group and component group present, mode switch works) | FLR-001 | R10 | planned (after S8) |
| Flare_TH, Flare_LIB (reuse) | `features/FLR-001-theme-foundation/qa/reuse-test-app.md` (new app with only the theme; dependency check via `oml`) | FLR-001 | R9, BR13 | planned (after S8) |
| Existing themes (`GenesysSpark_TH`, `GenesysGlobalWeb_TH`) | `features/FLR-001-theme-foundation/qa/existing-themes-unchanged.json` (version check with `oml studio versions` + one screenshot of a reference page of an app on each theme, before and after) | FLR-001 | no-regression (spec scope "Out") | planned (baseline before S1 publish) |
