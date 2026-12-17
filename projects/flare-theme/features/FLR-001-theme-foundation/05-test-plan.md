# FLR-001 — Theme foundation (Spark values) — Test Plan & Cases

Status: Draft v0.1 (test design, nothing executed yet)
Date: 2026-12-16
Author: os-qa-tester
Based on: 01-spec.md v0.2 (approved by the developer 2026-12-16, PO pending Q1), 02-design.md v0.1, 04-tasks.md, `projects/flare-theme/tools/` (tokens, `check-css.js`, `build/flare-theme.css`), `docs/outsystems-ui-variables.md`
Results are recorded in section 5 only after execution. Nothing in this file is marked PASS yet.

Legend used in the whole file: **core** = run on every slice, **extra** = run only in the full regression before "Done". **after S<n>** = cannot run until slice n is published in Dev. Nothing of the model is published today, so everything that needs a running screen is "after S1" or later; only level 1 (static) can run now.

## 1. Scope & Strategy

### 1.1 What is tested
The Flare Theme foundation: modules `Flare_TH` (style theme), `Flare_LIB` (blocks, icons, JavaScript), `FlareShowcase` (Dev-only screens), and the generated style sheet `tools/build/flare-theme.css`. There are no roles, no data, no server logic and no integrations (spec section 3, 6, 7), so the usual role, IDOR, concurrency and integration-failure families are **not applicable**; the two negative cases that do exist are the unreachable font host (R2) and the unlicensed icon files (R7). This is stated so the absence is a decision, not an omission.

### 1.2 Test levels
| Level | Name | Tool | Runs | What it proves |
|---|---|---|---|---|
| L1 | Static | `node tools/check-css.js`, planted-error copies, grep/inventory scripts | now, every slice (also before any publish) | Generated CSS equals the token data, no invented tokens, no literal colour in component rules, no inline style, no unjustified `!important`, no external URL, deterministic build |
| L2 | Computed style | Playwright on the FlareShowcase screens, `getComputedStyle` compared with `tools/tokens/*.json` | after each slice | The browser really resolves each token to the exact Spark value, light and dark, scoped and global; widgets pick up the bridge |
| L3 | Visual baseline | `os-visual-check` (`visual-scenario-s<n>.json`, `--phase before/after`, `--report`) | after each slice | Light and dark screenshots per showcase page, `count` and `expectText` checks, console errors |
| L4 | Model | `oml studio pull <Module> --version published`, `oml inspect/describe/query/validate/check`, `oml review` of staged before/after | before each install and after each publish | Dependencies are only OutSystemsUI and platform, no `CVP_*`, no inline style on widgets, no Font Awesome files, TrueChange clean |
| L5 | Manual (developer) | script in section 4b | after each slice and at the end | Look and feel against the Spark reference, tab order, screen-reader labels, real-device checks |

### 1.3 Test types covered
Functional (token values, modes, layout), negative (unknown token, font blocked, unlicensed icons, planted CSS errors, invalid mode value), boundary (breakpoints 743/744, 1159/1160, 1639/1640, viewports 375 and 1440, focus offset 1px, size 24/32/40), accessibility (contrast 4.5:1 and 3:1 computed from token pairs, focus visible, reduced motion, target size 24x24), dark mode (attribute on root, on a container only, default, nested), no-regression (existing themes unchanged), reuse (a new app with only the theme, no `CVP_*`), performance-lite (CSS size, one bundle, no layout shift from fonts, `font-display: swap`), browsers (Chrome and Edge automated, Firefox and Safari manual, spec section 8). Role/IDOR, concurrency, offline and integration-failure types: not applicable (see 1.1).

### 1.4 Key technical facts the scripts must respect
- `getComputedStyle(el).getPropertyValue('--gse-...')` returns the **specified text** (for example `var(--gse-core-azureBlue-600)`), not a colour. To read the resolved value, the script puts a probe element in the page, sets `background-color: var(--gse-token)` through the DOM (`el.style.setProperty` in the test only; the app itself has no inline style) and reads `getComputedStyle(probe).backgroundColor` as `rgb(r, g, b)` (or `rgba`), then compares with the hex of the data converted to rgb. Probe elements are created inside the container under test, so scoped dark mode is tested too.
- Semantic tokens in `flare-theme.css` reference core tokens (`var(--gse-core-azureBlue-600)`); the dark block holds only the tokens whose dark value differs (159 of 207). Tokens not redefined in dark must still resolve to the (same) light value inside a dark container.
- Elevation and grid-column tokens are unitless numbers (`700`, `12`): compare as text, not as colour or length.
- OutSystems UI is 3 (published, Dev); its variable list is in `docs/outsystems-ui-variables.md` (161 names). The bridge test uses that list, not assumed names.

### 1.5 Environment and test data
- **Dev only.** Pre-prod and Prod are not touched.
- Showcase URL: `https://<dev-host>/FlareShowcase/<Screen>` (unknown until S1 is published; placeholder). Public in Dev, so login may not be needed; if the platform redirects to a login page, use the developer's session cached by `os-visual-check` in `~/.claude/tools/browser/.auth/`. No credentials are written in this file or in the scenarios.
- Test app for R9 (S8): `FlareReuseTest` (working name, sandbox, Dev). Created only in S8.
- **No business data, no entities, no SQL.** The SQL Sandbox and export checks are not used by this feature.
- Test data = the token files in `tools/tokens/` (`colour.json` 207 tokens, `core.json` 109 palette refs, `scales.json` 223 tokens + 27 text styles + 4 breakpoints). The data files are the oracle; the scripts read them, nothing is retyped.
- Records created (cleanup list, one step): none in data. Artefacts: the test app `FlareReuseTest`, Playwright output under `features/FLR-001-theme-foundation/visual/` and `qa/out/`, planted-error copies of the CSS under the scratchpad (deleted after the run).
- One login/session per run, cases batched per screen (team standard). Parallel runs only for different showcase screens, read-only (nothing is written), so safe; reported in section 5.

