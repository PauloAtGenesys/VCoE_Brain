# Spark (spark.genesys.com) study report

Date: 2026-12-15. Method: full crawl of the public site (592 pages from sitemap.xml, server-rendered HTML, a Supernova documentation site), converted to text, analysed by 8 parallel readers. No prior knowledge used; every value below comes from the crawled pages. Inferences are marked (inferred).

## 1. What Spark is
- Site title "Spark: Flare 4.0" (a "Spark 1.0" switch also exists). Documentation of the Genesys design system, WCAG 2.2 AA target.
- Code delivery: web components (`gux-*`, Stencil), npm package `genesys-spark`, `registerSparkComponents()` injects scripts, styles and web fonts. Charts are beta `gux-chart-*-beta`.
- Design delivery: Figma library "Spark: Flare 4.0 - Core". Tokens flow Figma -> Style Dictionary -> CSS variables.
- Page inventory: 393 component pages, 63 foundations, 77 Spark Data, 23 patterns, 19 mobile, 7 resources.

## 2. Token architecture (the part to copy)
- Three levels: `core` (raw palette), `semantic` (designer-facing meaning), `ui` (component specific). Advice on site: use `semantic` first.
- CSS name rule: Figma `foreground/container/high_emphasis` -> hyphens -> camelCase -> prefix `gse` + level -> `--gse-semantic-foreground-container-highEmphasis`.
- Every token is grouped by element type: `container`, `interactive`, `form_control`, `assets`, `overlay`, `system`, `divider`, `focus_outline`, each with sizes xs/sm/md/lg/xl.
- Colour categories: `background`, `foreground`, `border` (name always starts with the category). Backgrounds go only on containers, foregrounds only on content, never swapped.
- Interactive backgrounds have default/hover/active; interactive borders have no states.

## 3. Colour
- 177 colour token rows with light and dark hex plus the core palette step each references (109 palette steps recorded). Full table: A-color-theming.md.
- Core values: primary action #2143a2 (hover #19327a, active #102251), secondary #E7E9F9 / #D5DEF7 / #ADBFF0 (light) with dark #465066 / #485675 / #364a72. Line-density update: secondary default #D4D8F4, hover #C1CFF4; page tone `tonal_subtle` #F2F4F7. Brand orange #ff451a only for logos, never a background.
- Emphasis levels for text: high, medium, low (+ link, disabled not documented).
- Feedback groups (error, warning, success, info, neutral), agent status colours, progress and custom accents exist as `system` tokens. AI uses a gradient (image only, no values).
- Chart palettes: categorical and numerical, 34 rows.
- Dark mode: attribute `flare-mode="dark"` (Flare theme only). Theme (e.g. `legacy`) is chosen once at init, not switchable at runtime.

## 4. Typography
- Urbanist (headings, 400/600/700), Noto Sans (body/labels, 400/600/700), Noto Sans Mono (code, 400).
- 27 styles: heading xl 36/44, lg 24/32, md 18/27, sm 16/24, xs 14/24; overline 12/16 uppercase; subheading 14/20; body lg 16/24, md 14/20, sm 12/18 (each regular, link, bold, semi-bold); code sm 12/16.
- Heading margin-bottom: H1 48, H2 20, widget header 12, H3 16. Max 3 heading levels per page.

## 5. Spacing, size, radius, border
- Base unit 4px (plus 1px and 2px). Container padding/gap: xl 32/24, lg 24/16, md 16/12, sm 12/8, xs 8/4, 2xs 2/2. Interactive padding/gap: xl 16/12, lg 12/8, md 8/4, sm 4/2, xs 2.
- Form field: label-input-helper gap 4; text input padding 12 horizontal; checkbox groups gap 8.
- Sizes: button 32 (sm 24, xl 40, xs 20), container heights 48/40/32/20, text input 32, checkbox/radio 32 hit area (toggle 16), icons 8/16/24/32/48. Accessibility: target 24x24 minimum, 44x44 preferred.
- Radius: container sm 4 (alerts), md 8 (cards), lg 16 (modals); buttons 4; tags 16; inputs 2/4/8; focus outline 2/4/8/16/20/full. Borders 1px edges and dividers, 2px for checkbox focus and active tab indicator.
- Rule: prefer spacing and alignment, then type hierarchy, then subtle background; border or divider only as last resort (line density).

## 6. Layout
- Desktop grid 12 columns, margin 24, gutter 16 (dashboard grid gutter 24); mobile 4 columns, margin 24 (overview says 16, conflict), gutter 12. Fluid, fixed after 1920.
- Breakpoints: Large 1640+, Medium 1160-1639, Small 744-1159, Extra-small 360-743.
- Page template: top app bar 64px, side navigation 280px (one level) or 580px (two levels), collapsible; page colour tonal subtle. No custom scrollbars. Side panel widths 400/560/960. Forms max-width 960; form gaps 16/8/32/48.
- Elevation: 12 levels (page 0 up to tooltip 800 z-index, OS alerts on top), named shadows card (default/hover), side panel, modal, menu, dragged item, toast, tooltip, scroll indicator. Exact box-shadow values are NOT published.

