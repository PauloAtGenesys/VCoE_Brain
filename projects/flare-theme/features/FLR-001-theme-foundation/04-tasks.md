# FLR-001 — Tasks

Based on: 01-spec.md v0.2, 02-design.md v0.1

Rules for every task that changes a module: staged copy with `oml apply` (`saved: true`, no `newErrors`, no `newWarnings`), `oml review` before/after, `os-reviewer` APPROVED, then `oml install`, the developer merges and publishes, then `os-qa-tester`. No inline styles, no hex outside token sections (checker). Close the Studio tabs opened at the end of each task.

## Slice 0 — Tooling and empty modules (no spec requirement; enables all)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 0.1 | Extract token data from the study tables into `tools/tokens/*.json` (core palette, semantic colour light/dark, scales) | none (repo) | `projects/flare-theme/tools/tokens/` | Counts: 109 palette refs, 207 colour tokens (the study table had 177; the raw pages hold 207), 223 scale tokens, 27 text styles; extraction script re-runnable | Done 2026-12-16 |
| 0.2 | Write `build-css.js` (data + `src/*.css` -> style sheet in the 10 sections, derived-values report) | none | `tools/build-css.js`, `src/` | Same input gives byte-identical output; prefix is one setting | Done 2026-12-16 |
| 0.3 | Write `check-css.js` (no hex outside token/derived sections, no unknown `--gse-` token, values equal the data) | none | `tools/check-css.js` | Fails on a planted bad hex and a planted wrong value, passes on clean output | Done 2026-12-16 |
| 0.4 | Confirm Q2 (name and prefix) before creating modules | none | decision | Developer answer recorded in the spec | Done 2026-12-16 (name "Flare Theme"; prefix kept `gse`) |
| 0.5 | Create the three empty modules with `oml new` (`Flare_LIB` ReactiveLibrary, `Flare_TH` theme module, `FlareShowcase` WebResponsive/Reactive app) and a dependency on OutSystemsUI | all three | module shells | Three staged .oml files created (`.oml/flare/`, git-ignored) and `oml validate` shows 0 errors. Installing and opening them in Studio is done with S1 so no empty module is published. OutSystemsUI dependency is added where a block is first used (S3) | Done 2026-12-16 |
| 0.6 | Read the OutSystems UI CSS variable list from the real model (`oml studio pull OutSystemsUI`, inspect/find) and save it as `docs/outsystems-ui-variables.md` | OutSystemsUI (read only) | doc | List recorded with version; used by the bridge | Done 2026-12-16 (164 declarations, 161 names, read from the running Dev stylesheet because oml cannot load the system module) |
| 0.7 | Size test: apply a large generated style sheet to a staged copy of `Flare_TH` | Flare_TH (staged only) | test | `oml apply` accepts it, or the fallback of design risk R1 is chosen and noted | To do |

## Slice 1 — Colour and dark mode (R1, R5)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Generate sections 2-4 (core palette, semantic light, semantic dark) | Flare_TH | theme style sheet | Spot check: primary default `#2143a2`, page light `#ffffff`, page dark `#2a2a2e`; checker passes | Built and checked (207 colour tokens exact, light and dark); in Flare_TH staged and installed 2026-12-16 |
| 1.2 | Generate the bridge (section 6) from the OutSystems UI variable list | Flare_TH | theme style sheet | Every mapped variable exists in the list (task 0.6); no assumed names | Bridge built; every mapped variable exists in OutSystems UI; installed with Flare_TH |
| 1.3 | `SetColourMode(Mode)` client action and tiny JS that sets/removes `flare-mode` on the document element | Flare_LIB | action, JS | Switching works without reload; scoped attribute on a container affects only its children | SetColourMode installed in Flare_LIB |
| 1.4 | Showcase colour page (all token groups, light/dark switch) | FlareShowcase | screen | Every colour row visible with its value and token name | Showcase colour page staged (not installed yet: needs LIB and TH published first) |
| 1.5 | Publish S1 (review, merge, publish) | all | | QA: AC of R1 and R5 pass | To do |

