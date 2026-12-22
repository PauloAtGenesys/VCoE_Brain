# FLR-001 — Theme foundation (Spark values) — Spec

Status: Approved. v0.3 approved by the developer and the PO (Gio), 2026-12-17; v0.4, v0.5, v0.5.1, v0.5.2 and v0.5.3 approved by the developer on their dates and confirmed by the PO (Gio) 2026-12-22 ("he approves all the specs", reported by the developer in conversation)
Version: 0.5
Approved by: Paulo Resende (developer) — 2026-12-16 (v0.2) and 2026-12-17 (v0.3), in conversation; PO: Gio — 2026-12-17 (v0.3) and 2026-12-22 (v0.4 to v0.5.3), reported by the developer in conversation
Source card: none. Source of truth for values: [docs/spark-study](../../docs/spark-study/REPORT.md) (crawl of spark.genesys.com, 2026-12-15).

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.5 | 2026-12-17 | R10 Showcase rebuilt consistently: one layout `LayoutShowcase` (AppBar with the Light/Dark switch, the Flare SideNav as the only menu), one page header and section pattern on every screen, no slice labels, no redundant links, visual defects fixed (Feedback, Navigation, Forms, Shell). Replaces the docked `ShowcaseMenu` of v0.4. The existing showcase screens are deleted and recreated (developer yes, 2026-12-17). Index is the default screen. Showcase only; the theme changes only where a defect is in the theme | Paulo Resende (developer), 2026-12-17 (conversation); PO (Gio) confirmed 2026-12-22 (reported by the developer) |
| 0.5.1 | 2026-12-18 | Finishing round of the showcase (no change of scope, spec stays v0.5): app bar buttons with a quiet outlined look and the current colour mode shown as selected; right-aligned tabs not clipped; the validation message of the Forms demo stays inside its field; Index cards as wide as the text measure; phone table keeps its header. Demo composition only, theme unchanged | Paulo Resende (developer), 2026-12-17 (conversation); PO (Gio) confirmed 2026-12-22 (reported by the developer) |
| 0.5.2 | 2026-12-18 | Interactive demos on the Navigation screen and the segmented controls of the Forms screen (no change of scope, spec stays v0.5; developer yes for the Forms segmented controls 2026-12-18): tabs (three groups) switch the active tab and the pane text, submenu items select, pagination moves the page and the "x-y of 42" counter with disabled ends, accordion items open and close, breadcrumbs do nothing; Forms SegOne and SegTwo select the clicked item; tabs get `aria-controls`/`aria-labelledby` and only the active tab is tabbable. Real screen variables and screen actions, Link and Button widgets, no `href="#"`, no JavaScript. Same markup and CSS classes as before; default state looks the same except that the accordion now shows its icon and content. Demo composition only, theme unchanged | Paulo Resende (developer), 2026-12-18 (conversation, after testing the live page); PO (Gio) confirmed 2026-12-22 (reported by the developer) |
| 0.5.3 | 2026-12-18 | Accordion title of the Navigation demo is a Button instead of a Link, so Space and Enter both toggle it (found by QA, 08-qa-s8d.md). Same classes, `aria-expanded`, actions and look; a reset rule in the screen style sheet gives the button the title look. Demo composition only, spec stays v0.5 | Paulo Resende (developer), 2026-12-18 (conversation; yes to replace AccAT and AccBT); PO (Gio) confirmed 2026-12-22 (reported by the developer) |
| 0.4 | 2026-12-17 | R10 Showcase: navigation menu between screens (block `ShowcaseMenu`, the Flare SideNav docked on the left of every screen except Shell; Shell gets a link to the Index). Showcase only, no change to the theme or library | Paulo Resende (developer), 2026-12-17 (conversation); PO (Gio) confirmed 2026-12-22 (reported by the developer) |
| 0.1 | 2026-12-15 | First draft | pending |
| 0.3 | 2026-12-17 | R7 Icons: the same icons as the Genesys Web Theme (Font Awesome 4.6.3), but self-hosted in Flare_TH (no external or platform dependency; all 730 names / 634 glyphs imported); block `FlareIcon`; Q3 closed | Paulo Resende (developer), 2026-12-17 (conversation) |
| 0.2.1 | 2026-12-16 | Data correction, no behaviour change: colour token count is 207 (BR4), pending developer OK | pending |
| 0.2 | 2026-12-16 | Showcase moves to new module `FlareShowcase` (R10, S8, section 2); build tooling assumption A6 added | Paulo Resende (developer), 2026-12-16 |

