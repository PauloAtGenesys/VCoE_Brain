# FLR-001 Slice S1 (colour tokens, dark mode) — Code Review

Review 1, 2026-12-16, light review (fast-flow), before `oml install`. Reviewer: os-reviewer.
Scope: staged `Flare_LIB`, `Flare_TH`, `FlareShowcase` (new modules, nothing existing changed), against 01-spec.md v0.2 (R1, R5, BR1-BR4, BR8, BR11-BR14), 02-design.md, 04-tasks.md tasks 1.1-1.4, os-standards, team conventions.

**Verdict:** CHANGES REQUESTED

## Summary
Token data, generated CSS and module CSS are consistent and exact: `check-css.js` passes on the build file and on the CSS read back from the staged `Flare_TH` (identical to the build file apart from CRLF), and 207/207 colour tokens match the Spark raw pages (153 matched item by item, 54 chart/atypical items matched by hex presence). No inline style, no secrets, no data exposure. Two findings stop the install: the showcase table shows only 50 of 207 tokens, and the bridge does not flip OutSystems UI variables inside a scoped dark container (BR8). Both are small fixes in generators.

## Findings
| # | Severity | Area | Module / Element | Finding (evidence) | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | Correctness / spec conformance (task 1.4 "every colour row visible") | FlareShowcase → Colours → aggregate `GetTokens` | The aggregate has Max Records = 50 (`oml tree`: ParsedExpression `50` on `GetTokens`; `oml describe`: `max 50`), the static entity has 207 records and the table has no pagination. Only the first 50 tokens (Order 1-50) are shown; the chart and most foreground/border tokens never appear. The test plan would fail without anyone noticing which rows are missing. | In `make-showcase-spec.js` set the aggregate Max Records to at least 250 (bounded static entity, 207 rows) or add pagination; regenerate and re-apply. |
| 2 | MAJOR | Correctness / BR8 (scoped dark mode), design R5 | Flare_TH → theme `Flare`, section 6 (`tools/src/bridge.css`) | The bridge is declared only on `:root`, e.g. `--color-primary: var(--gse-semantic-...)`. A `var()` in a custom property is resolved where it is declared, so inside `<div flare-mode="dark">` the `--gse-*` tokens flip but `--color-primary`, `--color-neutral-*`, `--color-error`, `--color-background-body` ... keep the light value inherited from `:root`. The bridge comment ("[flare-mode=dark] flips everything") is only true when the attribute is on `<html>`. OutSystems UI patterns inside a scoped container will stay light, contradicting BR8 ("on any element, inherited by children") and task 1.3 "scoped attribute on a container affects only its children". The showcase does not exercise this (its dark swatches use `--gse-*` directly), so QA could miss it. | Change the bridge selector to `:root, [flare-mode] { ... }` (or `:root, [flare-mode="dark"]`) so the mapping is re-resolved on the scoped element; fix the comment; add a QA case: a container with `flare-mode="dark"` containing an element styled by `--color-neutral-0`. |
| 3 | MINOR | Correctness (bridge) | Flare_TH section 6, `--side-menu-size` | `docs/outsystems-ui-variables.md` lists `--side-menu-size` twice: on `:root` (default) and on `.desktop/.tablet .layout-native.aside-visible/-expandable` (264px). The bridge sets it on `:root` only; the more specific selector in OutSystems UI wins on desktop/tablet, so the 280px mapping has no effect there. Same risk applies to any future override of `--header-size` that OutSystems UI redeclares on a component. | Either also declare it under the same OutSystems UI selectors in S3 (task 3.1/3.2) or remove it from the S1 bridge and record it as a known limit. |
| 4 | MINOR | Maintainability / BR14 | `tools/src/bridge.css` | Every mapping that I could verify against value and role is flagged `derived`, except a few that are judgement calls and read as exact: `--font-size-display` (OutSystems "display" 36 to Spark heading/xl 36), `--border-size-m` (a border width taken from the focus-outline token), `--header-color`, `--border-radius-circle`. Values are equal (36px, 2px, 100%), so BR1 holds, but the source of the choice is not stated. | Add `derived: ...` comments to these four lines so the derived register is complete (BR14 says nothing derived may look exact). |
| 5 | MINOR | Maintainability | FlareShowcase → `Colours` style sheet | Class `.flare-row` (grid layout) is generated but no widget uses it (the table rows use `flare-row-cell` and OutSystems `table` styles). Unused CSS in a block. | Remove it from `make-showcase-spec.js`. |
| 6 | MINOR | Maintainability / naming | FlareShowcase → static entity `ColourToken` | Records are `T001`..`T207` and `Label` is also `T001`. Meaningless identifiers/labels make the entity unreadable in Service Studio and the label attribute useless (os-standards §2: records PascalCase and meaningful). Acceptable for generated sandbox data only if documented. | Use the token name as `Label` (the `Name` value, 50 chars limit permitting) or note in the entity description that record ids are positional. |
| 7 | MINOR | Maintainability (TrueChange) | FlareShowcase → UI flow `MainFlow` | New warning `NoErrorHandlingInFlow` (before: only `ImplicitSelfUserProvider`). DoD asks for warnings to be justified. | Add an exception handler or set a global exception handler in Studio, or record the justification (sandbox) in `06-implementation.md`. |
| 8 | MINOR | API design | Flare_LIB → `SetColourMode` | Both inputs (`Mode`, `TargetId`) are mandatory, so every caller must pass `TargetId = ""` (as the showcase does). Design 02 states the signature as `SetColourMode(Mode)`; implementation adds `TargetId` and `Applied` (consistent with task 1.3 "scoped"). | Make `TargetId` optional (non-mandatory) and update the design signature. |
| 9 | INFO | Security / access | FlareShowcase → screen `Colours` | Screen roles = `Registered` (not Anonymous), entity `ColourToken` not public, no site property, no secrets, no server action, no logging. The screen holds only public design data. Acceptable for a Dev-only sandbox. Nothing technically prevents the module from being deployed; "never deployed" exists only as a text description. | Add the module to the "do not tag" list in the deployment-prep notes for the project, and keep the description. |
| 10 | INFO | Spec / design alignment | Flare_TH | Design says `Flare_TH -> Flare_LIB -> OutSystemsUI`; the staged `Flare_TH` references neither (OutSystemsUI dependency deferred to S3 per task 0.5). Section 5 (223 scale tokens) and the whole bridge, including typography/spacing/radius mappings, ship in S1 although tasks 1.1/1.2 name sections 2-4 and 6. This is needed (bridge refers to scale tokens) and changes nothing outside the new modules. In dark mode, the showcase "Light" column also shows dark values because the CSS has no `[flare-mode="light"]` scope (DEF-05). | Note in the spec that S1 delivers section 5; decide on DEF-05 before the showcase column label "Light" is trusted in dark mode. |
| 11 | INFO | UI | Flare_TH section 4 | Dark block does not set `color-scheme: dark`, so native form controls and scrollbars stay light in dark mode (S5 impact). | Consider `color-scheme: dark;` on `[flare-mode="dark"]`. |

## Checked and found correct
1. **Token values (check 1).** `check-css.js` on `build/flare-theme.css`: ok, 207 colour, 223 scale tokens, no problems. Same script on the CSS read from the staged theme (`oml describe Flare_TH.staged.oml Flare --css`): ok. Diff of the two files after removing CR: identical (71,169 characters = oml review). My own independent script resolved every `var(--gse-core-*)` in sections 3/4 to hex and compared with the Spark raw pages (light and dark): 153 exact item matches, 54 (mostly chart tokens, different page layout) matched by presence of both hex values, 0 absent. Spot values: primary default `#2143a2` (both), `tonalMedium` `#ebedf5` / `#131315`, `border.container.edges.default` `#c1c6d4` / `#4f5157`, `foreground.system.success.accent` `#056d4d` / `#09b581`, `highContrast.highEmphasis` `#ffffff` / `#1e1e21`, chart category1 shading `#82b1c2` / `#4793b0`. Dark block redeclares only tokens whose dark value differs, which is correct by inheritance. `!important` appears only in the reduced-motion block, with a justification comment (BR11 met). Hex values appear only in the core and chart sections.
2. **Bridge (check 2).** All 56 mapped variables exist in `docs/outsystems-ui-variables.md`, no duplicates, none invented; all `--color-*` hue scales are left untouched. Judgement mappings are flagged `derived` in the CSS (except the four in finding 4).
3. **SetColourMode (check 3).** Attribute name `flare-mode`, value written only as the literal `dark`; `Mode` compared with `===`, so null, undefined, "Dark" and "" end in removal (light). `TargetId` is only passed to `document.getElementById` (no selector, no HTML, no `eval`, no injection path); a missing element returns `Applied = false` without a throw. Root default is `document.documentElement`. Has a description and a header comment. Caveat: no persistence across reloads (design says the app decides) and, if Reactive re-renders a scoped element, the attribute can be lost.
4. **Showcase (check 4).** No inline style and no extended style on any widget; all widget styling is the Style Classes property with named classes (`flare-showcase`, `flare-sw-NNN` ...), buttons use OutSystems UI classes (`btn`, `btn btn-primary`, `table`). Showcase CSS has only `var(--gse-*)`, no hex, no `!important`. `ColourToken` has 207 records; I compared Token, Light, Dark and SwatchClass of all 207 against `colour.json`: 0 differences; 207 `.flare-sw-NNN` classes. The dark swatch sits inside container `DarkScope` with `flare-mode="dark"` plus class `flare-sw-dark`, so the swatch resolves the dark values by inheritance.
5. **Security (check 5).** See finding 9. Nothing sensitive, no secrets, no server logic, `Registered` role on the only screen.
6. **Naming (check 6).** Modules `Flare_LIB` and `Flare_TH` follow Confirmed TC-MOD-02 (uppercase `_LIB`, `_TH`); `FlareShowcase` is an End-User app name with no suffix, consistent with the baseline. CSS classes use a kebab-case family prefix (`flare-showcase`, `flare-showcase-title`, `flare-sw-001`), in line with Observed TC-CSS-02 (INFO only, matches). Token names follow BR2.
7. **Architecture.** Foundation modules reference nothing upward; `FlareShowcase` references `Flare_LIB` and `Flare_TH` downward; no business entities, no security references (BR13). `oml validate`: 0 errors in all three; warnings: `ImplicitSelfUserProvider` (present in the empty shells too), plus `NoErrorHandlingInFlow` (finding 7).

## What the developer must check in Service Studio at the merge (check 7)
1. **Flare_TH → theme `Flare`: Base Theme = OutSystemsUI** (oml cannot set it; the staged theme has no readable base). This needs a dependency on `OutSystemsUI` in `Flare_TH` (Manage Dependencies, theme only). Without it the bridge variables have nothing to override and `btn`, `table` in the showcase are unstyled.
2. In `Flare_TH` and `FlareShowcase`, set **User Provider** to `Users` (clears `ImplicitSelfUserProvider`; this is a platform setting).
3. In `FlareShowcase`, confirm **Default theme = Flare** (spec sets it) and that the `Colours` screen is the default screen of the module.
4. Confirm the references `Flare_LIB.SetColourMode` and `Flare_TH.Flare` resolve with no "missing dependency" dialog (publish order: `Flare_LIB`, `Flare_TH`, `FlareShowcase`).
5. After the merge: theme style sheet length is 71,169 characters (matches `oml review`); the `Colours` aggregate returns the full set once finding 1 is fixed (207 rows).
6. Do not tag `FlareShowcase` in LifeTime.

## Positive notes
- Generated-and-checked pipeline (data JSON, build, checker, spec generator) makes the module content reproducible and verifiable; module CSS equals generated CSS byte for byte.
- Every derived mapping in the bridge carries its reason inline; the bridge only uses variables read from the real Dev stylesheet.
- SetColourMode JS is minimal, null-safe and free of injection paths.
- Showcase follows the NO inline styling rule and uses tokens for its own styling, so the page tests the theme with its own tokens.

## Questions for the author
1. Is the Max Records of 50 on `GetTokens` an oml default or chosen on purpose? (If default, check other generated aggregates in later slices.)
2. Should a scoped `flare-mode="light"` inside a dark parent be supported (DEF-05)? It changes the selector design in section 3/4, so it is cheaper to decide now.

## Next step
Fix findings 1 and 2 (generators `make-showcase-spec.js` and `bridge.css`), regenerate, re-run `check-css.js` and `oml review`, then request Review 2. Findings 3-8 can be fixed in the same pass or accepted by the developer (record who, when, why).

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | Library and theme suffix `_LIB`, `_TH` | Flare_LIB, Flare_TH | 2/2 | Matches TC-MOD-02 |
| CSS | Kebab-case family prefix per component (`flare-showcase-*`, `flare-sw-*`, `flare-row-*`) | FlareShowcase → Colours | 1 screen | Matches TC-CSS-02 (weak) |
| CSS | Design tokens as `--gse-<tier>-<path>` custom properties; bridge maps OutSystems UI variables to them | Flare_TH → Flare | 1 theme | New (single module, not enough evidence yet) |

---

# Review 2 (2026-12-16, re-review of the rebuilt staged files)

**Verdict:** APPROVED WITH COMMENTS

| # | Status | Evidence |
|---|---|---|
| 1 MAJOR | Closed | Staged `FlareShowcase` aggregate `GetTokens`: `max 500` (`oml describe` and `oml tree`); 207 records fit. |
| 2 MAJOR | Closed | CSS read back from staged `Flare_TH` (71,845 chars): bridge selector is `:root, [flare-mode]`, so the mapping is re-resolved in a scoped container. `check-css.js` passes on the read-back CSS and on `build/flare-theme.css` (207 colour, 223 scale, no problems); the two files are identical apart from CR. |
| 3 MINOR | Closed | `--side-menu-size` is no longer bridged; the note is in the CSS. |
| 4 MINOR | Closed | `derived` comments present on `--header-color`, `--font-size-display`, `--border-radius-circle`, `--border-size-m`. |
| 5 MINOR | Closed | `.flare-row` no longer in the showcase CSS. |
| 6 MINOR | Closed (as documented) | `ColourToken` description states the ids are positional. |
| 7 MINOR | Accepted by the coordinator for a Dev-only sandbox (`NoErrorHandlingInFlow`) | Warning still present (`oml validate`). I agree; record the justification in `06-implementation.md`. Not accepted by the developer yet, so confirm at merge. |
| 8 MINOR | Accepted by the coordinator (mandatory `TargetId`) | I agree for S1. Revisit before other apps call `SetColourMode` (make it optional). |

Note on the scoped selector: `[flare-mode]` also matches `flare-mode="light"`; the bridge then re-resolves to the light tokens, which is harmless and is what makes a later light-in-dark scope (DEF-05) work for the OutSystems UI variables too.
No new findings. Findings 9 to 11 (INFO) and the Service Studio merge checklist from Review 1 still apply (Base Theme OutSystemsUI, User Provider, default theme, do not tag `FlareShowcase`).


---

# Review 3 (S2, light fast-flow review, 2026-12-16)

Scope: staged `Flare_TH.s2.staged.oml` (before: `pub_TH.oml`, published v2) and `FlareShowcase.s2.staged.oml` (before: `pub_SHOW.oml`, published v1). Read through `oml` only (inspect, describe, query, validate, check, review, `describe --css --out`). Spec 01 v0.2.1 (R2, R3, R4, BR1, BR5, BR6, BR7, BR11-BR14), design sections 3 and 8.

**Verdict:** CHANGES REQUESTED (2 MAJOR; both are small and can be accepted by the developer, see findings 1 and 2)

## Summary
Values are exact: the 223 scale tokens and 27 text classes in the module CSS match `scales.json`, and a spot check of 25 values against `B-foundations.md` found no difference. `check-css.js` passes on the read-back CSS (207 colour, 223 scale, 0 problems) and the read-back CSS is identical to `tools/build/flare-theme.css` apart from CR. `oml validate`: Flare_TH 0 errors 0 warnings; FlareShowcase 0 errors, 2 warnings (same accepted `NoErrorHandlingInFlow` class as S1). Two gaps: the text classes have no generic font fallback (R2 negative scenario) and the font licence is not recorded anywhere (design section 8, ADR-03, task 2.1).

