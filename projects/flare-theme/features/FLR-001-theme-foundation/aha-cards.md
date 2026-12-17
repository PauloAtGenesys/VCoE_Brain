# FLR-001 — Aha! cards (paste-ready)

Source: `01-spec.md` v0.2, `02-design.md` v0.1, `04-tasks.md`, `docs/spark-study/REPORT.md`. Written in English. Nothing here adds a rule, date, PO or estimate that the spec does not contain. Anything inferred is marked `[ASSUMPTION — confirm]`.

Aha! was not reachable from here (MCP not authorised), so there is no real Aha! ID. `<AHA-ID>` below stands for the ID Aha! assigns to the Feature card (the internal ID is `FLR-001`).

---

## 0. DoR readiness (docs/definition-of-ready.md)

Verdict: **NOT READY. Recommended STATUS: Draft.** The content is largely complete. The gaps are about people and decisions, not about the text.

| # | DoR item | Status | Comment |
|---|---|---|---|
| 1 | Card follows the 11-section standard | ✅ | All sections filled (card in section 2 below). |
| 2 | `STATUS: Ready for dev`, agreed with the PO | ❌ | No PO named (Q1). Spec v0.2 approved by the developer only. No Aha! card exists yet. |
| 3 | Context and business value clear | ⚠️ | Context and goal are clear. The measure of success is a checklist (tokens, showcase coverage), not a business metric. No stakeholder confirms the "why now". |
| 4 | Scope has explicit in / out | ✅ | Spec section 2. |
| 5 | Every requirement has a story and G/W/T including a negative case | ⚠️ | R3, R4, R6, R9, R10 have no negative case in the spec. Proposed ones are added below, marked `[ASSUMPTION — confirm]`. |
| 6 | Business rules numbered and unambiguous | ⚠️ | BR1–BR14 are numbered. BR9 states the mobile margin as 24px, but Q4 (24 or 16px) is open. BR14 allows "derived" values with no tolerance to test against. |
| 7 | Roles and permissions defined | ✅ | No application roles (a theme). Consumers and the Dev-only showcase are stated. |
| 8 | No blocking open question | ❌ | Q1 (PO) blocks spec approval. Q2 (name/prefix) blocks module creation (task 0.5). Q3 (icon licence) blocks S4. Q4 blocks S3, Q5 blocks S2. Q6 is non-blocking. |
| 9 | UI changes have a mockup or reference | ⚠️ | Reference is the Spark site and the study. No mockup of the shell in OutSystems. The showcase is the review tool. |
| 10 | Fits in slices of 1–2 days | ❌ | S5 and S6 are sized L and "will be broken into 1–2 day slices at design" (not yet done as requirements). S1–S4, S7 are M, S8 is S; whether M is 1–2 days is not stated in the spec. |

To reach Ready for review / Ready for dev:
1. Name the PO (Q1) and get their approval of the spec. Paulo.
2. Answer Q2 (name and prefix), Q4 (mobile margin), Q5 (fonts). Q3 (icon licence) only before S4 starts.
3. Split S5 and S6 into 1–2 day requirements (the tasks in `04-tasks.md` 5.1–5.4 and 6.1–6.3 are the candidates).
4. Confirm or replace the proposed negative cases marked `[ASSUMPTION — confirm]`.
5. Create the Feature card in Aha! and replace `<AHA-ID>` and the requirement IDs.

---

## 1. Mapping recommendation (Aha! levels)

| Aha! level | Use for | Count |
|---|---|---|
| Project | `flare-theme` (the Aha! product/workspace for the Flare theme) `[ASSUMPTION — confirm that this project exists or should be created]` | 1 |
| Feature | "Genesys design system theme for OutSystems (Spark values)" = FLR-001 | 1 |
| Requirement | one per vertical slice S1..S8 (S5 and S6 further split at refinement) | 8 |
| To-do / task under the Feature | Slice 0 tooling (tasks 0.1–0.7 of `04-tasks.md`): no user-visible result, no spec requirement | 1 to-do (or 7 small ones) |