## 1. Context & Goal
Today's two Genesys themes (`GenesysSpark_TH`, `GenesysGlobalWeb_TH`) duplicate the palette, carry business data and hard-wire access rights. We want a **new** OutSystems 11 design system built from the Spark: Flare 4.0 design system, using Spark's **exact published values**, so every future app looks the same and supports dark mode. The existing themes are not changed.
Goal: a reusable theme + component library that restyles OutSystems UI widgets (no Spark web components) with Spark tokens, typography, layout, icons and component behaviour.

## 2. Scope (in / out)
In:
- Two new modules: a **style theme** (tokens, fonts, base styles, layouts) and a **component library** (blocks, icons, JavaScript). Working names `Flare_TH` and `Flare_LIB` (see Q2).
- All foundations of Spark: colour (light and dark), typography, spacing, size, radius, border, elevation, grid and breakpoints, page template, iconography.
- Styling of OutSystems UI widgets to match Spark components (groups in R8).
- A showcase app (`FlareShowcase`, Dev only, never deployed) with the screens used to test and review.

Out:
- Changing or replacing `GenesysSpark_TH`, `GenesysGlobalWeb_TH` or their libraries.
- Bundling or calling Spark's `gux-*` web components or npm package.
- Business data (menus of CVP apps), security and access rights (`CVP_AccessRights_LIB`, `CVP_System_LIB`): the theme must not reference them. Reworking them is a later task.
- Charts (`gux-chart-*` are beta), AI components until Spark documents them (several pages are "coming soon").
- Migrating any existing app to the new theme.
- Deploy to Pre-prod / Prod.

## 3. Roles & Permissions
No application roles: this is a theme. Consumers: OutSystems developers of the team (select the theme in an app). The showcase app is public in Dev only and is not deployed.

## 4. Requirements and acceptance criteria

### FLR-001-R1 — Colour tokens (light and dark)
As an app developer, I want every Spark colour token available as a CSS variable with its exact light and dark value, so that apps use semantic colours instead of hex codes.
Scenario: token exists with exact values
  Given the theme is applied to an app
  When I inspect `--gse-semantic-background-interactive-primary-default`
  Then it resolves to `#2143a2` in light and in dark mode
Scenario: tokens differ per mode
  Given an element with `flare-mode="dark"`
  When I read `--gse-semantic-background-container-page-default`
  Then it resolves to `#2a2a2e` (light value is `#ffffff`)
Scenario: unknown token (negative)
  Given a token name not in the Spark study
  When the theme CSS is searched
  Then it is absent (no invented tokens)
Business rules: BR1, BR2, BR3, BR4

### FLR-001-R2 — Typography
As an app developer, I want Spark's 27 text styles as classes/variables, so that headings, body and code look as in Spark.
Scenario: heading style
  Given a heading with the `heading/lg/bold` style
  Then it renders Urbanist 700, 24px, line-height 32px
Scenario: fonts
  Given a page in the theme
  Then Urbanist, Noto Sans and Noto Sans Mono load; body text uses Noto Sans
Scenario: font blocked (negative)
  Given the font host is unreachable
  Then text falls back to a system sans-serif with the same sizes and nothing overlaps
Business rules: BR1, BR5

### FLR-001-R3 — Spacing, size, radius, border, focus
As an app developer, I want the spacing, size, radius, border-width and focus-outline tokens, so that components align to Spark's 4px system.
Scenario: button size
  Given a medium button
  Then height is 32px, radius 4px, horizontal padding 8px
Scenario: focus
  Given a keyboard-focused control
  Then a visible focus outline appears with the focus colour token and 1px offset
Business rules: BR1, BR6

### FLR-001-R4 — Elevation
As an app developer, I want the 12 elevation levels with z-index values and named shadows, so that layers stack as in Spark.
Scenario: stacking
  Given a toast and a modal open together
  Then the toast (z 700) is above the modal (z 401); the tooltip (z 800) is above both
Business rules: BR1, BR7

### FLR-001-R5 — Dark mode
As an end user, I want dark mode, so that screens are comfortable in low light.
Scenario: switch
  Given the root element gets `flare-mode="dark"`
  Then every colour token resolves to its dark value without a reload
Scenario: scoped
  Given only one container has `flare-mode="dark"`
  Then only that container and its children are dark
Scenario: default (negative)
  Given no attribute
  Then the light values apply
Business rules: BR2, BR8

### FLR-001-R6 — Layout and page template
As an app developer, I want grid, breakpoints and the page template (app bar, side navigation), so that every app has the same shell.
Scenario: desktop
  Given a viewport of 1440px
  Then the grid has 12 columns, 24px margin, 16px gutter; app bar height is 64px; side navigation is 280px (one level) or 580px (two levels)