## Evidence of what was verified
| Check | Result |
|---|---|
| 223 scale tokens (112 typography + 111 other) in CSS section 5 vs `scales.json` | 223/223 equal (script), none missing |
| 27 `.flare-text-*` classes vs `textStyles` (family, weight, size, line-height, underline on 3 link styles, uppercase on overline) | 27/27 equal |
| Spot check vs `B-foundations.md` (20+ values) | heading xl 36/44, lg 24/32, md 18/27, sm 16/24, xs 14/24, overline 600 12/16 uppercase, subheading 14/20, body lg/md/sm 16/24, 14/20, 12/18, code 12/16; spacing xl 24/32, lg 16/24, md 12/16, sm 8/12, xs 4/8, 2xs 2/2; size 48/40/32/98/16/24/20; radius 4/8/16/100%/2/4/8/20; border 1/1/2; focus offset 1px; grid 12/24/16, mobile 4/24/12; appBar 64, sideNav 280/580. All equal |
| R4 / BR7 elevation | 0, 1, 100, 200, 300, 400, 401, 500, 600, 700, 800 present and exact (11 tokens; level 11 is the native OS alert and has no token) |
| BR5 fonts | Urbanist 400/600/700, Noto Sans 400/600/700, Noto Sans Mono 400, `font-display: swap`, urls `/Flare_TH/<file>.woff2` |
| Resources (`oml query`) | 7 resources, all `DeployAction = CopyToApplicationDir`, `Public = false`, no target directory; sizes 228,220 / 241,312 / 237,804 / 167,036 / 20,144 / 20,360 / 20,304 bytes (total 935,180) |
| Undefined `var()` references in the CSS | none |
| Literal colours in sections 5, 6, 7 | none; `!important` x2, both in the `prefers-reduced-motion` rule with a justification (WCAG 2.3.3), accepted |
| Base Theme of theme `Flare` in staged `Flare_TH` | `OutSystemsUI` (kept from the published version) |
| Showcase static entities | `TextStyle` 27 records and `ScaleToken` 111 records equal to `scales.json` (family, weight, size, line height, class name; group, token, value). No inline style or `CustomStyle` on any widget in `Typography` and `Foundations`; styles are classes from screen style sheets, using `var(--gse-...)` only; no literal colours |
| `oml review` / `oml check --diff` | Flare_TH: 7 added (resources), 1 changed (theme style sheet +3,462 chars), 0 risks, 0 new findings. FlareShowcase: 4 added, 2 risks and 2 new `anonymous-screen-server` findings (see finding 9) |

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | Spec conformance (R2 negative scenario, BR5) | Flare_TH → Flare, section 5 `.flare-text-*` (27 classes) | The text classes set `font-family: var(--gse-semantic-<style>-fontFamily)`, whose value is only `Urbanist`, `'Noto Sans'` or `'Noto Sans Mono'`. There is no generic family. If a font file does not load (blocked, 404, wrong MIME type), the browser falls back to its default **serif**, not "a system sans-serif" as R2 requires. `base.css` (body, headings, code) does add `system-ui, sans-serif` / `ui-monospace, monospace`; the classes do not. | In `build-css.js`, append the fallback in the generated class rule (`, system-ui, sans-serif`; `, ui-monospace, monospace` for `code-sm-regular`) and keep the token values exact (BR1). Regenerate, re-run `check-css.js`, re-apply the theme style sheet. |
| 2 | MAJOR | Legal / design commitment | Flare_TH (module description, resources), ADR-03, 06-implementation | Design section 3/8 and ADR-03 ("licence ... recorded before publishing") and task 2.1 require the font source and licence to be recorded. Nothing is recorded: module description has no font note, the 7 resources have no Description, and no file in the feature or ADR names the licence or the source (`fonts.gstatic.com`, Google Fonts). The reviewer cannot confirm the licence from the model. Urbanist and Noto Sans / Noto Sans Mono are normally published under the SIL Open Font License 1.1 (expectation, not verified here). The OFL allows self-hosting and embedding but asks that the licence text and copyright notice travel with the files. | Developer confirms the licence of the three families (OFL 1.1 expected). Record source, licence and date in ADR-03 and `06-implementation.md`, keep the licence texts next to the font files in `tools/assets/fonts/`, and add a one-line note to the Flare_TH module description in the next apply (S3). Resource descriptions are optional. The developer may accept this as MAJOR only after confirming the licence (record who, when). |
| 3 | MINOR | Bridge / side effects (DEF-09 fix) | Flare_TH → `--color-neutral-0` | Mapping `neutral-0` to `foreground-interactive-primary-default` (#ffffff in both modes) is sound for the defect: OutSystems UI uses `neutral-0` as button text colour, so text on primary buttons stays white (contrast with #2143a2 is high). It is not neutral in dark mode: `neutral-0` is also the surface colour of OutSystems UI widgets, which now stay **white in dark**. From the read-back OutSystems UI sheet (`background-color: var(--color-neutral-0)`, ~45 rules): textarea (`.form-control[data-textarea]`), dropdown display, popover (`[data-popover] > .popover-bottom`), notification, login form, side menu content (`.app-menu-content`), submenu items, split-screen wrapper, calendar help dialog and date-picker parts, choices input, carousel navigation, and the `.background-neutral-0` / `.background-primary-lightest` / `.background-secondary-lightest` helpers. Text on them uses the dark-flipping neutral scale (light grey in dark), so light-on-white is likely on those widgets (inferred from the variables, not seen rendered). Light mode is unchanged (value equals the previous page colour #ffffff). | Accept as a documented limitation until component slices S5-S7 (the comment already says so), but record it in `06-implementation.md` and the S2 QA exit notes: dark mode is not usable for real apps yet. QA must re-run CS-13 / AX-02 after publish and look at the dark Typography and Foundations screens. Do not remove the fix: restoring the old mapping brings back DEF-09. |
| 4 | MINOR | Performance | Flare_TH resources | Fonts total 935,180 bytes (about 0.94 MB, not 1.1 MB). The three Noto Sans files are 228-241 KB each and Noto Sans Mono 167 KB, which suggests full-glyph files, not a Latin subset; Urbanist is 20 KB each. `font-display: swap` is set (good) and `@font-face` files load only when a weight is used. All 7 weights are used by the 27 styles (400/600/700 for body, 600/700 for headings, 400 for subheading/code), so none can be dropped. | Subset Noto Sans and Noto Sans Mono to Latin and Latin-Extended (typically 30-60 KB each, about 0.7 MB saved) before the first real app adopts the theme. Not required for the sandbox. Check the woff2 MIME type is served in Dev (open `/Flare_TH/Urbanist-400.woff2` after publish). |
| 5 | MINOR | UI (showcase) | FlareShowcase → Foundations, `Visual` container | The 25 `elevation` and `layout` rows have an empty `VisualClass`, so the container gets only `flare-bar ` (full-width 12px bar). Every elevation and layout row shows an identical full-width bar, which looks like data but means nothing. | Do not render the visual for those groups (`If` on `VisualClass <> ""`) or add a neutral class. |
| 6 | MINOR | Maintainability | FlareShowcase → Colours, Typography, Foundations style sheets | `.flare-showcase`, `.flare-showcase-title`, `.flare-showcase-bar` and `.flare-row-cell` are repeated in every screen style sheet (3 copies). A change must be made three times. | Move the shared rules to one place (a web block wrapping the page, or one screen's sheet plus a note). Cosmetic, sandbox only; can wait for S3. |
| 7 | INFO | Accessibility / design | Flare_TH → base.css headings | H1 = heading/md/bold (18px), H2 = 16px, H3 to H6 = 14px, as in Spark's application rule (B §2.3: "H1 = heading/md/bold"). Spark's own table (§2.2) labels heading/md as "3rd level, h3", so the study already records a conflict. H3 to H6 are visually identical (derived, commented). Apps ported from OutSystems UI will see much smaller headings. | Keep (BR1). Mention in the S2 notes so app teams are not surprised. |
| 8 | INFO | Spec | R4 | R4 says "12 elevation levels"; Spark lists 11 z-index tokens (level 11 is the native OS alert) and named shadows are not published (BR14 gap). The CSS follows the published values. | Fix the wording of R4 at the next spec revision. |
| 9 | INFO | Security | FlareShowcase → Typography, Foundations | `anonymous-screen-server` (high) x2: both screens allow Anonymous and read static entities. The developer approved anonymous access for this Dev-only sandbox, and the data are public design values (no personal, business or secret data). Accepted by the developer (per the request); confirm the approval is written in `00-feature.md`. | None. The module stays Dev-only and is not tagged for deploy. |

## Bridge fixes (point 4 of the request)
- **DEF-10 (focus colour = link colour)**: sound. Light: link-default #2143a2 equals the old value, so no change in light. Dark: #829ce5 on page #2a2a2e is well above 3:1 (about 5:1; old value #2143a2 was 1.63:1). Applied consistently to `--color-focus-outer` and to the global `:focus-visible` outline; 2px width and 1px offset are Spark values. `--color-focus-inner` = page colour is unchanged.
- **DEF-09 (`neutral-0` kept white)**: sound for button text, with the dark-mode surface trade-off in finding 3.
- **Risk for already published v2**: none in light mode (both values unchanged). Dark mode, which is opt-in through `flare-mode="dark"`, changes as described. Only the sandbox `FlareShowcase` uses the theme so far (S1 review). Section 6 bridge keeps the selector `:root, [flare-mode]`.

## Positive notes
- Generated, checked pipeline: the module CSS equals the generated CSS, every derived value carries its reason, and `check-css.js` now guards 223 scale tokens.
- Static entities are generated from the same `scales.json` as the CSS, so showcase and theme cannot drift; the showcase uses its own tokens and no inline style.
- Base styles use tokens only (no literal colour), the reduced-motion rule is justified, and `font-display: swap` is set.
- The staged theme keeps Base Theme OutSystemsUI and the S1 content unchanged except for the two intended bridge lines.

## Questions for the author
1. Is the licence of Urbanist, Noto Sans and Noto Sans Mono confirmed as OFL 1.1 by the developer (finding 2)?
2. Do you accept recording the licence in ADR-03 and `06-implementation.md` now and in the module description at S3, or do you prefer to re-apply the theme once more with the note and the fallback fix together (findings 1 and 2)?

## What the developer must check in Service Studio at merge
1. Flare_TH: theme `Flare` Base Theme is **OutSystemsUI** (it must not be blank or changed); default theme of the module is `Flare`; style sheet is 75,307 characters (the S1 content plus S2 sections 1, 5, 7); TrueChange 0 errors.
2. Flare_TH: exactly 7 resources (3 Urbanist, 3 NotoSans, 1 NotoSansMono, `.woff2`), each **Deploy Action = the "deploy to application directory" option** (`CopyToApplicationDir`), no target directory, not public; sizes as in the table above.
3. FlareShowcase: new static entities `TextStyle` (27) and `ScaleToken` (111), screens `Typography` and `Foundations` with roles Anonymous and Registered (approved for this sandbox), module still Dev-only (do not tag it).
4. Dependencies dialog: Flare_TH and FlareShowcase produce no "missing dependencies" popup; do not refresh `Users` or OutSystems UI versions in the same publish.
5. After "published": open `/Flare_TH/Urbanist-400.woff2` (expect 200) and the Typography screen in light and dark before QA S2 starts.

## Next step
Fix finding 1 in `build-css.js` and record the licence (finding 2), regenerate and re-run `check-css.js`, or have the developer accept findings 1 and 2 explicitly (who, when, why) before `oml install`. Findings 3 to 6 can follow in S3. Request Review 4 only if the theme is re-applied.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Resources | Font files as module resources named `<Family>-<weight>.woff2`, deploy action CopyToApplicationDir, referenced from the theme CSS as `/<Module>/<file>` | Flare_TH → NotoSans-400.woff2, Urbanist-700.woff2 | 7/7 in one module | New (single module, weak) |
| Showcase data | Generated static entities (`ColourToken`, `TextStyle`, `ScaleToken`) with positional ids and a description naming the source JSON | FlareShowcase | 3/3 in one module | New (single module, weak) |
| CSS | Kebab-case family prefix `flare-*` for theme classes (`flare-text-<style>`, `flare-bar-NNN`, `flare-showcase-*`) | Flare_TH, FlareShowcase | 3 families | Matches TC-CSS-02 (weak) |


---

# Review 4 (S2 re-check after Review 3, 2026-12-16)

Scope: staged `Flare_TH.s2.staged.oml` (baseline `pub_TH.oml`) and `FlareShowcase.s2.staged.oml` (baseline `pub_SHOW.oml`). Read through `oml` only.

**Verdict:** APPROVED WITH COMMENTS

| # | Status | Evidence |
|---|---|---|
| F1 MAJOR | Closed | Module CSS read back from the staged theme (75,930 chars) is identical to `tools/build/flare-theme.css` apart from CR. All 27 `.flare-text-*` rules carry a generic family: 26 with `system-ui, sans-serif`, `code-sm-regular` with `ui-monospace, monospace`; 0 rules without. Token values in section 5 are untouched (`--gse-semantic-*-fontFamily: Urbanist` and so on). `check-css.js` on the read-back CSS and on the build file: ok, 207 colour, 223 scale, 0 problems. |
| F2 MAJOR | Closed (one wording comment) | ADR-03 "Font source and licence" records source, conversion and OFL 1.1 confirmed by the developer (Paulo) on 2026-12-16; `06-implementation.md` records the same. The staged module description names the source and the licence. Comment: the description still reads "licence SIL Open Font License 1.1 expected, to be confirmed by the developer", so it does not yet state the confirmation. Update the wording at the next apply (S3). The OFL text and copyright notices still have to be placed next to the fonts in `tools/assets/fonts/` before a real app adopts the theme (already noted in ADR-03). |
| F5 MINOR | Closed | `Foundations` row visual: the class expression is `If(VisualClass = "", "", If(Group = "radius" or "border", "flare-box ", "flare-bar ") + VisualClass)`, so the 25 elevation and layout rows no longer get the full-width bar. No inline style or extended style on any widget. |
| F3 MINOR | Deferred to S5-S7 (knowingly) | Dark-mode limit of `--color-neutral-0` stays documented. QA must still record it in the S2 exit notes and re-run CS-13 / AX-02 after publish. |
| F4 MINOR | Deferred (follow-up before real adoption) | Fonts remain 935,180 bytes; Noto Sans and Noto Sans Mono subsetting stays open. |
| F6 MINOR | Deferred (minor, sandbox only) | Repeated showcase style rules in three screen sheets. |

Other checks: `oml validate` Flare_TH 0 errors 0 warnings; FlareShowcase 0 errors, 2 warnings (same as Review 3). `oml review` / `oml check --diff` against the baselines: Flare_TH 7 resources added, 1 theme style sheet changed (71,845 to 75,930), 0 risks, 0 new findings; FlareShowcase 4 added (2 static entities, 2 screens), 2 `anonymous-screen-server` findings (the Dev-only sandbox access the developer approved, see Review 3 finding 9). Base Theme of `Flare` is still `OutSystemsUI`. No new findings, no BLOCKER or MAJOR open.

The Review 3 "what the developer must check at merge" list still applies, except that the theme style sheet is now **75,930** characters (not 75,307).

## Observed conventions
none new


---

# Review 5 (S3 layout shell, round A, 2026-12-17)

Scope: staged `Flare_LIB.s3.staged.oml` (baseline `pub_LIB1.oml`, 3 public blocks) and `Flare_TH.s3a.staged.oml` (baseline `pub_TH3.oml`, theme CSS section 8 Layout). Round B (layouts `LayoutApp`/`LayoutBlank`, showcase screen) is out of this review. Read through `oml` only; nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
Round A matches R6, BR9 (Q4: 24px mobile margin), BR11 to BR13 and the touch list (two modules, only the three blocks and the theme style sheet changed). All 36 tokens used by the layout CSS exist in the build, there is no literal colour, no inline style, no new `!important`, and every derived value is commented. No BLOCKER or MAJOR. Two items to settle before round B or the publish (findings 1 and 2).

## Checks
- `oml validate`: Flare_LIB 0 errors 0 warnings; Flare_TH 0 errors 0 warnings.
- `oml check --diff` against both baselines: 0 introduced, 0 fixed. `oml review`: LIB 3 blocks added, all public, 0 risks; TH 1 style sheet changed (75,930 to 81,842 chars), 0 risks. Base Theme still `OutSystemsUI`, default theme `Flare`, 7 resources unchanged.
- `tools/check-css.js` on `build/flare-theme.css` and on the CSS read back from the staged theme: ok, 207 colour, 223 scale, 0 problems. Read-back CSS equals the build file (CR aside).
- Values: grid desktop 12 columns / 24 margin / 16 gutter; mobile (max-width 743px, Spark Extra-small) 4 columns / 12 gutter / 24 margin; app bar 64; side nav 280, 580 with `IsWide`; `elevation-3GlobalNavigation` (200) for app bar. All come from the layout tokens in the build (lines 717 to 730). Collapsed side nav renders nothing (`OpenWrapper` visible = `IsOpen`), state is an input, theme/lib store nothing.
- Contrast of the shell pairs (computed from the palette): text on active (`#2a2a2e` on `#d5def7`) about 10:1; white on dark active (`#485675`) about 7.7:1. Hover pairs are lighter than active in light and similar in dark; fine for AA. Divider borders are decorative.
- Accessibility: `header` element for the bar, `nav` with `aria-label` (input `Label`, default "Main navigation"), `ul`/`li`, `aria-current="page"` when active, focus ring comes from the global `:focus-visible` rule in `base.css`. Item height 40px (target size above 24px).
- Blocks: all 3 public, with descriptions on blocks and on every input, event and the module; no business or security reference (BR13), no entity, no server call, no new reference (no upward dependency).
- Module description now states OFL 1.1 confirmed by the developer on 2026-12-16 (Review 4 F2 comment closed).

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Spec / BR14 | `docs/derived-values.md` | The derived register has no S3 entries. `layout.css` carries 8 derived values (app bar surface, app bar border, side nav surface, side nav border, main vertical padding, mobile column-span collapse for narrow and wide spans, mobile overlay side nav). The register also still says "the page colour is used (app bar comes with S3)" while the bar uses `background/container/elevated/default`. BR14 requires them in the register. | Regenerate or extend the register before the S3 publish, correct the app bar line, and list them for the developer's review. |
| 2 | MINOR | Accessibility | `SideNavItem` → `ItemLink` | A `Link` with an `OnClick` action and no URL: whether the rendered `<a>` is keyboard focusable and activates with Enter in Reactive Web cannot be proven from the model. Same for `<li>` inside `<ul>`: if the Reactive runtime wraps each block instance in an element, the list becomes `ul > wrapper > li` (invalid list semantics). Not verified, so not a defect yet. | In QA after round B publish: DOM check of the nav (list semantics, Tab and Enter on an item, focus ring visible). If it fails, make `SideNavItem` render a `div`/`a` without `li` and drop the `ul`, or give the app a role/href input. |
| 3 | MINOR | UI/UX | Mobile side nav (`layout.css`, media 743px) | On mobile the open nav overlays the content (`position: fixed`, z-index 200) with no shroud, no close control and no Escape handling. It is marked derived, and the app owns `IsOpen`, so closing is possible, but the pattern is not self-contained. | Document the contract in the `SideNav` description (the app must give a close/toggle control in `AppBar` Start), or add a shroud class (`elevation-4Shroud`) in round B. |
| 4 | INFO | UI | `layout.css` | Between 744px and 1159px the desktop grid (12 columns, 24px margin) and the 280px side nav apply; Spark publishes grid values only for desktop, mobile and dashboard. At 744px the content area is about 460px wide. Acceptable (not in R6), mention in the S3 notes. `height: calc(100vh - 64px)` ignores the dynamic mobile viewport (`dvh`). | Note in `06-implementation.md`; revisit if QA sees clipping on a phone. |
| 5 | INFO | Maintainability | `SideNavItem` | `aria-current` is set to `""` when inactive; an empty value is treated as false by assistive technology, but some runtimes render an empty attribute. Harmless. | None, or use a conditional attribute if round B shows the attribute rendered empty. |

## Positive notes
- Tokens only, no hex, no `var()` that is missing; one comment per derived value with its reason.
- Collapse is a pure input; the content-safe area widens because the nav is not rendered (flex layout, `min-width: 0` on main).
- Blocks are small, Foundation-only, with placeholders for menu content (the theme owns no menu data).
- Q4 decision is applied exactly (mobile margin 24px) and mirrored in the comment.

## Questions for the author
1. Does the Reactive runtime add a wrapper around block instances (affects the `ul > li` structure in finding 2)? Please confirm in the first DOM check of round B.
2. Should the mobile nav get a shroud in round B (finding 3), or is the app expected to supply its own close control?

## What the developer must check in Service Studio at merge (round A)
1. Flare_LIB: three blocks `AppBar`, `SideNav`, `SideNavItem`, all public; TrueChange 0 errors; no new reference added.
2. Flare_TH: theme `Flare` Base Theme still **OutSystemsUI**; style sheet is **81,842** characters; 7 resources untouched; no "missing dependencies" popup.
3. Do not refresh `Users` or OutSystems UI versions in the same publish.

## Next step
`oml install` is allowed for round A (no BLOCKER or MAJOR open). Finding 1 should be closed before the S3 publish is declared done; findings 2 and 3 go to round B and QA. Request Review 6 for round B (layouts and showcase screen).

## Observed conventions
none new


---

# Review 6 (S3 layout shell, round B, 2026-12-17)

Scope: staged `Flare_TH.s3b.staged.oml` against `pub_TH4.oml` (Flare_TH v4, round A published). Spec `spec-flare-th-s3.json`. Showcase screen Shell (round C) is out of scope. Read through `oml` only; nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The staged module adds exactly what the touch list says: flow `Layouts`, two public blocks `LayoutApp` and `LayoutBlank`, and one reference to Flare_LIB (AppBar, SideNav). The wiring matches design section 7 and the spec JSON. No BLOCKER or MAJOR. Two small comments for round C / QA.

## Checks
- `oml validate`: 0 errors, 0 warnings. `oml check --diff` vs `pub_TH4.oml`: 0 introduced, 0 fixed. `oml review`: 3 changes (2 blocks added, 1 reference added), 0 risks, 0 new findings. Style sheet unchanged by this round (82,536 chars in this file's report, no change entry).
- LayoutApp: inputs `AppName` (Text, ""), `MenuOpen` (Boolean, True), `MenuWide` (Boolean, False), all described. `Shell` (`flare-layout-app`) contains `TopBar` (AppBar, Title = AppName, placeholders `AppBarStart` into Start and `AppBarActions` into Actions) and `Body` (`flare-layout-body`) with `SideMenu` (SideNav, IsOpen = MenuOpen, IsWide = MenuWide, placeholder `SideNavItems` into Items) and `<main class="flare-layout-main">` holding `MainContent`. State comes in as inputs; no variable, entity, action or menu data in the theme (design section 7, BR13).
- LayoutBlank: `Shell` (`flare-layout-blank`) with `<main>` and `MainContent` only.
- Classes `flare-layout-app`, `-body`, `-main`, `-blank` each exist once in the staged theme CSS (page colour `background/container/page/tonalSubtle`, flex column, `min-height: 100vh`; main uses `container/lg/padding` tokens, resolves to 24px). No inline style, no literal colour. Class on the `Container` widgets is a style class expression, not inline CSS.
- Both blocks public, with block and input descriptions; flow `Layouts` is the OutSystems layout location.
- Canvas: references are System, OutSystemsUI, Users (pre-existing) and Flare_LIB (new). Flare_TH -> Flare_LIB, Foundation to Foundation. Flare_LIB references nothing from Flare_TH (checked in round A), so no cycle. No business or security reference.
- Derived register `docs/derived-values.md` now has an S3 section; Review 5 finding 1 is closed (the stale app bar line at line 41 still says "page colour is used" but points to layout.css, acceptable).

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Spec R6 / UI | `LayoutApp` → `Main` | `<main>` has only vertical padding; the 12-column grid and 24px side margin come from `.flare-grid`, which the page must add itself (inside `MainContent`). A screen that forgets it gets full-bleed content. Not wrong (design allows it), but not stated in the block description. | Add one sentence to the `LayoutApp` description: "Wrap the page content in `flare-grid` for the 12-column grid and margins." Or document it in the showcase screen Shell (round C). |
| 2 | INFO | Accessibility | `LayoutApp` | `main` is a landmark, `header` and `nav` come from the blocks: good. Carry-overs from Review 5 (finding 2 DOM check of `ul`/`li` and keyboard on items, finding 3 mobile nav close control) are still open and now testable once this is published. | QA after round C publish, as agreed. |
| 3 | INFO | Maintainability | `SideMenu` → `Label` | The `Label` argument is created with no value, so the default "Main navigation" applies. Fine, but the layout offers no way to give a different nav label. | Optional input `NavLabel` later if a second language or nav is needed. |

## Positive notes
- Pure composition: no logic, no data, collapse state owned by the app, placeholders exactly as agreed in the brief.
- Descriptions explain the contract (what the app passes, which placeholders to fill).
- Validate, check and review all clean; the change set equals the spec.

## Questions for the author
1. Should `LayoutApp` wrap `MainContent` in `flare-grid` itself? Currently each page does it (finding 1). I read the design as page-level, so no change requested.

## What the developer must check in Service Studio at merge (round B)
1. Flare_TH: two new public blocks under flow `Layouts`; reference to Flare_LIB limited to AppBar and SideNav; TrueChange 0 errors.
2. Theme `Flare` Base Theme still **OutSystemsUI**; the style sheet is unchanged versus v4; 7 resources untouched.
3. Flare_LIB v2 must be the published version the reference resolves to (it is, round A). No "missing dependencies" popup. Do not refresh Users or OutSystems UI in the same publish.

## Next step
`oml install` is allowed for round B (no BLOCKER or MAJOR open). After the developer publishes, build round C (showcase screen Shell with LayoutApp), then run the Review 5 findings 2 and 3 checks in QA.

## Observed conventions
none new


---

# Review 7 (S3 layout shell, round C, showcase screen Shell, 2026-12-17)

Scope: staged `FlareShowcase.s3.staged.oml` against `pub_SHOW2.oml` (FlareShowcase v2). Flare_LIB v2 and Flare_TH v5 are published. Read through `oml` only; nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The change set equals the spec: one new screen `Shell`, references to `LayoutApp` (Flare_TH) and `SideNavItem`, `AppBar`, `SideNav` (Flare_LIB). No BLOCKER, no MAJOR. The only risk reported is the accepted anonymous access on `Shell`.

## Checks
- `oml validate`: 0 errors, 2 warnings (same 2 as `pub_SHOW2.oml`). `oml check --diff`: 0 introduced, 0 fixed, 3 unchanged (the 3 existing anonymous-screen findings on Colours, Foundations, Typography). `oml review`: 1 screen added, 2 references changed, 1 risk (rule 7, `Shell` allows Anonymous), 0 new findings.
- Screen uses `LayoutApp` with `AppName` = "Flare Showcase", `MenuOpen`, `MenuWide`, and fills all 4 placeholders: `AppBarStart` (menu button), `AppBarActions` (two-levels button), `SideNavItems` (3 `SideNavItem`), `MainContent`.
- Menu state is screen locals with the agreed defaults: `MenuOpen` = True, `MenuWide` = False (plus `Active` = "Colours"). Toggle actions only flip the locals. No server call, aggregate, entity or session use; so the anonymous screen exposes no endpoint.
- No inline style or CustomStyle on any widget (only style classes). Screen style sheet (696 chars) has 3 classes using only `var(--gse-semantic-...)` tokens, no literal colour, no `!important`.
- No business reference; the new references are Flare_TH and Flare_LIB (Foundation), no cycle, all used.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO (accepted) | Security | `FlareShowcase` → `MainFlow/Shell` | Screen allows Anonymous. Accepted by the developer for this Dev-only sandbox (consistent with the 3 existing showcase screens); the screen calls no server logic. | None. Re-open if the showcase is ever deployed beyond Dev. |
| 2 | INFO | UX | `Shell` nav items | The 3 menu items only change the local `Active` state; they do not navigate to the Colours, Typography or Foundations screens. Fine for a layout demo. | Optional: link them to the real screens later. |
| 3 | INFO | QA carry-over | `LayoutApp` / `SideNavItem` | Review 5 findings 2 and 3 (DOM check of `ul`/`li`, Tab/Enter on items, mobile nav close control) are testable once this screen is published. The menu button now supplies the close control on mobile. | QA after publish. |

## Positive notes
- Pure demo of the contract: state as screen locals, placeholders filled, `flare-grid` used inside `MainContent` (closes Review 6 finding 1 for the page level).
- Tokens only; the 696-char style sheet is minimal.

## What the developer must check in Service Studio at merge
1. FlareShowcase: new screen `Shell` only; references to Flare_TH (LayoutApp) and Flare_LIB (AppBar, SideNav, SideNavItem) resolve to v5 and v2; TrueChange 0 errors.
2. No "missing dependencies" popup; do not refresh Users or OutSystems UI versions in the same publish.

## Next step
`oml install` is allowed (no BLOCKER or MAJOR open). After the developer publishes, QA runs the Review 5 findings 2 and 3 checks.

## Observed conventions
none new


---

# Review 8 (S3 QA fix round, 2026-12-17)

Scope: staged `Flare_LIB.s3d.staged.oml` (baseline `pub_LIB3.oml`, Flare_LIB v2) and `Flare_TH.s3d.staged.oml` (baseline `pub_TH7.oml`, Flare_TH v6). Spec `tools/spec-flare-lib-s3-fix.json`. Read through `oml` only; nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
Both QA defects are fixed by the smallest possible change: 2 blocks changed in Flare_LIB, 1 style sheet changed in Flare_TH (+536 characters, two rules). Nothing outside the touch list. No BLOCKER or MAJOR. One MINOR to confirm in the QA re-run (possible doubled spacing between entries).

## Checks
- `oml validate`: LIB 0 errors 0 warnings; TH 0 errors 0 warnings. `oml check --diff`: both 0 introduced, 0 fixed. `oml review`: LIB 2 changed blocks (SideNav, SideNavItem), 0 risks; TH 1 style sheet changed (81,842 to 82,378), 0 risks, 0 new findings.
- Staged CSS (read back with `oml describe --css`) equals `tools/build/flare-theme.css` exactly (CR aside), so the v4/v5 corruption is not present. `check-css.js` on the build and on the read-back: ok, 207 colour, 223 scale, 0 problems. Diff against v6 is exactly the two rules below.
- Structure: `SideNav` list is `div.flare-sidenav-list role="list"` with the `Items` placeholder; `SideNavItem` root is `div role="listitem"` containing the `Link` (class expression, `aria-current` = "page" when active, `OnClick` = Select). The block layer between list and item is generic wrappers (`OSBlockWidget`), which the accessibility tree ignores, so list/listitem semantics hold. No `ul/li` left, so the invalid HTML is gone.
- Colour fix: `.flare-sidenav-item:link/:visited/:active` (specificity 0,2,0) beat `a:visited`/`a:active` (0,1,1) and `a` of `base.css`; `:hover` (0,2,0) comes later and also sets highEmphasis. Active item (`-active` class) adds only background and weight, so it inherits the fixed colour. No `!important` added (the 2 in the build are the pre-existing reduced-motion ones, justified). No inline style or CustomStyle; no literal colour, tokens only.
- Contrast (highEmphasis text, `qa/lib.js`): default 14.29 light / 14.29 dark; hover 11.86 light / 8.08 dark; active 10.63 light / 7.33 dark. All above 4.5:1; the failing pair was 1.61:1 (link colour on active background).
- Derived register: both new rules are comment-justified in the CSS; they are fixes, not new Spark gaps, so no new register entry is needed.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI | `layout.css` `.flare-sidenav-list .OSBlockWidget + .OSBlockWidget` | `.flare-sidenav-list` is a flex column with `gap: xs`. If the runtime wrappers are direct children of that list, the gap already separates them and the new `margin-top: xs` doubles the spacing (8px instead of 4px, token values permitting). If the Placeholder adds its own wrapper (so the entries are not flex items), the margin is right. Cannot be proven from the model. | In the QA re-run read the computed distance between two entries and compare with the `xs` gap token. If doubled, drop `gap` from the list or the margin rule. |
| 2 | INFO | QA | `qa/s3-run.js` | The runner still looks for `ul.flare-sidenav-list > li`. After this fix it will report false. | Update the check to `div[role=list] ... [role=listitem]` (and expect wrappers between). |
| 3 | INFO | Process | Flare_TH publish | The published v4/v5 style sheet was corrupted; v6 fixed it and the staged file equals the build. Re-publishing from this staged copy keeps it clean. | Keep the read-back vs build comparison as a gate before every theme publish. |

## Positive notes
- Fix is minimal and traceable to the two QA defects, with the reason written next to each rule.
- No `!important`, no inline style, tokens only; check-css clean.
- ARIA roles replace the invalid element nesting without changing the block signatures (public API of both blocks unchanged).

## What the developer must check in Service Studio at merge
1. Flare_LIB: only `SideNav` and `SideNavItem` changed; inputs, events and public flag unchanged; TrueChange 0 errors.
2. Flare_TH: style sheet is **82,378** characters, Base Theme still **OutSystemsUI**, 7 resources untouched; Flare_LIB reference resolves to the new LIB version.
3. Publish Flare_LIB first, then Flare_TH. No "missing dependencies" popup; do not refresh Users or OutSystems UI in the same publish.

## Next step
`oml install` is allowed for both files (no BLOCKER or MAJOR open). After the developer publishes, QA re-runs the S3 DOM, keyboard and dark-mode contrast checks, including finding 1.

## Observed conventions
none new


---

# Review 9 (S4 icons, round A, 2026-12-17)

Scope: staged `Flare_LIB.s4.staged.oml` (baseline `pub_LIB5.oml`, Flare_LIB v4) and `Flare_TH.s4.staged.oml` (baseline `pub_TH9.oml`, Flare_TH v8). Specs `tools/spec-flare-lib-s4.json`, `tools/spec-flare-th-icons-font.json`. Spec v0.3 R7, ADR 03 amendment, tasks 4.2 and 4.3. Read through `oml` only; nothing installed or published. Round B (showcase icons page) comes after publication.

**Verdict:** APPROVED WITH COMMENTS

## Summary
Both staged files are exactly the touch list: one public block in Flare_LIB, one resource plus the style sheet in Flare_TH. The read-back style sheet equals the build byte for byte, check-css is clean, class names cannot clash with the platform's `fa-` classes, sizes use the asset tokens. No BLOCKER or MAJOR. Three MINOR findings (licence text, design document drift, empty ARIA attributes to confirm in QA).

## Checks
- `oml validate`: LIB 0 errors 0 warnings; TH 0 errors 0 warnings. `oml check --diff`: both 0 introduced, 0 fixed. `oml review`: LIB 1 block added (`FlareIcon`, public), 0 risks; TH style sheet changed (82,377 to 119,217 chars, +36,840) and 1 resource added, 0 risks, 0 new findings.
- Read-back gate: `oml describe Flare_TH.s4.staged.oml Flare --css` is 119,224 chars (CR included) and `diff` against `tools/build/flare-theme.css` is IDENTICAL. `check-css.js` on both: ok, 207 colour, 223 scale, 0 problems. The icon section in the build equals `src/components/icons.css` (639 lines; 730 `.flare-icon-<name>::before` selectors, 634 glyph rules; matches spec 730/634).
- Resource: `FlareIcons.woff2`, 71,896 bytes, byte-identical to `assets/icons/fontawesome-webfont.woff2` (npm font-awesome@4.6.3), Public = No, DeployAction = CopyToApplicationDir, same as the other 7 font resources. `@font-face` family `FlareIcons`, `src: url("/Flare_TH/FlareIcons.woff2")`, `font-display: swap`: matches the R7 AC (no CDN, no OutSystems UI font).
- Class clash: only `flare-icon`, `flare-icon-size-*` and `flare-icon-<name>` are defined; there is no `.fa` or `.fa-*` selector in the build. The platform's `.fa` uses the font family `FontAwesome`, ours is `FlareIcons`, so both can coexist (the icon named `fa` becomes `.flare-icon-fa`, harmless).
- Sizes: `flare-icon-size-sm/md/lg` use `--gse-semantic-size-assets-sm/md/lg` = 16/24/32px (build lines 673-675). `.flare-icon` is `1em` square, so the size follows the class.
- No literal colour in the icon section (the icon takes `currentColor` through the text colour), no `style=`, no `!important` added, no inline style or CustomStyle on the block.
- `FlareIcon(Name, Size = "md", Decorative = True, ScreenreaderText = "")`: single `<i>` Advanced HTML; class built from `Name` and a size whitelist (`sm`/`lg`, anything else md); decorative gives `aria-hidden="true"`, otherwise `role="img"` and `aria-label`. Public, with descriptions on the block and the four inputs. Name is only used in a class attribute (escaped by the platform), so no XSS or injection path.
- Touch list: no other element changed in either module.
- Weight: +36,840 chars of CSS (about 36 KB, in line with the ADR) and a 72 KB font. The font loads only when a `.flare-icon` is on the page (`@font-face` is lazy), so pages without icons pay the CSS only.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Licence | Flare_TH module, repo `tools/assets/icons/` | The OFL 1.1 asks that a copy of the font carries the copyright notice and the licence text. The module carries only a one-line CSS comment (author, "OFL 1.1 / MIT"), the module description still lists only the Google fonts, and `assets/icons/` holds the package.json and the CSS but no licence text file. | Add `LICENSE-FontAwesome.txt` (OFL 1.1 and MIT texts, copyright "Dave Gandy") to `tools/assets/icons/`, and add Font Awesome 4.6.3 (OFL 1.1 font, MIT CSS) to the Flare_TH module description in the next theme publish. Can ride with S5. |
| 2 | MINOR | Maintainability | `02-design.md` section 8 | Still describes a static entity `Icon` and a block `Icon` rendering stored SVG; spec v0.3, ADR 03 amendment and the implementation use `FlareIcon` with a font. The touch list in the design is therefore out of date. | Update the design (version, note "v0.3 R7 change") so the touch list matches what was built. |
| 3 | MINOR | Accessibility | `FlareIcon` / `Glyph` | When not decorative, `aria-hidden=""` is emitted; when decorative, `role=""` and `aria-label=""` are emitted (empty values). Browsers ignore these, but this is not provable from the model. Also `Decorative = False` with an empty `ScreenreaderText` gives `role="img"` with no name. | In QA round B check the rendered DOM (decorative: hidden from the accessibility tree; semantic: name exposed). Optional: document in the Decorative input that ScreenreaderText is required when False. |
| 4 | INFO | UI | `.flare-icon` | No `vertical-align`, and `width: 1em` can overlap neighbours for the wider glyphs (Font Awesome 4 has fixed-width only with `fa-fw`). Inside flex rows this is fine. | Judge in the showcase icons page (round B); add `vertical-align: middle` if inline icons sit low. |
| 5 | INFO | Process | `06-implementation.md` | No S4 log yet (resource, spec files, lesson about read-back equality). | Add it with the install and publish. |
| 6 | INFO | Performance | R7 / spec NFR | All 730 names are imported by developer decision (spec v0.3), so the 36 KB CSS is paid by every page. Accepted by the spec. | None. Revisit only if bundle size becomes a problem. |

## Positive notes
- Read-back gate done and clean, as the S3 lesson asks; the icon CSS is generated and reproducible (`extract-icons.js`).
- Resource handled exactly like the existing fonts (not public, CopyToApplicationDir), font bytes verified against the npm package.
- Block API is small, defaults are accessible (decorative by default), size input is whitelisted.

## What the developer must check in Service Studio at merge
1. Flare_LIB: only the new public block `FlareIcon` (4 inputs) is added; TrueChange 0 errors.
2. Flare_TH: style sheet is **119,217** characters (platform count), Base Theme still **OutSystemsUI**, resource `FlareIcons.woff2` 71,896 bytes with Deploy action "Deploy to Target Directory" equal to the other fonts, 8 resources in total.
3. After publishing, run `oml describe Flare_TH <published.oml> Flare --css` and compare it with the build (no corruption). Publish Flare_LIB first, then Flare_TH. No "missing dependencies" popup; do not refresh Users or OutSystems UI in the same publish.

## Next step
`oml install` is allowed for both files (no BLOCKER or MAJOR open). After the developer publishes: read-back vs build, then round B (showcase icons page, task 4.4) and QA of the R7 AC.

## Observed conventions
none new


---

# Review 10 (S4 icons, round B, showcase, 2026-12-17)

Scope: staged `.oml/flare/FlareShowcase.s4.staged.oml` vs published `pub_SHOW5.oml` (FlareShowcase v4). Generator `tools/make-showcase-icons.js`, spec `tools/spec-showcase-icons.json`. Read through `oml` only; nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The delta is exactly the reference to FlareIcon, the static entity `IconName` and the screen `Icons`. The only new finding is the Anonymous screen finding already accepted by the developer for this Dev-only sandbox. No BLOCKER or MAJOR.

## Checks
- `oml validate`: 0 errors, 2 warnings (both already in v4). `oml check --diff`: 1 introduced (`anonymous-screen-server`, MainFlow/Icons), 0 fixed, 3 unchanged. `oml review`: 2 added, 1 changed (reference Flare_LIB, "now uses block FlareIcon"), 1 risk (the same Anonymous one).
- Touch list: no other element changed; no business references (only Flare_LIB, which was already the only dependency).
- `IconName`: 730 records, 730 unique `Name` values, and every name has a `.flare-icon-<name>::before` rule in `build/flare-theme.css` (0 missing). Order and Glyph are filled.
- Screen `Icons`: `FlareIcon` at sm, md and lg (sign-out), and a semantic example (`Decorative = False`, `ScreenreaderText = "Search"`, name `search`). Table `IconTable` over `GetIcons.List`: one `FlareIcon` per row plus name and code point.
- `GetIcons`: Max Records 1000 (covers 730), sorted by `IconName.Order`, no server calls in OnInitialize/OnRender (handlers empty).
- Styling: no inline style or CustomStyle; four classes in the screen style sheet (`flare-icons-page/title/row/cell`) that use only `var(--gse-semantic-...)` tokens, all present in the build; no literal colour, no `!important`.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | Security | `MainFlow/Icons` | Anonymous screen calls the server (rule `anonymous-screen-server`). Accepted by the developer for this Dev-only, never-deployed sandbox that reads only a static entity of icon names. Not a defect to fix. | Accepted (developer, 2026-12-17). Do not reuse the pattern outside the showcase. |
| 2 | INFO | Performance | `Icons/IconTable` | 730 rows with 730 `FlareIcon` block instances and no pagination: a heavy DOM, acceptable for a showcase and it is the point of the page (all icons visible). | If it feels slow, add a search or Records Per Page. None needed now. |
| 3 | INFO | Maintainability | `Icons`, `IconName` | Screen has no description; `IconName` records use positional labels `N0001`... (stated in the entity description). | Optional: add a screen description. |

## Positive notes
- Generated and reproducible from `icons.json`; every name verified against the built CSS, so no blank glyphs.
- Both accessibility modes of `FlareIcon` are demonstrated (decorative default and semantic), ready for the QA DOM check from Review 9 finding 3.

## What the developer must check in Service Studio at merge
1. Only `IconName` (730 records), screen `Icons` and the Flare_LIB reference (FlareIcon) are new; TrueChange 0 errors.
2. Flare_LIB reference resolves to v5 and Flare_TH to v9; no "missing dependencies" popup.

## Next step
`oml install` is allowed. After the developer publishes, QA checks the rendered page (glyphs, sm/md/lg sizes, DOM of decorative vs semantic, Review 9 findings 3 and 4).

## Observed conventions
none new


---

# Review 11 (S5 components, round 1 of 2: actions, text field, text area, labels, help and validation text, 2026-12-17)

Scope: staged `Flare_TH.s5a.staged.oml` (baseline `pub_TH10.oml` = Flare_TH v9) and `FlareShowcase.s5a.staged.oml` (baseline `pub_SHOW6.oml` = v5). Sources `tools/src/components/actions.css`, `forms-text.css`, `tools/make-showcase-actions.js`. Spec v0.3 R8, BR1, BR11, BR12, BR14; design section 6; tasks 5.0 to 5.2 (5.1 buttons and links, 5.2 text field and text area). Nothing installed or published. Behaviour was measured by rendering the OutSystems UI sheet served by Dev (`osui/OutSystemsUI.OutSystemsUI.css` and `.extra.css`) plus the staged theme CSS in headless Chromium (transitions off), light and dark, desktop class (script in the session scratchpad `rv11/`).

**Verdict:** CHANGES REQUESTED

## Summary
Token use is exact (all 83 `var(--gse-...)` tokens exist; sizes 24/32/40, radius 4px, padding 8px, text input 32px, text area 98px, padding 12px all measured as published), no literal colour, no inline style, no new `!important`, focus ring still shows on buttons, inputs and links, the six accents map to the right default/hover/active tokens. Two MAJOR defects were measured in the rendered result: the OutSystems UI desktop hover `filter: brightness(0.9)` is never reset, and `width: 100%` on text fields overrides the grid width classes and flex layouts. Fix both and re-review.

## Checks
- `oml validate`: Flare_TH 0 errors 0 warnings; FlareShowcase 0 errors 2 warnings (both already in v5). `oml check --diff`: TH 0 introduced/fixed/unchanged; showcase 0 introduced, 0 fixed, 4 unchanged. `oml review`: TH 1 style sheet changed (119,217 to 129,259 chars, +10,042), 0 risks, 0 new findings; showcase 1 screen added (`Actions`, 110 widgets, 5 locals, 1 screen action `Noop`, screen CSS 1,546 chars), 1 risk (Anonymous, accepted by the developer for this Dev-only sandbox), 0 new findings.
- Read-back gate: `oml describe Flare_TH.s5a.staged.oml Flare --css` equals `tools/build/flare-theme.css` exactly (129,259 = 129,259 chars, string identical). `check-css.js` on the build and on the read-back: ok, 207 colour, 223 scale, 0 problems. Diff against the published v9 sheet: 68 lines added, 0 removed or changed (pure addition). Hex colours or `rgb(` in the added lines: 0. `!important`: 2 (both the pre-existing reduced-motion ones, justified).
- Touch list: only the Flare_TH style sheet and the showcase screen `Actions` changed. Showcase uses class names (the `style` property of widgets is the OutSystems class list), no inline style or CustomStyle; the screen sheet uses only `var(--gse-semantic-...)`.
- Measured values (light and dark, identical): buttons 24/32/40px, radius 4px, padding 8px (small 4px, large 16px), label 14px/600 (small 12px), border 1px; text field 32px (small 24, large 40), text area 98px, radius 4px, padding 12px (text area 8px 12px), 1px border; placeholder is the placeholder token (pixel-sampled 106,109,117 light, 193,198,212 dark); label 12px/600; help and error text 12px.
- State mapping read back: primary 33,67,162 / 25,50,122 / 16,34,81; secondary 231,233,249 / 213,222,247 / 173,191,240; tertiary transparent with 1px divider border; danger 226,34,69 / 136,20,41 / 68,10,21 (light); ghost and subtle follow their tokens; dark mode swaps as published. Active clears the OutSystems UI `brightness(0.8)` (the `.btn:hover:active` rule is matched, specificity 0,3,0 later in order).
- Focus: `:focus-visible` still gives a 2px solid outline at 1px offset on `.btn`, text input, text area and links (light and dark). Text field focus also changes the border to the active token.
- Disabled: `.btn[disabled]` (0,2,0, later in order) wins over OutSystems UI; disabled text field also wins.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI / BR1 / BR12 | Flare_TH `actions.css` `.btn:hover` | OutSystems UI has `.desktop .btn:hover { filter: brightness(0.9) }` (0,3,0). Flare's `.btn:hover` (0,2,0) and `.btn.btn-x:hover` set colours but never reset `filter`, so on desktop every hover state is darkened 10% on top of the Spark token (measured `filter: brightness(0.9)` on all six accents; only `:active` resets it). The hover colours are therefore not Spark's, and two dark-mode pairs fall below 4.5:1: danger hover 4.62 to 4.42, subtle hover 4.79 to 4.44 (ghost hover 5.46 to 5.04 still passes). | Reset the filter at hover with at least the same specificity and later order, for example `.btn:hover, .desktop .btn:hover { filter: none; }` (no `!important` needed), and re-run the hover contrast. |
| 2 | MAJOR | UI / BR14 | Flare_TH `forms-text.css` `.form-control[data-input], .form-control[data-textarea]` | `width: 100%` is added at (0,2,0). It is not a Spark value, not marked derived, and it overrides OutSystems UI `.ThemeGrid_WidthN` classes (0,1,0) and the natural width in flex rows. Measured: an input with `ThemeGrid_Width3` in an 800px box is 188px in v9 and 800px in the staged sheet; an input in a flex row goes from 147px to 800px. This breaks the layout of every existing screen that sets an input Width or places inputs inline, in all apps that adopt the theme. | Remove `width: 100%`, or keep it at zero specificity (`:where(.form-control[data-input]) { width: 100% }`) so grid classes, inline widths and patterns win, and mark it `derived`. Showcase fields already sit in a 320px container, so check the label/field stacking afterwards (see finding 6). |
| 3 | MINOR | UI | `.btn` on `<a>` (Link styled as button) | Measured on `<a class="btn btn-primary">` and `<a class="btn">`: `a:hover` of OutSystems UI/base (0,1,1) beats `.btn { text-decoration: none }` (0,1,0), so the button text is underlined on hover. By specificity (not testable headless) `a:visited` (0,1,1) also beats the secondary `.btn` colour (0,1,0) for visited link-buttons, while primary/tertiary/danger/ghost/subtle (0,2,0) are fine. | Add `.btn:hover, .btn:focus { text-decoration: none; }` and put the colour of the secondary accent on `.btn:link, .btn:visited` too (or `a.btn:visited`). Add a Link-as-button row to the showcase. |
| 4 | MINOR | UI / R8 | `actions.css`, `forms-text.css` on tablet and phone | OutSystems UI sets `.tablet .btn, .phone .btn` (height 48, `.btn-small` 40, `.btn-large` 56 on phone), `.tablet/.phone .form-control[data-input]` (height 48) and phone buttons full width. These (0,2,0 to 0,3,0) beat Flare's single-class sizes: with the class `tablet` on the root, measured buttons 48px, small 40px, inputs 48px, not 24/32/40/32. Targets stay above 24px (BR12 fine) but the Spark sizes (R8: height 32) are not honoured below desktop. | Decide with the developer: keep the OutSystems touch sizes on tablet/phone (document it as accepted) or override them. Either way write it in the register and check the showcase at 390px. |
| 5 | MINOR | UI | `forms-text.css` `label` | The bare `label` selector (0,0,1) restyles every label in the app to 12px/600/label colour, including checkbox and radio wrapper labels (measured on `<label><input type=checkbox> text</label>`), until round 2. The 4px label-to-field gap of design section 6 is not applied: `.form label` (OutSystems UI, `margin-bottom: space-s` 8px) remains, and outside `.form` there is no gap. | Scope the rule (`.form label`, `label[for]` of text fields, or a `flare-label` class) and set the label gap from `formField-gap` where the label sits above a field. Revisit with the checkbox/radio slice. |
| 6 | MINOR | UI | `span.validation-message` | Inside `.form` OutSystems UI uses `.form span.validation-message { position: absolute; bottom: -32px; left: 0; width: 100%; white-space: nowrap }` (0,2,1) and `.form textarea.form-control.not-valid + span.validation-message { bottom: 8px }`. Flare's rule (0,1,1) adds only `display`, `margin-top`, colour and size, so in a real Form widget the message stays absolutely positioned (measured `position: absolute; bottom: -32px`) and the 4px `margin-top` is inert; with 32px fields (instead of 40) the offset was designed for a taller field. The showcase has no `.form`, so this is untested. | Add a `Form` widget with an error field to the showcase and check position and overlap with the next field; if needed set `position: static` for the message inside `.form` and drop the absolute offsets. |
| 7 | MINOR | Showcase / R10 | `FlareShowcase.Actions` | No mode switch on the screen (only `Colours` has `SetColourMode`), so dark mode needs the attribute set by hand. Not shown: link-as-button, icon plus text button, `.form` with validation, `flare-required-mark` / `flare-optional-mark` (classes exist, never used), warning/success text states. Hover, active and focus cannot be static: QA must drive them. | Add the dark switch (same block/action as `Colours`) and the missing rows; list in the QA plan that hover, active and focus are driven by script. |
| 8 | INFO | Contrast (Spark's own, kept per BR1) | tokens | Failing pairs found with `qa/lib.js` (all are published Spark colours): dark `helpText/error` (232,78,106) on page (42,42,46) 3.90 (on the input track 4.54 passes); dark `label/requiredAccent` on page 3.90; light `textInput/default` border (163,168,181) on white 2.38, below 3:1 for the field boundary (hover 11.81 and active 15.33 pass; error 4.62 light, 3.60 dark pass). Already known: dark visited link 4.34 (DEF-11). | None (BR1). Add to the DEF-11 list in `08-qa-s1.md` or the S5 QA file. |
| 9 | INFO | Contrast (Flare-derived) | disabled button and field | Disabled `lowEmphasis` text on `tonalMedium`: light 4.43:1 (derived pair, below 4.5), dark 10.87. Inactive controls are exempt from WCAG 1.4.3, so not a failure, but the pair is ours. | Optional: pick a text token that reaches 4.5 in light. |
| 10 | INFO | Contrast results | buttons, fields | All other state pairs pass 4.5:1 for text (light/dark default, hover, active): primary 8.79/11.81/15.33; secondary 7.29/8.78/8.39 light, 8.08/7.33/8.83 dark; tertiary 8.79/11.81/15.33 light, 7.82/8.78/15.33 dark; danger 4.62/9.64/16.15 light, 9.64/4.62/16.15 dark; ghost 8.79/8.78/8.39 light, 7.82/5.46/8.83 dark; subtle 7.93/7.73/7.82 light, 9.25/4.79/8.83 dark; label 14.29, help 5.18 light / 8.37 dark, error text 6.61 light, placeholder 5.18 light, populated 14.29 light. Numbers before finding 1 is fixed. | None. |
| 11 | INFO | Documentation | `docs/derived-values.md`, `02-design.md`, `06-implementation.md` | Register header still says 35 markers (the build counts 49); the plain `/* derived */` on the button disabled rule has no reason text so `build-css.js` does not list it (the register table does); task 5.0 asks for the class mapping in the design appendix, it exists only in a CSS comment and the register; no S5 log in `06-implementation.md`; `width: 100%` (finding 2) and the new classes `flare-help-text`, `flare-required-mark`, `flare-optional-mark`, `.btn-ghost`, `.btn-subtle` are not all in the register. | Refresh the header count, give the disabled marker a reason, add the mapping to the design, log S5 round 1. |
| 12 | INFO | UI | misc | `.btn-success` (OutSystems UI) is not mapped and renders as secondary; `cursor: not-allowed` on disabled is dead because `pointer-events: none` is set (same as OutSystems UI); in the showcase rows `.btn + .btn` margin 8px adds to the 12px flex gap. | None, or document `.btn-success`. Showcase spacing optional. |
| 13 | INFO | Security | `MainFlow/Actions` | Anonymous screen (rule 7). Accepted by the developer for this Dev-only sandbox (design tokens and static content only, never deployed). | Accepted (developer, in conversation). |

## Positive notes
- Pure-addition CSS, tokens only, build equals the read-back byte for byte, check-css clean (the S3/S4 gate applied).
- Spark sizes, radii and paddings are exactly the published tokens; derived values carry reasons in the source.
- Focus ring survives on all new controls, the active state correctly cancels the OutSystems UI darkening, error border wins over hover and focus on invalid fields.
- Showcase generator is reproducible and the screen has no inline style.

## Questions for the author
1. Finding 4: keep OutSystems UI touch sizes (48px) on tablet and phone, or force Spark sizes everywhere?
2. Finding 2: is a full-width field the intended Spark behaviour? If yes, use the zero-specificity form so existing grid widths still work.

## What the developer must check in Service Studio at merge
Nothing yet: do not install. After the fixes: Flare_TH style sheet characters match the new build, Base Theme still OutSystemsUI, 8 resources untouched; showcase gains only screen `Actions` (and the switch if added).

## Next step
`os-developer` fixes findings 1 and 2 (and preferably 3, 5, 6, 7), rebuilds, repeats the read-back gate and the hover contrast, then Review 12 (round 1 re-review). Round 2 starts after that.

## Observed conventions
none new


---

# Review 12 (S5 round 1 re-review, 2026-12-17)

Scope: re-staged `Flare_TH.s5a.staged.oml` (baseline `pub_TH10.oml`) and `FlareShowcase.s5a.staged.oml` (baseline `pub_SHOW6.oml`) after the fixes to Review 11. Same rendering method as Review 11. Nothing installed or published.

**Verdict:** APPROVED WITH COMMENTS

## Summary
Both MAJOR findings are fixed and verified in the rendered result. No BLOCKER or MAJOR open. Remaining items are MINOR/INFO.

## Checks
- Read-back gate: staged style sheet is **129,498** characters (the request said 129,505; the staged module, the build and the read-back are all 129,498 and the strings are identical). `check-css.js` ok on both (207 colour, 223 scale, 0 problems). Versus v9: 0 lines removed, 0 literal colours added, `!important` still 2 (pre-existing).
- `oml validate`: TH 0/0; showcase 0 errors, 2 warnings (pre-existing). `oml check --diff`: TH 0 introduced; showcase 0 introduced, 4 unchanged. `oml review`: TH 1 style sheet changed (119,217 to 129,498), 0 risks; showcase 1 screen added (`Actions`, 120 widgets, 3 screen actions Noop/UseLight/UseDark), 1 risk = Anonymous (accepted for this Dev sandbox).
- Finding 1 fixed: on desktop all six accents have `filter: none` on hover and the hover colours equal the tokens. Dark pairs now: danger hover 4.62, subtle hover 4.79, ghost 5.46, secondary 7.33 (all at or above 4.5); light pairs 7.73 to 11.81. `<a class="btn">` no longer underlines on hover (primary and secondary checked).
- Finding 2 fixed: input with `ThemeGrid_Width3` in an 800px box is 188px (same as v9), inline `width:200px` is kept. An input in a flex row is 185px (v9 147px): the difference comes from the new padding and font size, not from a forced full width.
- Finding 4 (tablet/phone) handled as proposed: with the `tablet` class buttons are 48px, small 40px, inputs 48px (OutSystems UI sizes kept, recorded as derived, developer to confirm).
- New showcase widgets: `UseLight`/`UseDark` call `Flare_LIB.SetColourMode(Mode "light"/"dark", TargetId "")`; `IconButton` is a Button with class `btn btn-ghost`, `aria-label="Search"` and a `FlareIcon` instance (`Name = "search"`); `LinkAsButton` is a Link with `btn btn-primary`. `SetColourMode` and `FlareIcon` exist and are public in the published Flare_LIB (`pub_LIB5.oml`, signatures match: Mode/TargetId, Name/Size/Decorative/ScreenreaderText). Validate resolves them (0 errors). No inline style or CustomStyle on any widget; the screen sheet is unchanged in size (1,546 chars, tokens only).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI | Review 11 finding 5 and 6 | I did not re-verify the scoped `label` rule, the 4px label gap and the validation message inside a `.form`; the showcase still has no Form widget with an error field. | Confirm at QA with a Form widget (position of the message, label gap) or add the row. |
| 2 | MINOR | Decision | tablet/phone sizes | 48/40px on tablet and phone is a derived choice that the developer must confirm; below desktop the button/field heights are not Spark's 32/24. | Record the developer's decision in the register. |
| 3 | INFO | Contrast | Spark values | Unchanged from Review 11 finding 8 and 9 (dark error text 3.90 on page, light default input border 2.38, light disabled pair 4.43, dark visited link 4.34). | None (BR1); list in the S5 QA file. |
| 4 | INFO | Security | `MainFlow/Actions` | Anonymous screen, accepted by the developer for this Dev-only sandbox. | Accepted. |

## Positive notes
- Fixes are minimal and measurable; the hover reset needs no `!important`.
- Showcase now covers dark mode, link-as-button and icon button with an accessible name.

## Next step
`oml install` is allowed for both files. After the developer publishes: read-back vs build, then QA (hover, active, focus driven by script, light and dark, a Form with validation, 390px width).

## Observed conventions
none new


---

# Review 13 (S5 round 2: choice controls, dropdown, slider, segmented control, calendar, upload, form footer; 2026-12-17)

Scope: `Flare_TH.s5b.staged.oml` (baseline `pub_TH11.oml`; style sheet 129,498 to 143,678 characters, equal to `tools/build/flare-theme.css` by character count) and `FlareShowcase.s5b.staged.oml` (baseline `pub_SHOW7.oml`; new screen `Forms`, fix to `Actions`). Tasks 5.3 and 5.4. Nothing installed or published. Method: the built CSS and the real OutSystems UI copies in the scratchpad `osui` folder were rendered in headless Chromium (desktop light, desktop dark, tablet light) with the markup the controls emit, and computed styles and contrast were measured.

**Verdict:** CHANGES REQUESTED

## Summary
Tokens, derived markers, no hex, no `!important` and no inline styles are clean, and the desktop result is good. Three MAJOR defects are verified in the rendering: on tablet and phone the OutSystems UI size rules out-rank the new checkbox and dropdown rules (broken check mark, misplaced chevron), and `.has-event` days are painted exactly like the selected day. Fix these, rebuild and re-review; the rest is MINOR/INFO.

## Checks
- `oml validate`: TH 0 errors/0 warnings; showcase 0 errors, 2 warnings (pre-existing). `oml check --diff`: 0 introduced in both. `oml review`: TH 1 style sheet changed, 0 risks; showcase 1 screen added + `Actions` 4 inputs changed, 1 risk = Anonymous on `Forms` (accepted, finding 11).
- Tokens: all 57 distinct `var(--gse-...)` names in `forms-controls.css` exist in the build. Values match the published tokens: click-input hit 32px, control 16px, handle border 2px, track 4px, asset 16px, input padding 12px, container gaps 8/16/24px, radii 2/4/8px. `check-css.js` ok (207 colour, 223 scale, 0 problems). No hex/rgb literal, no `!important` in the new source (build total still 2, pre-existing), 0 `style=` in the generator, no CustomStyle in the exported `Forms` screen; its screen sheet is classes with tokens only.
- Derived values: the new source has 9 `/* derived */` markers and `docs/derived-values.md` already has the "S5 round 2" table that covers them (so it is registered; see finding 9 for the stale header).
- Hover filter: OutSystems UI has `filter: brightness(.9)` only on the checked radio hover; it is reset (`filter: none`). No other control of this slice has a hover filter. Hover colours resolve to the tokens.
- Selectors: `[data-checkbox]`, `.radio-button`, `[data-radio-group].not-valid [data-radio-button]`, `[data-switch]`, `[data-dropdown] > select|div.dropdown-display`, `.dropdown-container:after`, `.noUi-*`, `.button-group-item(.button-group-selected-item)`, `.pika-*`, `.is-today/.is-selected/.is-disabled/.is-outside-current-month` and `[data-upload]` all exist in the real stylesheet; equal-specificity rules win by order (Flare loads after OutSystems UI).
- Contrast, desktop (measured): light checked fill vs surface 8.79, check mark 8.79, selected day 8.79, segmented 8.79, error border 4.62, disabled select text 4.43; dark checked fill 3.90, thumb on track 3.55 to 4.26, error 4.54, disabled text 10.87, segmented text 7.82.
- Showcase: `Actions` inputs now `form-control` (fixes the 4 widgets); `Forms` uses the real Checkbox/Switch/Upload/Form/Label/Input widgets, `Label` is linked to `InName`, `SetColourMode` buttons as in `Actions`.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI / responsive | `[data-checkbox]:before`, `[data-checkbox]:checked:after` | OutSystems UI has `.tablet/.phone [data-checkbox]:before` (30px) and `.tablet/.phone [data-checkbox]:checked:after` (`left: 9px; top: 11px`) with higher specificity than the new rules. Rendered with the `tablet` class: the box is 30px (not 16) and the check mark sits in the top-left corner, off-centre (the Flare `translate(-50%,-70%)` still applies on top of OutSystems UI's offsets). Radios stay 16px, so the two are inconsistent. Real defect on tablet and phone. | Add `.tablet [data-checkbox]:before, .phone [data-checkbox]:before` (16px) and `.tablet/.phone [data-checkbox]:checked:after` (`top/left: 50%`), or consciously keep the 30px box and re-centre the mark; record the choice as derived like the button/field touch sizes. |
| 2 | MAJOR | UI / responsive | `.dropdown-container:after`, `select/div.dropdown-display` | OutSystems UI sets the chevron at `top: 20px` on tablet/phone (`.tablet .dropdown-container:after`) for a 48px field. The new field height is 32px on every device (Flare rule wins over `.tablet select.dropdown-display`), so the chevron hangs at the bottom edge (rendered). The text field is 48px on tablet (Review 12), the segmented control is 48px, the dropdown 32px: inconsistent touch sizes. | Decide the tablet/phone height with the field (48px per Review 12 decision), set `.tablet/.phone select.dropdown-display, div.dropdown-display` height accordingly and add the matching `.tablet/.phone .dropdown-container:after { top }`; desktop `top: 15px` is a 3px low for 32px and could be tuned to about 12px. |
| 3 | MAJOR | UI / state | `.has-event .pika-button` | The rule `.is-selected .pika-button, .has-event .pika-button, ...` paints every day with an event in the solid primary colour with white text, identical to the selected day, and the OutSystems UI event dot (primary on primary) disappears. Users cannot tell "has event" from "selected". Verified in the CSS; OutSystems UI only draws a small dot for `.has-event`. | Remove `.has-event .pika-button` from that rule and style only the dot, or give the event day its own state; keep `.is-selected.has-event` white dot as in OutSystems UI. |
| 4 | MINOR | UI / consistency | radio, checkbox border width | OutSystems UI shorthands with higher specificity leak their widths because Flare only sets `border-color`: radio error is 1px (checkbox error 2px), checked/disabled checkbox 1px, disabled-checked radio has a 6px ring (a grey disc), enabled radio 2px. Colours are right; geometry differs between states and between checkbox and radio. | Set the full `border` shorthand (width and colour) in the error and disabled rules, or accept and document. |
| 5 | MINOR | UI | `.noUi-horizontal .noUi-handle` | The rule sets `right: -8px` but OutSystems UI's `left: -10px` stays, and `left` wins in LTR: the 16px handle is 2px left of the value position (computed `left -10px`, `right -8px`). `right` is dead code. | Set `left: -8px` (and drop `right`). |
| 6 | MINOR | Accessibility (BR12) | switch, slider, calendar | Measured: light switch off track and slider track 1.71:1 on the surface, white thumb on off track 1.71, hover 2.38 (below 3:1 non-text); dark `is-today` link colour on the OutSystems UI tint 3.88:1 (text under 4.5). The track tokens are Spark's, but the choice of token for the off state is derived. Light unchecked box border 2.38 is the known Spark value (Review 11 finding 8, BR1). | Use `clickInput-enabled` or a stronger published token for the off track if one reaches 3:1, otherwise list it in the S5 QA file as a Spark value; for `is-today` set the background explicitly or use `highEmphasis` text. |
| 7 | MINOR | Coverage | `FlareShowcase/Forms` | The theme styles the range slider, the Pikaday calendar and the dropdown pattern (expanded, closes on outside click: task 5.4), but the screen has none of them (only native `select`). Hover, active and focus are not shown either. Findings 3 and 5 would have been seen on the screen. | Add a RangeSlider, a DatePicker and a Dropdown row (and a Radio Group with `not-valid`) before QA; the `Forms` screen can be re-staged without touching the theme. |
| 8 | MINOR | Accessibility | `Forms` screen | Checkbox, switch and radios have no accessible name: the neighbouring text is an Expression, not a label. Native selects use `aria-label` equal to the element name (`SelDefault`, `SelDisabled`). Segmented items are `div role="button"` with `tabindex` but no `aria-pressed`/`aria-current`, no Enter/Space handler; the radios have no `role="radiogroup"`. A showcase should model the accessible markup the theme is judged by. | Use `Label` widgets (or `aria-label`) with the visible text, meaningful select names ("Country"), `aria-pressed` on segments, `role="radiogroup"` + legend. |
| 9 | INFO | Documentation | `docs/derived-values.md` | The S5 round 2 table is present (the note that it was missing is no longer true). Header still says 49 markers and "reviewed with the developer: pending"; the build report lists 56 and two markers (`forms-controls.css` lines 24 and 45) are plain `/* derived */` without a reason so the report omits them; the 6px/3px radial dot, `-6/-8px` and 8x4px mark are listed, the tablet/phone behaviour of findings 1 and 2 will need a row. | Refresh the count, give those two markers a reason, add the rows after the fix. |
| 10 | INFO | UI | misc | Radio has no `:active` rule (checkbox has); `.is-inrange/.is-startrange/.is-endrange` (range picker) not restyled and rely on the bridge colours; upload markup was approximated in the harness (the real widget markup is unverified until installed). | Cover in QA. |
| 11 | INFO | Security | `MainFlow/Forms` | Anonymous screen (rule 7), accepted by the developer as a Dev-only sandbox (static content only). | Accepted (developer, in conversation). |

## Positive notes
- Every token exists with the Spark value; derived choices are marked in source and registered; no hex, no `!important`, no inline style.
- The radio hover filter is reset and the focus ring survives (global `:focus-visible`, the radio's old box-shadow removed).
- Error, disabled, hover, checked and active states are consistent across checkbox, radio, switch and dropdown on desktop in light and dark; the segmented control and selected day meet 8.79:1.
- The `Actions` fix makes the previously unstyled inputs pick up the field styles.

## Questions for the author
1. Findings 1 and 2: on tablet/phone keep the OutSystems UI 30/48px sizes for these controls (consistent with fields and buttons) or force Spark's 16/32px?
2. Finding 3: is the event-day style intended to differ from selected? If a distinct style is wanted, which token?

## What the developer must check in Service Studio at merge
Nothing yet: do not install. After the fixes: Flare_TH style sheet characters match the new build, Base Theme still OutSystemsUI, 8 resources untouched; showcase gains only screen `Forms` and the `Actions` input styles.

## Next step
`os-developer` fixes 1, 2 and 3 (and preferably 4, 5, 8), rebuilds, repeats the read-back gate and re-renders on desktop and tablet in both modes; then Review 14.

## Observed conventions
none new

---

# Review 14 (S5 round 2 re-review, 2026-12-17)

Scope: `Flare_TH.s5b2.staged.oml` (baseline `pub_TH11.oml`) and `FlareShowcase.s5b2.staged.oml` (baseline `pub_SHOW7.oml`). Nothing installed or published. Method: the built `tools/build/flare-theme.css` and the real OutSystems UI copies were rendered in headless Chromium with the same harness as Review 13, now in desktop light/dark, tablet light/dark and phone light, with a `has-event` day and an `is-selected.has-event` day added. Computed styles were measured.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The 3 MAJOR defects of Review 13 are fixed and verified in the rendering; minors 4 (partly), 5 and 8 are fixed. Remaining items are MINOR/INFO and do not block the install.

## Checks
- `oml validate`: TH 0 errors/0 warnings; showcase 0 errors, 2 warnings (pre-existing). `oml check --diff`: 0 introduced in both. `oml review`: TH style sheet 129,498 to 144,780 characters, equal to the build (144,780) and `check-css.js` ok (0 problems); showcase `Actions` 4 inputs plus new screen `Forms`, 1 risk = Anonymous on `Forms` (accepted in Review 13, finding 11).
- Finding 1 (checkbox tablet/phone): FIXED. Tablet and phone render the box 16px, `left/top 16px` inside the 32px hit area, mark at the same offset as desktop (identical computed values on all five renderings).
- Finding 2 (dropdown tablet/phone): FIXED. Select height 48px on tablet and phone (32px on desktop); chevron `top: 20px` on tablet/phone (OutSystems UI value for 48px), `15px` on desktop, consistent with the 48px text field and segmented control.
- Finding 3 (event day): FIXED. The event day is transparent with normal text; the OutSystems UI dot (`::before`, 4px, primary) shows. `is-selected.has-event` is primary with a white dot. Selected 8.79:1 unchanged.
- Finding 4 (borders): partly fixed. Radio error, disabled and disabled-checked are 2px; checkbox error is 2px. Checkbox checked and disabled still render 1px, see finding 2 below.
- Finding 5 (slider handle): FIXED. Computed `left -8px`, `right` no longer competing.
- Finding 8 (a11y of the showcase): FIXED. `Forms` has 13 `aria-label`, 2 `role="radiogroup"` with a label, 6 `role="radio"` with `aria-checked`; no inline style in the generator.
- Decisions (16px control inside the 32px hit area and 48px dropdown on tablet/phone; event dot from OutSystems UI; Spark light contrast values kept): accepted. The 32px hit area meets WCAG 2.2 target size (24px); the visible size follows Spark.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Accessibility (BR12) | `.has-event .pika-button:before` (OutSystems UI dot), dark mode | The dot takes `--color-primary` = rgb(33,67,162), measured 1.89:1 on the dark calendar surface (below 3:1 non-text; light mode and the white dot on the selected day are fine). The light clickInput-selected token (84,118,213) gives 3.90:1. | In dark mode set the dot to `--gse-semantic-foreground-formControl-clickInput-selected` (mark as derived), or list it in the S5 QA file. |
| 2 | MINOR | UI consistency | `[data-checkbox]:checked:before`, `[data-checkbox][disabled]:before` | Border width is 1px for checked and disabled checkbox against 2px unchecked, error and all radio states. The outer box is 16px in all cases (border-box), so the visual effect is a thinner outline on the disabled box only. | Set `border-width` in those two rules, as done for the error rule. |
| 3 | MINOR | Accessibility (BR12) | Showcase and QA | Spark values kept per BR1 and measured: light switch off track and slider track 1.71:1, hover 2.38:1, unchecked box border 2.38:1, dark `is-today` link 3.88:1 on the tint. | List them in the S5 QA known-issues file (Spark values, not defects of the build); no change in the theme. |
| 4 | MINOR | Coverage | `FlareShowcase/Forms` | Finding 7 of Review 13 is not addressed: the screen still has no range slider, date picker (incl. event and selected-event days), dropdown pattern or radio group with `not-valid`; the fixes of this round for slider, calendar and event day are verified only in the harness. | Add these rows in a later `Forms` restage before QA, or cover them in the QA plan with the real widgets after install. |
| 5 | INFO | Documentation | `docs/derived-values.md` | No row yet for the tablet/phone behaviour (checkbox 16px box in the 32px hit area, dropdown 48px with chevron 20px) nor for the 15px desktop chevron; header counts still stale (Review 13, finding 9). | Add the rows and refresh the count. |
| 6 | INFO | Accessibility | `Forms` segmented control | Items are `role="radio"` with `aria-checked` and `tabindex` but static: there is no arrow-key handling, expected for a style showcase. | Note in the QA file; real behaviour belongs to the OutSystems UI pattern. |

## Positive notes
- All 3 MAJOR defects fixed with the narrowest selectors (`.tablet`/`.phone` scoped), no `!important`, no hex, no inline style; Spark values and tokens unchanged.
- The decision log in the request is clear and consistent with the earlier button/field touch-size decision.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
Flare_TH: style sheet 144,780 characters (equal to the build), Base Theme still OutSystemsUI, 8 resources untouched. FlareShowcase: only screen `Forms` added (Anonymous accepted) and the four `Actions` input styles now `form-control`.

## Next step
`os-reviewer` gate is APPROVED WITH COMMENTS: `oml install` may proceed. After the developer publishes, `os-qa-tester` checks the real widgets (slider, calendar with events, dropdown pattern, radio group) on desktop/tablet/phone, light and dark. Findings 1, 2 and 5 can go into the next round.

## Observed conventions
none new

---

# Review 15 (S5 round 2, fix of DEF: no keyboard focus ring on checkbox, radio, switch) — light review, fast-flow
**Date:** 2026-12-17 | **Reviewer:** os-reviewer | **Staged:** `.oml/flare/Flare_TH.s5b3.staged.oml` vs `pub_TH12.oml`

**Verdict:** APPROVED WITH COMMENTS

## Summary
One change: a last block in `forms-controls.css` puts a 2px focus ring (link colour, offset token) on `:before` of checkbox, radio and switch on `:focus-visible`; the input's own outline stays none. Verified in headless Chromium with the real OutSystems UI CSS copies: ring shows on keyboard focus for all three, not on mouse click. No other rule is affected.

## Checks
- `oml review` pub_TH12 vs staged: 1 changed (style sheet 144,780 to 145,379 characters in the oml review summary, +599), 0 risks, 0 new findings. Staged style sheet (`oml describe --css`) is byte-identical to `tools/build/flare-theme.css` (145,386 bytes, `cmp` SAME).
- Selector reasoning: `[data-checkbox]:focus-visible` (0,2,0) beats the global `:focus-visible` (0,1,0) so `outline: none` on the input wins; the ring is on `::before`, which is the visible box (checkbox, radio) or the track (switch). Only these three selectors, only `:focus-visible`, so hover/checked/disabled/error rules and the `.btn` / generic ring are untouched. Disabled inputs cannot take focus.
- Rendering (OutSystems UI + Widgets + OSUI extra + `flare-theme.css`, Chromium, Tab key): checkbox `::before` 2px solid rgb(33,67,162) offset 1px; radio the same (ring follows the round box); switch the same around the 48x30 track. Outline on the input itself: none. Mouse click on checkbox, radio, switch: `:focus-visible` false, no ring. Space after a mouse focus on the switch: ring appears (browser heuristic, expected). Colours are tokens (`borderWidth-focusOutline-md`, `interactive-link-default`, `focusOutline-offset`), no hex, no `!important`, no inline style. Dark mode follows the link token (it flips in the theme).
- Screenshots in `scratchpad/r15/` (`c.png`, `r.png`, `s2.png`).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Verification / robustness | `[data-switch]:focus-visible:before` | The ring on the switch depends on the OutSystems UI rule `[data-switch] { overflow: initial }` winning over `OutSystemsReactWidgets.css` (`overflow: hidden`). In the harness with OutSystems UI loaded before Widgets the ring is clipped and invisible; with OutSystems UI after Widgets (the order that rule is written for, 50px width) it shows. | QA must confirm the switch ring in the real Dev app, not only the harness. If clipped there, add `overflow: visible` to `[data-switch]` in this block (do not change the 50px width). |
| 2 | INFO | Documentation | `docs/derived-values.md` | The focus ring colour is already marked derived on the global rule; this block reuses it, and the ring on the box instead of the input is a choice to note. | One line in the derived-values doc at the next refresh. |

## Positive notes
- Narrowest possible fix: three selectors, tokens only, comment says why.
- The ring matches the global and `.btn` ring (colour, 2px, 1px offset).

## Questions for the author
none.

## Next step
`oml install` may proceed (gate APPROVED WITH COMMENTS). After publishing, `os-qa-tester` re-checks keyboard focus (Tab) and mouse click on checkbox, radio, switch in the real Dev app, switch first (finding 1).

## Observed conventions
none new

---

# Review 16 (S6: Navigation and data display, tasks 6.0-6.3; 2026-12-17)

Scope: `Flare_TH.s6.staged.oml` (baseline `pub_TH12.oml`; source `tools/src/components/nav-data.css`, 71 lines) and `FlareShowcase.s6.staged.oml` (baseline `pub_SHOW8.oml`; new screen `Navigation`). Spec v0.3 R8 (component states, no hard-coded colours, BR1, BR11, BR12), design 02-design.md, precedents Reviews 11-15. Nothing installed or published. Method: `tools/build/flare-theme.css` plus the real OutSystems UI copies (Widgets, OutSystemsUI, extra) plus the real OutSystems UI `:root` variables captured from Dev were rendered in headless Chromium (desktop, tablet, phone; light and dark) with the markup the patterns emit and the Flare app bar (`.flare-appbar`); computed styles and contrast were measured, and keyboard focus (Tab) and hover were exercised. Harness: scratchpad `r16/` (`h.js`, `m.js`, `f.js`, `side.js`, screenshots).

**Verdict:** CHANGES REQUESTED

## Summary
Tokens, selectors, specificity against OutSystems UI (including `.tablet/.phone` and `.desktop :hover` variants), no hex, no `!important`, no inline style and the dark surfaces are all good: cards, table, menu, pagination, accordion and side panel are no longer white in dark mode, and the light-mode contrast of every state is at or above 4.5:1. Four MAJOR defects are verified in the rendering: the side panel header and close button sit under the Flare app bar, hovering a tab looks exactly like the active tab (light), the open or hovered active submenu header is illegible in dark (1.89:1), and tags, badges and avatars have white text on light dark-mode colours (down to 1:1). Fix these, rebuild, repeat the read-back gate and re-review.

## Checks
- `oml validate`: Flare_TH 0 errors/0 warnings; FlareShowcase 0 errors, 2 warnings (same as baseline `pub_SHOW8`). `oml check --diff`: 0 introduced in both. `oml review`: TH 1 style sheet changed (144,780 to 157,801 characters), 0 risks; showcase 1 screen added (`Navigation`, 156 widgets), 1 risk = Anonymous on `Navigation` (accepted Dev sandbox, as `Forms` in Review 13 finding 11). Staged TH style sheet read back with `oml describe --css`: 162,059 JSON characters; `check-css.js` ok (0 problems); `nav-data.css` is the last component block of the build.
- Tokens: all 51 distinct `var(--gse-...)` names in `nav-data.css` exist in the build. Values checked against the published tokens: tab indicator 2px, divider 1px, container sizes 32/40/48, interactive sizes 20/24/32, container padding 12/16/24, radii 4/8/16/100%, side panel widths 400/560/960. No hex/rgb literal, no `!important` (build total still 2, pre-existing), 0 `style=` and no CustomStyle in the generator and in the exported `Navigation` screen; the screen sheet is classes with tokens only.
- Selectors: every class used exists in the real OutSystems UI sheets (`.tabs-header-tab`, `.tabs-vertical`, `.tabs-content`, `.breadcrumbs-item`, `.app-menu-links`, `.submenu*`, `.pagination-*`, `.table-header/-row*`, `.card`, `.tag`, `.badge`, `.avatar`, `.section-expandable*`, `[data-block*="AccordionItem"]`, `.sidebar*`). Equal-specificity rules win by order (Flare loads after OutSystems UI). `.desktop .tabs-header-tab(.active):hover`, `.desktop .pagination-button:not(.is--ellipsis):hover`, `.desktop .table-header th.sortable:hover`, `.desktop .submenu-items a:hover` all tie in specificity and win by order: verified in the rendering. `.tablet/.phone` size rules of OutSystems UI outrank Flare on pagination (40px buttons), as decided for buttons and fields: accepted.
- Light contrast (measured, text vs effective background): tab 7.35 / active 13.24, menu 7.35 / 13.24, hover 11.86, pagination 8.79 (hover 8.78), header 13.24 (sorted 8.14), rows 14.29, selected row 10.63, card 14.29, accordion 14.29 (disabled 5.18), breadcrumb 7.35 / 13.24. Dark: tab 8.29 / 16.63, menu 8.29 / 16.63, pagination 7.82 (hover 5.46), rows 14.29, selected 7.33, card and accordion 14.29, breadcrumb 8.29. Tab, menu and accordion indicator 84,118,213: about 3.9:1 on the light page and above 3:1 on the dark page.
- Keyboard focus (Tab, real `:focus-visible`): the global ring (2px, 1px offset, link colour) shows on a tab, vertical tab, menu link, submenu link, pagination button and accordion title, in light and dark. Note: `.app-menu-links a` transitions `all 150ms`, so the ring fades in; not a defect.
- Dark surfaces: card, table rows and header, menu panel, submenu, pagination buttons, accordion and side panel are all on the Flare elevated colours (42,42,46 / header 62,64,68), not white (DEF-09 closed for these components).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI / dark mode / BR12 | `.tag`, `.badge`, `.avatar` with `background-*` | The text colour stays OutSystems UI's `neutral-0` = white in both modes (bridge, DEF-09) while the status colours flip to lighter tints in dark. Measured white text on: secondary 1.00 (invisible), neutral-9 1.00, warning 1.59, neutral-7 1.71, success 2.65, error 3.67, info 4.99; `background-transparent` (primary text) 1.89. The three components share the rule, so badges and avatars fail identically. Light: warning 4.01 (12px text), neutral-5 1.71. S6 restyles these components but did not pair text and fill; the showcase only shows `background-primary`, so it is not visible there. | Set the text colour per fill in dark mode (`[flare-mode="dark"] .tag.background-success, .badge..., .avatar...` and the same for secondary, warning, neutral-5..10, transparent), using a published dark foreground (for example `foreground-container-highEmphasis` flips; or a fixed dark core token marked derived) wherever it reaches 4.5:1. Error (3.67 white; about 4.0 with dark text) cannot reach 4.5 with either: use the tonal pair (`--color-error-light` fill with the accent text) or list it as a Spark-value exception in the S6 QA file. Light warning 4.01: list as a Spark value (DEF-11). |
| 2 | MAJOR | UI / behaviour | `.sidebar { z-index: 100 }` | OutSystems UI uses 140 so the panel covers the header. Flare sets 100 (Spark elevation 2) while its own app bar is 200 (elevation 3, sticky, 64px) and the panel is still `position: fixed; top: 0; height: 100%`. Rendered (desktop, tablet, phone): `elementFromPoint` at the close button returns the app bar, so the panel title and close button are hidden under the app bar and unreachable; on tablet/phone the panel is 100% wide so the whole header is covered. Transform/`sidebar-open` behaviour itself is intact (closed `translateX(102%)`, open `none`). Also 100 now sits below OutSystems UI `.floating-actions-wrapper` 104, `.app-menu-overlay` 104 and `.floating-content[absolute]` 120, which will paint over an open panel. | Either keep OutSystems UI's 140 (covers the app bar, as before), or follow Spark (panel below the global navigation) and move the panel under the bar: `top` and `height` from `--gse-semantic-layout-appBar-height`. Re-render with `.flare-appbar` and click the close button. The showcase demo must use the real fixed panel (see finding 8). |
| 3 | MAJOR | UI / state | `.desktop .tabs-header-tab:hover`, vertical tabs | Hover is identical to active in light mode: the hover indicator is `border/container/edges/hover` = azureBlue-400 = 84,118,213, the same as the active indicator `indicator/default`, the text colour is highEmphasis in both and every tab is semiBold, so a hovered inactive tab looks selected (measured hover:t2 and active t1: same 2px 84,118,213 and 42,42,46). Same on vertical tabs (right bar). In dark the two blues differ only slightly (41,84,203 vs 84,118,213). Spec R8: states must be visible; hover and active must be distinguishable. | Give hover a different cue: for example the neutral edge token (`edges/default`) or `clickInput-enabled` for the indicator, or keep the text at midEmphasis until active. Mark the choice as derived. |
| 4 | MAJOR | UI / dark mode / BR12 | `.submenu.active.open .submenu-item`, `.desktop .submenu.active .submenu-header:hover .submenu-item`, `.app-menu-links a:hover` (touch) | OutSystems UI colours these with `--color-primary` (azureBlue-600 in both modes, bridge) and the Flare rule at line 21 has lower specificity, so they are not overridden. Measured dark: the active submenu header while open or hovered 1.89:1 on the page (1.63 on the menu surface), and on tablet/phone a tapped menu link keeps the sticky `:hover` primary colour at 1.63:1. Light is fine (8.14), but the closed active header is highEmphasis, so the active submenu changes colour when opened. | Add `.submenu.active.open .submenu-item, .desktop .submenu.active .submenu-header:hover .submenu-item` to the highEmphasis rule, and give `.app-menu-links a:hover` (non-desktop) the same colour as the desktop hover. |
| 5 | MINOR | UI / dark mode / BR12 | `.table-header th.sorted`, `th.sortable:hover`, `.sortable-icon` | Header text uses the link colour on the header surface: light 8.14, dark 3.88:1 (text, 14px semiBold, below 4.5). The sort arrows are not restyled (task 6.2 "sort indicators"): OutSystems UI draws them with `--color-primary` = 33,67,162, about 1.19:1 on the dark header, so the sort direction is invisible in dark. | Colour the arrows with the link or indicator token and keep the header text highEmphasis (the arrow plus bold carries "sorted"), or choose a lighter link token for dark. |
| 6 | MINOR | UI | `.tabs.tabs-vertical.tabs-header-right` | Not restyled: the active bar is OutSystems UI's `--color-primary` (2px 33,67,162: 1.89:1 in dark and a different blue from the left variant), and hovering an inactive tab on the right draws both bars (left from OutSystems UI, right from the Flare vertical hover rule, measured). | Add `.tabs-header-right` variants for border-left (indicator, hover) and reset `border-right` on hover. |
| 7 | MINOR | UI / responsive | `.section-expandable .section-expandable-title` | OutSystems UI `.tablet/.phone .section-expandable .section-expandable-title { font-size: calc(var(--font-size-h6) - Npx) }` outranks the Flare rule: title 14px on desktop, 13px on tablet, 12px on phone (measured), so the accordion label is smaller than the table, tab and menu text on small screens. | Add `.tablet/.phone` variants with the token size, or record the shrink as a decision. |
| 8 | MINOR | Coverage | `FlareShowcase/Navigation` | The screen cannot show findings 1, 2, 5 and 6: tags, badges and avatars use only `background-primary`; the side panel is a static demo (`position: static; transform: none`), so the fixed behaviour and the app bar overlap are not exercised; no sort icon on the sorted column; no `tabs-header-right`; no status tags in dark. No `aria-*` and no `role` anywhere (tabs are links without `role="tab"`/`aria-selected`; accordion titles are spans without `aria-expanded`; `<` and `>` buttons have no name; the table has no `aria-sort`); Reviews 13 and 14 asked a showcase to model the accessible markup. | Re-stage with: success/warning/error/secondary/neutral tags (light and dark), a header-right tab set, a sort icon, a real fixed side panel opened by a button, and accessible names/roles. |
| 9 | MINOR | Maintainability | `.submenu-items`, `.sidebar` z-index | Literals 500 and 100 are written although the elevation tokens exist in the build (`--gse-semantic-elevation-7Menu` 500, `-2SidePanel` 100); the comments name them. Standards: use the token where an exact one exists. | Use `var(--gse-semantic-elevation-7Menu)` / `-2SidePanel`. |
| 10 | INFO | Documentation | `docs/derived-values.md`, source markers | The S6 table is present and covers the markers. Header still says 49 markers (the build report lists S6 rows). `.card` (padding), `.tag` (radius lg, label style), `.badge` and `.avatar` rules have no `/* derived */` marker although the register lists them. No row for tablet/phone behaviour (pagination 40px and accordion size from OutSystems UI, side panel 100% wide) nor for the side panel shadow: `--shadow-m/-l` are not bridged, so the OutSystems UI shadows (black 10%) still apply to the submenu and panel, while the comments say no shadow. | Add markers and rows at the next refresh; decide whether to keep the OutSystems UI shadows. |
| 11 | INFO | Scope | R8 group Navigation | The spec lists "tree"; `nav-data.css` has no tree rule and the task list (6.1) does not name it. | Confirm it is out of S6 (OutSystems UI has no tree pattern) and note it. |
| 12 | INFO | Security | `MainFlow/Navigation` | Anonymous screen (rule 7), static content only, accepted by the developer as a Dev-only sandbox (same as `Forms`). | Accepted (developer). |

## Positive notes
- All 51 tokens exist with the Spark values; every derived choice is marked or registered; no hex, `!important` or inline style; the generator is class-based with tokens only.
- Specificity work is sound: the `.desktop :hover` variants (tab active hover, pagination, sortable header, submenu items) are matched one by one and win by order; vertical tab overrides reset the bottom border; the selected row beats hover and stripes; disabled accordion and disabled pagination keep OutSystems UI's lower-emphasis rules.
- Dark surfaces: every container in the slice follows `elevated/default`; borders and stripes read well; the selected row (7.33:1) and hover (8.08:1) are good in dark.
- Focus: the global ring reaches every interactive element of the slice, including the accordion title.
- Side panel widths 400/560/960 are the Spark layout tokens and the `.flare-sidepanel-md/-lg` modifiers do not touch the transform.

## Questions for the author
1. Finding 2: should the side panel cover the Flare app bar (as OutSystems UI does) or sit under it as in Spark? The second needs an offset equal to the app bar height; the first keeps 140.
2. Finding 1: is a dark foreground token acceptable on tags in dark mode, and should error use the tonal pair?
3. Finding 11: is "tree" out of S6?

## What the developer must check in Service Studio at merge
Nothing yet: do not install. After the fixes: Flare_TH style sheet characters equal the new build, Base Theme still OutSystemsUI, 8 resources untouched; FlareShowcase gains only the screen `Navigation` (Anonymous accepted).

## Next step
`os-developer` fixes 1 to 4 (and preferably 5 to 9), rebuilds, repeats the read-back gate (staged style sheet equals the build) and re-renders with the Flare app bar, real OutSystems UI variables, desktop and tablet, light and dark; then Review 17 (light review of the delta). Re-stage the showcase after the theme fixes so QA sees the cases of finding 8.

## Observed conventions
none new

---

# Review 17 (S6 re-review of Review 16; 2026-12-17)

Scope: `Flare_TH.s6b.staged.oml` (baseline `pub_TH12.oml`) and `FlareShowcase.s6b.staged.oml` (baseline `pub_SHOW8.oml`). Nothing installed. Method as Review 16: build CSS plus real OutSystems UI sheets plus real `:root` variables, `.flare-appbar`, headless Chromium, desktop/tablet/phone, light/dark; harness `scratchpad/r16/`.

**Verdict:** CHANGES REQUESTED

## Summary
Findings 2, 3, 4 (desktop), 5, 6, 7, 9 and 10 of Review 16 are fixed and verified. Finding 1 is not: the dark-mode rule that sets the text of every tag, badge and avatar to the page colour makes the neutral and transparent fills unreadable (1.16 to 1.8:1) and leaves info and error below 4.5. One MAJOR remains, plus two MINOR.

## Checks
- `oml validate`: TH 0 errors/0 warnings; showcase 0 errors, 2 warnings (baseline). `oml check --diff`: 0 introduced. `oml review` TH: only the style sheet changed (144,780 to 160,617), 0 risks. Staged style sheet read back with `oml describe --css` is identical to `build/flare-theme.css` (160,617, `===`). `check-css.js` ok, 0 problems. No hex, no `!important` (build total still 2), no `style=` in source or generator. New tokens exist: `border-container-edges-midEmphasis`, `elevation-2SidePanel/-7Menu`, `layout-appBar-height`.
- Finding 2 (side panel): FIXED. Rendered with `.flare-appbar`: `elementFromPoint` at the close button now returns the button on desktop, tablet and phone (button at y=80, below the 64px bar); panel still `fixed`, transform `none` when open, z-index 100, shadow none. Accepted decision: Spark placement under the global navigation (leaves a 64px gap when the OutSystems UI `.header` is used instead of the Flare app bar).
- Finding 3 (tab hover): FIXED. Hover bar 130,156,229 (`edges/midEmphasis`) differs from the active bar 84,118,213, on horizontal, vertical and `tabs-header-right`; text colour is still the same on hover and active, so the bar is the cue. The hover bar is about 2.5:1 on the light page (supplementary cue; the active state keeps 3.9:1): INFO.
- Finding 6 (`tabs-header-right`): FIXED. Active bar is the indicator token in light and dark (84,118,213); hover draws one bar only (left, 130,156,229).
- Finding 4: FIXED on desktop: open or hovered active submenu header is highEmphasis, 13.24 light, 16.63 dark. Tablet/phone sticky `:hover` of a menu link (`.app-menu-links a:hover`, OutSystems UI primary) is not covered: dark 1.63:1 after a tap, see finding 2 below.
- Finding 5: FIXED. Sorted/hover header text highEmphasis (13.24 / 10.39); sort arrows use the link colour (light 33,67,162, dark 130,156,229).
- Finding 7: FIXED (accordion title 14px on desktop, tablet, phone). Finding 9: FIXED (elevation tokens). Finding 10: box-shadow none set on submenu and panel, `.card` padding marked derived.
- Showcase: `make-showcase-nav.js` no `style=`; per the request it now has status tags, `tabs-header-right`, nav elements. Not re-rendered in the real app (static generator).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI / dark mode / BR12 | `[flare-mode="dark"] .tag, .badge, .avatar { color: page-default }` | The rule applies to every fill, but only some fills flip light in dark. Measured text contrast in dark: neutral-1 1.16, neutral-2 1.30, neutral-4 1.38, neutral-3 and neutral-5 1.80, `background-transparent` 1.16 (these were 7.9 to 18.6 before the rule, and transparent 1.89), so the neutral tags, badges and avatars regress to unreadable. Light fills are right: secondary 14.29, warning 9.01, success 5.40, neutral-0/9 14.29, neutral-7 8.37. Still below 4.5 (12px text): info 2.86 (white was 4.99, worse now) and error 3.90 (was 3.67). Light mode unchanged (warning 4.01: Spark value). | Scope the page-colour text to the fills that become light (secondary, success, warning, neutral-0, neutral-7, neutral-9 and similar), keep white on neutral-1..6 and info, and give `background-transparent` the link colour. For error use the tonal pair or list error as a Spark-value exception. |
| 2 | MINOR | UI / dark mode / BR12 | `.app-menu-links a:hover` (tablet/phone) | OutSystems UI sticky hover keeps `--color-primary` text after a tap: dark 1.63:1 (light 8.79). The desktop fix does not reach touch. | Repeat the highEmphasis colour on `.tablet/.phone .app-menu-links a:hover`. |
| 3 | MINOR | Coverage | showcase `Navigation` | Dark-mode tag cases (neutral-1..6, transparent, info) must be on the screen or finding 1 is not visible; side panel demo should also be the real fixed one. | Include them when re-staging after fix 1. |
| 4 | INFO | Scope | "tree" | Not present in OutSystems UI, left out of S6 (answers Review 16 finding 11). | Record as follow-up. |

## Positive notes
- Each fix uses OutSystems UI's own selectors or the narrowest override; no hex, `!important` or inline style; read-back gate equal.
- The side panel is now reachable on all three device classes and keeps the fixed/transform behaviour.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
Nothing yet: do not install. After finding 1: style sheet characters equal the new build, Base Theme OutSystemsUI, 8 resources untouched; showcase gains only screen `Navigation`.

## Next step
`os-developer` fixes finding 1 (and 2), rebuilds, read-back, re-renders dark tag/badge/avatar for every `background-*`; then a light Review 18.

## Observed conventions
none new

---

# Review 18 (S6 light re-review of Review 17; 2026-12-17)

Scope: `Flare_TH.s6c.staged.oml` (baseline `pub_TH12.oml`) and `FlareShowcase.s6c.staged.oml` (baseline `pub_SHOW8.oml`). Nothing installed. Same harness as Reviews 16/17 (real OutSystems UI sheets and `:root` variables, `.flare-appbar`), now with every `background-*` class of tag, badge and avatar (neutral-0 to 10 included).

**Verdict:** APPROVED WITH COMMENTS

## Summary
Review 17 findings 1 and 2 are fixed and verified; finding 3 (showcase tags) is delivered. Gates are clean. Two rarely used neutral fills and error remain below 4.5:1 in dark; they do not block the install.

## Checks
- `oml validate`: TH 0/0; showcase 0 errors, 2 warnings (baseline). `oml check --diff`: 0 introduced in both. `oml review`: TH only the style sheet; showcase 1 screen added, 1 risk = Anonymous `Navigation` (accepted Dev sandbox). Staged style sheet read back equals `build/flare-theme.css` (161,014 characters, `===`); `check-css.js` ok; no hex, no `!important` (total 2), no `style=` in source or generator.
- Dark text contrast, tag = badge = avatar (measured): primary 8.79, secondary 14.29, success 5.40, warning 9.01, info 4.99, neutral-0 14.29, neutral-1 16.63, neutral-2 18.56, neutral-3 7.93, neutral-4 10.39, neutral-5 7.93, neutral-7 8.37, neutral-9 14.29, neutral-10 14.29, transparent 6.20 (link colour). Regression of Review 17 (neutral-1..4, transparent unreadable) is gone.
- Light: unchanged from Review 16 (warning 4.01 and OutSystems UI neutral-5/6 are Spark/OutSystems values; others 5.18 to 14.29).
- Menu touch hover: `.tablet/.phone .app-menu-links a:hover` now highEmphasis (tablet dark hover: white; light 42,42,46).
- `:is()` selectors keep specificity above OutSystems UI's `.tag.background-*` rules (rendered result above).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI / dark mode / BR12 | `.tag/.badge/.avatar` with `background-neutral-6`, `-neutral-8` | Dark text contrast 3.55 and 2.01 (white on the lighter flipped fill). Not in the fixed list; rarely used. | Add neutral-6/-8 to the page-colour list (or list as Spark exception) at the next refresh. |
| 2 | INFO | Accessibility | dark `background-error` | 3.67:1 (12px text), accepted as a Spark-value exception (BR1) by the developer; list it in the S6 QA known-issues file with light warning 4.01. | QA file. |
| 3 | INFO | Scope | "tree" | Not in OutSystems UI, follow-up recorded. | none |

## Positive notes
- Narrow `:is()` scoping fixes the regression without touching light mode.
- Every earlier fix of Review 17 (side panel under the app bar, tab hover bars, right-header tabs, sort arrows, accordion size) is unchanged and still passes.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
Flare_TH style sheet 161,014 characters (equal to the build), Base Theme OutSystemsUI, 8 resources untouched. FlareShowcase: only screen `Navigation` added (Anonymous accepted).

## Next step
Gate APPROVED WITH COMMENTS: `oml install` may proceed. After the developer publishes, `os-qa-tester` checks the real widgets: side panel with the real header, tags in dark, tab hover, sort icon.

## Observed conventions
none new

---

# Review 19 (S7 Feedback, tasks 7.0-7.2, plus the S6 neutral-5/6 follow-up; 2026-12-17)

Scope: `Flare_TH.s7.staged.oml` (baseline `pub_TH13.oml`; `tools/src/components/feedback.css` plus the last rule of `nav-data.css`) and `FlareShowcase.s7a.staged.oml` (baseline `pub_SHOW9.oml`; screen `Feedback`). Nothing installed. Method as Reviews 16-18: build CSS plus real OutSystems UI sheets plus real `:root` variables, `.flare-appbar`, headless Chromium, desktop/tablet/phone, light/dark; harness `scratchpad/r16/fb.js`, screenshots `fb-*.png`, `fbm-*.png`.

**Verdict:** APPROVED WITH COMMENTS

## Summary
No BLOCKER or MAJOR. Selectors, specificity, tokens, stacking (modal above the app bar, toast above it, tooltip above the modal), toast hidden/visible transforms and dark surfaces are verified. Open comments: the dark-mode modal scrim is a white 50% veil, one stacking question about the date picker inside a popup, and known low-contrast pairs listed for QA.

## Checks
- `oml validate`: TH 0/0; showcase 0 errors, 2 warnings (baseline). `oml check --diff`: 0 introduced in both. `oml review`: TH only the style sheet changed, 0 risks; showcase 1 screen added, 1 risk = Anonymous `Feedback` (accepted Dev sandbox). Staged style sheet read back equals `build/flare-theme.css` (166,982 characters, `===`). `check-css.js` ok. 0 hex, 0 `!important` (total still 2), 0 `style=` in `feedback.css`, `nav-data.css` and the generator; no CustomStyle in the exported screen; it has 11 `aria-*` and 12 `role=`.
- Tokens: every `var(--gse-...)` in `feedback.css` exists in the build (including `elevation-5Shroud/6Modal/7Menu/9Toast/10Tooltip`, `border-system-*`, `foreground-container-highContrast-highEmphasis`, `progressAndLoading-progressed`).
- Specificity vs OutSystems UI (all tie at equal specificity and win by order, or are higher): `.alert*`, `div.feedback-message-*` (same `div.` form), `.feedback-message-*  i`, `[data-popover] > .popover-bottom`, `[data-popup-backdrop]` (OutSystems UI 250 and Widgets 100 replaced by 400), `.popup-dialog`, `.tooltip-wrapper`, `.notification(--visible)`, `.spinner`. Rendered: backdrop z 400, dialog 401, popover 500, toast 700, tooltip 800. Elevation order is as designed against the Flare app bar (200).
- Stacking, rendered with `.flare-appbar`: `elementFromPoint` over the app bar returns the backdrop (modal covers it) and over the dialog button returns the button, on desktop, tablet and phone. Toast: hidden `translateY(-108px)` (-200% of 54px, fully off-screen, z 700), visible `translateY(16px)` at right 16px, top element is the toast (it overlays the app bar). Phone: width 360 limited by `max-width: calc(100% - 32px)`.
- Contrast, light / dark (text, measured): alerts and feedback messages 10.45 to 13.03 / 12.91 to 18.29; status icons on the tonal fill (non-text, 3:1): info 5.52 / 3.07, success 5.22 / 6.25, warning 3.66 / 8.13, error 4.83 / 4.99; blank state description 7.35 / 8.29, icon 4.79 / 9.74; popover 14.29 / 14.29; dialog 14.29 / 14.29; toast 14.29 / 14.29; tooltip text 14.29 (white on 42,42,46) / 16.63 (dark text on white); spinner 8.14 / 3.90.
- Dark surfaces: alert fills are dark tints (16,34,81 / 2,36,26 / 61,48,12 / 45,7,14), dialog, popover and toast on elevated/default (42,42,46): no white surface except the tooltip, which is the intended inverse surface.
- S6 follow-up: tag/badge/avatar `neutral-5` and `neutral-6` now 8.37 and 6.01 in light (were 1.71 and 2.38); dark neutral-5 7.93 unchanged; dark neutral-6 stays 3.55 and neutral-8 2.01 (Review 18 finding 1, still open, not worse).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI / dark mode | `.popup-backdrop` | `color-mix(highConstrast-default 50%, transparent)` is white in dark mode, so opening a modal washes the whole dark page to mid-grey (rendered `fbm-dark.png`: page about 143,143,144). The dialog stays dark and readable, but the shroud contradicts the dark theme. Spark publishes no shroud colour. | Use a page-colour or black base in dark (for example a dark token at about 60%), mark it derived; or keep it and note it as a decision. |
| 2 | MINOR | UI / stacking (to verify in Dev) | `[data-popup-backdrop] { z-index: 400 }` | OutSystems UI places the date picker above its popup backdrop with `.portal-class ~ .pika-single.is-bound { z-index: 251 }` (backdrop 250). If the calendar element is appended outside the popup, 251 is now below the 400 backdrop and the calendar would open hidden. The sibling selector suggests it is rendered inside the popup (then it is safe), but this is not verifiable offline. | QA: open a Date Picker inside a popup in Dev; if hidden, raise `.pika-single.is-bound` above 401 inside popups. |
| 3 | INFO | Documentation | `feedback.css` tooltip comment | The comment says the tooltip surface is the same value in both modes; it flips (dark 42,42,46 in light, white in dark; text flips to match, 14.29 / 16.63). Behaviour is correct. | Fix the comment. |
| 4 | INFO | Scope | `.layout-native` / Mobile | OutSystems UI `.layout-native .notification` (`left: 50%; margin-left: -185px`, translateX(0), and `.layout-native .notification--visible`) has higher specificity than the Flare toast rules, so on a Mobile layout the toast stays centred with a mix of `left` and `right`. Not testable in Reactive Web; `.phone .layout-native .feedback-message`-style variants are likewise not covered, and `.phone .feedback-message` stays square and full width. | Cover in the Mobile slice or QA; add `.layout-native` variants if Mobile uses the toast. |
| 5 | INFO | Accessibility | warning icon light 3.66, dark info icon 3.07 | Graphics meet 3:1; text is far above 4.5. Dark neutral-6/-8 tags remain from Review 18. | List in the S7 QA known-issues file. |

## Positive notes
- Alerts and feedback messages use tonal fill, status border and accent icon with 10:1 text in both modes, and the OutSystems UI warning `neutral-10` text exception is overridden consistently.
- Elevation is done with the Spark tokens end to end, and the stacking works against the Flare app bar.
- The toast transform pair (hidden -200%, visible 16px) is clean and removes OutSystems UI's `translateX(-50%)`.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
Flare_TH style sheet 166,982 characters (equal to the build), Base Theme OutSystemsUI, 8 resources untouched. FlareShowcase: only screen `Feedback` added (Anonymous accepted).

## Next step
Gate APPROVED WITH COMMENTS: `oml install` may proceed. After publishing, `os-qa-tester` checks the real widgets (Feedback Message, Notification, Popup with a Date Picker, Tooltip, Popover) on desktop and tablet in both modes; finding 1 can go into the next round.

## Observed conventions
none new

---

# Review 20 (S8 tasks 8.1-8.2: showcase `Index` and the reuse-test module `FlareReuseTest`; light review, 2026-12-17)

Scope: `FlareShowcase.s8.staged.oml` vs `pub_SHOW10.oml` (new screen `Index`) and the new module `FlareReuseTest.s8.staged.oml` vs the empty `FlareReuseTest.oml` (spec `tools/spec-reuse-test.json`). Nothing installed. Read with `oml validate --warnings`, `check`, `review`, `inspect`, `describe`; no rendering needed (no CSS of its own in the new module; the `Index` sheet is classes with tokens).

**Verdict:** APPROVED WITH COMMENTS

## Summary
Both stagings are clean: no errors, no new findings, references exactly as intended, no inline style or own stylesheet in the reuse test, accessible basics present. Only INFO/MINOR comments; `oml install` may proceed (the new module is created by the install of its staged file).

## Checks
- `FlareShowcase`: `oml validate` 0 errors, 2 warnings (identical to `pub_SHOW10`: `ImplicitSelfUserProvider`, `NoErrorHandlingInFlow` on `MainFlow`); `check --diff` 0 introduced, 4 unchanged; `oml review`: 1 screen added, 47 widgets, 1 risk = Anonymous `Index` (accepted Dev sandbox, as the other showcase screens). `Index` links the 9 screens that exist in the module (Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Navigation, Feedback) plus the Light/Dark switch (`SetColourMode`); descriptions per row; the screen sheet holds only `flare-comp-*` classes with `var(--gse-...)`; no hex, no `!important`, no `style=` in the generator.
- `FlareReuseTest`: `oml validate` 0 errors, 2 warnings = `ImplicitSelfUserProvider` (module-level, same as every sandbox module) and `NoErrorHandlingInFlow` on the `Pages` flow (same pattern as `MainFlow` in the showcase; no server logic exists to fail). `oml check`: 0 findings in every category. `oml review`: 4 added (3 references, 1 screen), 1 risk = Anonymous `ReuseHome` (accepted sandbox, never deployed).
- References (R9): only `Flare_TH` (theme `Flare`, `LayoutApp`), `Flare_LIB` (`SetColourMode`; `AppBar` and `SideNav` are imported but unused) and `OutSystemsUI`, plus the system objects; no `CVP_*` or Genesys module. `defaultTheme` = Flare; Base Theme dependency resolves through OutSystemsUI. No entities, server actions, site properties (only the platform `TenantId/TenantName`), integrations or timers.
- Screen `ReuseHome` (flow `Pages`, `isDefault`, layout `LayoutApp`): placeholders are real (AppBarStart, AppBarActions, SideNavItems, MainContent); widgets valid: `Container`, `h1` heading, two `Button`s (`btn btn-primary`, `btn`) calling `SetColourMode` client actions, `Label` with `targetWidget=InName` for the `Input` (`form-control`, bound to local `Name`), a static `table` (`table`, `table-header`, `table-row`), a static toast (`notification notification--visible`, `role="status"`). No `style` other than classes, no CustomStyle, no screen or block sheet (as designed): the app proves the theme alone is enough.
- Security wiring: nothing to wire. The screen is Anonymous by decision (Dev-only, never deployed, static content), the module has no data, no server action and no secret, and `Registered` is listed with no login flow because no business function exists. A real app built on Flare would add roles; this test must not be deployed.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Coverage (R9) | `ReuseHome` / `LayoutApp` | The layout placeholders `AppBarStart`, `AppBarActions` and `SideNavItems` are empty and the `Flare_LIB` blocks `AppBar` and `SideNav` are referenced but not placed, so the reuse test does not exercise the shell it claims to reuse (the reference list says it uses them). | Place `AppBar` and `SideNav` in the placeholders (still no CSS of its own), or drop the unused elements from the claim. |
| 2 | INFO | Accessibility | `ReuseHome`, `Index` | `th` cells have no `scope`; the demo toast is a static `role="status"` that is visible on load (assistive tech announces it once, acceptable for a test). `Index` uses an `Expression` styled as title, not an `h1` (same as the other showcase screens). | Optional: `scope="col"`; keep as is for the sandbox. |
| 3 | INFO | Naming | `PrimaryBtn` | The primary button is named `PrimaryBtn` but its label and action are "Light" (`UseLight`). | Rename to `LightBtn` at the next touch. |
| 4 | INFO | Security | `Index`, `ReuseHome` | Anonymous screens (rule 7), static content, Dev-only sandbox, never deployed: accepted by the developer. | Accepted (developer). |

## Positive notes
- Smallest possible reuse test: three references, one theme, zero own CSS, valid and accessible markup, and the same two baseline warnings as the showcase.
- `Index` gives QA a single entry point to all nine screens with the mode switch.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
FlareShowcase: only screen `Index` added (Anonymous accepted). FlareReuseTest: new module, references Flare_TH, Flare_LIB, OutSystemsUI only; default theme Flare; one screen `ReuseHome`. Do not publish to any environment beyond Dev.

## Next step
Gate APPROVED WITH COMMENTS: `oml install` may proceed. After publishing, `os-qa-tester` runs the reuse test (R9) in Dev: the page must render with Flare tokens, fonts, dark switch and the toast, with no module-level CSS.

## Observed conventions
none new

---

# Review 21 (S8 QA fix: Light/Dark switch on Typography, Foundations, Shell, Icons; light review, 2026-12-17)

Scope: `FlareShowcase.s8b.staged.oml` vs `pub_SHOW11.oml` (generator `tools/make-showcase-modebars.js`). Nothing installed. Read with `oml validate/check/review/describe`.

**Verdict:** APPROVED WITH COMMENTS

## Summary
The change is exactly what was asked and nothing else changed; the switch works the same way as on the other screens. Two cosmetic/placement comments (MINOR) that do not break function.

## Checks
- `oml validate`: 0 errors, 2 warnings (baseline `ImplicitSelfUserProvider`, `NoErrorHandlingInFlow`). `oml check --diff`: 0 introduced, 4 unchanged. `oml review`: 4 changed, 0 risks, 0 new findings; each change is "screen actions UseDark and UseLight added, 1 widget added: container ModeBar" and nothing else (no removed or modified widgets, no other screen touched).
- Actions: `UseLight` / `UseDark` call `Flare_LIB.SetColourMode(Mode "light"/"dark", TargetId "")`, same as `Colours`, `Actions`, `Forms`, `Navigation`, `Feedback`, `Index`.
- Names and a11y: container `ModeBar`, buttons `LightBtn` / `DarkBtn` with visible text "Light" / "Dark", real `Button` widgets (keyboard operable, focus ring from the theme), style `btn btn-subtle` as on the other screens. No inline style, no CustomStyle, no hex or `!important` in the generator.
- Placement: Shell inside the `LayoutApp` `MainContent` placeholder, first element (good). Typography, Foundations and Icons: see finding 1.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UX / placement | `ModeBar` on Typography, Foundations, Icons | The bar is a sibling placed after the `Page` container, so it renders at the very bottom of the screen, after the data table (Icons has about 730 rows, Foundations hundreds). The switch is effectively out of reach; on the other screens it is at the top under the title. | Put `ModeBar` inside `Page`, right after the title (as `Colours` does with its bar). |
| 2 | MINOR | UI | `flare-comp-row` | The class is defined in the screen style sheets of the newer screens, not on these four (verified: absent from the sheets of Typography, Foundations, Shell, Icons; Screen CSS in Reactive is loaded per screen). The two buttons therefore render without the flex row and gap. Function is unaffected. | Use the class each screen already has (for example `flare-showcase-bar` on Typography/Foundations, the existing row class on Icons/Shell) or add the three-line rule to each screen sheet. |
| 3 | INFO | Security | the four screens | Anonymous, static content, Dev-only sandbox: unchanged and accepted. | none |

## Positive notes
- Minimal, consistent with the other showcase screens, no collateral change.

## Questions for the author
none.

## What the developer must check in Service Studio at merge
FlareShowcase: only 4 screens changed (Typography, Foundations, Shell, Icons): 2 screen actions and one `ModeBar` each.

## Next step
APPROVED WITH COMMENTS: `oml install` may proceed; findings 1 and 2 are best fixed in the same generator run if it is re-staged anyway, otherwise they can follow. QA re-checks that the switch toggles light/dark on the four screens.

## Observed conventions
none new


---

# Review 22 (S8b task 8.4: showcase navigation menu, spec v0.4; light review, 2026-12-17)

**Scope:** `FlareShowcase.s9.staged.oml` against published v12 (`FlareShowcase.oml`). Generator `tools/make-showcase-menu.js`.
**Verdict:** APPROVED WITH COMMENTS

## Summary
The change matches spec v0.4 and nothing else changed: new block `ShowcaseMenu(Active)` (Flare SideNav, 10 entries, one `Go<Screen>` action each), instance `Menu` on the 9 screens other than Shell, link `LinkIndex` on Shell. The docking CSS is correct for specificity, stacking and the mobile rule. One MINOR comment on the menu height.

## Checks
- `oml review`: 1 block added, 10 screens changed, 0 risks; `oml check --diff`: 0 introduced, 4 unchanged (baseline). Only the `Menu` instance and the `Page` style changed on each screen; mode bars, actions, roles (Anonymous, Registered) and data untouched.
- **Spec v0.4:** menu reaches all 10 screens (Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Navigation, Feedback), each entry a destination action; `IsActive = Active = "<Screen>"` and every screen passes its own name, so the current entry is highlighted (SideNavItem active class). Shell has `LinkIndex` ("All showcase screens") as first element of `MainContent`. Showcase only; no change to `Flare_TH` or `Flare_LIB`.
- **Page styles:** original classes kept on all 9 (for example `flare-showcase flare-showcase-with-menu`, `flare-icons-page flare-showcase-with-menu`); the class is added, none dropped.
- **No inline styling:** all styles are class names (`flare-showcase-menu`, `flare-showcase-with-menu`); no CustomStyle, no `!important`, no hex; values are `var(--gse-semantic-...)` tokens only. Token names exist in `tools/build/flare-theme.css`: `layout-sideNav-width` (280px, line 726) and `elevation-2SidePanel` (100, line 708).
- **Override wins:** theme `.flare-sidenav` (0,1,0: sticky, top = app bar height, `calc(100vh - appBar)` height; and inside the `max-width: 743px` query `position: fixed`, `z-index` 200, `min(...)` width) is overridden by `.flare-showcase-menu .flare-sidenav` (0,2,0: static, width 100%, height 100%). Higher specificity wins regardless of the order the block and theme sheets load. On mobile `position: static` also neutralises the theme's fixed `left/bottom/z-index`. The mobile query uses the same 743px breakpoint as the theme.
- **Stacking:** menu fixed at z-index 100. Theme popup backdrop 400, modal 401, menu/popover 500, toast 700, tooltip 800: all above it, so modals, popovers and toasts on Navigation and Feedback cover the menu. The Flare `.sidebar` (also 100, fixed on the right, 400px) does not overlap the menu horizontally from 744px up (280 + 400 < 744). The sticky app-bar demo (200) lives inside `Page`, right of the 280px margin.
- **Margin:** `.flare-showcase-with-menu` margin-left does not clash with the screen classes (`flare-comp-page`, `flare-showcase`, `flare-icons-page` set padding / max-width only).
- **Security:** screens keep their roles, no data, no actions beyond navigation; Dev-only sandbox; nothing sensitive. OK.
- **a11y:** the SideNav renders a `nav` with `aria-label` "Showcase screens" and a list; entries are the library's own focusable items.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI | `.flare-showcase-menu .flare-sidenav { height: 100% }` | The `nav` is not a direct child of the fixed `Menu` container: the runtime block wrapper (`OSBlockWidget`) and the SideNav `OpenWrapper` container sit in between, both with auto height. A percentage height inside an auto-height parent computes to `auto`, so the panel is likely only as tall as its 10 entries (not full height), the right border ends mid-screen, and on a very short window the entries beyond the viewport cannot scroll (the fixed container has no overflow). Function is unaffected. Not verified in a browser. | Give the intermediate wrappers the height (`.flare-showcase-menu > .OSBlockWidget, .flare-showcase-menu .flare-sidenav { height: 100% }` plus the OpenWrapper), or simpler: `height: 100vh; overflow-y: auto` on `.flare-showcase-menu .flare-sidenav`. QA checks the look at 1280x720 and 1280x400. |
| 2 | INFO | UX | `ShowcaseMenu` entry `Shell` | The menu is not on Shell, so `Active = "Shell"` is never true there; the entry is never highlighted. Harmless: Shell has its own SideNav and the `LinkIndex` return link. | none |
| 3 | INFO | Governance | spec v0.4 | PO (Gio) confirmation of v0.4 is still pending (header). Showcase is Dev only, no theme or library change. | Record the PO confirmation when received. |

## Positive notes
- Smallest workable approach: reuses the Flare SideNav (dogfoods the library), no screen rebuilt, no widget moved.
- CSS is token-only, with the derived-rule reasons commented, and the specificity trick avoids `!important`.

## Questions for the author
- Was the dock seen in a browser (desktop, <744px)? Finding 1 depends on it.

## What the developer must check in Service Studio at merge
FlareShowcase: block `ShowcaseMenu` added; the 9 screens each gain one `Menu` instance and `flare-showcase-with-menu` in `Page`'s style; Shell gains `LinkIndex`; no other change. Reference to `Flare_LIB` adds `SideNav` and `SideNavItem` (the first is already used by Shell).

## Next step
APPROVED WITH COMMENTS: `oml install` may proceed. Finding 1 can follow in a small CSS-only re-stage if QA confirms the short panel.

## Observed conventions
none new


---

# Review 23 (S8c tasks 8.5 and 8.6: professional showcase, spec v0.5; 2026-12-17)

**Scope:** `.oml/flare/FlareShowcase.s10.staged.oml` against published v13 (`FlareShowcase.oml`). Generator `tools/make-showcase-v5.js`, specs `spec-showcase-v5-delete.json` and `spec-showcase-v5.json`. Read with `oml export/describe/tree/validate/check`; the OutSystems UI copies under the scratchpad `osui/` were read for the CSS reasoning.
**Verdict:** CHANGES REQUESTED (1 MAJOR: the Feedback-message fix is very likely ineffective; small CSS-only re-stage).

## Summary
Structure and content are right: one layout block `LayoutShowcase` (Flare_TH `LayoutApp`, Menu / Light / Dark / Two levels in the app bar, 10 side-nav entries with `IsActive = Active = "<Screen>"`), all 10 screens recreated in it with the same page pattern, plain titles, Index without a link list, Shell without a nested layout, no inline style, no hex, no `!important`, every token exists. Nothing was lost: I compared every named widget, aggregate, local variable, static-entity read, action and access of the 10 old screens with the new ones. The one real problem is defect 1 (feedback messages leaving the page): the `transform: none` reset cannot win against the OutSystems UI entry animation.

## Checks
1. **Spec v0.5 / design addendum:** covered. Layout block with description and input described; AppBarStart = Menu, AppBarActions = Light, Dark, Two levels (hidden below 744px); 10 `SideNavItem`s, each `OnClick -> Go<Screen>`; `MainContent` = pass-through `Content` placeholder. Every screen has `layout = LayoutShowcase`, `Active` = own name, `Page > Header (Title, Lead) > Section*`. Titles plain; Index has intro text only (no `Link`, no `List`); Shell shows `RowTwelve/RowThree/RowTwo` and says the shell around it is the real one; Feedback, Modal, Popover, Tooltip, Toast and Spinner demos sit in `flare-sc-frame`. No slice names left in any title.
2. **Nothing lost (old vs new, `oml export` of all 10 screens):** same aggregates (GetTokens, GetStyles, GetScales, GetIcons), same locals (Actions 5, Forms 5), same widget names in the content, same props and attributes except the intended ones: titles, `Note` text on Shell, class renames to `flare-sc-*`, `ListRecords` on the 3 tab lists, frame class on `MenuDemo` and `PanelDemo`, `Surface` wrappers replaced by sections, `UseLight/UseDark` on demo buttons replaced by `Noop` (Feedback: BlankBtn, DlgOk, DlgCancel; `Noop` added). Removed on purpose: per-screen `Menu`, `ModeBar`, `LightBtn/DarkBtn` (now in the layout), Index link list, Shell's nested layout (`MenuButton`, `WideButton`, `Nav*`, `LinkIndex`), Typography/Foundations bar links, and the chips `TagW`, `TagWS`, `TagG`, `TagGS` (already gone from the generator, see check 7). Tabs, Pagination, Dropdown, Upload, Icons table, modal, toast and popover demos are all still there. Access is Anonymous + Registered on all 10, exactly as v13. Default screen is `Index`.
3. **Defects (reasoned against OutSystems UI / Basic CSS):**
   - Vertical and right tabs: `.tabs.tabs-vertical .tabs-header .ListRecords { flex-direction: column }` is in OSUI; the real block renders `ListRecords`, the demo did not. Adding it is correct (it is also added to the horizontal one, harmless).
   - Forms segmented control: `.flare-sc-section .button-group { display:flex }` (0,2,0) is correct; the demo has no wrapper that gives the flex row.
   - Spinner/blank state: OSUI `.blank-slate-icon { font-size: 70px }`, `.large .blank-slate-icon { 120px }` and `.spinner` is an animation on an element that must be block-level to rotate; replaced by `FlareIcon` (`inbox`, `spinner` both exist in the theme: `.flare-icon-inbox`, `.flare-icon-spinner`) and `inline-block`. OK. Note `.flare-sc-section .blank-slate-icon` (0,2,0) ties with `.large .blank-slate-icon`; the demo is not `large`, so fine.
   - Navigation menu and side panel demos in frames, one gap token for spacing: OK.
   - **Feedback messages (finding 1): not fixed by the CSS as written.**
4. **No inline styling:** all widget `style` values are class names (one existing `If(...)` for `VisualClass` in Foundations); no CustomStyle or `style` attribute on any widget; no hex and no `!important` in the layout sheet or any screen sheet; 313 distinct `var(--gse-semantic-*)` tokens used, all defined in `tools/build/flare-theme.css`. Only literals: 1280px (page max width), 320px and 120px (demo field and label widths), 743px (breakpoint, matches the theme's mobile query). No exact tokens exist for them: INFO.
5. **OnReady JavaScript:** `$parameters.IsNarrow = window.matchMedia('(max-width: 743px)').matches;` then `MenuOpen = not IsNarrow`. No user input, no DOM write, no network, no storage: no data or security issue. It works with `SideNav IsOpen = MenuOpen` (LayoutApp passes `MenuOpen` to `SideNav`). It runs again on every screen (the layout block is created per screen), so a nav entry click on a phone lands on a screen with the menu closed. See finding 3 (flash) and finding 5.
6. **Index as default screen:** acceptable and sensible for a landing page. It is a change that spec v0.5 does not state (finding 6).
7. **Palette chips TagW/TagG removal:** acceptable; they showed the known QA S6 failure (white text 2.13:1 and 2.75:1). The failing contrast is a property of the palette colours, not of the demo; record it so it is not forgotten (finding 7).
8. **Removed generators:** `make-showcase-index.js`, `make-showcase-modebars.js` (and their specs) are deleted; `make-showcase-menu.js` is gone; `make-showcase-v5.js` replaces all three (layout, mode buttons, menu, index). It reads the existing specs `spec-showcase-{colours,foundations,shell,icons,actions,forms,nav,feedback}.json`, all present, and re-applies the `actions-fix` inline. README row added. The old/new comparison above shows the regeneration reproduces the published content.
9. **os-standards, security, TrueChange:** `oml validate` 0 errors, 2 warnings (same as v13); `oml check --diff` 0 introduced, 0 fixed, 4 unchanged (the four `anonymous-screen-server` findings on Colours, Foundations, Typography, Icons, accepted earlier by the developer, Reviews 3 and 14: Dev-only sandbox, static design data). `oml review`: 1 block added, 1 removed, 10 screens recreated; the 21 "risks" are the approved delete and recreate (developer yes, 2026-12-17) and the unchanged Anonymous access. No new roles, no server action, no input from users, nothing escaped differently (Expressions show fixed literals). No consumers of the showcase exist, so recreated screen keys break nothing. Block and its input have descriptions; naming follows `LayoutApp` in Flare_TH.
10. **QA scripts to adapt:** see the list at the end.

## Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | UI / Correctness | FlareShowcase > Feedback style sheet, `.flare-sc-frame .feedback-message` | Defect 1 (messages leave the page, shifted left) is not fixed. In the OutSystems UI/Basic CSS the desktop `.feedback-message` is `position:fixed; left:0/50%` **and** runs `animation-name: feedbackMessageSlideDown; animation-fill-mode: forwards`, whose keyframes end at `transform: translateY(24px) translateX(-50%)`. A running or filled CSS animation overrides every normal author declaration, so `transform: none` has no effect; the 50% shift (about 530px on a 1064px message, as in `evidence/explore/Feedback.png`, right edge at 860px) stays. `.phone .feedback-message` uses `feedbackMessageSlideDownPhone` with the same `translateX(-50%)`; `.feedback-message-autoclose` uses the ThenUp animations. The old reset failed for the same reason. The `.notification`, `.tooltip-wrapper` and popover resets work because those have no animation (QA S7 passed). Not verified live: the log says "not verifiable without publishing", but the CSS can be injected into the published Feedback page with Playwright first. | Add `animation: none;` to the rule (keeps `transform: none; position: static; left: auto`), and raise the specificity so it does not depend on sheet order against `.phone .feedback-message` and `.feedback-message.feedback-message-autoclose` (both 0,2,0 and 0,3,0): e.g. `.flare-sc-section .flare-sc-frame .feedback-message.feedback-message { ... }` or repeat the class. Check live by injecting the rule (desktop and 390px) before the next install, then confirm in QA s8c. |
| 2 | MINOR | UI | `LayoutShowcase`: `.flare-sc-hide-narrow` on `WideButton` | `.flare-sc-hide-narrow { display:none }` (0,1,0) must beat `.btn { display: inline-flex }` of the theme (0,1,0): it works only if the block sheet loads after the theme sheet. Probable but order-dependent. | Use `.btn.flare-sc-hide-narrow` (0,2,0) in the media query. |
| 3 | MINOR | Performance / UX | `LayoutShowcase.InitMenu` on **OnReady** | `MenuOpen` defaults to True and is closed after the first paint, so on a phone the open menu flashes over the page on every screen change. The JavaScript needs no DOM, so it can run earlier. | Run `InitMenu` in the block's OnInitialize (a client JS node with `matchMedia`, no server call) so the first render is already closed on phones; or default `MenuOpen` to False and open it on desktop. |
| 4 | MINOR | Maintainability | Spec / design vs `make-showcase-v5.js` | Default screen changed from Colours to Index; neither spec v0.5 nor the design addendum says so. | Add one line to spec row 0.5 and to the design addendum ("Index is the default screen"). |
| 5 | INFO | UX | `LayoutShowcase` locals `MenuOpen`, `MenuWide` | State lives in the layout instance, so "Two levels" and a manual menu toggle reset on every navigation; on a phone, clicking the entry of the screen already open keeps the menu open over the page (no navigation, no OnReady). Acceptable for a sandbox. | None; QA at 390px should confirm the menu is closed after navigating, and use Menu to close it. |
| 6 | INFO | Accessibility | All screens, `Title` / `Heading` | Titles and section headings are Expressions styled as headings, not heading elements (the old screens were the same). The Light and Dark buttons carry no pressed state. | Optional: render the title as `h1` and the section headings as `h2` through a heading tag; add `aria-pressed` later. Not blocking for a Dev-only sandbox. |
| 7 | INFO | Theme backlog | Palette chips removed | Removing `TagW`/`TagG` hides, but does not solve, the contrast of white text on the yellow and green palette fills (2.13:1, 2.75:1, QA S6). | Keep it in the theme backlog (follow-ups of `aha-card.md`). |
| 8 | INFO | Design | Shell `RowTwelve/RowThree/RowTwo` | `.flare-sc-section .flare-grid { padding-inline: 0 }` removes the 24px grid margin the page text names; the section padding gives the same optical result but QA CS-50 (padding 24) will read 0. | None; adapt the QA assertion (list below). |
| 9 | INFO | Governance | spec v0.5 header, 00-feature.md | PO (Gio) confirmation of v0.5 still pending. KB `02-apps/flare-theme.md` must list the new block and the 10 recreated screens after publish. | Record the PO confirmation; update the KB in the feature after publish (`os-developer`). |

## Positive notes
- Deleted and recreated 10 screens with an exact check: only intended differences. Same widget names kept, so most QA selectors survive.
- One layout and one set of `flare-sc-*` classes replaces five different per-screen page classes: less duplication, tokens only, comments on derived rules.
- Dogfoods `LayoutApp`, `SideNavItem`, `SetColourMode` and `FlareIcon` from the library; no theme change was needed.
- Root-cause work on the tabs, segmented control and blank-state defects is correct and matches the OutSystems UI CSS.

## Questions for the author
- Finding 1: was the reset tested by injecting it into the published Feedback page? If yes with what result? If it was seen working, which animation state was the message in (autoclose class, reduced-motion)?
- Is a re-stage (CSS only for finding 1, plus 2 to 4 if you agree) acceptable before `oml install`? They are small and all in one file.

## QA scripts under `qa/` that depend on removed ids or structure
Adapt before the S8c run:
- `s8b-run.js`: **rewrite.** Uses `.flare-showcase-menu`, `.flare-showcase-with-menu` and the link text "All showcase screens" (all removed). The menu is now `.flare-layout-app .flare-sidenav`; there is no `.flare-showcase-with-menu` margin to measure; Shell no longer has `LinkIndex`; add: menu closed after load and after navigation at 390, active entry per screen, Two levels hidden below 744.
- `s3-run.js` (Shell): the menu now has the 10 screen entries, not Colours/Typography/Scales. `KB nav items focusable` regex still matches "Colours"; `KB Enter activates item (aria-current)` looks for "Scales" and will fail (use "Shell" or "Colours"); `CS-50` expects grid `padL = 24px` (now 0, finding 8); the 375px pass assumes the menu state of the old Shell (now closed on load below 744); the Menu and Two levels buttons are found by role name and still work (the layout block provides them).
- `s5-run.js` line 55: reads `.flare-comp-surface` (removed); use `.flare-sc-section`. `[id$=...]` selectors on Actions keep working (widget names unchanged).
- `s6-run.js`: chips list and the "known low contrast" exceptions include `TagW`, `TagG` (removed; `cs()` returns null and the script throws). Drop them from `chips` and from the exception list (keep `TagE`, `TagX`, `TagN1`, `TagN5` as in the run). Add: vertical and right tabs side by side.
- `s7-run.js`: add the position assertions the old script never had: feedback messages inside `.flare-sc-frame` (bounding box inside the frame) at 1440 and 390; spinner rotates; blank-state icon not overlapping text.
- `s1-run.js`, `s2-run.js`, `s4-run.js`, `s5b-run.js`, `s8-run.js`: no change needed (they use `getByRole('button', {name:'Light'|'Dark'})`, one match in the app bar, and widget-name id suffixes). `s8-run.js` also checks that every screen has the Light/Dark switch: still true. Check the first-load menu state at 390 when any of them runs at phone width.
- Probes `s3-dom.js`, `s3-extra.js`, `s3-gap.js`, `icons-probe.js`, `osui-fetch.js`: open `/Shell` and may read the nested layout DOM; re-check before reuse. `explore.js` is the defect probe and needs no change.

## What the developer must check in Service Studio at merge
FlareShowcase: block `ShowcaseMenu` removed, block `LayoutShowcase` added (24 widgets, 15 actions), 10 screens recreated (new keys, no consumers), default screen Index, access Anonymous + Registered unchanged. References: `Flare_TH.LayoutApp`; `Flare_LIB.SideNavItem`, `SetColourMode`, `FlareIcon`. 2 TrueChange warnings as in v13.

## Next step
CHANGES REQUESTED: fix finding 1 (and ideally 2 to 4) in a CSS-only re-stage, verify the Feedback rule live by injection, then request Review 24 (short). `oml install` waits for that.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Layout | Layout blocks are named `Layout<Purpose>` and wrap a library layout block with placeholders passed through | Flare_TH -> LayoutApp, LayoutBlank; FlareShowcase -> LayoutShowcase | 3/3 (Flare project only) | none new (Flare project only) |
| CSS | Demo-page classes `flare-sc-<part>` defined once in the layout block's sheet (supersedes `flare-comp-*`, `flare-icons-*`, `flare-showcase-*`) | FlareShowcase -> LayoutShowcase | 14 classes, 10/10 screens | none new (Flare project only) |


---

# Review 24 (re-review of Review 23, 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s10.staged.oml` (re-staged) against Review 23 findings 1 to 4. Compared with the Review 23 export with `oml export` of all 10 screens and the layout block.
**Verdict:** APPROVED

## Verification
| Finding | Result |
|---|---|
| 1 MAJOR Feedback messages | Fixed. Feedback style sheet now: `.flare-sc-frame .feedback-message, .flare-sc-frame .feedback-message.feedback-message-autoclose, .phone .flare-sc-frame .feedback-message { position: static; left/right/top: auto; transform: none; animation: none; max-width: none; min-width: 0 }`. The `animation` shorthand also clears the fill-mode, so the keyframe `translateX(-50%)` no longer applies; the three selectors (0,2,0 / 0,3,0 / 0,3,0) beat `.phone .feedback-message` and the autoclose rule. Markup matches: the frame class `flare-sc-frame` is on `FrameFm`, the parent of `FmStack`, and the messages (`FmInfo`, `FmError`, ...) carry `feedback-message feedback-message-<kind>`, so the descendant selector hits all four. The developer's live injection (desktop and 390 wide, all four messages inside the frame) supports it. |
| 2 MINOR hide-narrow | Fixed: `.btn.flare-sc-hide-narrow { display: none }` inside the 743px query. |
| 3 MINOR OnReady flash | Fixed: layout block has `onInitialize = InitMenu`, no OnReady; the action is unchanged (`matchMedia`, then `MenuOpen = not IsNarrow`, no server call). |
| 4 MINOR default screen | Fixed: spec row 0.5 and design addendum ("Index is the default screen of the showcase (it was Colours)") state it; staged default screen is still Index. |

## Nothing else changed
Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms and Navigation exports are byte-identical to Review 23. Feedback differs only in its style sheet; its widgets are identical. The layout block differs only in the two edits above. No inline style, no hex, no `!important`, no new token. `oml validate`: 0 errors, 2 warnings (same as v13). `oml check --diff`: 0 introduced, 0 fixed, 4 unchanged.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | QA | `qa/s8b-run.js`, `s6`, `s5`, `s3`, `s7` | Adapted scripts have not run yet (they need the published page). | Run in QA s8c: menu closed at 390 on load and after navigation, active entry per screen, messages inside frames at 1440 and 390, vertical tabs, segmented controls in a row. |
| 2 | INFO | Governance | spec v0.5 | Review 23 findings 5 to 9 (INFO) stand unchanged; PO (Gio) confirmation of v0.5 pending; KB update after publish. | As in Review 23. |

## Next step
APPROVED: `oml install` may proceed (backup path to be reported), then the developer merges and publishes; QA s8c after "published".

## Observed conventions
none new


---

# Review 25 (S8d, task 8.7, spec row 0.5.1: finishing round; 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s11.staged.oml` against published v14 (`FlareShowcase.oml`). Compared with `oml export` of the 10 screens and `LayoutShowcase`, `validate`, `check --diff`; QA script diffs with `git diff`.
**Verdict:** APPROVED WITH COMMENTS

## Summary
Only what the round claims changed. Colours, Typography, Foundations, Shell, Icons, Actions and Feedback are byte-identical to v14; Index differs by one class on two sections; Forms and Navigation differ only in their style sheets; `LayoutShowcase` differs in CSS, two button class/attribute sets and the new action `SyncMode`. The delete and recreate of the 11 elements is the approved one. No inline style, no hex, no `!important`; every `var(--gse-semantic-*)` token used exists in `tools/build/flare-theme.css` (`border-interactive-tertiary-divider` included). `oml validate` 0 errors, 2 warnings (as v14); `oml check --diff` 0 introduced, 0 fixed, 4 unchanged.

## Checks
1. **App bar buttons:** `.flare-appbar .btn.btn-subtle { border-color: tertiary-divider }` (0,3,0) matches the `btn btn-subtle` buttons (Menu, Light, Dark, Two levels). Mode state: `LightBtn` gets `flare-sc-mode-btn flare-sc-mode-light`, `DarkBtn` `... flare-sc-mode-dark`; the primary fill rule uses `html:not([flare-mode="dark"])` for Light and `html[flare-mode="dark"]` for Dark, plus the same under `:hover`, so the highlight follows the real page attribute and survives screen changes with no model variable. Names and ids unchanged (`getByRole('button',{name:'Light'|'Dark'})` still one match).
2. **SyncMode (safe and correct):** one JavaScript node, reads `document.documentElement.getAttribute('flare-mode')`, sets only `aria-pressed` on `.flare-sc-mode-light/-dark` elements. No data, storage, network, HTML building or user input. Called from OnReady (new instance per screen) and after `SetColourMode` in `UseLight` and `UseDark` (both still go through `Flare_LIB.SetColourMode`, which is the only writer of `flare-mode`). `OnInitialize = InitMenu` from Review 24 is unchanged. Initial static `aria-pressed` (Light true, Dark false) is corrected on ready if the page is already dark.
3. **Accessibility of `aria-pressed`:** correct toggle-button pattern (button with a text label and a pressed state), now also exposed to assistive technology, which the old buttons did not do. The two buttons act as an exclusive pair without a group role (INFO 2).
4. **Right and left tabs:** `.flare-sc-section .tabs-vertical > .tabs-header { flex: 0 0 auto }` matches the staged markup (`TabsV` and `TabsR` are `tabs tabs-vertical`, with direct children `TabsVHead` `tabs-header` and `TabsVContent`). Right: no shrinking of the header, so the first tab text fits.
5. **Forms validation message:** `MsgName` is a `span.validation-message` inside `.form` (the `form card` container) inside `.flare-sc-field`; OutSystems UI has `.form span.validation-message { position:absolute; bottom:-32px; width:100%; white-space:nowrap }` (0,2,1); the new `.form .flare-sc-field span.validation-message` (0,3,1) beats it (static, width auto, wraps), and `.form-control { margin-bottom: 0 }` removes the reserved gap. The Actions screen messages (`MsgError`, `MsgArea`) are not inside a `.form`, so that OutSystems UI rule never applied to them: no regression.
6. **Index cards:** `SectionAbout` and `SectionUse` get `flare-sc-section flare-sc-reading`; `.flare-sc-section.flare-sc-reading { max-width: calc(80ch + 2 * var(--...container-lg-padding)) }` matches `.flare-sc-text { max-width: 80ch }` (the `font-size` in that rule duplicates the text class: harmless).
7. **Navigation extras:** the phone table rules `.phone .flare-sc-section .table thead/tr/td,th` (0,4,1 and up) beat OutSystems UI `.phone .table thead { display:none }`; `.flare-sc-section .card .card-title { padding: 0 0 xs }` matches `CardT` (`card-title` inside `card`) and beats `.card-title` (0,1,0) and `.phone .card-title`. Sections already scroll horizontally (`overflow-x: auto`), so a wide table cannot break the page on a phone.
8. **Nothing else changed vs v14:** confirmed by the comparison above. Anonymous + Registered access, aggregates, locals, actions and widget names are unchanged; Feedback (with the Review 24 fix) identical to v14.
9. **QA scripts (diff against the committed ones):**
   - `s1-run.js` CS-12: expects neutral-0 `#ffffff` in the dark scope too. This follows the documented, reviewed decision DEF-09 (`docs/derived-values.md` lines 16 and 119: neutral-0 white in both modes), so the old expectation was stale; the added neutral-9 checks keep it testing real behaviour. OM-09 url normalisation matches `s8-run.js`: sound.
   - `s2-run.js`: CSS-build-equal is now **stronger** (whole build contained, was head 4000 plus tail 4000, after normalising BOM, CR and resource urls). BASE-headings probes created `h1`-`h3` because the pages have none: acceptable, it still checks the base heading style.
   - `s3-run.js`: "Scales" replaced by "Shell" (entry exists), phone check split into "closed on load" and "fixed once opened": sound. CS-50 and CS-52 **dropped the 24px grid margin assertion** (see finding 1).
   - `s6-run.js`: panel selector `div.sidebar` (the old `[id$=Panel]` matched the 952px section): correct, still asserts 400px, elevated, no shadow. Tag list without TagW/TagG as in Review 23.
   - `s7-run.js`: toast z=700 is checked on a probe `.notification` plus the theme rule (the demo toast is static in its frame); new frame-containment assertions at 1440 and 390 (4 feedback messages, none outside) test real behaviour.
   - `s11-run.js` (new, not yet run): tests message under the input and inside the field, 1px edge on all visible app bar buttons, aria-pressed state before and after Dark, primary fill on the active mode button, tab text not clipped, table header and cells kept, card title and text same left edge, Index cards <= 720px, at 1440 and 390. Assertions are specific and would fail on the v14 defects. Note: the mode-fill check compares against the light primary token only in the default (light) state: fine. It needs "published" first.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | QA | `s3-run.js` CS-50, CS-52 | The grid margin assertion was removed, so nothing now tests the 24px (desktop) and 24px (mobile) space around the Shell grid. The spec v0.5 reason is right (the section padding replaces the grid margin), but the replacement value is untested. | Assert the section padding instead: `.flare-sc-section` `padding-left` equals the token `container-lg-padding` (24px) at 1440 and 390, next to the existing gutter checks. |
| 2 | INFO | Accessibility | `LightBtn`, `DarkBtn` | Two toggle buttons with `aria-pressed` stand for one exclusive choice; a radio group or a segmented control would announce it as one. The 1px edge colour (tertiary divider, about 1.9:1 on white) is below 3:1 for the boundary, but the visible label identifies the control, so it does not fail 1.4.11. | None for a Dev sandbox. The theme backlog item (app bar button variant) is the place to fix both. |
| 3 | INFO | Theme backlog | Theme findings 1 to 4 of the S8d log | Four items for Flare_TH (app bar `btn-subtle` edge, vertical tabs header `flex-shrink: 0`, `.card-title` double padding, `.blank-slate-icon` 70px) are demo workarounds now, not theme fixes. | Keep them in the theme backlog; they affect real apps. |
| 4 | INFO | Governance | spec v0.5 / 0.5.1 | PO (Gio) confirmation still pending; KB `02-apps/flare-theme.md` to be updated after publish. | As in Reviews 23 and 24. |

## Positive notes
- Each fix was proven live with CSS injection before staging, and the selectors match the staged markup, which I checked element by element.
- The mode highlight reads the page attribute, so there is no extra state to keep in step with `SetColourMode`.
- The QA scripts were adapted to the new structure without lowering what they prove, and CSS-build-equal got stronger.

## Questions for the author
- None blocking.

## What the developer must check in Service Studio at merge
FlareShowcase: `LayoutShowcase` and the 10 screens recreated (new keys, no consumers; approved delete and recreate); new client action `SyncMode`; OnReady = SyncMode, OnInitialize = InitMenu; default screen Index; access unchanged; 2 TrueChange warnings as v14.

## Next step
APPROVED WITH COMMENTS: `oml install` may proceed (report the backup path), then merge and publish by the developer; QA runs `s11-run.js` and the adapted scripts after "published". Finding 1 can follow with the QA run.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| CSS | Showcase state classes `flare-sc-<part>-<variant>` driven by page attributes (`flare-mode`) instead of model variables | FlareShowcase -> LayoutShowcase (`flare-sc-mode-light/-dark`, `flare-sc-reading`) | 2/2 | none new (Flare project only) |


---

# Review 26 (S8e, task 8.8, spec row 0.5.2: interactive Navigation demos; 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s12.staged.oml` against published v15 (`FlareShowcase.oml`). Compared with `oml export` of the 10 screens and `LayoutShowcase` (byte comparison), `validate`, `check`, `check --diff`; OutSystems UI CSS in the scratchpad `osui/`; generators and `qa/s12-run.js` read.
**Verdict:** APPROVED WITH COMMENTS

## Summary
Only the Navigation screen changed: Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Feedback and `LayoutShowcase` exports are byte-identical to v15. Nothing was deleted: 7 locals, 9 actions added, 9 container bodies replaced, the style sheet gained 2 lines (none removed). The demos are now real (tabs, submenu, pagination, accordion), the default look matches v15 except the intended accordion change, expressions and bounds are correct, and no inline style, hex or `!important` was added. Comments are accessibility completeness and one missing keyboard check in the QA script.

## Checks
- **Structure kept for the theme CSS:** tabs keep `.tabs`, `.tabs-vertical`, `.tabs-header-right`, `.tabs-header`, `.list ListRecords`, `.tabs-content`, `.tabs-content-tab open`; the header items are now `Link` widgets with class `tabs-header-tab` + `If(TabX = n, " active", "")` (the selectors `.tabs-header-tab`, `.tabs-header-tab.active` and the vertical and right variants match). Pagination keeps `.pagination`, `.pagination-counter`, `.pagination-container` and Buttons with `pagination-button` + `If(CurrentPage = n, " is--active", "")`. Submenu keeps `.submenu open active`, `.submenu-items`, links get `active` from `SubSel`. Accordion keeps `.section-expandable` + `is--open`, `.section-expandable-title` (now a Link, direct child of the item, so `.is--open > .section-expandable-title > .section-expandable-icon { rotate(180deg) }` applies), `.section-expandable-content` + `is--expanded` / `is--collapsed` (OutSystems UI: collapsed = height 0 and `visibility: hidden`, expanded = auto).
- **Default state:** tabs (tab 1 active), submenu (Monthly active), pagination (page 1 active, `<` disabled, "1-10 of 42"), breadcrumbs: same as v15. Pane text is per tab ("Overview content", ...) instead of "Content of the active tab". Accordion: the title is a Link with a chevron span (`.section-expandable-icon`, rotates when open) and each item has a content line; this is the intended change. The chevron comes from the OutSystems UI icon rule (platform FontAwesome), not from the Flare icon font.
- **Expressions and bounds (all checked in the model):** every tab, submenu item and page Button passes `Index` 1, 2 or 3 to `SelectTabH/V/R`, `SelectSub`, `GoPage`. `NextPage`: `If(CurrentPage < 3, CurrentPage + 1, 3)`; `PrevPage`: `If(CurrentPage > 1, CurrentPage - 1, 1)`; `PagPrev` enabled `CurrentPage > 1`, `PagNext` enabled `CurrentPage < 3`; counter `IntegerToText((CurrentPage - 1) * 10 + 1) + "-" + IntegerToText(CurrentPage * 10) + " of 42"` gives 1-10, 11-20, 21-30 (no off-by-one). `ToggleAccA/B` = `not OpenA/B`; locals default TabH/V/R = 1, SubSel = 1, CurrentPage = 1, OpenA True, OpenB False (same as the v15 look). Breadcrumb links call the empty action `Noop`.
- **No `href="#"`, no `javascript:` anywhere on the screen.** Interactivity is client-side only (local variables, no server call, no data, no input from users).
- **Style sheet:** `.flare-sc-section a.section-expandable-title { color: inherit; text-decoration: none }` and `.flare-sc-section .section-expandable-title .section-expandable-icon { margin-left: auto }`: tokens not needed, no hex, no `!important`, specificity above the base link rules. No token used that is missing.
- **TrueChange:** `validate` 0 errors, 2 warnings (as v15). `check` and `check --diff`: 8 findings, 0 introduced, 0 fixed, 8 unchanged (all `anonymous-screen-server` on the static-entity screens, the accepted Dev-only sandbox access; the count is 8 in v15 too, so nothing new).
- **Generators reproduce the model:** `make-showcase-nav.js` and `spec-showcase-nav.json` carry the new widgets, and `make-showcase-v5.js` derives `spec-showcase-s12-nav.json` from the same widgets (9 `replaceWidgets`, `addParts`, one `set styleSheet`), so a full regeneration (`spec-showcase-v5.json`) gives the same Navigation. The edit spec has no delete.
- **Other screens and the layout:** byte-identical, as listed above.
- **`qa/s12-run.js` is sound:** at 1440 and 390 it clicks each tab of the three groups and asserts only that tab has `active` and `aria-selected="true"`, the pane text changes, groups are independent, the vertical indicator colour differs; submenu selection; pagination page, counter text and the disabled ends through the whole path 1, 2, 3, 2, 1; accordion `is--open`, `is--expanded`, `aria-expanded` and content height 0 or more; URL and page unchanged after every click (including the inert demos on Actions, Feedback and Forms); no `href="#"` left; no console or page error. Against the v15 static markup it would fail at the first assertions (no `aria-selected`, pane text, counter), so it tests real behaviour. It is written, not run (needs publish).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | Accessibility | Tabs (`role="tab"` / `tablist` / `tabpanel`) | The ARIA tabs pattern is half done: `aria-controls` / `aria-labelledby` between tabs and pane are missing and all three tabs stay in the Tab order (no roving tabindex or arrow keys). Today this is still better than the v15 static anchors. | Optional for a Dev sandbox: give the panes an id and link them with `aria-controls` and `aria-labelledby`; or drop `role="tab"` and keep plain buttons. Do not claim full tab-pattern conformance in the showcase text. |
| 2 | MINOR | QA | `s12-run.js` | Only mouse clicks are tested. A `Link` without a destination must still be focusable and activate with Enter, otherwise the new tabs, submenu items and accordion titles are not keyboard-operable (the `SideNavItem` Link in Flare_LIB passed this in QA S3, so it is likely, but it is not proved for these widgets). | Add: focus `TabsHT2`, press Enter, assert active and `aria-selected`; same for `AccBT` (Enter and Space is optional); assert `document.activeElement` is the anchor after Tab. |
| 3 | INFO | Accessibility | Pagination | The current page has the `is--active` class but no `aria-current="page"`; breadcrumb links go nowhere (`Noop`), which is fine for a demo but is a link that does nothing. | Optional: `aria-current` on the active page Button; `aria-current="page"` already on the last crumb text. |
| 4 | INFO | Design | Accordion | The default look changed on purpose (chevron and content line); the chevron uses the platform FontAwesome rule of OutSystems UI, so a Flare-only environment without it would show no chevron. | None; same dependency as the real AccordionItem pattern. |
| 5 | INFO | Governance | spec row 0.5.2 | PO (Gio) confirmation of v0.5 still pending; KB `02-apps/flare-theme.md` to be updated after publish (new locals and actions of Navigation). | As in Reviews 23 to 25. |

## Positive notes
- Smallest workable change: edits on the published screen, no delete and recreate, layout and other screens untouched, so the merge diff is limited to Navigation.
- State lives in local variables with clamped actions; the `enabled` expressions make the disabled ends real instead of static markup.
- Widget names and id suffixes kept, so `s6-run.js` selectors (`TabsHT1 a`, `Pag1 button`, `AccA div`) still match.

## Questions for the author
- None blocking. Was a `Link` without destination seen to be focusable in the published page (finding 2)?

## What the developer must check in Service Studio at merge
FlareShowcase, screen Navigation only: 7 local variables (TabH, TabV, TabR, SubSel, CurrentPage, OpenA, OpenB), 9 screen actions (GoPage, NextPage, Noop, PrevPage, SelectSub, SelectTabH/V/R, ToggleAccA/B), tab headers, submenu items, breadcrumb items, pagination and accordion widgets replaced, style sheet +2 lines. Nothing else; 2 TrueChange warnings as v15.

## Next step
APPROVED WITH COMMENTS: `oml install` may proceed (report the backup path), then merge and publish by the developer; QA runs `s12-run.js` (plus finding 2 added) and `s6-run.js` after "published".

## Observed conventions
none new


---

# Review 27 (re-stage of s12 after Review 26: segmented controls and tab ARIA; 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s12.staged.oml` (re-staged 11:48) against published v15 (`FlareShowcase.oml`) and against the Review 26 snapshot of Navigation. `oml export` of all screens and the layout, `validate`, `check --diff`; OutSystems UI and Basic CSS under the scratchpad `osui/`; `tools/build/flare-theme.css` (the segmented rule is at line 1112; `tools/src/components/forms-controls.css` is its source); `qa/s12-run.js`.
**Verdict:** CHANGES REQUESTED (1 MAJOR: keyboard reachability regression; the fix is small)

## Summary
The scope is exactly as announced and the markup still matches the theme selectors. Forms differs from v15 only by `SegOne` and `SegTwo` contents (6 Buttons), locals `SegOneSel` (1) and `SegTwoSel` (3), actions `SelectSegOne/SelectSegTwo`; its style sheet is unchanged. Navigation differs from Review 26 only by `aria-controls`, `aria-labelledby` and `tabindex` on the tabs and panes. Index, Colours, Typography, Foundations, Shell, Icons, Actions, Feedback and `LayoutShowcase` are byte-identical to v15. The roving `tabindex` (0 on the selected item, -1 on the others) was added without arrow-key handling, so inactive tabs and segmented items can no longer be reached with the keyboard, which is worse than Review 26.

## Checks
- **Segmented markup vs CSS:** `div.button-group[role=radiogroup]` is unchanged; items are now `Button` widgets with class `button-group-item` + `If(SegXSel = n, " button-group-selected-item", "")`. The theme selects `.button-group-item`, `.button-group-item.button-group-selected-item` (and `:hover`), `:first-child`, `:last-child`; all match (the Button renders as a direct child of the group, in order). OutSystems UI `.button-group-item` and `.button-group` rules, and the Forms sheet rule `.flare-sc-section .button-group { display: flex }`, apply as before. The style is a literal class list, so the Button widget adds no `.btn` class and no `.btn` styling. Basic CSS gives every `button` `appearance: none; font-family: inherit; font-size: 100%; line-height: 1.25; margin: 0`; the theme rule sets background, border, colour, font family, size, weight, line height, padding and height, so the look is the same. Flex items are blockified, so `button` vs `div` display does not change width. Only visible difference: a `button` centres its label vertically, a `div` kept it at the top of the 32px box (a small improvement; INFO 4).
- **Default state:** SegOne = One selected, SegTwo = Three selected (defaults 1 and 3), as in v15; `aria-checked` follows `If(SegXSel = n, "true", "false")`; `role="radio"` on a `button` is valid. Actions clamp nothing needed (Index is 1 to 3 from fixed arguments; checked `Index` = 1, 2, 3 on all six).
- **Tab ARIA expressions:** `aria-controls = TabsHPane.Id` (and V, R pane ids) on every tab; the pane gets `aria-labelledby = If(TabH = 1, TabsHT1.Id, If(TabH = 2, TabsHT2.Id, TabsHT3.Id))` (and V, R): correct, no off-by-one, and the final branch covers a value outside 1 to 3, which cannot occur (the actions only set 1 to 3). `tabindex = If(TabX = n, "0", "-1")`: if no tab were selected every tab would get -1, again impossible here. The three tabs of a group share one pane, so all point to the same pane id: acceptable.
- **No other change:** Navigation locals, actions and style sheet identical to Review 26; Forms style sheet identical to v15; no inline style, hex or `!important` added; no `href="#"`. `oml validate`: 0 errors, 2 warnings (as v15). `oml check --diff`: 0 introduced, 0 fixed, 8 unchanged (the accepted `anonymous-screen-server` findings). No `--user-approved` needed (nothing deleted; the developer's yes of 2026-12-18 covers the Forms demo change).
- **No keyboard handling exists** in Forms or Navigation: no JavaScript node, no key event, no arrow-key action (checked the exported screens and their actions).

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MAJOR | Accessibility / Correctness | Navigation `TabsH/V/R T1..T3`; Forms `SegOne0..2`, `SegTwo0..2` (`tabindex` expression) | Roving tabindex is only half of the pattern. With `tabindex="-1"` on every inactive tab and segmented item, Tab reaches only the selected item of each group and there is no arrow-key handler, so a keyboard user can never select another tab or option (WCAG 2.1.1 Keyboard). Review 26 had all items in the Tab order, so this is a regression, introduced to answer a MINOR. | Simplest: remove the `tabindex` attribute from the 9 tabs and 6 segmented Buttons (all stay natively focusable; Enter and Space already work). Or implement real arrow-key navigation in a client JavaScript action (Left/Right/Up/Down move focus and selection, Home/End) and keep the roving tabindex. Do not ship one without the other. |
| 2 | MINOR | QA | `qa/s12-run.js` keyboard checks | The new checks activate items by `locator.focus()` then Enter or Space. `focus()` works on `tabindex="-1"` elements, so the tests pass while the defect of finding 1 exists; they also assert the faulty `tabindex` values as the expected result (`segOk`, "only the active tab is in the Tab order"). The test code itself is otherwise sound: state assertions (active class, `aria-selected`, `aria-checked`, pane text, `aria-controls` equal to the pane id, `aria-labelledby` equal to the active tab id), URL and page kept. The segment height check is `>= 32`, too loose for a fixed 32px control. | Reach each item with real `keyboard.press('Tab')` (or Shift+Tab) from the previous focusable and assert `document.activeElement` is the item; if arrow keys are implemented, test them; assert `tabindex` values only in line with the chosen fix; make the height check `=== 32` on desktop. |
| 3 | INFO | Accessibility | Segmented controls | `radiogroup` / `radio` semantics promise arrow-key behaviour in assistive technology; with all items tabbable and no arrows they behave like buttons with `aria-checked`. | Acceptable after finding 1; arrow keys would complete it. |
| 4 | INFO | UI | Segmented items | Button instead of div centres the label vertically inside the 32px item (div left it at the top). | None; improvement. |
| 5 | INFO | Governance | spec row 0.5.2 | Review 26 INFO items stand; PO (Gio) confirmation pending; KB update after publish (now also Forms locals and actions). | As before. |

## Positive notes
- The segmented controls are real now, with the exact theme classes kept, defaults unchanged, no CSS change.
- `aria-controls` and `aria-labelledby` use the runtime `.Id` of the widgets, so ids stay unique per instance.
- Review 26's other points (no `href="#"`, clamped actions, per-tab pane text) are untouched.

## Questions for the author
- Finding 1: do you prefer removing the `tabindex` expressions (fast, no new code) or adding arrow-key handling? The first keeps the review small.

## What the developer must check in Service Studio at merge
Forms: 2 local variables (SegOneSel, SegTwoSel), 2 actions (SelectSegOne, SelectSegTwo), SegOne and SegTwo contents replaced by Buttons. Navigation: as Review 26 plus `aria-controls`, `aria-labelledby`, `tabindex` attributes. Nothing else; 2 TrueChange warnings as v15.

## Next step
CHANGES REQUESTED: re-stage with the fix for finding 1 (and 2 in `s12-run.js`), then a short Review 28. `oml install` waits for that.

## Observed conventions
none new


---

# Review 28 (short re-review of Review 27; 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s12.staged.oml` (re-staged) against published v15 and the Review 27 snapshot; `qa/s12-run.js` (11:51).
**Verdict:** APPROVED

## Verification
| Item | Result |
|---|---|
| Finding 1 MAJOR (tabindex) | Fixed. No `tabindex` anywhere in the exports of Forms and Navigation (0 occurrences). The 9 tabs and 6 segmented Buttons are in the natural Tab order (Links and Buttons are natively focusable, Enter and Space work); `aria-controls`, `aria-labelledby`, `aria-selected`, `aria-checked` kept. |
| Nothing else changed vs Review 27 | Forms: 6 widgets changed, each only by the removed `tabindex` attribute; no widget lost or added; style sheet, locals and actions identical. Navigation: 9 widgets changed, each only by the removed `tabindex`; style sheet, locals and actions identical. |
| Other screens | Index, Colours, Typography, Foundations, Shell, Icons, Actions, Feedback and `LayoutShowcase` byte-identical to v15. |
| TrueChange | `oml validate` 0 errors, 2 warnings (as v15); `oml check --diff` 0 introduced, 0 fixed, 8 unchanged (the accepted anonymous-screen findings). |
| Finding 2 MINOR (test) | Fixed and sound. `tabTo(p, startSel, suffix)` clicks the section heading (so the sequential focus starts there), presses the real `Tab` up to 60 times and returns true only when `document.activeElement.id` ends with the target id; if the item had `tabindex="-1"` or were not focusable it never matches and the check FAILs. No `locator.focus()` is left; Enter and Space are pressed on the element reached by Tab; "Tab moves to SegTwo Two" proves the next item is next in order; the checks `tabindex === null` guard the fix; segment height is `=== 32`. State assertions (active, `aria-selected`, `aria-checked`, pane text, counter, accordion) and URL and page checks are unchanged. Not run yet (needs publish). |

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | Accessibility | Tabs, segmented controls | With every item tabbable and no arrow keys, `tablist` and `radiogroup` behave like button groups with selected state (Review 27 INFO 3). Fully operable by keyboard. | Optional: arrow-key navigation later. |
| 2 | INFO | Governance | spec row 0.5.2 | PO (Gio) confirmation pending; KB update after publish (Navigation and Forms locals and actions). | As before. |

## Next step
APPROVED: `oml install` may proceed (report the backup path), then the developer merges and publishes (Navigation and Forms only change vs v15); QA runs `s12-run.js` and `s6-run.js` after "published".

## Observed conventions
none new


---

# Review 29 (short; S8f, task 8.9, spec row 0.5.3: accordion title as Button; 2026-12-18)

**Scope:** `.oml/flare/FlareShowcase.s13.staged.oml` against the installed/published s12 (`FlareShowcase.oml`, 12:50); OutSystems UI and Basic CSS in the scratchpad `osui/`; `tools/src/components/nav-data.css`; `qa/s12-run.js` (13:06).
**Verdict:** APPROVED

## Verification
- **Scope:** only `Navigation` changed. Index, Colours, Typography, Foundations, Shell, Icons, Actions, Forms, Feedback and `LayoutShowcase` are byte-identical to s12. In Navigation exactly two widgets differ: `AccAT` and `AccBT` go from `Link` + `role="button"` to `Button`, same class `section-expandable-title`, same `aria-expanded` expression, same `ToggleAccA/B`, same child spans (no widget lost or added); locals and actions identical. Style sheet: the rule `.flare-sc-section a.section-expandable-title { color: inherit; text-decoration: none }` is replaced by `.flare-sc-section button.section-expandable-title { background-color: transparent; border: 0; color: inherit; text-align: start }`. No other `a.section-expandable-title` exists, so nothing is orphaned.
- **Look of a `<button>` with that class (reasoned against the CSS):** Basic CSS gives every `button` `appearance: none; font-family: inherit; font-size: 100%; line-height: 1.25; margin: 0`; the theme and OutSystems UI then set on `.section-expandable .section-expandable-title` the font family, size and line height (nav-data.css line 81), `padding` 16px, `display: flex`, `align-items: flex-start`, `cursor: pointer`, `width: 100%`, and `font-weight: 600` when the item is open. These rules (0,2,0) beat the Basic `button` rule and `button.OSFillParent`; the new rule (0,2,1) overrides the remaining UA defaults (background, border, colour, centred text). Closed items have weight 400 (the parent's) as before. `.section-expandable-icon` keeps `margin-left: auto`; `.is--open > .section-expandable-title > .section-expandable-icon` rotates the chevron (the icon is still a direct child). No `:hover` or `:focus` rule targets `.section-expandable-title` in the theme or OutSystems UI (only the accessible-features outline), so there is no lost or doubled state; author `color` also beats the UA `:active` colour. The recorded live numbers (14px, 600/400, Noto Sans, rgb(42,42,46), transparent, padding 16, height 52, `start`, flex, border 0, line-height 20px, icon 16px inside) are consistent with these rules. Box model: the recorded width 1060 at 1440 equals the item's content width, so the title was already border-box, as a button is. Left to live QA.
- **Accessibility:** `Button` is a native button: Tab, Enter and Space both toggle (Link role=button answered Enter only, the Review 26 comment); `role="button"` correctly dropped; `aria-expanded` kept; the collapsed content is still `visibility: hidden`.
- **Styling and TrueChange:** no inline style, no hex, no `!important` in the sheet; no token added. `oml validate` 0 errors, 2 warnings (as s12); `oml check --diff` 0 introduced, 0 fixed, 8 unchanged.
- **`qa/s12-run.js` changes are sound:** for both items (Closed then Open) at 1440 and 390 it reaches the title with real `Tab` (`tabTo`), presses Enter and asserts the state toggled, presses Space and asserts it returned (two separate assertions, so each key is proved). The look check reads computed style of both titles and compares font size, family, colour, background, padding, height, text-align, display, border, line height, the icon's right offset and the width (1060 at 1440, 290 at 390) with the numbers recorded from the Link version, plus weight 600 (open) and 400 (closed) and `tagName === 'BUTTON'`; it runs after the Enter and Space toggles have restored the original state, so the weights are measured in the default state. It would fail if the element were still an anchor, or if any UA default leaked (white or grey background, border, centred text, 13px font). Not run yet (needs publish). Pixel equality is strict on purpose; if it fails on 1px, QA should look at the screenshot before relaxing it.

## Findings
| # | Severity | Area | Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | INFO | QA | `s12-run.js` look check | Height 52 and width numbers assume the same viewport and no scrollbar; a different headless scrollbar width would shift them. | None unless QA sees a 1px difference. |
| 2 | INFO | Governance | spec row 0.5.3 | PO (Gio) confirmation pending; KB note after publish. | As before. |

## Next step
APPROVED: `oml install` may proceed (report the backup path), then the developer merges and publishes (Navigation only); QA runs `s12-run.js` after "published".

## Observed conventions
none new
