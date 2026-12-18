# FLR-001 — Theme foundation (Spark values) — Technical Design

Status: Approved
Version: 0.1
Approved by: Paulo Resende (developer) — 2026-12-16 (in conversation)
Based on: 01-spec.md v0.2 (the showcase change of section 10 is now in the spec)

## Touch list
| Module | Layer | Elements (new / changed) | Change |
|---|---|---|---|
| `Flare_LIB` | Foundation (library) | Blocks `Icon`, `AppBar`, `SideNav`, `SideNavItem`; static entity `Icon` (name + SVG); client action `SetColourMode`; JavaScript for mode and focus helpers; block style sheets | New module |
| `Flare_TH` | Foundation (theme) | Theme style sheet (tokens, bridge, base, components); layouts `LayoutApp`, `LayoutBlank`; font resources (woff2) | New module |
| `FlareShowcase` | End-user (Dev only, not deployed) | Showcase screens (tokens, type, icons, each component group) with a light/dark switch | New module |
No existing module is changed. Dependencies: `OutSystemsUI` and platform only. `Flare_TH` -> `Flare_LIB` -> `OutSystemsUI`. Publish order: `Flare_LIB`, `Flare_TH`, `FlareShowcase`.

## Architecture decisions in this design
| ADR | Decision | Status |
|---|---|---|
| adr/01-two-modules-plus-showcase.md | Theme and component library as two Foundation modules, showcase as a separate Dev-only app | Accepted — pending team review |
| adr/02-generated-css-bridged-to-outsystems-ui.md | CSS is generated from token data and bridged to OutSystems UI's own variables | Accepted — pending team review |
| adr/03-fonts-and-icons-as-static-resources.md | Fonts and icons are static resources of the modules; no Spark web components, no external runtime dependency | Accepted — pending team review |

## 1. Canvas placement
Both modules are Foundation and business-agnostic (os-standards §1). Neither references `CVP_*`, access-rights or system libraries. The showcase is End-user because it has screens; it is a sandbox and is never deployed.

## 2. How the look reaches the widgets (core idea)
OutSystems UI styles every widget through its own CSS variables (colour, font size, space, radius). Instead of rewriting every widget rule, the theme:
1. defines the Spark tokens (`--gse-core-*`, `--gse-semantic-*`) in `:root` (light) and `[flare-mode="dark"]` (dark);
2. maps OutSystems UI's variables to those tokens in a **bridge** block (for example `--color-primary: var(--gse-semantic-background-interactive-primary-default)`), so most widgets change look with no class override;
3. adds **component rules** only where Spark's design differs from what the bridge gives (states, sizes, radius, focus).
Because the bridge is built on semantic tokens, switching `flare-mode` flips every widget at once.
The exact OutSystems UI variable list is read from the real model at the start of S1 (`oml inspect`/`find` on `OutSystemsUI`), not assumed.

## 3. Style sheet structure (`Flare_TH`, one theme style sheet, generated)
Sections in this order, each with a header comment:
| # | Section | Content | Source data |
|---|---|---|---|
| 1 | Fonts | `@font-face` for Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400 | resources |
| 2 | Core tokens | palette steps (`--gse-core-<family>-<step>`), 109 | A-color-theming §10 |
| 3 | Semantic colour, light | 177 rows in `:root` | A-color-theming §6-8 |
| 4 | Semantic colour, dark | same names under `[flare-mode="dark"]` | same |
| 5 | Scales | typography (27 styles), spacing, size, radius, border, focus, elevation z-index, shadows | B-foundations §2-7 |
| 6 | Bridge | OutSystems UI variables -> Flare tokens | read from model |
| 7 | Base | `body`, headings h1-h6, links, code, focus-visible, reduced motion | B §2, §8 |
| 8 | Layout | grid, breakpoints, page template classes (`flare-app`, `flare-app-bar`, `flare-side-nav`) | B §5 |
| 9 | Components | rules per group: actions, forms, navigation, data display, feedback | C, D1, D2, E, F |
| 10 | Derived | values Spark does not publish, each commented `/* derived: reason */` | derived-values.md |
Tokens appear once; no hex outside sections 2-4 and 10 (checked by script, R8 AC).

