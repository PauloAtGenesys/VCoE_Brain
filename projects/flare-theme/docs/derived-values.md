# Derived values register (BR14)

Every value below is **not published by Spark**. It was derived from published tokens, never invented, and is marked `/* derived: reason */` in `tools/src/`. Generated from the sources by `tools/build-css.js` on 2026-12-16 (S1 + S2); reviewed and accepted by the developer (Paulo Resende) on 2026-12-22: keep all (no shadows, disabled style, focus colour, touch heights on tablet and phone, neutral-0 white in both modes, toast width and stack gap, mobile side nav overlay, 17 Spark pairs below 4.5:1).

Spark does not publish: `box-shadow` values, letter-spacing, disabled-state colours, motion durations and easing, per-component pixel anatomy, a focus colour, CSS names for spacing/size/radius/border tokens (derived by the documented naming rule, flagged `name derived` in the generated CSS), AI gradients and the text-highlight colour.

49 derived markers (the build report `build/derived-values-report.md` is the count).

| File | Line | Reason |
|---|---|---|
| src/bridge.css | 9 | OutSystems UI "selected" tint has no Spark token; secondary default is the nearest published tint |
| src/bridge.css | 10 | same as primary-selected, kept as a gradient because OutSystems UI uses it as a background-image |
| src/bridge.css | 11 | no Spark "secondary brand colour"; the high-contrast surface is the closest dark anchor |
| src/bridge.css | 12 | Spark does not publish a focus colour; the link colour is used because it is the one published colour that flips to a readable tint in dark mode (QA DEF-10) |
| src/bridge.css | 13 | inner ring takes the page colour so it stays visible in dark mode |
| src/bridge.css | 16 | OutSystems UI uses neutral-0 both as a surface and as the text colour on coloured buttons; it is kept white in both modes so button text stays readable (QA DEF-09). Dark surfaces (cards, inputs) are restyled with the component slices S5-S7 |
| src/bridge.css | 19 | neutral steps 3-8 map by role (divider, edge, icon, text emphasis); Spark has no 11-step neutral scale |
| src/bridge.css | 20 | see neutral-3 |
| src/bridge.css | 21 | see neutral-3 |
| src/bridge.css | 22 | see neutral-3 |
| src/bridge.css | 23 | see neutral-3 |
| src/bridge.css | 24 | see neutral-3 |
| src/bridge.css | 26 | see neutral-3 |
| src/bridge.css | 30 | the Spark page prints these tonal pairs without a group name; identified by core palette family (pepper = error) |
| src/bridge.css | 32 | honey family = warning, see error-light |
| src/bridge.css | 34 | emerald family = success, see error-light |
| src/bridge.css | 36 | azure family = info, see error-light |
| src/bridge.css | 41 | Spark publishes no header colour; the page colour is used (the S3 app bar has its own derived surface, see src/layout.css) |
| src/bridge.css | 44 | OutSystems UI "display" has no Spark name; heading/xl is the only 36px style |
| src/bridge.css | 48 | Spark names only three heading levels for apps (H1-H3); xs is used for 4th to 6th level |
| src/bridge.css | 49 | see h4 |
| src/bridge.css | 50 | see h4 |
| src/bridge.css | 51 | OutSystems UI base is 16px, Spark's default paragraph is body/md 14px |
| src/bridge.css | 52 | Spark has no size between 14 and 12 besides body/sm |
| src/bridge.css | 53 | see font-size-s |
| src/bridge.css | 64 | Spark has no 40px spacing token; the 40px container size is the published 40 |
| src/bridge.css | 65 | Spark has no 48px spacing token; the 48px asset size is the published 48 |
| src/bridge.css | 69 | OutSystems UI "rounded" is a pill (100px); Spark's 16px tag radius is the nearest published pill |
| src/bridge.css | 70 | Spark names the 100% radius "full", OutSystems UI "circle" |
| src/bridge.css | 72 | Spark has no 2px general border; the 2px focus outline width is the nearest published 2px |
| src/base.css | 5 | the system-ui fallback is ours, Spark names only the family |
| src/base.css | 11 | fallback stack |
| src/base.css | 18 | Spark documents three app heading levels; 4th to 6th reuse heading/xs and the H3 margin |
| src/base.css | 21 | fallback stack |
| src/base.css | 38 | Spark publishes the 2px width and 1px offset but no focus colour; the link colour flips to a readable tint in dark mode |

