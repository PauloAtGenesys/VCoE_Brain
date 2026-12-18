# Flare Theme (and Flare Showcase)

Source: Dev (gcsi-dev), built and read with `oml` 2.6.0, 2026-12-17, os-developer. Feature FLR-001 in `projects/flare-theme/`. Facts only; derived values are listed in `projects/flare-theme/docs/derived-values.md`.

**Function:** a business-agnostic OutSystems 11 theme (design system) with the exact values of Spark: Flare 4.0 (spark.genesys.com): colour tokens in light and dark, type, scales, layout shell, icons, and styles for actions, forms, navigation, data display and feedback components. It holds no business data and no security wiring.

## 1. Applications and modules
| Application | Module | Kind | What it holds |
|---|---|---|---|
| Flare Theme | `Flare_TH` | Theme (Reactive) | Theme `Flare` (one generated style sheet, about 167 KB, prefix `--gse-`, dark mode through the `flare-mode="dark"` attribute), layouts `LayoutApp` and `LayoutBlank`, font resources (Urbanist, Noto Sans, Noto Sans Mono, FlareIcons = Font Awesome 4.6.3) |
| Flare Theme | `Flare_LIB` | Reactive library | Blocks `AppBar`, `SideNav`, `SideNavItem`, `FlareIcon`; client action `SetColourMode(Mode, TargetId)` |
| Flare Showcase | `FlareShowcase` | Reactive web | Dev-only sandbox, anonymous screens in one layout (`LayoutShowcase`: app bar with Light/Dark, Flare side nav): Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Navigation, Feedback. Never deployed |
| (sandbox) | `FlareReuseTest` | Reactive web | Reuse test (R9): a new app that only sets the Flare theme; one screen `ReuseHome`. Dev-only |

## 2. Dependencies
`Flare_TH` -> OutSystems UI, `Flare_LIB`. `Flare_LIB` -> OutSystems UI. `FlareShowcase` and `FlareReuseTest` -> `Flare_TH`, `Flare_LIB`, OutSystems UI. No `CVP_*` module is referenced (checked with `oml studio deps` on 2026-12-17).

## 3. How to use the theme in a new module
1. Add references to `Flare_TH` (theme `Flare`, layouts) and, if needed, `Flare_LIB`.
2. Set the module default theme to `Flare`.
3. Call `SetColourMode("dark"|"light", "")` from `Flare_LIB` for the mode switch.
No extra CSS is needed. Use the OutSystems UI classes and widgets: the theme restyles them (mapping in `projects/flare-theme/features/FLR-001-theme-foundation/02-design.md`, Appendix A).

## 4. Rules learned (platform)
- A consumer module serves its own copy of the producer theme CSS: republish every consumer after each `Flare_TH` publish, and compare the served CSS with `tools/build/flare-theme.css`.
- Refresh references bottom-up (`Flare_LIB`, `Flare_TH`, consumers) with `oml references`.
- The Studio merge once corrupted the published style sheet: after each publish, compare `oml describe <module> Flare --css` with the build.
- Spark publishes no pixel values for several components and no shadow, disabled or motion values: those are derived and registered.

## 5. Open points
Date picker inside a modal (z-index), toast on Mobile layouts, dark neutral-6/-8 chip contrast, "tree" component. See `projects/flare-theme/features/FLR-001-theme-foundation/08-qa-s*.md`.
