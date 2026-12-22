FEATURE: FLR-001 — Flare Theme (design system based on Spark: Flare 4.0)
STATUS: Done in Dev — ready for deploy

SUMMARY
An OutSystems 11 Reactive theme with the exact values of Spark: Flare 4.0 (spark.genesys.com): colour tokens in light and dark, typography, spacing, size, radius, border and elevation scales, the application shell (app bar, side nav, 12-column grid), icons, and styling of every OutSystems UI control. Delivered as a reusable theme (Flare_TH) and library (Flare_LIB) plus a Dev-only showcase.

BUSINESS VALUE
Any new or existing app can look like Genesys Spark by setting one theme and one library, with no copied CSS. Light/dark mode is built in. The showcase is the visual reference for designers and developers.

WHAT CHANGED
- Flare_TH (v14) — theme "Flare", layouts LayoutApp and LayoutBlank, fonts, FlareIcons, generated stylesheet (about 169 KB).
- Flare_LIB (v5) — blocks AppBar, SideNav, SideNavItem, FlareIcon; client action SetColourMode.
- FlareShowcase — 10 screens (Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Navigation, Feedback) in one layout (app bar with the Light/Dark switch, Flare SideNav), consistent header and sections, Dev only.
- FlareReuseTest — sandbox app that proves the reuse (only the theme set).
- Docs: spec, design, 3 ADRs (+ ADR 04), derived-values register, regression index, KB entry `02-apps/flare-theme.md`.

BEFORE / AFTER
- A new app on the OutSystems UI base theme → the same app with theme "Flare": Urbanist headings, Spark primary rgb(33,67,162), 32px inputs with 4px radius, dark mode by one action. Screenshots: `evidence/s8-*.png`.

TEST RESULTS
- S1–S8 QA files `08-qa-s1.md` … `08-qa-s8.md`; last runs: S5b 51 PASS, S6 50 PASS, S7 45 PASS, S8 59 PASS, 0 FAIL.
- Showcase v0.5 (layout, consistency, defect fixes): `08-qa-s8c.md`, all scripts s1-s11 pass on FlareShowcase v15.
- R9 (reuse): PASS. R10 (showcase coverage, mode switch on every screen): PASS.
- Regression: all earlier scripts indexed in `regression.md`; served CSS = build on every screen.

REVIEW
os-reviewer: APPROVED WITH COMMENTS (Reviews 1–21 in `07-review.md`, last on 2026-12-17); accepted findings: none recorded as accepted; open MINORs listed below.

DEPLOYMENT NOTES
Deploy order: Flare_TH, Flare_LIB. FlareShowcase and FlareReuseTest are Dev-only: do not deploy. A consumer serves its own copy of the theme CSS: after each Flare_TH publish, refresh references and republish the consumer. No site properties, roles or data.

RISKS & FOLLOW-UPS
- Spark publishes no shadow, disabled or motion values: derived values are marked and listed in `docs/derived-values.md` (reviewed and accepted by the developer, 2026-12-22).
- Spark colours below 4.5:1 kept as Spark defines them (dark error text 3.67–3.90, light warning 4.01, some chips).
- Tree component not in OutSystems UI; date picker inside a modal (z 251 vs backdrop 400) untested; toast on Mobile layouts; slider, calendar and dropdown pattern checked only in the reviewer harness.
- Shell not placed on the reuse screen. Theme backlog from the showcase rebuild: app-bar subtle button variant, vertical tabs header shrink, card title padding, blank-slate icon size.
- PO is Gio: all spec versions approved (2026-12-22). Aha! cards: not created for now (developer, 2026-12-22); drafts in `aha-cards.md`.