## 7. Icons
- Delivered by one component `gux-icon` (props `icon-name`, `size`, `decorative`, `screenreader-text`); 2,379 icon names, catalogue of 567 glyphs in 18 categories (lists in B-foundations-gux-icon-names.md and B-foundations-glyphs.md).
- Based on Font Awesome (licensed), 16px base, 24 and 32 scaled. Flat, regular stroke; filled only for feedback, alerts, hover/selected. Colour inherits text; utility icons (chevron, close, kebab) use system colours. Tooltip required for ambiguous icons. AI sparkle glyphs restricted to AI components. Naming: by what it shows, dashes.
- Licence status of the icon files for our use: unconfirmed.

## 8. Components (see the C, D1, D2, E, F files)
~75 components documented, each with Figma variants and states, API (properties, events, slots), keyboard and aria guidance, do/don't.
- Actions: Basic, Action, Multi, In-line button, Copy to clipboard, CTA group, Links. Navigation: Tabs, Advanced Tabs, Breadcrumbs, Tree View. Search: Standard, Content.
- Forms: Text field, Text area, Dropdown (single/multi), Checkbox, Radio, Toggle, Range slider, Segmented control, Selector card, Calendar, Time/Time-zone picker, Phone input, Rich text editor, File upload, Color picker, Stepper, Star ratings, Spin button, Field label/help, Form footer, Menus.
- Data display: Avatar, Badge, Tag, Composed Table (sorting, selection, pagination, toolbar, column customise), Status indicator, Filter indicators, Bulk selection toolbar, Accordion, Card, Side panel.
- Feedback: Blank state, In-line alert, Modal, Popover, Progress/spinner/placeholder, Toast (top right, 16px from top, 4px stack gap), Tooltip, Notification indicator. AI: avatar, badge, buttons, indicator, in-line alert, AI form variants, spinner (5 s glow).
- Behaviour rules recorded: dropdowns/menus close on outside click and Esc, one floating menu at a time, stacked modals discouraged, no browser alerts, toasts stack, focus visible on every control, sentence case everywhere.
- Patterns: forms, filters (tiers 1-2 / 3-5 / 6+), import, export, data redaction, themes and modes, page templates. Mobile: max 4 tabs, 6 side-menu items. Charts: rules for labels, legends, tooltips, states.
- UX writing V2 (voice, capitalisation, controlled vocabulary, button label glossary) is captured in B-foundations.md section 10.

## 9. Limits of what could be learned (important)
1. Component visual specs (pixel anatomy, per-state colours, motion durations and easing) are embedded Figma frames, not text. The site text gives them only for a handful of components. Foundations tokens (sections 3-6) are complete, so most component values can be derived from them (inferred), but not read directly.
2. No exact box-shadow values, no letter-spacing, no disabled-state colours, no per-token CSS variable list (only the naming rule), no motion tokens.
3. Several pages are empty or "coming soon": AI Badge code, AI Buttons and AI Indicator code, table/pagination keyboard, Filter Indicator Group, Bulk Selection Toolbar code.
4. Source inconsistencies: mobile margin 24 vs 16; two sets of `*_reduced` status rows; typos `high_constrast`, `costumer`; Text Field page says both multi-line and single-line.
5. The live component docs (apps.inindca.com webcomponents site) and the Bitbucket repo were not reachable or not read; they would give the real CSS. The public npm registry does not have `genesys-webcomponents`; the `genesys-spark` package was not checked.

## 10. What this means for an OutSystems design system
- Spark's model maps well to OutSystems UI: semantic CSS variables for colour, type, space, radius, elevation; components styled through CSS classes on OutSystems UI widgets; fonts via Google Fonts; icons as SVG/font set; dark mode via one attribute on the root.
- Naming collision: "Flare" is already Spark's current generation (Spark Flare 4.0).
- Spark's `gux-*` web components cannot be reused in OutSystems; we restyle native widgets instead.
- Decisions needed before building: theme name, dark-mode attribute, how faithful to Spark values (exact vs adapted), scope of first release (foundations + core components vs all), icon licence (Font Awesome), whether OutSystems module split is style theme + component library.

## Files
All in `...\scratchpad\spark\analysis\`: A-color-theming, B-foundations (+ glyphs, icon names), C-actions-nav-search, D1-forms-1, D2-forms-2, E-data-layout, F-feedback-ai, G-patterns-mobile-data-resources. Raw crawl in `...\spark\pages` and `...\spark\text`.