Numbering. The spec has R1–R10, the slices have S1–S8, and they do not match one to one (R8 spans S5–S7; S2 holds R2–R4; S8 holds R9–R10). Recommendation: **Aha! requirement `<AHA-ID>-R<n>` = slice `S<n>`**, and each Aha! requirement lists the spec IDs it carries ("Spec refs"). The spec and tests keep R1–R10. Alternative: keep the spec numbers in Aha! and put the slice in the title, but R8 is then one card too large for 1–2 days. The developer decides.

| Aha! requirement | Slice | Spec requirements | Size (spec) |
|---|---|---|---|
| `<AHA-ID>-R1` | S1 Colour and base | R1, R5 | M |
| `<AHA-ID>-R2` | S2 Type, space, size, radius, border, elevation | R2, R3, R4 | M |
| `<AHA-ID>-R3` | S3 Layout shell | R6 | M |
| `<AHA-ID>-R4` | S4 Icons | R7 | M |
| `<AHA-ID>-R5` | S5 Actions and forms | R8 (Actions, Forms) | L (split by control) |
| `<AHA-ID>-R6` | S6 Navigation and data display | R8 (Navigation, Data display) | L (split) |
| `<AHA-ID>-R7` | S7 Feedback | R8 (Feedback) | M |
| `<AHA-ID>-R8` | S8 Showcase and reuse test | R9, R10 | S |

Order of work (from the spec): S1, S2, then S3 and S5 (after S2), S4 (after S2 and Q3), S6 and S7 (after S5), S8 last.

---

## 2. Feature card (paste into Aha!)

