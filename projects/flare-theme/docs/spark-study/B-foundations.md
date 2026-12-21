# Spark: Flare 4.0 - Foundations (Agent B extract)

Source: crawled spark.genesys.com text files. Facts only; **(inferred)** marks inferences; **NOT DOCUMENTED** marks values the docs do not state. Parts 2-3 (iconography glyph list, UX writing, AI, getting started) continue in this file after this block.

Token naming rule (elevation Code page): Figma `shadow/2_side_panel` -> Style Dictionary replaces `/` with `-` -> snake_case to camelCase (`shadow-2SidePanel`) -> prefix `gse` + level (`core`, `semantic`, `ui`) -> `--gse-semantic-shadow-2SidePanel`. "Test with `semantic` first." Figma: type `semantic` in the styles search. CSS names are documented only where shown below; others follow the same rule **(inferred)**.

---
## 1. Home (line density update)
| Item | Old | New |
|---|---|---|
| `tonal_subtle` page colour | #F5F6FA | #F2F4F7 (neutral, less blue/purple/pink) |
| Secondary button default | #E7E9F9 | #D4D8F4 |
| Secondary button hover | #D5DEF7 | #C1CFF4 |
Site: "Spark: Flare 4.0" (also a "Spark 1.0" switch), WCAG 2.2 AA-compliant components; Dark Mode, V4 migration guide exist elsewhere. Foundations overview lists: Color, Typography, Spacing, Sizing, Border Radius, Box Shadow, Iconography, Borders, Theming, Accessibility, Ability Diversity, Palette.

---
## 2. Typography
### 2.1 Font families
| Role | Family | Token |
|---|---|---|
| Headings + subheadings | **Urbanist** | theme "headings" family (CSS var NOT DOCUMENTED) |
| Body + labels | **'Noto Sans'** | theme "body" family |
| Code | **Noto Sans Mono** | `Font Family / theme / font_family / code` |
Families switch with the theme. Weights: Urbanist 400/600/700; Noto Sans 400/600/700; Noto Sans Mono 400. Getting-started recommends linking stylesheets for Urbanist and Noto Sans before app start. **Letter-spacing: NOT DOCUMENTED** (overline is only "uppercase").

### 2.2 Text styles (family weight size/line-height)
| Style (Figma) | Weights | Size/LH | Use |
|---|---|---|---|
| heading / xl | bold 700, semi_bold 600 | 36px/44px | display headers, landing page main header, h1/h2 |
| heading / lg | bold 700, semi_bold 600 | 24px/32px | page main header, h1/h2 |
| heading / md | bold 700, semi_bold 600 | 18px/27px | 3rd level, h3 |
| heading / sm | bold 700, semi_bold 600 | 16px/24px | 4th level, h4 |
| heading / xs | bold 700, semi_bold 600 | 14px/24px | 5th-6th level, h5/h6 |
| overline ("eyebrow") | 600 | 12px/16px, uppercase | concise text above a header; low emphasis colours; never a stand-alone heading or window title |
| subheading | bold 700 / semi_bold 600 / regular 400 | 14px/20px (Urbanist) | directly below a heading; high/moderate/low emphasis; medium emphasis colours |
| body / lg | 400, link 600+underline, bold 700, semi_bold 600 | 16px/24px (Noto Sans) | intro paragraphs |
| body / md | same four variants | 14px/20px | most paragraphs |
| body / sm | same four variants | 12px/18px | captions, disclaimers, small print |
| code / sm | 400 (Noto Sans Mono) | 12px/16px | code blocks only |
Total 27 styles (10 heading + overline + 3 subheading + 12 body + code). Headings pair with high emphasis colours (bold = high, semi_bold = moderate); body regular with medium emphasis; link with link colours.

### 2.3 CSS variables (confirmed)
| Property | Figma | CSS |
|---|---|---|
| H1 text style | semantic/heading/md/bold | `--gse-semantic-heading-md-bold` |
| H2 and widget header text style | semantic/heading/sm/bold | `--gse-semantic-heading-sm-bold` |
| H3 text style | semantic/heading/xs/bold | `--gse-semantic-heading-xs-bold` |
| Overline | semantic/heading/overline | `--gse-semantic-heading-overline` |
| H1/H2/H3/overline margin bottom | typography/heading1..4/margin_bottom | `--gse-semantic-typography-heading{1,2,3,4}-marginBottom` |
| Widget header vertical margins | container/sm/padding | `--gse-semantic-container-sm-padding` |
Other styles **(inferred)**: `--gse-semantic-<heading|body|subheading|code>-<size>-<weight>`.