## Slice 2 — Typography, scales, elevation, base (R2, R3, R4)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 2.1 | Prepare woff2 files with `oml font` and record font licences (Q5 decides self-host vs link) | Flare_TH | font resources | Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400 load; fallback stack set | Fonts: 7 woff2 files (Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400) from fonts.gstatic.com, self-hosted as Flare_TH resources with deploy action; staged |
| 2.2 | Generate typography (27 styles), spacing, size, radius, border, focus, z-index, shadows | Flare_TH | style sheet | Values equal data; shadow/disabled/motion values come from `derived-values.md` and are commented `derived` | Scales and text classes generated (223 tokens, 27 classes); staged |
| 2.3 | Base styles (body, h1-h6, links, code, focus-visible, reduced motion) | Flare_TH | style sheet | Heading lg is 24/32 Urbanist 700 in the showcase | Base: body, h1-h6, code, focus; staged |
| 2.4 | Write `docs/derived-values.md` (every unpublished value, reason, how derived) and review it with the developer | none | doc | Developer has seen the list; Q6 status noted | docs/derived-values.md written (35 derived markers); reviewed and accepted 2026-12-22 |
| 2.5 | Showcase pages: type, spacing/size/radius/border, elevation | FlareShowcase | screens | Every style and level shown | Screens Typography and Foundations ("Scales") staged in FlareShowcase |
| 2.6 | Publish S2 | all | | QA: AC of R2, R3, R4 pass | Done (Flare_TH v3, FlareShowcase v2; QA in 08-qa-s2.md) |

## Slice 3 — Layout shell (R6)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 3.1 | Grid, breakpoints and page-template classes (section 8) | Flare_TH | style sheet | 1440px: 12 columns, 24 margin, 16 gutter; 375px: 4 columns, 12 gutter (Q4 closed: mobile margin 24px, 2026-12-17) | Done |
| 3.2 | Blocks `AppBar` (64px), `SideNav` (280/580, collapsed hidden, state is an input), `SideNavItem` | Flare_LIB | blocks | Collapse widens the content-safe area; no menu data in the module | Done |
| 3.3 | Layouts `LayoutApp` and `LayoutBlank` | Flare_TH | layouts | Showcase uses LayoutApp; page colour is tonal subtle | Done |
| 3.4 | Publish S3 | all | | QA: AC of R6 pass at 1440 and 375 | Done (Flare_LIB v4, Flare_TH v8; QA in 08-qa-s3.md) |

## Slice 4 — Icons (R7) — Q3 closed (Font Awesome 4.6.3, self-hosted)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 4.1 | Decide icon source and licence (Q3) | none | decision | Recorded in the spec (v0.3) | Done (developer, 2026-12-17) |
| 4.2 | Icon font `FlareIcons.woff2` as resource, generated classes `flare-icon-<name>` (730 names) and sizes `flare-icon-size-sm/md/lg` | Flare_TH | resource, style sheet | Font served from /Flare_TH; no external file | Done |
| 4.3 | Block `FlareIcon(Name, Size, Decorative, ScreenreaderText)` | Flare_LIB | block | Decorative: `aria-hidden`; semantic: `role="img"` + label | Done |
| 4.4 | Showcase icons page (all names); publish S4 | FlareShowcase | static entity, screen | QA: AC of R7 pass | Done (published; QA in 08-qa-s4.md) |

## Slice 5 — Actions and forms (R8) — split by control, 1-2 days each
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 5.0 | Inspect real OutSystems UI classes and widgets for this group; write the exact mapping into the design appendix | OutSystemsUI (read) | doc | Class list per control recorded | Done (design Appendix A, round 1 controls) |
| 5.1 | Buttons (primary, secondary, tertiary, ghost, danger; sizes 24/32/40; states) and links | Flare_TH | style sheet | All states visible in showcase, no hex | Done (round 1, Flare_TH v10) |
| 5.2 | Text field and text area | Flare_TH | style sheet | Height 32, radius, padding, error/warning/success, helper text | Done (round 1, Flare_TH v10) |
| 5.3 | Checkbox, radio, toggle | Flare_TH | style sheet | Sizes 32/16, focus outline, disabled | Done |
| 5.4 | Dropdown, range slider, segmented control, calendar, file upload, field label/help, form footer | Flare_TH | style sheet | States and keyboard focus verified; dropdown closes on outside click | Done |
| 5.5 | Publish after each of 5.1-5.4 | all | | QA per control | Done |

## Slice 6 — Navigation and data display (R8) — split by component
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 6.0 | Inspect OutSystems UI for this group; record the mapping | OutSystemsUI (read) | doc | Class list recorded | Done |
| 6.1 | Tabs, breadcrumbs, menus, pagination | Flare_TH | style sheet | 2px active indicator; focus 1px offset | Done |
| 6.2 | Table and list (row height 40, header, selection, sort indicators) | Flare_TH | style sheet | States in showcase | Done |
| 6.3 | Card, tag, badge, avatar, accordion, side panel (400/560/960) | Flare_TH | style sheet | Radii, borders and widths as in the design | Done |
| 6.4 | Publish after each of 6.1-6.3 | all | | QA per component | Done |