```
FEATURE: <AHA-ID> — Genesys design system theme for OutSystems (Spark values)
PROJECT: flare-theme
STATUS: Draft

1. CONTEXT
Our two Genesys themes for OutSystems (GenesysSpark_TH, GenesysGlobalWeb_TH) duplicate the colour
palette, carry business data and hard-wire access rights. Every new app therefore has to pick one of
them and inherit this. Genesys publishes its design system, Spark: Flare 4.0 (spark.genesys.com), with
exact colours (light and dark), typography, spacing, elevation, layout and component rules.
Affected: the team's OutSystems developers (three people), and later the users of every new app.
Why now: [ASSUMPTION — confirm with the PO] new apps are planned and should start on a theme without
the business wiring. The card does not state a date or a driving project.

2. GOAL & BUSINESS VALUE
Create a new, business-agnostic OutSystems 11 theme and component library that restyles standard
OutSystems UI widgets with Spark's exact published values, with light and dark mode. Existing themes
and apps are not changed.
How we know it worked:
- Every colour token has the exact Spark light and dark value (109 core palette steps, 177 semantic
  colour rows) and the 27 text styles are available.
- A showcase screen shows every token group and every styled component group in light and dark.
- A new empty app that only sets this theme renders with Spark styles and references no CVP_* module.
- No hard-coded hex colour in any component rule (checked by script).
Business metric (adoption, time saved): N/A for now — not provided. [Question for the PO: Q1]

3. USERS & ROLES
No application roles: this is a theme.
- App developer (the team's OutSystems developers): selects the theme in an app and uses tokens,
  classes and blocks. Cannot change Spark values (exact values, BR1).
- End user of an app using the theme: sees the styles, can switch dark mode.
- Reviewer / QA: uses the showcase app (Dev only, never deployed).

4. SCOPE
In scope:
- Two new modules: a style theme and a component library (working names Flare_TH and Flare_LIB, Q2).
- All Spark foundations: colour (light and dark), typography, spacing, size, radius, border,
  elevation, grid and breakpoints, page template, iconography.
- Styling of OutSystems UI widgets to match Spark components: actions, forms, navigation, data
  display, feedback.
- A showcase app (FlareShowcase, Dev only, not deployed).
Out of scope:
- Changing or replacing GenesysSpark_TH, GenesysGlobalWeb_TH or their libraries.
- Using Spark's gux-* web components or npm package.
- Business data (CVP app menus), security and access rights (CVP_AccessRights_LIB, CVP_System_LIB):
  the theme must not reference them.
- Charts (beta in Spark) and AI components (documented as "coming soon").
- Migrating any existing app to the new theme.
- Deploy to Pre-prod / Prod.

5. REQUIREMENTS
(Aha! requirements = slices S1..S8; detail in the requirement cards. Spec IDs in brackets.)
<AHA-ID>-R1 — Colour tokens and dark mode (spec R1, R5) — M
<AHA-ID>-R2 — Typography, spacing, size, radius, border, elevation (spec R2, R3, R4) — M
<AHA-ID>-R3 — Layout shell: grid, breakpoints, app bar, side navigation (spec R6) — M
<AHA-ID>-R4 — Icons (spec R7) — M (blocked by Q3)
<AHA-ID>-R5 — Actions and forms styling (spec R8) — L, to be split by control
<AHA-ID>-R6 — Navigation and data display styling (spec R8) — L, to be split by component
<AHA-ID>-R7 — Feedback styling (spec R8) — M
<AHA-ID>-R8 — Showcase and reuse test (spec R9, R10) — S
Dependencies: R2 after R1; R3 and R5 after R2; R4 after R2 and Q3; R6 and R7 after R5; R8 last.
Slice 0 (tooling and empty modules) is a to-do under this Feature, not a requirement.

6. BUSINESS RULES
BR1 — Every value Spark publishes is used exactly as published (hex, px, weights, z-index).
BR2 — CSS variables follow --gse-<level>-<figma path in camelCase>. Where Spark gives no name, the
      same rule is applied and the token is marked "derived-name" in the register.
BR3 — Two tiers are used: core (palette) and semantic. Components use semantic only. A "ui" tier
      only where a component needs it.
BR4 — Each colour token has a light and a dark value from Spark's swatches (177 rows).
BR5 — Fonts: Urbanist (headings 400/600/700), Noto Sans (body 400/600/700), Noto Sans Mono (code 400).
      Fallback: system sans-serif / monospace.
BR6 — Base unit 4px; extra allowed values 1px and 2px. No arbitrary spacing.
BR7 — Elevation z-index: page 0, card 1, side panel 100, global navigation 200, copilot 300,
      shroud 400, modal 401, menu 500, dragged item 600, toast 700, tooltip 800.
BR8 — Dark mode is set by the attribute flare-mode="dark" on any element and inherited by its
      children. No automatic prefers-color-scheme switch in v1.
BR9 — Breakpoints: Large 1640+, Medium 1160-1639, Small 744-1159, Extra-small 360-743. Mobile grid
      margin: 24px (Spark documents 24px and 16px; Q4 open).
BR10 — Icons: 16/24/32px, flat regular stroke, filled only for feedback/alerts/hover/selected;
       utility icons use system colours; AI sparkle glyphs not used outside AI components.
BR11 — No inline styling: every style is a CSS class; no !important without justification.
BR12 — WCAG 2.2 AA: contrast 4.5:1 text, 3:1 large text and non-text; target size 24x24 minimum.
BR13 — No business or security references in the theme modules.
BR14 — Where Spark publishes no value, the value is derived from published tokens (never invented),
       listed in a "derived values" register with its reason and reviewed with the developer.
       Nothing derived is described as "Spark exact".

7. DATA & INTEGRATIONS
Data: none. No entities. Static resources only (fonts, icon SVGs).
Integrations: no external system at runtime. Fonts self-hosted or from Google Fonts (Q5).
Dependency on OutSystems UI (2.6.8 in Dev) and platform modules only.
Volumes: not applicable. Icons: only the set the shell and components need, not all 2,379 Spark names.

8. UI / UX
Reference: spark.genesys.com (Spark: Flare 4.0) and the crawl in projects/flare-theme/docs/spark-study/
(REPORT.md and files A to G). Screens: layouts LayoutApp (app bar 64px, side navigation 280/580px)
and LayoutBlank, plus the showcase screens. No Figma mockup of the OutSystems shell exists; the
showcase app is the review tool. [Question: does the PO want a mockup before S3? — Q1 owner]

9. NON-FUNCTIONAL
- Accessibility: WCAG 2.2 AA (BR12), visible focus, reduced motion respected.
- Performance: one CSS bundle per module, fonts preloaded, no layout shift from fonts, no unused
  icon payload.
- Browsers: current Chrome, Edge, Firefox, Safari.
- Security: no access-rights wiring, no business data (BR13). No personal data, no GDPR impact.
- Audit: N/A — no data.
- Mobile/offline: N/A — responsive layout only (breakpoints in BR9).
- Known gaps: Spark does not publish exact box-shadow values, letter-spacing, disabled colours,
  motion durations, per-component pixel anatomy, CSS names for spacing/size/radius/border, AI
  gradients, text-highlight colour. These are derived and reported (BR14).

10. OPEN QUESTIONS
Q1 — Who is the Product Owner for the theme (and confirms why now and the success measure)? — Owner: Paulo — Status: Open (BLOCKS spec approval by the PO)
Q2 — Final theme name and token prefix. "Flare" is Spark's generation name; --gse- reuses Spark's namespace. — Owner: Paulo — Status: Open (BLOCKS module creation)
Q3 — Icon source and licence: Spark uses licensed Font Awesome; do we hold a licence or draw our own set? — Owner: Paulo — Status: Open (BLOCKS R4 only)
Q4 — Mobile grid margin: 24px or 16px (Spark documents both)? — Owner: Paulo — Status: Open (BLOCKS R3)
Q5 — Fonts: Google Fonts link or self-hosted files? — Owner: Paulo — Status: Open (BLOCKS R2)
Q6 — Can we get Spark's real CSS (genesys-spark package or repository) to replace derived values with exact ones? — Owner: Paulo — Status: Open (non-blocking)

11. ATTACHMENTS / LINKS
- Spark site: spark.genesys.com
- Study of the Spark site: projects/flare-theme/docs/spark-study/REPORT.md
- Spec v0.2 (approved by the developer, PO pending): projects/flare-theme/features/FLR-001-theme-foundation/01-spec.md
- Design v0.1 (approved by the developer): .../02-design.md
- Tasks: .../04-tasks.md
- ADRs 01–03 (Accepted — pending team review): projects/flare-theme/adr/
```