### 2.4 Heading usage
| Level | Style | Margin below |
|---|---|---|
| Heading 1 (header component; marketing display text excepted) | heading/md/bold | 48px (may be more) |
| Heading 2 (next header, section) | heading/sm/bold | 20px |
| Widget header / section cards | heading/sm/bold | 12px (container/sm/padding) |
| Heading 3 (subsections, Field Set headers) | heading/xs/bold | 16px |
| Overline (4th level, sparingly) | semantic/heading/overline | 16px (page cites heading3 token, token list says heading4) |
Avoid more than 3 levels (Page/section/subsection); rethink layout (steps, panels) instead.
A11y: WCAG 1.4.3 AA 4.5:1 text, 3:1 large (18pt, or 14pt bold); AAA 7:1 / 4.5:1; do not rely on size/weight alone for status, errors, required actions.

---
## 3. Spacing (multiples of 4, plus 1px/2px)
Tokens by element type and size (gap, padding, margin, offset). Figma: "gap" variable on auto-layout item spacing, "padding" variable on padding inputs. Sizes may be doubled for bigger spacing. CSS names NOT DOCUMENTED (only `--gse-semantic-container-sm-padding`).
| Token | gap | padding | margin/offset | Use |
|---|---|---|---|---|
| container / xl | 24px | 32px | | xl containers; default padding of large containers like modals |
| container / lg | 16px | 24px | | modal gap; card horizontal padding |
| container / md | 12px | 16px | | modal gap; alert padding |
| container / sm | 8px | 12px | | alert gap; tooltip padding; widget-header margin |
| container / xs | 4px | 8px | | card gap; eyebrow container padding |
| container / 2xs | 2px | 2px | | tags |
| interactive / xl | 12px | 16px | | xl interactive components |
| interactive / lg | 8px | 12px | | large |
| interactive / md | 4px | 8px | | medium |
| interactive / sm | 2px | 4px | | small |
| interactive / xs | | 2px | | extra-small |
| form field (unnamed) | 4px | 8px | | label, input, helper text gap |
| form_control / field / text_input / medium | | 12px | | text input horizontal padding |
| form_control / field / text_input / small | | 8px | | input vertical padding |
| form_control / field / click_input | 8px | 4px | | checkbox/radio groups |
| form_control / field / grouped_input | 8px | | | grouped inputs |
| divider / lg, md, sm, xs | | md 4px | margin 8, 4, 2, 1px | |
| focus_outline | | | offset 1px | |
Rules: more space = more importance; consistent paddings/sizes; align to exact spacing; no arbitrary values. A11y (WCAG 1.3.1): spacing groups related items but never the only signal; pair with labels/headings.

---
## 4. Size (4px increments)
Figma: size variable on height, width, min/max width/height. CSS names NOT DOCUMENTED.
| Token | Value | Property | Use |
|---|---|---|---|
| container / xl | 48px | height | calendar header |
| container / lg | 40px | height | datatable cell |
| container / md | 32px | height | min for medium container, button bar |
| container / sm | 20px / 32px | min_height / height | tooltip |
| container / xs | 16px / 20px | min_height / height | tag |
| container / 2xs, 3xs, 4xs | 12 / 8 / 4px | size | |
| interactive / xl | 40px | size | large button |
| interactive / md | 32px | size | button |
| interactive / sm | 24px | size | small button |
| interactive / xs | 20px | size, height, width | small link, RTE colour swatches |
| form_control / text_input / lg | 98px | height | |
| form_control / text_input / md | 32px | height | |
| form_control / click_input / md | 32px | size | checkbox, radio |
| form_control / click_input / sm | 16px | size | toggle |
| divider (unnamed) | 1px width; 4px height (tracks, e.g. slider); 2px width (active tab indicator) | | |
| assets / xs, sm, md, lg, xl | 8, 16, 24, 32, 48px | size | icons; xl = avatar |
A11y: WCAG 1.4.4 (200% resize); 2.5.8 target size 24x24px with spacing or 44x44px preferred; no fixed heights for text containers; hit area matters. `interactive/xs` 20px is under 24px **(inferred: needs extra hit area)**.