Scenario: mobile
  Given a viewport of 375px
  Then the grid has 4 columns and 12px gutter
Scenario: collapse
  Given the side navigation is collapsed
  Then it is hidden and the content-safe area widens
Business rules: BR1, BR9

### FLR-001-R7 — Icons
As an app developer, I want the same icons the Genesys Web Theme uses (Font Awesome 4.6.3), self-hosted in the theme, so that icons look consistent and accessible and the theme depends on nothing external.
Scenario: sizes and colour
  Given an icon with size medium
  Then it is 24px and inherits the text colour (16px small, 32px large)
Scenario: accessibility
  Given a decorative icon
  Then it is hidden from screen readers; a semantic icon exposes its label
Scenario: self-contained
  Given the page loads only Flare_TH
  Then the icon font is served from `/Flare_TH/FlareIcons.woff2` (no CDN, no OutSystems UI font); all 730 icon names (634 glyphs) work
Note: Spark's own 2,379 `gux-icon` names are not available; names are Font Awesome 4.6.3 names (for example `sign-out`). The look differs from Spark's flat regular/filled icons (developer decision). Licence: font SIL OFL 1.1, CSS MIT (package metadata of font-awesome@4.6.3); the notice stays in the generated CSS.
Business rules: BR10 (sizes 16/24/32 only; the flat/filled style rule does not apply to Font Awesome)

### FLR-001-R8 — Component styling
As an app developer, I want OutSystems UI widgets styled like Spark components, so that standard screens look like Spark.
Groups (one slice each, see section 9): Actions (buttons, links); Forms (text field, text area, dropdown, checkbox, radio, toggle, slider, segmented control, calendar, file upload, field label/help, form footer); Navigation (tabs, breadcrumbs, tree, menus, pagination); Data display (table, card, tag, badge, avatar, accordion, side panel); Feedback (alert, modal, popover, toast, tooltip, spinner, blank state).
Scenario: states
  Given any styled control
  Then default, hover, focus, active, disabled and error (where applicable) states are visible and use semantic tokens
Scenario: no hard-coded colours (negative)
  Given the theme CSS
  Then no component rule contains a literal hex colour; only `var(--gse-...)`
Business rules: BR1, BR11, BR12

### FLR-001-R9 — Business-agnostic and reusable
As a team, we want the theme to hold no business data or security wiring, so that any app can use it.
Scenario: dependencies
  Given the two modules are published
  Then they reference only OutSystems UI and platform modules, not `CVP_*` modules
Scenario: reuse
  Given a new app
  When its theme is set to the new theme
  Then it renders with Spark styles with no extra setup
Business rules: BR13

### FLR-001-R10 — Showcase and documentation
As a reviewer, I want a showcase screen that shows every token and component in light and dark mode, so that visual review and QA are possible.
Scenario: coverage
  Given the showcase screen
  Then each token group and each styled component group appears with all its states, and a mode switch toggles dark
Business rules: BR14