---

## 3. Requirement cards (paste into Aha!, one per requirement)

Common to all: Feature `<AHA-ID>`. Every change goes through the team flow (staged copy, review, developer merges and publishes in Dev, QA). Cards marked `[ASSUMPTION — confirm]` contain a negative case that is proposed, not in the spec.

### Requirement `<AHA-ID>-R1` — Colour tokens and dark mode (S1)

```
<AHA-ID>-R1 — Colour tokens and dark mode
Spec refs: R1, R5. BR1, BR2, BR3, BR4, BR8. Size: M. Depends on: Slice 0 tooling (to-do), Q2 for module names.
Expected modules: Flare_TH (style sheet), Flare_LIB (SetColourMode), FlareShowcase (colour page).

As an app developer, I want every Spark colour token available as a CSS variable with its exact light
and dark value, so that apps use semantic colours instead of hex codes.
As an end user, I want dark mode, so that screens are comfortable in low light.

Acceptance criteria:
- Given the theme is applied to an app, when I inspect --gse-semantic-background-interactive-primary-default,
  then it resolves to #2143a2 in light and in dark mode.
- Given an element with flare-mode="dark", when I read --gse-semantic-background-container-page-default,
  then it resolves to #2a2a2e (the light value is #ffffff).
- Given the root element gets flare-mode="dark", when it is set, then every colour token resolves to
  its dark value without a page reload.
- Given only one container has flare-mode="dark", then only that container and its children are dark.
- Negative: given a token name that is not in the Spark study, when the theme CSS is searched, then it
  is absent (no invented tokens).
- Negative: given no flare-mode attribute, then the light values apply.
```

### Requirement `<AHA-ID>-R2` — Typography, spacing, size, radius, border, elevation (S2)