### 1.6 Entry criteria (per slice)
1. The slice's staged modules passed `oml review` and `oml check --diff` (saved, no new errors or warnings) and `os-reviewer` gave APPROVED.
2. The developer said "published" and `--wait-deploy` (deployCheck: the module's CSS resource contains a marker only in the new build) confirms the new version is live.
3. `node tools/check-css.js` is clean on the CSS that was applied, and the CSS hash recorded in the implementation log equals the hash of the built file.
4. Baseline captured before the publish (L3 `--phase before`, and `existing-themes-unchanged` before S1).

### 1.7 Exit criteria
Per slice: every `core` case of that slice's set passes, no open BLOCKER or MAJOR defect, evidence stored, the new scenarios are in `projects/flare-theme/regression.md`. Whole feature (Done): all slice sets S1-S8 pass including `extra` cases, regression re-run on the current published versions, no new console errors, the manual script was handed over, and the verdict in section 7 is "ready". Anything depending on an open question (Q1 PO, Q3 icons, Q4 margin, Q5 fonts, Q6 real CSS) is marked NOT VERIFIABLE until answered, never PASS.

## 2. Traceability Matrix

Test-id families: **ST** static, **CS** computed style, **VS** visual, **OM** model (oml), **AX** accessibility, **BV** boundary, **NR** no-regression, **RU** reuse, **MT** manual. Slice sets are in section 4.

### 2.1 Acceptance criteria
| Req / AC | Scenario | Test ids | Slice |
|---|---|---|---|
| R1 AC1 | Token exists with exact values (primary default `#2143a2` light and dark) | CS-01, CS-02, ST-01, ST-03 | S1 |
| R1 AC2 | Tokens differ per mode (page `#ffffff` / `#2a2a2e`) | CS-03, CS-04, VS-01, VS-02 | S1 |
| R1 AC3 | Unknown token absent (negative) | ST-03, ST-04, ST-05d | S1 |
| R2 AC1 | Heading lg bold = Urbanist 700, 24px/32px | CS-20, CS-21, VS-20 | S2 |
| R2 AC2 | Fonts load; body Noto Sans | CS-22, CS-23, ST-12 | S2 |
| R2 AC3 | Font host blocked: system fallback, same sizes, no overlap (negative) | CS-24, VS-21 | S2 |
| R3 AC1 | Medium button 32px, radius 4px, padding 8px | CS-30, BV-30 | S2/S5 |
| R3 AC2 | Keyboard focus: visible outline, focus colour token, 1px offset | CS-31, AX-03 | S2 |
| R4 AC1 | Stacking: toast 700 above modal 401, tooltip 800 above both | CS-40, CS-41 | S2 (tokens), S7 (real widgets) |
| R5 AC1 | Root `flare-mode="dark"` flips every colour token without reload | CS-05, CS-06, CS-08, VS-02 | S1 |
| R5 AC2 | Only one container dark | CS-07, VS-03 | S1 |
| R5 AC3 | No attribute: light (negative) | CS-03, CS-09 | S1 |
| R6 AC1 | Desktop 1440: 12 columns, 24 margin, 16 gutter, app bar 64, side nav 280/580 | CS-50, CS-51, VS-50 | S3 |
| R6 AC2 | Mobile 375: 4 columns, 12 gutter | CS-52, BV-50 | S3 |
| R6 AC3 | Side nav collapsed: hidden, content-safe area widens | CS-53, VS-51 | S3 |
| R7 AC1 | Icon medium = 24px, inherits text colour | CS-60, CS-61 | S4 |
| R7 AC2 | Decorative icon hidden from screen readers; semantic icon exposes label | CS-62, CS-63, MT-04 | S4 |
| R7 AC3 | Unlicensed (Q3 open): no Font Awesome files in the model (negative) | OM-05 | S1-S3 (and S4 while Q3 open) |
| R8 AC1 | Every control shows default, hover, focus, active, disabled, error with semantic tokens | CS-70..CS-74, VS-70 | S5-S7 |
| R8 AC2 | No literal hex in component rules (negative) | ST-01, ST-05b, ST-05i | every slice |
| R9 AC1 | Modules reference only OutSystems UI and platform, no `CVP_*` | OM-01, OM-02, RU-01 | S8 (OM-01 from S1) |
| R9 AC2 | New app with the theme renders with Spark styles, no extra setup | RU-02, RU-03 | S8 |
| R10 AC1 | Showcase shows each token group and component group with all states, mode switch toggles dark | VS-80, CS-80, MT-01 | S8 (grows per slice) |

### 2.2 Business rules
| BR | Rule | Test ids |
|---|---|---|
| BR1 | Exact published values | ST-01, CS-01..CS-04, CS-20, CS-30, CS-40, CS-50, MT-01 |
| BR2 | Token naming `--gse-<level>-<camelCase path>`, derived-name marked | ST-03, ST-06, ST-07 |
| BR3 | Only `core` and `semantic` tiers; components use semantic only | ST-08, OM-04 |
| BR4 | Light and dark value per colour token (data holds 207, see DEF-01) | CS-01..CS-04, CS-08, ST-01 |
| BR5 | Fonts Urbanist, Noto Sans, Noto Sans Mono; fallback stack | CS-22, CS-23, CS-24, ST-12 |
| BR6 | 4px base unit (1px and 2px allowed) | CS-32, ST-09 |
| BR7 | Elevation values 0, 1, 100, 200, 300, 400, 401, 500, 600, 700, 800 | CS-40, CS-41 |
| BR8 | Attribute `flare-mode="dark"`, any element, inherited; no `prefers-color-scheme` auto-switch | CS-05..CS-09, ST-10 |
| BR9 | Breakpoints 1640+, 1160-1639, 744-1159, 360-743; mobile margin 24px (Q4) | BV-50..BV-54, CS-50, CS-52 |
| BR10 | Icons 16/24/32, flat regular, filled only for feedback/hover/selected, no AI sparkle outside AI | CS-60, CS-64, MT-05, OM-05 |
| BR11 | No inline styling; no `!important` without justification | ST-05e, ST-05f, OM-03 |
| BR12 | WCAG 2.2 AA: contrast 4.5:1 / 3:1, target size 24x24 | AX-01, AX-02, AX-04, AX-05 |
| BR13 | No business or security references | OM-01, OM-02, RU-01 |
| BR14 | Derived values registered, never described as exact | ST-11, ST-13, MT-06 |

### 2.3 Cross-cutting families
| Family | Test ids |
|---|---|
| Negative | ST-02, ST-05a..j, CS-09, CS-24, CS-07b, OM-05, CS-10 |
| Boundary | BV-30, BV-50..BV-56, BV-60 (sizes), CS-31 (offset 1px) |
| Role-free check (no roles, no login needed for the showcase) | OM-06 |
| Accessibility | AX-01..AX-06, MT-03, MT-04 |
| Dark mode | CS-05..CS-10, VS-02, VS-03, MT-02 |
| No-regression (existing themes unchanged) | NR-01, NR-02 |
| Reuse | RU-01..RU-03 |

## 3. Test Cases

Columns: TC-ID | Title | Type | Priority (core/extra) | Preconditions | Steps | Test data | Expected result. Slice column added in front because the sets in section 4 are built from it. "Showcase colour page" means the FlareShowcase screen of task 1.4; its exact name is set when the module is built.

### 3.1 L1 Static (run now, every slice)
| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| ST-01 | S1+ | Checker is clean on the built CSS | Functional | core | `build/flare-theme.css` built | `node projects/flare-theme/tools/check-css.js` | files in `tools/` | Exit 0, `"ok": true`, `colourTokens: 207`, `scaleTokens: 223`, `problems: []`. (Today: verified clean in this session, 2026-12-16.) |
| ST-02 | S1+ | Checker fails on bad input (meta test of the tool) | Negative | core | ST-01 passes | Run the ten planted-error cases ST-05a..j on copies; each must exit 1 with the named rule | copies in scratchpad | Every case exits 1 with the expected `rule`; the original file is untouched (hash unchanged) |
| ST-03 | S1+ | Token inventory: no invented tokens, none missing | Negative | core | none | Script `qa/token-inventory.js` (to write): list every `--gse-*` custom property **declared** in the CSS; compare with names from `colour.json` + `core.json` + `scales.json` | the three data files | Declared set equals data set exactly: 207 semantic colour, 108 core variables (109 palette refs, step `1000` is intentionally not emitted per tools README, see DEF-02), 223 scale tokens. Zero extra names, zero missing. |
| ST-04 | S1+ | Invented token name is absent | Negative | core | none | Search the CSS and the module style sheet for 5 plausible but unpublished names | `--gse-semantic-background-interactive-tealish-default`, `--gse-semantic-spacing-13`, `--gse-core-azureBlue-650`, `--gse-semantic-foreground-container-ultraEmphasis`, `--gse-semantic-radius-button-huge` | 0 matches for each |
| ST-05 | S1+ | Planted-error batch (ten copies, one defect each) | Negative | core | scratchpad copy of the CSS | (a) wrong light value of primary default (`var(--gse-core-azureBlue-700)`); (b) `#ff0000` inside section 9; (c) delete one semantic token; (d) `var(--gse-semantic-bogus)` in section 9; (e) `style=` text in the CSS; (f) `!important` in section 7 without "justif" comment; (g) swap sections 3 and 4; (h) a dark-only token; (i) `rgba(0,0,0,.5)` in section 8; (j) change `--gse-semantic-elevation-9Toast` to `701` | copy of `build/flare-theme.css` | (a) `wrong-value`; (b) `no-literal-colour`; (c) `missing-token`; (d) `unknown-token`; (e) `no-inline-style`; (f) `no-important`; (g) `sections`; (h) `dark-only-token`; (i) `no-literal-colour`; (j) `wrong-value`. Any case that exits 0 is a defect of the tool (checker gap), severity MAJOR. Known risk to confirm: the checker only checks the dark value when it differs from light, so a wrong dark value of a token equal in both modes is not detectable by design; covered by CS-02. |
| ST-06 | S1+ | Deterministic build | Functional | core | `build-css.js` runnable | Run `node tools/build-css.js --out <a>` twice, compare SHA-256 | none | Identical hashes (task 0.2) |
| ST-07 | S1+ | Prefix is one setting | Boundary | extra | none | `node tools/build-css.js --prefix xyz --out <p>`; `node tools/check-css.js <p> --prefix xyz` | prefix `xyz` | Zero occurrences of `--gse-` in `<p>`; checker clean (Q2 can rename in one run) |
| ST-08 | S1+ | Components use semantic tokens only | Functional | core | components sections have content (S5+) | Script: every `var(--gse-core-...)` is inside sections 3, 4 or 10 only | CSS | 0 core references in sections 5-9 (BR3). `ui` tier only where documented in the design |
| ST-09 | S2+ | Spacing/size/radius values are on the 4px grid | Boundary | extra | S2 built | Script: every `px` length in spacing/size tokens is a multiple of 4, or 1px, or 2px | `scales.json` | No other value (BR6); exceptions listed with source |
| ST-10 | S1+ | No `prefers-color-scheme` auto-switch | Negative | core | none | grep `prefers-color-scheme` in the CSS and JS resources | CSS, JS | 0 matches (BR8) |
| ST-11 | S2+ | Derived values are registered and never called exact | Functional | core | derived report generated | Every `/* derived: ... */` comment appears in `build/derived-values-report.md`; no line in sections 3-5 that holds an unpublished value lacks the comment; grep "exact" near derived entries | CSS, report | 1:1 match comment vs report; none described as "Spark exact". Today the report is empty (S2 adds shadows, disabled colours, motion) |
| ST-12 | S2+ | No external URL at runtime | Negative | core | S2 built | grep `https?://`, `@import`, `url(` in the CSS | CSS | Only `url(...)` pointing to module resources (woff2); no Google Fonts host unless Q5 chose it (then recorded as accepted external dependency). Fonts use `font-display: swap`, only used weights declared (7 faces). |
| ST-13 | S1+ | Size and structure | Performance | core | none | Record bytes and line count; check the 10 section headers exist in order | CSS | Size recorded (today 63,358 bytes, 767 lines, before components); growth per slice reported; exact limit comes from task 0.7 |

| ST-14 | S1+ | Bridge uses only real OutSystems UI variables | Functional | core | bridge section 6 generated | Script: parse section 6; every left-hand `--name` must be in `docs/outsystems-ui-variables.md` (161 names, OutSystemsUI 3); every right-hand `var(--gse-...)` must be declared | CSS, variable list | 0 unknown left-hand names (design risk R2: no assumed names), 0 undeclared right-hand tokens |

### 3.2 L2 Computed style (after S1 and later; scripts in `qa/`, to be written; described only)
Script design, common to all CS cases: one Playwright context, one page per showcase screen, session reused. Helper `resolve(containerSelector, token)` creates a hidden probe `div` inside the container, sets `background-color` (colour tokens), `width` (length tokens) or `content`/`z-index` (unitless tokens) from `var(--token)` through `el.style.setProperty`, reads the computed value and removes the probe. Expected values are computed from `tools/tokens/*.json` (hex to `rgb()`), never typed by hand. Each case appends one line (PASS/FAIL, token, expected, actual) to `qa/out/results.jsonl` as soon as it ends.

| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| CS-01 | S1 | Primary default resolves in light | Functional | core | S1 published, showcase colour page | resolve on `body`, no attribute anywhere | `--gse-semantic-background-interactive-primary-default` | `rgb(33, 67, 162)` (`#2143a2`) |
| CS-02 | S1 | Primary default resolves in dark (same value) | Functional | core | as CS-01 | set `flare-mode="dark"` on `<html>` through `SetColourMode`, resolve | same token | `rgb(33, 67, 162)` (R1 AC1: `#2143a2` in light and dark). Also hover `#19327a` and active `#102251` in both modes |
| CS-03 | S1 | Page background light | Functional | core | as CS-01 | resolve `--gse-semantic-background-container-page-default` with no attribute | token | `rgb(255, 255, 255)` (`#ffffff`) |
| CS-04 | S1 | Page background dark | Functional | core | as CS-01 | root dark, resolve same token | token | `rgb(42, 42, 46)` (`#2a2a2e`) |
| CS-05 | S1 | All 207 colour tokens, light (data-driven) | Functional | core | as CS-01 | For every token in `colour.json`, resolve on `body` in light | 207 tokens | Each equals `light.value`. 0 mismatches. Failures listed by token |
| CS-06 | S1 | All 207 colour tokens, dark root (data-driven) | Functional | core | as CS-01 | Same with root dark | 207 tokens | Each equals `dark.value`; the 48 tokens equal in both modes keep the same value; 159 tokens that differ flip. No page reload (a `window.__qaMarker` set before the switch is still there after) |
| CS-07 | S1 | Scoped dark: only the container | Functional | core | showcase colour page has a scoped sample container (task 1.4) | Set `flare-mode="dark"` on one container only; resolve page-default (a) inside it, (b) in a child, (c) in a sibling container, (d) on `body` | page-default, highEmphasis, tonalSubtle | (a) and (b) dark: `#2a2a2e`, `#ffffff`, `#1e1e21`; (c) and (d) stay light: `#ffffff`, `#2a2a2e`, `#f5f6fa` |
| CS-07b | S1 | Scoped dark does not leak up or sideways (negative) | Negative | core | as CS-07 | Remove the attribute from the container | same | Container returns to light immediately; nothing else changed |
| CS-08 | S1 | Switch without reload, repeated | Functional | core | as CS-01 | light, dark, light, dark, light via the showcase switch (5 clicks) | page-default | `#ffffff`, `#2a2a2e`, `#ffffff`, `#2a2a2e`, `#ffffff`; URL unchanged, navigation events = 0 |
| CS-09 | S1 | Default is light (negative) | Negative | core | fresh page, no attribute | Read `document.documentElement.getAttribute('flare-mode')`, resolve page-default | none | attribute `null`; `#ffffff`. Also with `prefers-color-scheme: dark` emulated by Playwright: still light (BR8) |
| CS-10 | S1 | Invalid mode values (spec gap) | Negative | extra | as CS-01 | `SetColourMode` with `"Dark"` (capital), `""`, `"blue"`, `null`; also attribute set by hand to `flare-mode="light"` | values listed | **Spec does not define this.** Expected (proposed): anything other than `dark` ends in light and no other attribute value is written. Record the actual behaviour; if the action writes arbitrary text, raise as MINOR and ask for a rule (DEF-05) |
| CS-11 | S1 | Nested light inside dark (spec gap) | Functional | extra | root dark; a child container with `flare-mode="light"` | resolve page-default in the child | token | Spec (BR8) defines only `dark`. Because custom properties inherit and the CSS selects only `[flare-mode="dark"]`, the child will most likely stay dark. Record actual; report DEF-05 if the team needs light-in-dark |
| CS-12 | S1 | Bridge: OutSystems UI variables resolve to Flare tokens | Functional | core | bridge section 6 generated (task 1.2) | For each bridge rule (`--color-primary: var(--gse-...)` etc.), read the OutSystems UI variable on `body` in light and dark | bridge section | OutSystems variable value equals the resolved value of the mapped token in both modes |
| CS-13 | S1 | Real widget follows the bridge | Functional | core | showcase colour page has a primary Button and a Text input | Computed `background-color` of the primary button, `color` of its text, in light and dark | primary default `#2143a2`, foreground primary `#ffffff` | Button background `rgb(33, 67, 162)` in both modes, text `rgb(255, 255, 255)`; page background follows the page token; no widget keeps an OutSystems blue (`#1068eb`, the default `--color-primary`) |
| CS-14 | S1 | Mode set by a container class survives a partial screen refresh | Functional | extra | showcase screen with a Refresh Data action | Switch to dark, trigger a data refresh/navigate to another showcase screen through the menu (client-side route) | page-default | Stays dark inside the same session (state kept by the app, theme stores nothing; after a full reload it returns to light, per design section 4) |
| CS-15 | S1 | `SetColourMode` writes only on `<html>` | Functional | core | as CS-01 | Call with `dark`, then `light` (any other value per CS-10) | none | `dark`: attribute `flare-mode="dark"` on `document.documentElement`; `light`: attribute removed (design section 4 "sets/removes"). Idempotent: calling `dark` twice leaves one attribute, no error in console |
| CS-20 | S2 | Heading lg bold text style | Functional | core | showcase type page | Computed `font-family`, `font-weight`, `font-size`, `line-height` of the heading lg bold sample | `heading-lg-bold` | Urbanist first in the stack, `700`, `24px`, `32px` |
| CS-21 | S2 | All 27 text styles (data-driven) | Functional | core | as CS-20 | For each style in `scales.json` `textStyles`, read the sample | 27 styles | family, weight, size, line-height equal data; underline and uppercase flags equal data |
| CS-22 | S2 | Fonts load | Functional | core | as CS-20 | `document.fonts` after load: status of 7 faces; check `font-display` | Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400 | 7 faces `loaded`; body text `font-family` starts with Noto Sans; code starts with Noto Sans Mono |
| CS-23 | S2 | Body text style | Functional | core | as CS-20 | Computed style of body-md-regular sample | `body-md-regular` | Noto Sans 400, `20px` line-height (size from data) |
| CS-24 | S2 | Font host unreachable (negative) | Negative | core | as CS-20 | Playwright `route` aborts every request for `.woff2` (and the font host, if Q5 chose a link); reload | blocked fonts | Text renders with the declared fallback (system sans-serif / monospace); computed font-size and line-height unchanged vs CS-21; bounding boxes of the heading, button and table header samples do not overlap (compare pairwise rectangles, 0 intersections); no console error other than the aborted requests |
| CS-30 | S2/S5 | Medium button anatomy | Boundary | core | button states available (S5) | Computed height, border-radius, padding-left/right of a medium button; also 24px (small) and 40px (large) | size tokens | 32px, 4px, 8px; 24px and 40px for the other sizes |
| CS-31 | S2 | Focus outline | Functional | core | showcase has focusable controls (button, link, input) | Press Tab until each control has focus; read `outline-style`, `outline-width`, `outline-color`, `outline-offset` of `:focus-visible` | `--gse-semantic-focusOutline-offset` = 1px, `--gse-semantic-borderWidth-focusOutline-sm` = 1px / `-md` = 2px | Outline visible (style not `none`), offset `1px`, colour equals the focus colour token (token not yet identified: `colour.json` has no token with "focus" in its name; DEF-04), contrast per AX-03. Mouse click does not show the ring (focus-visible only) |
| CS-32 | S2 | Spacing, size, radius, border scales (data-driven) | Functional | core | showcase foundations page | Resolve every `spacing`, `size`, `radius`, `border` token on a probe | `scales.json` groups spacing, size, radius, border | Each equals data (px). Radius `100%` for `full` |
| CS-40 | S2 | Elevation tokens | Functional | core | showcase elevation page | Read the 11 levels as text | page 0, card 1, side panel 100, global navigation 200, copilot 300, shroud 400, modal 401, menu 500, dragged item 600, toast 700, tooltip 800 | Exact values (BR7) |
| CS-41 | S7 | Stacking with real widgets | Functional | core | modal, toast, tooltip exist (S7) | Open a modal, a toast and a tooltip together; `document.elementFromPoint` at an overlapping point and computed `z-index` | z 401, 700, 800 | Topmost element at the overlap is the tooltip, then the toast, then the modal; z-index values equal tokens |
| CS-50 | S3 | Desktop grid at 1440 | Functional | core | layout shell published | viewport 1440x900; read grid container: columns count, margin (left/right padding), gap | 12 columns, 24px, 16px | `gridTemplateColumns` resolves to 12 tracks (or the 12-column class system equivalent), margin 24px, gutter 16px |
| CS-51 | S3 | App bar and side nav sizes | Functional | core | as CS-50 | Bounding boxes of `flare-app-bar` and `flare-side-nav` (one level, two levels) | 64px, 280px, 580px | height 64; width 280 (one level) and 580 (two levels) |
| CS-52 | S3 | Mobile grid at 375 | Functional | core | viewport 375x812 | read grid | 4 columns, 12px gutter, margin 24px (Q4 open: record, do not fail on 16 vs 24 until Q4 is answered) | 4 tracks; gutter 12px; margin 24px |
| CS-53 | S3 | Side nav collapsed | Functional | core | collapse input available | Collapse; read side nav display/visibility/width and the content-safe area width | none | Side nav not displayed (not just 0 opacity: not reachable by Tab, not read by a screen reader); content width increases by the former nav width (280 or 580) |
| CS-60 | S4 | Icon sizes | Boundary | core | Icon block (S4) | medium, plus small and large | 16, 24, 32 | width = height = 24 (medium), 16, 32 |
| CS-61 | S4 | Icon inherits text colour | Functional | core | as CS-60 | Put an icon in text of colour `#2143a2` and in a dark container; read `fill` / `color` | currentColor | Icon colour equals the parent text colour in both modes |
| CS-62 | S4 | Decorative icon hidden from AT | Functional | core | as CS-60 | Read `aria-hidden`, role, accessible name via `locator.ariaSnapshot()` | Decorative = True | `aria-hidden="true"`, absent from the accessibility tree |
| CS-63 | S4 | Semantic icon exposes label | Functional | core | as CS-60 | ScreenreaderText = "Warning" | Decorative = False | `role="img"` and accessible name "Warning" in the accessibility tree |
| CS-64 | S4 | Icon style rules | Functional | extra | as CS-60 | Compare default icon and selected/hover/feedback icon | none | Flat regular by default; filled only in feedback, hover, selected (BR10); also visual MT-05 |
| CS-70 | S5 | Button states | Functional | core | showcase actions page | For each variant (primary, secondary, tertiary, ghost, danger), force default, hover (`locator.hover()`), focus (Tab), active (mouse down), disabled; read background, colour, border | `background/interactive/*` tokens | Each state's colours equal the matching semantic token resolved in both modes; no hex in the rule (ST-01); disabled uses the derived values (comment `derived`) |
| CS-71 | S5 | Form controls states | Functional | core | showcase forms page | text field, text area, dropdown, checkbox, radio, toggle, slider, segmented, calendar, upload: default, hover, focus, disabled, error, warning, success | tokens border/background | Height 32, radius 2/4/8 per design table, padding 12px, label gap 4px; error border `--gse-semantic-border-container-edges-error` (`#e22245` light, `#881429` dark) |
| CS-72 | S6 | Navigation and data display states | Functional | core | showcase pages | tabs (2px active indicator), breadcrumbs, menus, pagination; table row height 40, card radius 8 + 1px border, tag radius 16, side panel widths 400/560/960 | design section 6 | Values equal the design table |
| CS-73 | S7 | Feedback states | Functional | core | showcase feedback page | alert variants, toast position top right 16px with 4px stack gap, blank state, spinner | design section 6 | Values equal the design table |
| CS-74 | S5-S7 | Dropdowns close on outside click | Functional | core | any dropdown/popup | open, click outside | none | closes (team UI consistency rule) |
| CS-80 | S8 | Showcase coverage | Functional | core | S8 published | Script: for each token group (colour, type, spacing/size/radius/border, elevation, grid, icons) and component group (actions, forms, navigation, data display, feedback) check the showcase has a section header and the listed states; mode switch present | list from the coverage checklist (section 4.4) | Every item present; count of colour rows equals 207 tokens (or the documented subset) |

### 3.3 L3 Visual (os-visual-check)
Each shot is taken in light and dark (the dark shot clicks the showcase switch first). One scenario file per slice: `visual-scenario-s<n>.json`, viewport 1440x900 unless stated, `full: true`. Baseline (`--phase before`) = the showcase screen **before** the slice is published, or "page not found" for new screens: a before shot of a missing screen is useless, so for new screens the baseline is the previous slice's state of the neighbouring pages (to prove nothing else moved) plus the Spark reference screenshots in `docs/spark-study`.

| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| VS-01 | S1 | Colour page, light | Visual | core | S1 published | `--phase after` | page `colour` | Every token group visible with name and value; `count` of colour rows = number of rendered tokens; `expectText`: `--gse-semantic-background-interactive-primary-default`, `#2143a2`; no console errors |
| VS-02 | S1 | Colour page, dark | Visual | core | VS-01 | click the mode switch, shot | same | Page background `#2a2a2e` visible, text white; swatches changed where light and dark differ; no flash of light content; no console errors |
| VS-03 | S1 | Scoped dark sample | Visual | core | sample container on the page | shot | same | Only the sample container is dark; surrounding page light |
| VS-20 | S2 | Type page light/dark | Visual | core | S2 | shot | page `type` | All 27 styles listed with their name; no clipped text; fallback not visible when fonts load |
| VS-21 | S2 | Fonts blocked | Visual | core | CS-24 setup | shot with woff2 aborted | page `type` | Readable system fallback, no overlaps, no overflow |
| VS-50 | S3 | Shell at 1440 | Visual | core | S3 | shot | LayoutApp | App bar 64px, side nav 280px, content on grid |
| VS-51 | S3 | Shell at 375 and collapsed | Visual | core | S3 | shots at 375x812 and collapsed | LayoutApp | Mobile grid, nav hidden, content wider |
| VS-70 | S5-S7 | Component pages, all states | Visual | core | per group | shots per group light and dark | pages `actions`, `forms`, `navigation`, `data`, `feedback` | All states visible; compared with the Spark reference (MT-01) |
| VS-80 | S8 | Whole showcase and reuse app | Visual | core | S8 | shots of every showcase page, plus `FlareReuseTest` home | all | `--report` table with before/after; zero new console errors |

### 3.4 L4 Model (oml, read only on the published version, plus `oml review` on staged files)
| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| OM-01 | S1+ | Dependencies of Flare_LIB and Flare_TH | Functional | core | module published | `oml studio pull Flare_LIB --version published --out <f>`; `oml inspect`/`describe` references; same for `Flare_TH` and `FlareShowcase` | modules | Only `OutSystemsUI` and platform modules; no `CVP_*`, no access-rights or system libraries; direction `Flare_TH` -> `Flare_LIB` -> `OutSystemsUI` (design); `FlareShowcase` -> both. No upward reference |
| OM-02 | S1+ | Producers/consumers | Functional | core | published | `oml references` (or `oml studio references`) of both foundation modules | modules | No existing module consumes them yet (design R4), so no existing app can break |
| OM-03 | S1+ | No inline styling in any widget | Functional | core | published | `oml query` on screens/blocks for widgets with a style or CustomStyle property | all three modules | 0 widgets with inline style (BR11). Any hit is MAJOR |
| OM-04 | S1+ | Classes and names | Functional | extra | published | `oml describe` | styles, blocks | New classes `flare-` kebab-case; blocks/actions PascalCase (`AppBar`, `SideNav`, `SideNavItem`, `Icon`, `SetColourMode`); modules named `Flare_TH`, `Flare_LIB`, `FlareShowcase` |
| OM-05 | S1-S3 (and S4 while Q3 open) | No Font Awesome files (negative) | Negative | core | published | list resources/static entities of `Flare_LIB` and `Flare_TH` | resources | No Font Awesome files (names `fa-*`, `fontawesome`, `webfonts`); icon static entity absent or only own SVGs. Fonts present only from S2 (Urbanist, Noto Sans, Noto Sans Mono) with licences in the module description |
| OM-06 | S1+ | No roles in the foundation modules | Functional | core | published | `oml describe` roles and screen role checks | modules | `Flare_TH`, `Flare_LIB`: no roles, no screens with role requirement. `FlareShowcase`: screens public (Anonymous) in Dev, as the spec says; recorded so nobody deploys it |
| OM-07 | each | TrueChange and staged diff | Functional | core | staged .oml | `oml validate`, `oml check --diff`, `oml review` before/after | staged file | `saved: true`, no `newErrors`, no `newWarnings`; review summary stored in 06-implementation.md |
| OM-08 | S1+ | Descriptions on public elements | Functional | extra | published | `oml inspect` public blocks and actions | `Icon`, `AppBar`, `SideNav`, `SideNavItem`, `SetColourMode` | Each has a description (os-standards, MINOR if missing) |
| OM-09 | S1 | Style sheet in the module equals the built file | Functional | core | published | `oml` extract of the theme style sheet text; SHA-256 vs `build/flare-theme.css` | built CSS | Identical (no hand edit in Studio); mismatch is a defect |

### 3.5 Accessibility (computed from tokens, plus browser checks)
| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| AX-01 | S1 | Text contrast of semantic pairs (data-driven) | Accessibility | core | none (data only) | Script `qa/contrast.js` (to write): for each foreground token and the background it is documented for, compute WCAG contrast in light and in dark from the hex values; text pairs need 4.5, large text and non-text need 3 | `colour.json` | Pairs that fail are listed with the ratio. Known values (computed in this plan): highEmphasis on page 14.29 (both modes); lowEmphasis on page 5.18 light, 8.37 dark; white on primary default 8.79, on hover 11.81. Spark's own values win over WCAG (BR1) but each pair below the limit is reported as INFO "published by Spark" to the developer, not hidden. Known now: lowEmphasis on `tonalMedium` light 4.43, on `tonalHigh` light 3.85 and dark 4.29, midEmphasis on `tonalHigh` dark 3.65 (see DEF-06). The `highContrast-*` foreground tokens belong on high-contrast (inverse) surfaces and must be paired with those, not with page backgrounds |
| AX-02 | S1 | Contrast measured in the rendered showcase | Accessibility | core | S1 | For text nodes on the colour page, compute contrast from computed `color` against the effective background (walk up to the first non-transparent background), light and dark | rendered page | Same ratios as AX-01 for the pairs shown; no text below 4.5 except the documented INFO pairs |
| AX-03 | S2 | Focus indicator contrast and visibility | Accessibility | core | S2 | Contrast of the outline colour against the adjacent background (3:1), 1px offset, not clipped by `overflow: hidden` parents; in light and dark | focus tokens | >= 3:1 both modes; outline fully visible; the focus colour token is identified first (DEF-04) |
| AX-04 | S2/S5 | Target size | Accessibility | core | controls exist | Bounding box of every interactive control in the showcase, at 375 and 1440 | button sm/md/lg, checkbox, radio, toggle, icon button, link | Every target >= 24x24 CSS px (BR12); small button is exactly 24px high |
| AX-05 | S2 | Reduced motion | Accessibility | core | components with transitions/animations (S2 base rule, S5-S7 widgets) | `page.emulateMedia({ reducedMotion: 'reduce' })`; read `transition-duration`, `animation-duration`, `scroll-behavior` of controls, spinner, modal, toast | none | Durations 0 or <= 0.01ms (non-essential animation removed); with `no-preference` the normal (derived) durations return. Spinner may keep a non-moving indicator but must not rotate |
| AX-06 | S5+ | Keyboard operation | Accessibility | core | components | Tab, Shift+Tab, Enter, Space, Esc, arrows over each control and over the side nav | none | All controls reachable and operable; Esc closes modal/popover; tab order follows visual order; no keyboard trap (manual confirmation MT-03) |

### 3.6 Boundary
| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| BV-50 | S3 | 743 / 744 px | Boundary | core | shell published | `viewport.width` = 743, then 744; read grid and nav behaviour | 743, 744 | 743: extra-small (mobile grid: 4 columns, 12px gutter); 744: small (desktop grid 12 columns, 16px gutter) |
| BV-51 | S3 | 1159 / 1160 px | Boundary | core | as BV-50 | 1159, 1160 | 1159, 1160 | 1159: small; 1160: medium. Spec gives one desktop grid for all three desktop ranges, so the grid values stay the same; any difference (side nav width, margins) must be written in the design before S3 tests are final. Record actual and report differences as questions |
| BV-52 | S3 | 1639 / 1640 px | Boundary | core | as BV-50 | 1639, 1640 | 1639, 1640 | 1639: medium; 1640: large (same note as BV-51) |
| BV-53 | S3 | Lower limit 359 / 360 px | Boundary | extra | as BV-50 | 359, 360 | 359, 360 | Extra-small starts at 360; 359 is below the documented range: record the behaviour (no horizontal scroll expected) |
| BV-54 | S3 | Reference viewports 375 and 1440 | Boundary | core | as BV-50 | 375x812, 1440x900 | 375, 1440 | CS-50..CS-52 values |
| BV-55 | S3 | Large viewport | Boundary | extra | as BV-50 | 1920x1080, 2560x1440 | 1920, 2560 | Layout stays on the grid; content not stretched beyond the design's maximum (record) |
| BV-56 | S3 | Side nav levels | Boundary | core | nav with 1 and 2 levels | 280 vs 580 px, then 3 levels | menu data in the showcase | 1 level 280, 2 levels 580; 3 levels behaviour recorded (spec defines only two) |
| BV-30 | S5 | Button sizes | Boundary | core | S5 | small, medium, large | 24, 32, 40 | heights exactly 24/32/40 |
| BV-60 | S2 | Smallest and largest text | Boundary | extra | S2 | read smallest and largest text style in `scales.json` | data | Smallest text >= 12px or as data says; no clipped line-height for the largest (36/44) |

### 3.7 No-regression and reuse
| TC-ID | Slice | Title | Type | Prio | Preconditions | Steps | Test data | Expected result |
|---|---|---|---|---|---|---|---|---|
| NR-01 | before S1, then every slice | Existing themes unchanged | Regression | core | baseline captured before S1 is published | `oml studio versions GenesysSpark_TH` and `GenesysGlobalWeb_TH` (and their libraries) before and after each publish | the four modules | Version numbers identical before and after; no publication by this feature touches them |
| NR-02 | before S1, after S1, after S8 | Existing app looks the same | Regression | core | a reference screen of one app on each existing theme (to choose with the developer, Dev URL placeholder) | `os-visual-check` before/after, same viewport | 2 reference pages | Pixel-level or visually identical; no new console errors; no `--gse-` variable present in their computed styles (proves the new CSS is not loaded there) |
| NR-03 | each | OutSystems UI untouched | Regression | extra | none | `oml studio versions OutSystemsUI` | module | unchanged (the theme only overrides variables) |
| RU-01 | S8 | Dependency check of the test app | Functional | core | `FlareReuseTest` created | `oml` references of the app and its modules | app | References only the theme (and OutSystemsUI, platform). **No `CVP_*`.** (R9 AC1, BR13) |
| RU-02 | S8 | New app with only the theme set | Functional | core | as RU-01 | In the new app, set the theme to Flare Theme, add a screen with a heading, a primary button, a text input, a table, a toast trigger (no extra CSS, no extra setup) | app | Page background `#ffffff`, heading Urbanist, primary button `rgb(33, 67, 162)`, input height 32; same values as the showcase |
| RU-03 | S8 | Dark mode in the reuse app | Functional | core | as RU-02 | call `SetColourMode("dark")` from the app | app | dark values apply with no extra CSS |

### 3.8 L5 Manual: see section 4b (MT-01..MT-08).

## 4. Automation

### 4.1 What exists and what to write
| Item | Status | Where |
|---|---|---|
| `check-css.js` | exists, clean today (exit 0, 207 colour + 223 scale tokens) | `projects/flare-theme/tools/check-css.js` |
| `build-css.js`, token data | exist | `projects/flare-theme/tools/` |
| Playwright helpers | exist (`openAuthenticated`, `clickText`, `settle` in `tools/browser/shot.js`; scenario runner `tools/browser/visual-check.js`) | `tools/browser/` |
| `qa/planted-errors.js` (ST-05) | to write in S1 | feature folder `qa/` |
| `qa/token-inventory.js` (ST-03, ST-04) | to write in S1 | `qa/` |
| `qa/computed-colour.js` (CS-01..CS-09, CS-12, CS-13, CS-15) | to write in S1 | `qa/` |
| `qa/set-colour-mode.js` (CS-10, CS-11, CS-14, CS-15) | to write in S1 | `qa/` |
| `qa/contrast.js` (AX-01, AX-02) | to write in S1 | `qa/` |
| `qa/computed-scales.js`, `qa/fonts-blocked.js` | to write in S2 | `qa/` |
| `qa/layout-breakpoints.js` | to write in S3 | `qa/` |
| `qa/icons.js` | to write in S4 | `qa/` |
| `qa/components-states.js` (one run per group) | to write in S5-S7 | `qa/` |
| `qa/showcase-coverage.js` | to write in S8 | `qa/` |
| `visual-scenario-s1.json` ... `s8.json` | to write after each slice's screens exist | feature folder |

Playwright is not part of `visual-check.js` for computed styles (it only takes screenshots, counts selectors and checks text), so the `qa/*.js` scripts open the page with the same `openAuthenticated` helper from `tools/browser/shot.js`, so the login/session rules are shared. They use `page.evaluate` for computed styles and `page.emulateMedia` for reduced motion and colour-scheme. No new dependency is expected.

### 4.2 Script outline: computed-colour (S1), to write
1. Read `tools/tokens/colour.json`. Open the showcase colour page once (one session). Set `window.__qaMarker`.
2. Light pass: for each of the 207 tokens, `resolve('body', token)`; compare with `rgb(light.value)`; append result line.
3. Call the client action (through the showcase switch) to set dark; check `window.__qaMarker` still exists (no reload); repeat the loop with `dark.value` (when `dark` is missing the token inherits light, which the data shows for equal tokens).
4. Scoped pass: clear the root attribute, set it on the sample container, resolve in container, child, sibling, body (CS-07). Remove attribute (CS-07b).
5. Widget pass (CS-13): read primary Button and Input computed colours in both modes.
6. Output summary: counts per group (background, foreground, border, ...), mismatches, console errors, timing. Exit 1 on any mismatch.

### 4.3 Script outline: fonts blocked (S2)
Route-abort `**/*.woff2` (and the font host if Q5 = link), load the type page, read computed sizes and line-heights, compute rectangle intersections of the sample blocks, compare with the unblocked run, screenshot.

### 4.4 Showcase coverage checklist (used by CS-80 and MT-01; grows per slice)
Colour (all groups, 207 tokens, light/dark switch, scoped sample) | Typography (27 styles, 3 fonts) | Spacing, size, radius, border (all steps) | Elevation (11 levels) | Grid and breakpoints | Page template (app bar, side nav 1 level, 2 levels, collapsed) | Icons (16/24/32, decorative, semantic, colours) | Actions | Forms | Navigation | Data display | Feedback. Each component with default, hover, focus, active, disabled, error (where applicable).

### 4.4b Baseline (before any publish)
Nothing of this feature is published today, so the baseline is: (1) hash and size of `build/flare-theme.css`; (2) `oml studio versions` of the four existing theme modules and OutSystemsUI (NR-01, NR-03); (3) screenshots of two reference pages on the existing themes (NR-02); (4) the Spark reference screenshots already in `docs/spark-study` for MT-01. Capture (2) and (3) before the S1 publish; discard and say so if captured after.

## 4b. Manual test script (for the developer)
What automation cannot judge. Each slice: do only its items. Mark OK / NOT OK / note.
| ID | Slice | Check |
|---|---|---|
| MT-01 | each | Compare each showcase page with the matching Spark page (spark.genesys.com, same component, same state, light and dark): colours, type, spacing, radius, border, shadows. Note "looks different" items; shadows, disabled colours and motion are **derived** (BR14), so differences there are expected and are for you to accept or ask for the real CSS (Q6) |
| MT-02 | S1 | Switch to dark and back on the colour page: no flash, nothing unreadable, no white boxes left in dark, no dark remnants in light. Try a scoped container on a real screen of a test app |
| MT-03 | S2+ | Keyboard only: Tab order matches reading order; focus ring always visible and not cut; Esc closes modal/popover/dropdown; Enter/Space operate buttons and toggles |
| MT-04 | S4 | Screen reader (NVDA or Narrator, once): decorative icons are silent, semantic icons say their label, form fields read label + help + error |
| MT-05 | S4 | Icons look consistent in weight and alignment with text at 16/24/32; filled only where Spark fills |
| MT-06 | S2 | Read the derived-values list (`docs/derived-values.md`, task 2.4) and confirm you accept each one |
| MT-07 | S3 | Real devices: open a showcase page on a phone and a tablet (or devtools at 375 and 768): shell, collapse, no horizontal scroll |
| MT-08 | S8 | Open the showcase in Firefox and Safari (not automated): colours, fonts, focus ring, dark switch |

## 4c. Regression
Index: `projects/flare-theme/regression.md` (created with this plan, all scenarios "planned"). Touch list of FLR-001 is three **new** modules, so there are no earlier scenarios to re-run for them; the regression of this feature is (a) the existing themes unchanged (NR-01..NR-03) and (b) from S2 on, re-running all earlier slices' scripts after each publish because every slice edits the same style sheet in `Flare_TH` (a later slice can break an earlier token).
| Module (touch list) | Scenarios re-run | Result |
|---|---|---|
| Flare_TH | ST-01, ST-03, CS-05/06 (colour), then CS-21/32/40 after S2, BV-50..54 after S3, CS-70..73 after S5..S7 | not run yet |
| Flare_LIB | CS-15, CS-60..CS-63 | not run yet |
| FlareShowcase | VS-01..VS-80 | not run yet |
| GenesysSpark_TH, GenesysGlobalWeb_TH, OutSystemsUI | NR-01..NR-03 | not run yet |

## 4d. Slice test sets
Each set is runnable right after its slice is published. Order inside a set: L1, L4, L2, L3, then manual. `core` first; `extra` only in the full regression.

### S1 — Colour, dark mode, bridge, SetColourMode, showcase colour page (R1, R5; BR1-BR4, BR8, BR12 part)
**Before the publish:** ST-01..ST-06, ST-10, ST-13 (can run today), NR-01, NR-02 baseline, OM-07 on the staged files, the CSS hash noted. Task 0.7 (size test) and 1.2 (bridge from the variable list) must be done; ST-14 bridge variable check: every left-hand name in section 6 is in `docs/outsystems-ui-variables.md` (161 names), every right-hand `var(--gse-*)` is declared.

**After the publish (core):** OM-01, OM-03, OM-05, OM-06, OM-09, CS-01..CS-09, CS-12, CS-13, CS-15, AX-01, AX-02, VS-01..VS-03, NR-01, NR-02, then MT-01 (colour page) and MT-02.
**Extra (full regression):** CS-10, CS-11, CS-14, ST-04, ST-07, OM-04, OM-08, NR-03.

Concrete expected values from `tools/tokens/colour.json` (hex converted to `rgb()` by the script, the table is for the reader):
| Token | Light | Dark | Notes |
|---|---|---|---|
| `--gse-semantic-background-interactive-primary-default` | `#2143a2` rgb(33, 67, 162) | `#2143a2` | same in both modes (R1 AC1); core ref `azure_blue 600` |
| `...primary-hover` | `#19327a` | `#19327a` | azure_blue 700 |
| `...primary-active` | `#102251` | `#102251` | azure_blue 800 |
| `--gse-semantic-foreground-interactive-primary-default` | `#ffffff` | `#ffffff` | contrast with primary default 8.79 |
| `--gse-semantic-background-container-page-default` | `#ffffff` | `#2a2a2e` | R1 AC2, R5 |
| `--gse-semantic-background-container-page-tonalSubtle` | `#f5f6fa` | `#1e1e21` | the design says `tonal_subtle`; the real token name is `tonalSubtle` (DEF-03) |
| `--gse-semantic-background-container-page-tonalMedium` | `#ebedf5` | `#131315` | |
| `--gse-semantic-background-container-page-tonalHigh` | `#d5def7` | `#485675` | |
| `--gse-semantic-foreground-container-highEmphasis` | `#2a2a2e` | `#ffffff` | 14.29:1 on page default both modes |
| `--gse-semantic-foreground-container-midEmphasis` | `#4f5157` | `#b2b7c4` | |
| `--gse-semantic-foreground-container-lowEmphasis` | `#6a6d75` | `#c1c6d4` | 5.18 light, 8.37 dark |
| `--gse-semantic-border-container-edges-default` | `#c1c6d4` | `#4f5157` | |
| `--gse-semantic-border-container-edges-error` | `#e22245` | `#881429` | |
| `--gse-core-azureBlue-600` | `#2143a2` | not mode-dependent | core tier |
| `--gse-core-120d` | `#117fa7` | not mode-dependent | |
Counts: 207 semantic colour tokens (159 differ light vs dark, 48 equal), 108 emitted core variables from 109 palette refs (step `1000` ambiguous, intentionally not emitted), 14 tokens flagged `ambiguousName` (`...Variant2/3`): test that they exist and resolve like the others; their naming is a derived-name question for the developer, not a failure.

| Case | Key steps | Pass when |
|---|---|---|
| CS-01/02 | resolve primary default light and dark | both `rgb(33, 67, 162)` |
| CS-03/04 | resolve page default light / dark | `rgb(255, 255, 255)` / `rgb(42, 42, 46)` |
| CS-05/06 | data-driven 207 tokens x 2 modes (414 reads) | 0 mismatches; no reload (`__qaMarker` alive) |
| CS-07/07b | scoped container | inside dark, outside light; removal restores |
| CS-08 | five switches | alternating values, no navigation |
| CS-09 | no attribute; also `prefers-color-scheme: dark` emulated | light in both |
| CS-12/13 | bridge and primary Button/Input | OutSystems variables equal the tokens; button `rgb(33, 67, 162)` with white text in both modes |
| CS-15 | SetColourMode dark/light | attribute set on `<html>` / removed; idempotent |
| VS-01..03 | colour page screenshots light, dark, scoped | all groups visible; no console errors; `expectText` the token name and `#2143a2` |

Slice exit: all core pass, no open BLOCKER/MAJOR, scenarios added to the index (`computed-colour`, `set-colour-mode`, `contrast`, `visual-scenario-s1`).

### S2 — Type, space, size, radius, border, elevation, base (R2, R3, R4; BR5-BR7)
Needs Q5 answered (self-host vs link) for ST-12/CS-22. Core: ST-01, ST-03, ST-09, ST-11, ST-12, OM-05 (fonts present only), CS-20..CS-24, CS-31, CS-32, CS-40, AX-03, AX-04, AX-05, VS-20, VS-21, S1 regression (CS-05/06), then MT-01, MT-03, MT-06. Extra: BV-60. CS-30 and CS-41 are completed in S5 and S7 because the widgets they need do not exist in S2; in S2 only the token values are tested (CS-40). R3 AC1 (button 32/4/8) is NOT VERIFIABLE in S2 unless a button is in the showcase: state it in section 5 if so. Focus colour token identification (DEF-04) must be resolved first.

### S3 — Layout shell (R6; BR9)
After S3. Core: CS-50..CS-53, BV-50, BV-51, BV-52, BV-54, BV-56, VS-50, VS-51, S1-S2 regression, OM-01 (dependency on OutSystemsUI now exists), MT-07. Extra: BV-53, BV-55. Prerequisite: Q4 (mobile margin) answered, or the test records 24px (BR9) and marks the 16px alternative NOT VERIFIABLE. Prerequisite: design states what differs between small/medium/large (BV-51/52).

### S4 — Icons (R7; BR10) — blocked by Q3
After S4 and Q3. Core: CS-60..CS-63, OM-05 (no unlicensed files unless Q3 granted a licence; then the licence is recorded), VS for the icon page, MT-04, MT-05. Extra: CS-64. If Q3 is unresolved, S4 is not run and R7 AC3 stays the only verifiable R7 case (negative), recorded as NOT VERIFIABLE for AC1-AC2.

### S5 — Actions and forms (R8)
After S5 (split by control, one run per publish). Core: ST-01, ST-05b/i (hex in components), ST-08, CS-30, BV-30, CS-70 (buttons), CS-71 (forms), CS-74, AX-04, AX-05, AX-06, OM-03, VS-70 (actions, forms), regression S1-S3, MT-01, MT-03. 
### S6 — Navigation and data display (R8)
After S6 (split by component). Core: CS-72, ST-08, AX-04, AX-06, VS-70, regression, MT-01.
### S7 — Feedback (R8)
After S7. Core: CS-73, CS-41 (stacking with real modal, toast, tooltip), AX-05 (spinner), CS-74, VS-70, regression, MT-01, MT-03.
### S8 — Showcase completion and reuse (R9, R10)
After S8. Core: CS-80, VS-80, OM-01, OM-02, RU-01, RU-02, RU-03, NR-01, NR-02, full regression (all `core` of S1-S7), MT-08. Extra: every `extra` case of the plan. Final results go to section 5 and the exit assessment (section 7).

## 5. Verification Results

Not executed yet. Only one check was run while writing this plan, to make sure the numbers in it are real:
| Item | Status | Evidence |
|---|---|---|
| ST-01 (checker on current `build/flare-theme.css`) | PASS (design-time run, 2026-12-16) | exit 0, `ok: true`, 207 colour tokens, 223 scale tokens, no problems; build output has sections 6-10 empty so far, components not yet present |
| Token values quoted in this plan | verified against `tools/tokens/colour.json` on 2026-12-16 | read from the data file; contrast ratios computed with the WCAG formula |

All other rows: NOT RUN. Fill the table per AC after each slice:
| AC | Status | Evidence |
|---|---|---|
| R1 AC1-AC3 | PASS (final run 2026-12-17) | 08-qa-s1/s2 |
| R2 AC1-AC3 | PASS (final run 2026-12-17) | 08-qa-s2 |
| R3 AC1-AC2 | PASS (final run 2026-12-17) | 08-qa-s2, s5 |
| R4 AC1 | PASS (final run 2026-12-17) | 08-qa-s2, s7 |
| R5 AC1-AC3 | PASS (final run 2026-12-17) | 08-qa-s1 |
| R6 AC1-AC3 | PASS (final run 2026-12-17) | 08-qa-s3 |
| R7 AC1-AC3 | PASS (final run 2026-12-17) | 08-qa-s4 |
| R8 AC1-AC2 | PASS (final run 2026-12-17) | 08-qa-s5a, s5b, s6, s7 |
| R9 AC1-AC2 | PASS (final run 2026-12-17) | 08-qa-s8 |
| R10 AC1 | PASS (final run 2026-12-17) | 08-qa-s8 |

## 6. Defects and findings

Defect log (use this format during execution). The first rows are **findings from test design** (document or spec inconsistencies found while preparing the plan), not product defects.
| ID | Severity | Element | Description | Expected vs actual | Status |
|---|---|---|---|---|---|
| DEF-01 | INFO | Spec BR4, design section 3 | Spec and design say 177 semantic colour rows; the data and task 0.1 hold 207 (159 differ light/dark). The plan tests 207 | expected spec text 207, actual 177 | Open, ask the developer to correct the spec text at the next version |
| DEF-02 | INFO | Spec/design "109 core tokens" | 109 palette refs exist but only 108 core variables are emitted (step `1000` maps to several hex values, tools README). The plan expects 108 | expected 109 per design, actual 108 | Open, record as a known limit; developer decides how step `1000` is handled |
| DEF-03 | INFO | Design section 7 | Design names the page colour `tonal_subtle`; the real token is `--gse-semantic-background-container-page-tonalSubtle` | name mismatch | Open, design text fix |
| DEF-04 | MINOR (spec gap) | R3 AC2 | "Focus colour token": `colour.json` has no token whose name contains focus/outline/ring, so the colour the outline must use is not defined. CS-31 and AX-03 cannot be exact until identified (candidates: `border-container-edges-*` or a feedback/interactive token) | expected a named token, actual none | Open, needed before S2 |
| DEF-05 | MINOR (spec gap) | R5 / BR8, `SetColourMode` | Behaviour for invalid mode values, for `flare-mode="light"` inside a dark parent and for persistence after reload is not defined. Likely: light-in-dark not supported by the CSS (selector is `[flare-mode="dark"]` only) | expected a rule | Open, CS-10, CS-11 record actual |
| DEF-06 | INFO | BR12 vs BR1 | Some Spark-published pairs are below 4.5:1: lowEmphasis on `tonalMedium` light 4.43, on `tonalHigh` light 3.85 and dark 4.29; midEmphasis on `tonalHigh` dark 3.65. BR1 (exact values) wins; the developer is told, nothing is hidden | | Open, developer accepts or raises with the PO |
| DEF-07 | INFO | Spec Q4 / BR9 | Mobile margin 24px (BR9) vs 16px (Spark conflict). Tests use 24px | | Closed: developer chose 24px on 2026-12-17 |
| DEF-08 | INFO | `check-css.js` | Dark value check only for tokens whose dark value differs from light, and section 3/4 may contain hex (only sections 1, 5-9 are checked for literals); a wrong dark value of a mode-equal token would only be caught by CS-02/CS-06. Not a defect of the product | | Open, covered by computed tests |
Severity scale: BLOCKER, MAJOR, MINOR, INFO. New rows during execution: DEF-09 onward.

## 7. Exit Assessment

**Status: NOT READY (nothing executed; this is the test design only).**
- Test design is complete for all ten requirements and fourteen business rules; every AC and BR maps to at least one test (section 2), plus negative, boundary, accessibility, dark-mode, no-regression and reuse cases. Role and IDOR families do not apply (no roles, no data).
- Only L1 can run today (ST-01 PASS). Everything else is "after S1" or later because no module is published.
- Blocking or limiting open items: Q1 (PO, spec approval is incomplete), Q3 (S4), Q4 (S3), Q5 (S2), DEF-04 focus colour token (S2), design must state breakpoint-specific differences (S3).
- Honest limits of the plan: colour, type and spacing can be checked exactly against the data; **shadows, disabled colours, letter-spacing and motion are derived** and are only checked for consistency with the derived register, not against Spark; "looks like Spark" is a human judgement (MT-01); Firefox and Safari are manual; screen-reader behaviour is manual.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| — | none new (the theme modules do not exist in the model yet; naming `Flare_TH`, `Flare_LIB` follows the existing `_Th`/`_Lib` suffix families, to be checked against TC-MOD-02 when built) | | | none new |