### S3 (src/layout.css)

| Source | Derived value | Reason |
|---|---|---|
| src/layout.css | App bar surface: `background/container/elevated/default` | Spark does not publish the app bar surface |
| src/layout.css | App bar and side nav bottom/right border: `border/container/edges/default`, 1px | Not published |
| src/layout.css | Side nav surface: `background/container/elevated/default` | Not published |
| src/layout.css | Main area vertical padding: `container/lg/padding` | Not published |
| src/layout.css | Mobile column spans: spans 1-4 take 1 column, 5-12 take the full row | Spark does not say how spans collapse |
| src/layout.css | Mobile side nav overlays the content (fixed, no shroud, no close control) | Not published; the app supplies its own close control |
| src/layout.css | Side nav item hover/active surfaces and radius (`elevated/hover`, `elevated/activeSubtle`, `radius/interactive/sm`) | Not published |
| src/layout.css | Main area uses `flex`, not the grid, between 744 and 1159px both grid and 280px nav apply | Spark does not specify this range |

### S5 round 1 (src/components/actions.css, forms-text.css)

| Source | Derived value | Reason |
|---|---|---|
| actions.css | Button label style body/md/semiBold (small: body/sm/semiBold) | Spark does not publish the button label style |
| actions.css | Class mapping: `.btn-primary` primary, `.btn` secondary, `.btn-cancel` tertiary, `.btn-error` danger; new `.btn-ghost`, `.btn-subtle` | OutSystems UI has no classes for Spark's six accents |
| actions.css | Heights 24/32/40 on `.btn-small`/`.btn`/`.btn-large` (OutSystems UI defaults are 32/40/48) | Spark sizes interactive/sm, md, xl |
| actions.css | Large button padding interactive/xl; gap between adjacent buttons container/sm | Not published |
| actions.css | Disabled: tonalMedium background, lowEmphasis text, no border | Spark does not publish disabled colours |
| forms-text.css | Label style body/sm/semiBold; text area padding sm/md; small field 24px; large field 40px | Not published |
| actions.css | Tablet and phone keep OutSystems UI's 48/40px button heights (touch targets); Spark sizes apply on desktop | Spark publishes no touch size; developer to confirm |
| forms-text.css | Field width is left to the layout (no width: 100%) | Spark publishes no width |
| forms-text.css | Disabled field: tonalMedium background, lowEmphasis text and border | Not published |

### S5 round 2 (src/components/forms-controls.css)

| Source | Derived value | Reason |
|---|---|---|
| forms-controls.css | Check mark geometry (8x4px, 2px stroke) and radio inner dot (6px) | Spark publishes the 16px control and 2px handle border, not the glyph |
| forms-controls.css | Class mapping to OutSystems UI: `[data-checkbox]`, `.radio-button`, `[data-switch]`, `[data-dropdown]`, `.noUi-*`, `.button-group-item`, `.pika-*`, `[data-upload]` | OutSystems UI has no classes for Spark's controls |
| forms-controls.css | Disabled and error states of checkbox, radio, switch, dropdown, upload (tonalMedium, lowEmphasis, edges lowEmphasis; error = clickInput/error) | Spark does not publish disabled colours |
| forms-controls.css | Switch geometry kept from OutSystems UI; only colours from Spark tokens | Spark publishes no switch geometry |
| forms-controls.css | Range slider handle 16px with a 2px ring in the surface colour, offsets -6/-8px | Not published |
| forms-controls.css | Segmented control label style body/md/semiBold, padding interactive/lg, tertiary divider border, radius interactive/sm | Not published |
| forms-controls.css | Calendar surface, padding, radius, today/selected/disabled day colours | Spark publishes no calendar anatomy |
| forms-controls.css | Tablet and phone: checkbox box 16px with centred mark inside OutSystems UI's 32px hit area; dropdown 48px high (chevron kept at OutSystems UI's 20px); desktop dropdown chevron 15px | OutSystems UI touch sizes; Spark publishes none |
| forms-controls.css | Form footer: top divider, `container/lg` gap and padding, `container/sm` gap between buttons | Not published |