```
<AHA-ID>-R2 — Typography, spacing, size, radius, border, elevation
Spec refs: R2, R3, R4. BR1, BR5, BR6, BR7. Size: M. Depends on: R1; Q5 (fonts).
Expected modules: Flare_TH (style sheet, font resources), FlareShowcase (foundations pages).

As an app developer, I want Spark's 27 text styles and the spacing, size, radius, border-width, focus
and elevation tokens, so that headings, body and layers look and stack as in Spark.

Acceptance criteria:
- Given a heading with the heading/lg/bold style, then it renders Urbanist 700, 24px, line-height 32px.
- Given a page in the theme, then Urbanist, Noto Sans and Noto Sans Mono load and body text uses Noto Sans.
- Given a medium button, then height is 32px, radius 4px, horizontal padding 8px.
- Given a keyboard-focused control, then a visible focus outline appears with the focus colour token
  and 1px offset.
- Given a toast and a modal open together, then the toast (z 700) is above the modal (z 401) and the
  tooltip (z 800) is above both.
- Negative: given the font host is unreachable, then text falls back to a system sans-serif with the
  same sizes and nothing overlaps.
- Negative [ASSUMPTION — confirm]: given a value Spark does not publish (for example box-shadow),
  when it appears in the CSS, then it is commented "derived" and listed in the derived values
  register; it is never described as "Spark exact" (BR14).
```

### Requirement `<AHA-ID>-R3` — Layout shell (S3)

```
<AHA-ID>-R3 — Layout shell: grid, breakpoints, app bar, side navigation
Spec refs: R6. BR1, BR9. Size: M. Depends on: R2; Q4 (mobile margin).
Expected modules: Flare_TH (grid classes, layouts LayoutApp and LayoutBlank), Flare_LIB (blocks AppBar, SideNav, SideNavItem).

As an app developer, I want the grid, breakpoints and page template (app bar, side navigation), so
that every app has the same shell.

Acceptance criteria:
- Given a viewport of 1440px, then the grid has 12 columns, 24px margin and 16px gutter; the app bar
  is 64px high; the side navigation is 280px (one level) or 580px (two levels).
- Given a viewport of 375px, then the grid has 4 columns and 12px gutter.
- Given the side navigation is collapsed, then it is hidden and the content-safe area widens.
- Negative [ASSUMPTION — confirm]: given the layout is used by an app that passes no menu, then the
  shell renders with an empty side navigation and the theme contains no menu data or CVP_* reference.
Note: the mobile margin value (24px or 16px) waits for Q4.
```

### Requirement `<AHA-ID>-R4` — Icons (S4)

```
<AHA-ID>-R4 — Icons
Spec refs: R7. BR10, BR12. Size: M. Depends on: R2; Q3 (icon source and licence) BLOCKS this requirement.
Expected modules: Flare_LIB (static entity Icon, block Icon), FlareShowcase (icons page).

As an app developer, I want an icon set following Spark's rules, so that icons look consistent and
accessible.

Acceptance criteria:
- Given an icon block with size medium, then it is 24px and inherits the text colour.
- Given a decorative icon, then it is hidden from screen readers; a semantic icon exposes its label.
- Negative: given the icon licence question (Q3) is unresolved, then no Font Awesome files are added
  to the model.
- Negative [ASSUMPTION — confirm]: given an icon name that is not in the set, then the block renders
  nothing and does not break the screen.
```

### Requirement `<AHA-ID>-R5` — Actions and forms (S5)

```
<AHA-ID>-R5 — Actions and forms styling
Spec refs: R8 (group Actions and Forms). BR1, BR11, BR12. Size: L, to be split by control before development.
Depends on: R2. Expected modules: Flare_TH, Flare_LIB.
Candidate slices (from 04-tasks.md): buttons and links; text field and text area; checkbox, radio, toggle;
dropdown, range slider, segmented control, calendar, file upload, field label/help, form footer.

As an app developer, I want OutSystems UI buttons, links and form controls styled like Spark
components, so that standard screens look like Spark.

Acceptance criteria:
- Given any styled control in this group, then default, hover, focus, active, disabled and error
  (where applicable) states are visible and use semantic tokens.
- Given a medium button, then height is 32px (sizes 24/32/40 available) and radius 4px.
- Given a dropdown is open, when I click outside it, then it closes.
- Negative: given the theme CSS, then no component rule contains a literal hex colour; only
  var(--gse-...).
- Negative [ASSUMPTION — confirm]: given a field in error state, then the error is shown with the
  error token and helper text, and not by colour alone (BR12).
```

### Requirement `<AHA-ID>-R6` — Navigation and data display (S6)