---
## 5. Layout and grids
### 5.1 Grid styles
| Style | Screen (px) | Content-safe (px) | Columns | Margin | Gutter | Width |
|---|---|---|---|---|---|---|
| Column grid Desktop | 1024+ | 1000+ | 12 | 24px | 16px | Fluid, fixed after 1920px |
| Column grid Mobile | 320-767 | 320-767 | 4 | 24px | 12px | Fluid |
| Dashboard grid (desktop only) | 1024+ | 1000+ | 12 | 24px | 24px | Fluid, fixed after 1920px |
Conflict: the layout overview says mobile margins are 16px. Container padding grids: Large 32px, Medium 24px, Small 16px; Gadget and Widget column grids "coming soon". 12 columns split into halves and fourths; gutters are multiples of the base unit.

### 5.2 Breakpoints
| Breakpoint | Viewport (px) | Grid | Type | Devices |
|---|---|---|---|---|
| Large | 1640+ | Desktop | Fixed after 1920 | desktop/display |
| Medium | 1160-1639 | Desktop | Fluid | desktop |
| Small | 744-1159 | Desktop | Fluid | tablet/laptop |
| Extra-small | 360-743 | Mobile | Fluid | mobile |
Also: "Mobile" 320-767, "Desktop" 1024+. Frames to design: 375 (mobile); 1920/1440/1280 (desktop). Page Layout Figma variants: lg 1441+ (template page: 1440+), md 1025-1440, sm 480-1024 (overview marks sizes "out of date"). Fluid = % widths, constant margins/gutters; Fixed = constant container, margins grow.

### 5.3 Page template
Top app bar height 64px (constant). Side navigation 280px (one level) / 580px (two levels) / hidden when collapsed; compresses the content-safe area. Content-safe area uses the grids (nested in `main_stage`). Safe-area with menu open: 1280 -> 1000, 1440 -> 1160, 1512 -> 1232, 1728 -> 1448. Figma "Page Layout" component with slot `page-content-slot`, menu/breadcrumb toggles. Advanced template "coming soon".

### 5.4 Layout rules
Principles: predictability, consistency, responsiveness. Default page colour tonal subtle; use tonal_subtle/tonal_medium to group instead of borders; max 3 nested section levels; no colour+border together; keep borders when meaningful. **No custom scrollbar component**; use native scrollbars. A11y: WCAG 1.3.1, 1.3.2, 2.4.3, 1.4.10 (320px width, 400% zoom); semantic HTML; DOM order = visual order.

---
## 6. Elevation (12 levels; exact box-shadow values NOT DOCUMENTED)
| Lvl | Name | z-index var | z | Shadow var |
|---|---|---|---|---|
| 0 | Page | `--gse-semantic-elevation-0Page` | 0 | none |
| 1 | Card | `--gse-semantic-elevation-1Card` (+ parent z-index) | 1 | `--gse-semantic-shadow-1Card-default`, hover `-1Card-hover` |
| 1 | Sunken surface | same | 1 | none (darker background) |
| 2 | Side panel | `--gse-semantic-elevation-2SidePanel` | 100 | `--gse-semantic-shadow-2SidePanel` |
| 3 | Global navigation | `--gse-semantic-elevation-3GlobalNavigation` | 200 | none |
| 4 | Copilot | `--gse-semantic-elevation-4Copilot` | 300 | `--gse-semantic-shadow-2SidePanel` |
| 5 | Shroud | `--gse-semantic-elevation-5Shroud` | 400 | none |
| 6 | Modal | `--gse-semantic-elevation-6Modal` | 401 | `--gse-semantic-shadow-6Modal` |
| 7 | Menus | `--gse-semantic-elevation-7Menu` | 500 | `--gse-semantic-shadow-7Menu` |
| 8 | Dragged items | `--gse-semantic-elevation-8DraggedItem` | 600 | `--gse-semantic-shadow-8DraggedItems` |
| 9 | Toasts | `--gse-semantic-elevation-9Toast` | 700 | `--gse-semantic-shadow-9Toast` |
| 10 | Tooltips | `--gse-semantic-elevation-10Tooltip` | 800 | `--gse-semantic-shadow-10Tooltip` |
| 11 | OS/Browser alerts | native | top | n/a |
Figma shadow names: shadow/1_card/default, 1_card/hover, 2_side_panel, 6_modal, 7_menu, 8_dragged_items, 9_toast, 10_tooltip, scroll_indicator (`--gse-semantic-shadow-scrollIndicator`). Floating buttons: menu shadow + side-panel z-index. Deprecated: `--gse-semantic-container-{lg|md|sm}-boxShadow-{offSetX|offsetY|blur|spread|color|type}` -> lg: `--gse-semantic-shadows-5Modal-*`; md: `--gse-semantic-shadows-6FloatingMenu-*` (Figma doc says shadows/1_card/hover); sm: `--gse-semantic-shadows-1Card-default-*`. One floating menu at a time; stacked modals discouraged (manual z-index); do not use browser alerts for information. A11y: WCAG 1.4.11, 2.4.7, 2.4.11, 1.4.13.