## 5. Business Rules
- **BR1 Exact values.** Every value Spark publishes is used exactly as published (hex, px, weights, z-index). Source: `docs/spark-study/A-*.md` and `B-foundations.md`.
- **BR2 Token names.** CSS variables follow `--gse-<level>-<figma path, camelCase>`, e.g. `--gse-semantic-foreground-container-highEmphasis` (Spark's documented rule). Where Spark documents no name, the same rule is applied and the token is marked *derived-name* in the register. Prefix is kept to stay traceable to Spark (see Q2).
- **BR3 Two tiers used.** `core` (palette) and `semantic`; components use `semantic` only. `ui` tier only where a component needs it.
- **BR4 Light and dark.** Each colour token has a light and a dark value from the Spark swatches (207 rows in the data extracted from the raw pages; the study table listed 177).
- **BR5 Fonts.** Urbanist (headings 400/600/700), Noto Sans (body 400/600/700), Noto Sans Mono (code 400). Fallback: system sans-serif / monospace.
- **BR6 Base unit** 4px; allowed extra values 1px and 2px. No arbitrary spacing.
- **BR7 Elevation** values: page 0, card 1, side panel 100, global navigation 200, copilot 300, shroud 400, modal 401, menu 500, dragged item 600, toast 700, tooltip 800.
- **BR8 Dark mode attribute** is `flare-mode="dark"` (Spark's own), on any element, inherited by children. No `prefers-color-scheme` auto-switch in v1.
- **BR9 Breakpoints**: Large 1640+, Medium 1160-1639, Small 744-1159, Extra-small 360-743. Grid margin on mobile: 24px (Spark conflicts with 16px; decided by the developer 2026-12-17, Q4 closed).
- **BR10 Icons**: 16/24/32px, flat regular stroke, filled only for feedback/alerts/hover/selected; utility icons use system colours; AI sparkle glyphs not used outside AI components.
- **BR11 No inline styling** (team rule): every style is a CSS class; no `!important` without justification.
- **BR12 WCAG 2.2 AA**: contrast 4.5:1 text, 3:1 large text and non-text; target size 24x24 minimum.
- **BR13 No business or security references** in the theme modules.
- **BR14 Gaps register.** Where Spark does not publish a value (see 8, Non-functional), the value is **derived** from published tokens (never invented), recorded in a *derived values* table with its reason, and reviewed with the developer. Nothing derived is described as "Spark exact".

## 6. Data Impact
None. No entities, no data. Static resources only (fonts, icon SVGs).

## 7. Integrations
- Google Fonts or self-hosted font files for Urbanist, Noto Sans, Noto Sans Mono (decision in design; self-hosting avoids an external dependency, Q5).
- Dependency on OutSystems UI (version in Dev: 2.6.8 header; check at design).

## 8. Non-functional
- Performance: one CSS bundle per module; no unused icon payload; fonts preloaded; no layout shift from fonts.
- Browsers: current Chrome, Edge, Firefox, Safari.
- Accessibility: BR12; focus visible; reduced-motion respected for animations.
- **Values Spark does not publish (derived per BR14):** exact `box-shadow` values, letter-spacing, disabled-state colours, motion durations/easing, per-component pixel anatomy (Figma images), CSS variable names for spacing/size/radius/border, AI gradient values, text-highlight colour. These are the known gaps of the study.
- Maintainability: Spark Figma/doc changes are tracked by re-running the crawl; token register stored in `docs/`.

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| S1 Colour and base | R1, R5 | Colour tokens light/dark, `flare-mode`, showcase colour page | Flare_TH | none | M |
| S2 Type, space, size, radius, border, elevation | R2, R3, R4 | Fonts, 27 text styles, scales, showcase foundations page | Flare_TH | S1 | M |
| S3 Layout shell | R6 | Grid, breakpoints, page template (app bar, side nav) | Flare_TH | S2 | M |
| S4 Icons | R7 | Icon block + licensed/own icon set | Flare_LIB | S2, Q3 | M |
| S5 Actions and forms | R8 | Buttons, links, form controls, field label/help | Flare_TH, Flare_LIB | S2 | L (split by control) |
| S6 Navigation and data display | R8 | Tabs, breadcrumbs, menus, pagination, table, card, tag, badge, avatar, accordion, side panel | Flare_TH, Flare_LIB | S5 | L (split) |
| S7 Feedback | R8 | Alert, modal, popover, toast, tooltip, spinner, blank state | Flare_TH, Flare_LIB | S5 | M |
| S8 Showcase and reuse test | R9, R10 | Full showcase, test app using the theme | FlareShowcase | S1–S7 | S |
S5 and S6 will be broken into 1–2 day slices at design.

## 10. Assumptions
- A1 Two modules (style theme and component library) as agreed earlier; names are working names.
- A2 "Exact values" means every value Spark publishes; unpublished ones are derived and reported (BR14).
- A3 Spark's `legacy` theme is not reproduced; only Flare 4.0.
- A4 Existing apps keep their current themes.
- A5 Developed in Dev only; merge and publish by the developer.
- A6 CSS is generated by scripts in `projects/flare-theme/tools/` from token data and applied with `oml apply` (design 02, ADR 02).

## 11. Open questions (non-blocking unless stated)
| # | Question | Owner | Blocks |
|---|---|---|---|
| Q1 | Who is the Product Owner for the theme? | Paulo | spec approval |
| Q2 | **Name decided 2026-12-16: "Flare Theme"** (modules `Flare_TH`, `Flare_LIB`, `FlareShowcase`). Token prefix still open (`--gse-` kept for now; one setting in the generator). Original question: final theme name and token prefix. "Flare" is Spark's own generation name; `--gse-` prefix reuses Spark's namespace | Paulo | module creation |
| Q3 | Icon source and licence | Paulo | S4 — ANSWERED 2026-12-17: the Genesys Web Theme's Font Awesome 4.6.3, self-hosted in Flare_TH (OFL 1.1 font, MIT CSS) |
| Q4 | Mobile grid margin: 24px or 16px (Spark documents both)? | Paulo | S3 — ANSWERED 2026-12-17: 24px |
| Q5 | Fonts: Google Fonts link or self-hosted files? | Paulo | S2 |
| Q6 | Can we get Spark's real CSS (`genesys-spark` package or Bitbucket repo) to replace derived values with exact ones? | Paulo | improves BR14 |