## Slice 7 — Feedback (R8)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 7.0 | Inspect OutSystems UI for this group; record the mapping | OutSystemsUI (read) | doc | Class list recorded | Done |
| 7.1 | Alert banners, blank state, spinner/placeholder | Flare_TH | style sheet | All variants and states in showcase | Done |
| 7.2 | Modal, popover, tooltip, toast (top right, 16px, 4px stack gap) | Flare_TH | style sheet | Stacking order per elevation: tooltip 800 > toast 700 > modal 401 | Done |
| 7.3 | Publish S7 | all | | QA: R8 feedback AC pass | Done |

## Slice 8 — Showcase completion and reuse (R9, R10)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 8.1 | Complete showcase: every token group and component group, with all states and the mode switch | FlareShowcase | screens | Coverage checklist from the test plan ticked | Done (2026-12-17) |
| 8.2 | Reuse test: a new empty app with only the theme set renders with Spark styles | test app (sandbox) | app | R9 scenarios pass; dependency check shows no `CVP_*` | Done (2026-12-17) |
| 8.3 | Update knowledge base (new modules, theme naming) and conventions learned; fill 06-implementation.md and aha-card.md | KB, feature folder | docs | DoD checklist shown | Done (2026-12-17) |
| 8.4 | Showcase navigation menu (spec v0.4): block ShowcaseMenu with the Flare SideNav, on every screen | FlareShowcase | block, 10 screens | Every screen reaches every other from the menu; active entry highlighted; light and dark | Done (2026-12-17) |
| 8.5 | Showcase v0.5: layout LayoutShowcase (AppBar + Light/Dark + SideNav), shared page header and section pattern, 10 screens recreated in it, Index without link list, Shell shows the real shell | FlareShowcase | layout, 10 screens | Every screen consistent at 1440, 744, 390, light and dark; QA s8/s8b adapted and passing | Done (2026-12-18) |
| 8.6 | Fix visual defects found on 2026-12-17: Feedback (messages leave the page, spinner overlap), Navigation (vertical and right tabs, spacing), Forms (segmented control, group spacing); theme fixes only if the cause is in the theme | FlareShowcase, Flare_TH if needed | screens, CSS | No overlap, no clipped text; theme change goes through its own build, review and publish | Done (2026-12-18) |
| 8.7 | Finishing round (spec v0.5.1): app bar buttons look and current-mode state, right tabs clipped, Forms validation message position, Index card width, phone table, card title alignment; QA scripts s1, s2, s3, s6, s7 adapted | FlareShowcase (LayoutShowcase + 10 screens), qa scripts | Defects fixed in the demo composition, proven live by CSS injection; staged s11 validated; QA scripts run against live v14 | Done (2026-12-18) |
| 8.8 | Interactive Navigation demos and Forms segmented controls (spec v0.5.2; Review 26 MINORs applied: aria-controls/labelledby, roving tabindex, keyboard tests): tabs (3 groups), submenu, pagination (page, counter, disabled ends), accordion toggle, breadcrumbs inert; Link/Button widgets with screen actions, no href "#" | FlareShowcase (Navigation; Forms SegOne/SegTwo only), tools generators, qa/s12-run.js | Staged s12 (edits on the published screen, no delete); validate 0 errors, check --diff 0 introduced; QA script written, not run | Done (2026-12-18) |
| 8.9 | Accordion title as a Button so Space also toggles (spec v0.5.3); same look | FlareShowcase (Navigation: AccAT, AccBT, style sheet), tools generators, qa/s12-run.js | Staged s13 validated, 0 introduced; look numbers recorded from the live page for the after-publish comparison | Done (2026-12-18) |

## Dependencies
0.4 before 0.5. 0.6 before 1.2. 0.7 before 1.1. S2 after S1; S3, S5 after S2; S6, S7 after S5; S4 after Q3 and S2; S8 last.
Publish after each slice (review, merge, publish, tests).

## Open items that block tasks
Q2 blocks 0.5. Q3 blocks S4. Q5 affects 2.1. Q4 affects 3.1. Q1 (PO) is open for the spec's PO approval.