### S6 (src/components/nav-data.css)

| Source | Derived value | Reason |
|---|---|---|
| nav-data.css | Tab height 40, padding container/md, label body/md/semiBold; hover indicator `edges/hover`, active indicator `indicator/default` (Spark publishes only the 2px width) | Not published |
| nav-data.css | Breadcrumb current page emphasised (highEmphasis, semiBold) | Not published |
| nav-data.css | Menu surface elevated/default with 1px edges border and radius container/md, z-index 500 (elevation menu); no shadow (Spark publishes no shadow tokens) | Not published |
| nav-data.css | Pagination: 32px buttons, current page = primary, others ghost on elevated surface | Not published |
| nav-data.css | Table: header and row height 40 (design), compact 32, tall 48; padding container/sm; header label body/md/semiBold; outline `dataTable/default`, radius container/md; stripes tonalSubtle, hover elevated/hover, selected elevated/activeSubtle | Not published (row height 40 is from the design) |
| nav-data.css | Card: elevated/default, 1px edges border, radius container/md (8), padding container/md | Spark gives radius and border in the design; padding not published |
| nav-data.css | Tag radius interactive/lg (16), heights 20/24/32, label body/sm and md semiBold; badge radius full; avatar radius full | Sizes not published |
| nav-data.css | Accordion: elevated/default, open item top bar = tab indicator, title body/md/semiBold | Not published |
| nav-data.css | Dark mode tag, badge, avatar text = page colour (white on primary); tab hover bar neutral (`edges/midEmphasis`) so it differs from the active bar; sorted header and sort arrows use highEmphasis and link colour | OutSystems UI keeps white text on lighter dark-mode colours; hover must differ from active |
| nav-data.css | Side panel starts below the 64px app bar (top and height offset) and keeps z-index 100 | Spark stacks the side panel under global navigation (200) |
| nav-data.css | Side panel default 400 (small), `.flare-sidepanel-md/-lg` 560/960, border-left edges, z-index 100 (elevation side panel); full width on tablet and phone | Widths are Spark tokens; the rest not published |

### S7 (src/components/feedback.css) and S6 follow-up

| Source | Derived value | Reason |
|---|---|---|
| feedback.css | Alert and feedback message: tonal fill (`clickInput/tonalSubtle`, Variant2 warning, Variant3 success, Variant5 info), status border, accent icon colour, padding container/md, text body/md | Spark publishes the status colours, not the banner anatomy |
| feedback.css | Blank state: low-emphasis icon, mid-emphasis description | Not published |
| feedback.css | Modal: backdrop = high-contrast surface at 50% (`color-mix`), dialog radius container/md, padding container/lg, no shadow; z-index 400/401 (elevation scale) | Spark publishes the elevation order only |
| feedback.css | Popover: elevated surface, 1px edges, radius container/md, z-index 500 | Not published |
| feedback.css | Tooltip: OutSystems UI surface (same value as high contrast), text `highContrast/highEmphasis`, radius container/sm, padding, z-index 800 | Not published |
| feedback.css | Toast: top right 16px (Spark rule), width 360, elevated surface, z-index 700; the 4px stack gap is not built (OutSystems UI shows one toast at a time) | Width and surface not published |
| feedback.css | Spinner colour `progressAndLoading/progressed` | Not published |
| nav-data.css | Tag, badge, avatar on neutral-5 and neutral-6: high-emphasis text | White text 1.71:1 on the light fill |

## Known visual consequences

- `--color-neutral-0` is white in both modes (QA DEF-09). Surfaces that OutSystems UI paints with neutral-0 (cards, inputs, popups) stay white in dark mode until the component slices S5-S7 restyle them.
- `--color-focus-outer` and the `:focus-visible` outline use the link colour (QA DEF-10).
- Several Spark-published colour pairs are below 4.5:1 (QA DEF-11, 17 pairs). They are Spark's own values and are kept (BR1); listed in 08-qa-s1.md.