## 4. Naming
- Tokens: `--gse-<level>-<path in camelCase>` exactly as Spark documents (BR2). Open Q2 may change the prefix; the generator takes it as one setting, so a rename is one run.
- New classes: kebab-case with prefix `flare-` and the control name (`flare-app-bar`, `flare-side-nav-item`), per TC-CSS-02. Existing OutSystems UI classes are restyled, not renamed.
- Blocks and actions: PascalCase; client action `SetColourMode(Mode)` sets `flare-mode` on the document element; the app decides where to persist the choice.
- Modules: `Flare_TH`, `Flare_LIB` (TC-MOD-02), `FlareShowcase`. Working names pending Q2.

## 5. Build method (tooling in `projects/flare-theme/tools/`)
1. `tokens/*.json`: token data extracted once from the study tables (core palette, semantic colours light/dark, scales). The data file is the single source; the markdown study stays reference.
2. `build-css.js`: reads the data plus the hand-written `src/*.css` (base, layout, components) and writes the final style sheet in the section order above, plus the *derived values* report. Deterministic, no network.
3. `check-css.js`: fails when a component rule has a hex colour, an unknown `--gse-` token is used, or a Spark value differs from the data.
4. The built CSS goes into the module with `oml apply` (spec key `themes`/`styleSheet`); never pasted by hand. Size test in S1; fallback in section 9.

## 6. Components: approach per Spark group
| Spark group | OutSystems side | Approach |
|---|---|---|
| Actions (basic, action, multi, in-line button, links, CTA group, copy) | `.btn`, `.btn-primary`, `.btn-cancel`, link styles; widgets Button, Link | Bridge + class overrides for size (32/24/40), radius 4, states from `background/interactive/*` |
| Forms (text field, text area, dropdown, checkbox, radio, toggle, slider, segmented, calendar, upload, label/help, footer) | `.form-control`, Input, Dropdown, Checkbox, Switch, RadioGroup, DatePicker, Range slider | Bridge + overrides for height 32, radius 2/4/8, 12px padding, 4px label gap, error/warning/success states |
| Navigation (tabs, breadcrumbs, tree, menus, pagination) | Tabs, Breadcrumbs, Dropdown/Popup menu, Pagination patterns | Overrides; 2px active tab indicator; focus 1px offset |
| Data display (table, card, tag, badge, avatar, accordion, side panel) | Table/List, Card, Tags, Badge, Avatar, Accordion, Sidebar | Overrides; row height 40, card radius 8 + border 1px, tag radius 16, side panel widths 400/560/960 |
| Feedback (alert, modal, popover, toast, tooltip, spinner, blank state) | FeedbackMessage, Popup, Popover, Tooltip, Spinner | Overrides; z-index scale; toast top right 16px, 4px stack gap |
The exact widget and class list of each group is confirmed by inspecting the real OutSystems UI at the start of its slice (S5-S7); this table is the plan, not the final mapping.

## 7. Layout shell (S3)
- `LayoutApp`: `AppBar` (64px), `SideNav` (280px, 580px with two levels, collapsed = hidden), content area on the grid (12 columns, 24px margin, 16px gutter desktop; 4 columns, 12px gutter mobile), page colour `background/container/page/tonal_subtle`.
- `LayoutBlank`: content only, for login and print.
- Menu content is passed in by the app (placeholders/slots); the theme owns no menu data.
- Collapse state is owned by the app and passed in as an input (the theme does not store it).

## 8. Icons and fonts (S2, S4)
- Fonts: woff2 files as resources of `Flare_TH`, prepared with `oml font woff2`; font files and licences recorded in the module description. Self-hosted by default (no external runtime call); a link to Google Fonts is the fallback if Q5 says so.
- Icons (v0.2, 2026-12-17): the same icons as the Genesys Web Theme (Font Awesome 4.6.3), self-hosted. `FlareIcons.woff2` is a resource of `Flare_TH`; the 730 names are generated classes `flare-icon-<name>` with sizes `flare-icon-size-sm/md/lg` (16/24/32, inherits `color`); `Flare_LIB` has the block `FlareIcon(Name, Size, Decorative, ScreenreaderText)` (decorative: `aria-hidden`; semantic: `role="img"` + label). No static entity `Icon`, no SVG store. See ADR-03 amendment.