```
<AHA-ID>-R6 — Navigation and data display styling
Spec refs: R8 (group Navigation and Data display). BR1, BR11, BR12. Size: L, to be split by component.
Depends on: R5. Expected modules: Flare_TH, Flare_LIB.
Candidate slices: tabs, breadcrumbs, menus, pagination; table and list; card, tag, badge, avatar, accordion, side panel.

As an app developer, I want OutSystems UI tabs, breadcrumbs, menus, pagination, tables, cards, tags,
badges, avatars, accordions and side panels styled like Spark, so that standard screens look like Spark.

Acceptance criteria:
- Given any styled component in this group, then default, hover, focus, active, disabled and error
  (where applicable) states are visible and use semantic tokens.
- Given a tab is active, then it shows a 2px active indicator; focus uses a 1px offset.
- Given a table, then the row height is 40px.
- Given a side panel, then its width is 400, 560 or 960px.
- Negative: given the theme CSS, then no component rule contains a literal hex colour; only
  var(--gse-...).
- Negative [ASSUMPTION — confirm]: given a table with no rows, then the empty state is shown and the
  header keeps its style.
```

### Requirement `<AHA-ID>-R7` — Feedback (S7)

```
<AHA-ID>-R7 — Feedback styling
Spec refs: R8 (group Feedback). BR1, BR7, BR11, BR12. Size: M. Depends on: R5.
Expected modules: Flare_TH, Flare_LIB.

As an app developer, I want alerts, modals, popovers, toasts, tooltips, spinners and blank states
styled like Spark, so that feedback looks the same in every app.

Acceptance criteria:
- Given any styled control in this group, then default, hover, focus, active, disabled and error
  (where applicable) states are visible and use semantic tokens.
- Given a toast, then it appears top right, 16px from the edge, with a 4px gap between stacked toasts.
- Given a tooltip, a toast and a modal open together, then the tooltip (800) is above the toast (700),
  which is above the modal (401).
- Negative: given the theme CSS, then no component rule contains a literal hex colour; only
  var(--gse-...).
- Negative [ASSUMPTION — confirm]: given a modal is open, when I press Escape, then it closes
  [confirm: is this OutSystems UI default behaviour kept, or in scope?].
```

### Requirement `<AHA-ID>-R8` — Showcase and reuse test (S8)

```
<AHA-ID>-R8 — Showcase and reuse test
Spec refs: R9, R10. BR13, BR14. Size: S. Depends on: R1–R7.
Expected modules: FlareShowcase (Dev only, never deployed), a sandbox test app.

As a team, we want the theme to hold no business data or security wiring, so that any app can use it.
As a reviewer, I want a showcase screen that shows every token and component in light and dark mode,
so that visual review and QA are possible.

Acceptance criteria:
- Given the showcase screen, then each token group and each styled component group appears with all
  its states, and a mode switch toggles dark.
- Given the two modules are published, then they reference only OutSystems UI and platform modules,
  not any CVP_* module.
- Given a new app whose theme is set to the new theme, then it renders with Spark styles with no
  extra setup.
- Negative [ASSUMPTION — confirm]: given a token group or component group missing from the showcase,
  when the coverage checklist is run, then the requirement is not accepted.
- Negative [ASSUMPTION — confirm]: given the dependency check finds a CVP_* reference in either
  module, then the requirement fails.
```

---

## 4. To-do under the Feature: Slice 0 tooling (not a requirement)

```
To-do — FLR-001 Slice 0: tooling and empty modules (enables all requirements)
Tasks (04-tasks.md): 0.1 extract token data (109 palette steps, 177 colour rows, 27 text styles);
0.2 build-css.js; 0.3 check-css.js; 0.4 confirm Q2 (name and prefix) before creating modules;
0.5 create the three empty modules (Flare_LIB, Flare_TH, FlareShowcase) with a dependency on OutSystemsUI;
0.6 record the OutSystems UI CSS variable list from the real model; 0.7 size test of a large generated style sheet.
Done when: counts match the study, the checker fails on a planted bad value and passes on clean output,
and the three staged modules open in Service Studio with TrueChange clean.
Blocked by: Q2 (task 0.5).
```

---

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | No model inspected for this task (documentation only) | n/a | n/a | none new |