---
## 7. Borders and radius
### 7.1 Radius
| Token | Value | Use |
|---|---|---|
| container / sm | 4px | in-line alert |
| container / md | 8px | cards |
| container / lg | 16px | modals |
| container / full | 100% | circles |
| interactive / sm | 4px | buttons |
| interactive / lg | 16px | tags |
| interactive / xl | 100% | slider handle |
| form_control / text_input / sm, md, lg | 2px, 4px, 8px | inputs |
| focus_outline / xs, sm, md, lg, xl, full | 2, 4, 8, 16, 20px, 100% | icons, input, checkbox, segmented control, toggle, avatar |
### 7.2 Border width
| Token | Value |
|---|---|
| container / edges (cards, menus, popovers) | 1px |
| container / divider | 1px |
| focus_outline / sm (e.g. rating stars) | 1px |
| focus_outline / md (e.g. checkbox) | 2px |
| text inputs edges / dividers | 1px / 1px |
| click inputs handle (toggle) | 2px |
| interactive / divider / lg, sm | 2px, 1px |
| interactive / edges (outlined button) | 1px |
No Figma border styles: apply border colour + width. CSS names NOT DOCUMENTED. Line density: prefer spacing/alignment, then typographic hierarchy, then subtle background; border or divider only as last resort. A11y: WCAG 1.4.11 3:1.