## 9. Performance, security, risks
| Risk | Impact | Mitigation |
|---|---|---|
| R1 `oml apply` may reject or slow on a very large style sheet | blocks S1 | Size test with the full colour section first; fallback: split into several CSS resources imported by the theme, or apply through sections |
| R2 OutSystems UI variable names differ from what is assumed | bridge wrong | Read the variable list from the model at S1; no assumed names in the generator |
| R3 Component values Spark does not publish | visible differences | Derived values register, reviewed with the developer (BR14); replaced by exact ones if Q6 gives the real CSS |
| R4 Publishing new modules in Dev affects nobody (no consumers) | low | Showcase and a test app are the only consumers; no existing app is switched |
| R5 Font or icon licence | legal | Q3 blocks only S4; font licences recorded before publishing |
Security: no data, no server logic, no user input; icon SVG comes from a static entity (no user content), so rendering it unescaped is safe. Performance: one CSS file, fonts `font-display: swap`, only used font weights loaded.

## 10. Changes to the spec this design requires
- R10 and slice S8: the showcase lives in the new module `FlareShowcase`, not in `Flare_LIB` (Foundation modules hold no screens). Done: spec v0.2 (approved 2026-12-16) carries this change and the tooling assumption A6.

## 11. Tasks (to expand in 04-tasks.md after approval)
T0 token data extraction and generator, T1 S1 colour (+ model variable list), T2 S2 type/scales/fonts, T3 S3 shell, T4 S4 icons, T5-T7 S5-S7 components by group, T8 showcase + test app. Each task ends with `oml review`, `os-reviewer`, developer merge and publish, QA.

## Appendix A — Class mapping, Actions and Text fields (task 5.0, 2026-12-17)
Read from the OutSystems UI stylesheet served by Dev. Primary `.btn.btn-primary`; secondary `.btn`; tertiary `.btn.btn-cancel`; danger `.btn.btn-error`; ghost `.btn.btn-ghost` and subtle `.btn.btn-subtle` (new, Flare); sizes `.btn-small` 24px, `.btn` 32px, `.btn-large` 40px; `.btn-success` is not mapped. Text field `.form-control[data-input]` (small `.input-small` 24px, large `.input-large` 40px), text area `.form-control[data-textarea]` 98px, error `.not-valid`, message `span.validation-message`, help `.flare-help-text`, marks `.flare-required-mark` and `.flare-optional-mark`. OutSystems UI also has `.desktop .btn:hover { filter: brightness(.9) }`, reset by Flare. Round 2 mapping (checkbox, radio, switch, dropdown, slider, segmented, calendar, upload, form footer) is added when round 2 starts.

## Addendum: showcase v0.5 (2026-12-17, spec v0.5)

- Layout block `LayoutShowcase(Active: Text)` in FlareShowcase: instance of `Flare_TH.LayoutApp` (AppName "Flare Showcase"); AppBarStart: Menu toggle; AppBarActions: Light and Dark buttons (`SetColourMode`) and the Two levels toggle; SideNavItems: one `SideNavItem` per screen with a destination action, `IsActive = Active = "<Screen>"`; MainContent passes through a placeholder `Content`.
- Every screen uses it (`layout: LayoutShowcase`, `layoutArgs: { Active }`). Content root `Page` (class `flare-sc-page`) holds a header (title, one-line lead) and sections (`flare-sc-section`: heading, then content in a surface). Shared classes live in the layout's style sheet; screen style sheets keep only what is specific to their demo.
- Titles are plain ("Colours", "Forms"), with no slice names. Index is a short introduction with no link list (the menu is the navigation). Shell demonstrates the grid and explains that the app bar and side nav around it are the real shell.
- Demo containment: static demos of overlay components (feedback messages, spinner, modal, toast, popover) are placed inside bordered frames (`flare-sc-frame`, position relative) so nothing leaves the page.
- Existing widget names inside the content are kept, so the QA scripts keep working.
- Index is the default screen of the showcase (it was Colours).