---
## 8. Iconography
| Topic | Rule |
|---|---|
| Library | Font Awesome (licensed); resized to fit 16px box, scalable to 24/32 |
| Sizes | 16 (assets/sm), 24 (md), 32 (lg); gux-icon `size`: inherit (default), small, medium, large |
| Style | flat; regular stroke standard; filled/solid only for feedback, alerts, hover/selected; rounded corners and end caps |
| Colour | non-utility icons inherit text colour; utility icons (chevron, close, kebab) use system colours for all states; status icons use semantic colours |
| Layering | slash default backslash `\`; badge ~9px on 16px base; counter 12px; indicator duotone allowed, Core Tomato if generic |
| Naming | by what it shows; short; dashes; FA `[core]-[style]`; wizard `[style]-[core]-[modifier]`; custom `custom-[shape]-[core icon]-[direction]-[overlay]-[modifier]-[style]` e.g. `custom-message-bell-regular`; do not rename FA files |
| Tooltips | required for AI/restricted icons, slashed icons, ambiguous or custom/brand icons, label-less critical actions; not for decorative or universally understood icons |
| A11y | decorative hidden (`decorative`), semantic named (`screenreader-text`); WCAG 1.1.1, 1.4.1, 1.4.11, 2.5.3 |
| AI | sparkle standalone only for Copilot; combine sparkle with icons in a corner; AI Indicator icon only on AI Indicator and AI in-line alert; restricted AI glyphs: custom-ai-anomaly-solid, custom-ai-checkbox-partial-regular, custom-ai-checkbox-solid, custom-ai-doc-regular, custom-ai-guides-regular, custom-ai-input-regular, custom-ai-radio-regular, custom-sparkle-solid, custom-sparkles-solid, generating-solid, etc. |
**Delivery:** web component `gux-icon` (Stencil; Genesys Web Components) with props `decorative` (boolean, false), `icon-name` (union of 2379 names, listed in `B-foundations-gux-icon-names.md`), `screenreader-text` (string), `size`. Used by ~75 components. Sprite/font/SVG internals NOT DOCUMENTED. Glyph catalogue (567 names in 18 categories) in `B-foundations-glyphs.md`.

---
## 9. Getting started
Design: Figma > Assets > Add more libraries > "Spark: Flare 4.0 - Core".
Code: `npm install genesys-spark`; set `lang`; `import { registerSparkComponents } from 'genesys-spark'; await registerSparkComponents();` (charts: `registerSparkChartComponents`). The call injects script and style tags (shared CDN, lazy-loaded Stencil components, shared browser cache) and web fonts if absent. CSS import/token inclusion beyond this: NOT DOCUMENTED.

---
## 10. UX writing V2 (condensed)
- Principles: user-centered, clear and simple, consistent, trust and transparency. Voice constant (friendly confident expert, customer-focused, optimistic, direct "you", simple). Tone shifts: empathetic (errors, warnings, empty states), respectful (security, billing, data loss), casual (onboarding, tooltips, confirmations), thoughtful (always).
- Reading level 6th-8th grade (10th-12th for expert audiences); sentences 15-20 words, max 25; one idea each; front-load; short words ("use" not "utilize"); no jargon; consistent terms. Active voice default; passive only for unknown actor, non-blaming errors, result focus. Second person "you", product "we"; first person only in CTAs ("Start my free trial"). Naming: by function, one name per concept, no codenames.
- Capitalisation: sentence case for titles, body, labels, CTAs, buttons, tooltips, blank states, headings, toasts, links; title case for Genesys/brand names, personas, product features, professional titles; all caps only for acronyms and file extensions, never emphasis or buttons.
- Contractions: use common ones; not for destructive actions; avoid -is/-has/-was/-does/-would/-have forms; "cannot" allowed for emphasis in cautions.
- Punctuation: periods in body, not in CTAs/tooltips/titles/headers; Oxford comma; no em dashes; max one exclamation, none in errors/warnings; quotes only for direct quotes (use bold for UI names); ellipsis only for truncation or in-progress; ampersand only in brand names.
- Numbers: numerals including 0-9; 50%; $50 (drop .00); 1,000; 10K/2M only in charts/dashboards; ranges `1-4`, "to" near negatives; "0". Dates: September 8, 2026; no 9/8/26; months 3 letters no period if constrained. Time: `2:00 pm`; time zone when ambiguous; relative time preferred; ranges `Jan 5-9` or "to" across months.
- Abbreviations: e.g. preferred; i.e., vs., cf., N.B., viz. avoid; etc., et al. sparingly; avoid w/, w/o, approx., misc.; acronyms spelled out on first use, no periods, never coin new ones.
- Lists: numbered for sequences, bulleted otherwise; parallel structure; one nesting level max. Emphasis: sparing bold (high), semi-bold (low), underline only for links, no italics. Links descriptive (no "click here"/standalone "Learn more"). Monospace for code.
- Accessibility: unique link text, no visual/directional references, meaningful headings, alt text by function (about 100-125 chars), decorative icons skipped, test with screen readers. Inclusive: singular "they", no assumptions, avoid idioms ("guys", "crazy"). Localization: literal English, no concatenated fragments (use `{count}` templates, ICU), 30-35% text expansion, RTL support, no text in images, locale-aware formats, universal names (Alex, Sam).
- Controlled vocabulary: Sign in/out (not log in/out); Email address; Turn on/off (enable/disable in admin contexts); End, stop, cancel (not kill/abort/terminate). Element types: container, interactive, assets, overlay, form_control, system.
- Button labels: Accept, Add, Apply, Approve, Back, Cancel, Clear, Confirm, Continue, Copy, Create, Decline, Delete, Discard, Done, Download, Duplicate, Edit, Got it, Next, Open, Preview, Reject, Remove, Rename, Save, Send, Start, Submit, Try again, Upload, View (each with a defined meaning in the source glossary).

---
## 11. AI foundations
Products: Virtual Agent, Copilot, AI Studio. Principles: transparency, control, user centricity; flag AI by output unpredictability and audience breadth. Writing: professional yet conversational, first person sparingly, present tense, no over-enthusiasm, no guarantees. Terms: Generate, Select ("Option"), Detect, Predict. Buttons: `Auto-Fill [item]`, `Auto-Predict [item]`, `Auto-Create [item]`. Disclaimers (legally required): passive voice, no call to action, "Learn more" link, cite sources; templates "The [item] was/were [action] by AI." (+ " Learn more." / " based on [source]." / " using information from [source]."). One-time Terms & Agreement acknowledgement proposed. AI iconography: see section 8.
