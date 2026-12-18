# Spark (Flare 4.0) docs: Patterns, Mobile, Spark Data, Resources, Contribution, Accessibility, About

Source: crawled spark.genesys.com text files (footer "© 2026 Spark Flare 4.0"). Facts only; "(inferred)" marks inference; "image-only" means the page shows the spec as an image/Figma embed and the text file has no value. Chart-colour pages excluded (other analyst).

---
## 1. PATTERNS & TEMPLATES

### 1.1 Page Templates (updated Apr 1, 2026)
- Only a list of Figma templates; no sizes or regions in text (values are in Figma). Layout guidance lives in "Layout" foundations (out of scope).
- Figma component: "Page Layout" ("Figma component with responsive navigation included").
- Boilerplates: Basic boilerplate (basic frame with Global Navigation); Macbook Mockup (frame within Safari); Windows Mockup (frame within Chrome).
- Forms: Contact Form, Side Panel Form, Form Editor Form, Multiple Steps Form.
- Tables: Simple Table, Complex Table. Dashboards: Simple Dashboard, Insights table. Chats: Agent Chat. Logins: Simple Login. Canvases: Architect Interface.

### 1.2 Themes and Modes Patterns (Dec 4, 2024)
- Default mode (Light/Dark) is dictated by the user's OS/browser settings.
- First time Dark Mode is introduced on a screen: show a Popover telling the user Dark Mode was enabled by default from their settings.
- Pre Global-Nav-menu: icon-only **Ghost Button** (two buttons, Sun icon and Moon icon), placed on the Global Nav to the right, separated by a divider from Agent/user actions; tooltip on hover (e.g. "Enable Dark Mode").
- Post Global-Nav-menu: replace the ghost button with a **Toggle inside the user's menu**. Global Navigation is WIP, so this pattern may change.

### 1.3 Data Redaction (May 7, 2026)
- Redacted/truncated data is shown with midline dots `• • •` (Unicode U+00B7, hex `&#xb7;`, HTML `&#183;`, entity `&middot;`, CSS `\00B7`; `span { content: "\00B7"; }`).
- Always a single regular space between dots. Dot count need not match string length and must not change container size; reuse original font properties (keeps line height). Formula: dots = original characters * .75 (valid only with a single space between dots).
- Tell the user why: tooltip when space is limited, info message when there is room.
- Hide actions directly related to redacted data. Redaction can depend on permissions (information type or individual records); example: redacted strings in a table.

### 1.4 Filter (Apr 1, 2026)
- Anatomy: (1) Filter and Search controls, (2) Applied filters and related actions (remove individually / clear all), (3) Filtered content. Uses the **large Tag variant** (still in development, with new colours).
- Simple filter: few controls shown directly (e.g. single "Show active only"). Complex: Filter button + Popover with options (Checkbox Group as example; controls tailored to the case). Side Panel guidance "coming soon".
- Keep filter-related controls separate from other actions (export, add, row actions) via larger space and/or a divider.
- Spacing: tags-to-"clear all" link in container = `spacing-2xs` (12px); top and bottom of tag group = `spacing-md` (24px) (prevents accidental clicks).
- Applied tags wrap onto multiple lines when exceeding container width. Mobile-size filter guidance "coming soon".
- Checklist (from Smashing Magazine): avoid a filter icon if possible; icon+padding large enough for tapping; avoid sidebar filtering; expose popular filters; show expected result count per filter; filters apply automatically for slide-ins, on "Apply" for overlays; selected filters as removable pills/chips/tags; reset all at once.
- Related components: Popover, Tags, Table Toolbar, Data Tables, Text Field, Checkbox, Slider.

### 1.5 Table Filtering (Overview / Interaction and behavior / Accessibility)
- Accessibility sub-page: no text content in the crawl.
- Key principle: applied filters always visible (inline tags in toolbar, indicator group in panel, or in-page tags).
- Use for: large data sets in tables/grids; filterable dimensions (interaction type, queue, agent status, sentiment, channel); dashboards/reporting; combining filters across categories; search + filter in the same toolbar. Do not use for: small lists (sorting enough), read-only summaries, small data sets, a single binary toggle (use inline control).
- UX principles: clarity, progressive disclosure (inline dropdowns -> modal overlay -> accordion side panel), responsive adaptation (based on available space, not a fixed breakpoint), efficiency, error prevention (apply mode, "Clear all", individual dismiss), consistency.
- Three tiers:

| Tier | Filter count | Entry | Container | Submission |
|---|---|---|---|---|
| Simple | 1-2 inputs | Inline dropdown or toggle | Inline row below toolbar | Immediate (no apply) |
| Intermediate | 3-5 inputs | Filter button -> container overlay | Container overlay with dropdowns | Immediate (no apply) |
| Advanced | 6+ inputs | Filter button -> side panel | Side Panel with accordions | Immediate or Apply action |

- Basic: search input first inline in toolbar; toggle beside it. Dropdown variant: compact "Search" button expands to full-width input on click; max 2 multi-select filter dropdowns inline with "All options (0 of N)" select-all. Lower breakpoint: search narrower, dropdowns replaced by the filter button, other actions collapse into a context menu; use the **Modal Side Panel** when inputs cannot fit on one line (space-based, not breakpoint-based).
- Intermediate: initial (compact Search + Filter button) -> active (Filter button active; container with 3-5 multi-select dropdowns, one per category, plus "Clear all") -> applied (button shows total count, e.g. "Filter (16)"; "Applied filters:" row with indicator groups grouped by category and "Clear all").
- Advanced: Modal Side Panel with header "Filters", optional search, preview/indicator area, accordion sections (checkboxes, search inputs, radio buttons; several can be open), "Selected filters (N)" indicator group with count badges, action bar Apply / Clear all / Cancel. Accordions are collapsed by default and positioned at the bottom of the panel; each header has a count badge. If selected groups do not fit in two lines: remaining hidden behind "See more", collapsible inline.
- Search: real-time filtering with yellow highlight on matching cell values; search and filter dropdowns work together; search input in the side panel is optional.
- Applied tags: simple wide = individual value tags; lower breakpoints = grouped category tags; advanced = grouped tags with count badges.

### 1.6 Forms
**Overview**: section forms using cards/widgets, not flat on the background. Anatomy: Form Header, Fieldset, Form Field, Form Footer. Min vertical margin **32px** (`container/xl/padding`) between last input and footer. **Max width 960px** (`form_control/form/max_width`) for regular forms with/without stepper, even when the screen is wider; adjust container so inputs are not squished or stretched.

**Form Header**: title + description; avoid icons. Use Spark Page Header when the form is the main page element; custom header below Page Header otherwise. Title starts with a verb (e.g. "Add an agent"); paragraph explains why data is needed (may include links). Title = Heading 2 style, High Emphasis colour; paragraph = default paragraph style, Mid Emphasis. Bottom margin same as Heading 2. Follows the form's horizontal margins.

**Fieldset**: semantic group; a section can contain several. Header (e.g. "Address information") = Heading 3 style, High Emphasis; optional paragraph Mid Emphasis; bottom margin same as Heading 3. Bottom padding when more content follows: `formControl/fieldset/padding_bottom` **48px**; fieldset to footer: `form_control/form_body/padding_bottom` **32px**.

**Form Field**: Label + Input + optional Helper text (max **3 lines**; longer -> link opening modal/Side Panel) + Error text. Vertical gap between controls in a fieldset/section **16px** (`form_control/form_body/gap`). Stack horizontally only when the length of at least one control is known (e.g. phone number) and fields are related; same gap. Grouped inputs (checkbox/radio groups) gap **8px** (`forms/form_control/grouped_inputs/gap`). Related: Form Field Label/Help (beta), Checkbox, Color Picker, Dropdown, Phone Input, Spin Button, Radio Button, Text Area, Time Picker, Time-Zone Picker, Toggle.

**Form Footer**: always last; holds a CTA Group (up to 3 CTAs). Modals use CTA Group instead of Form Footer. Separator spans the whole parent; content padding aligns with the fields (also in side panels). Min gap above footer 32px (`forms/form_body/padding_bottom`). Alignment via CTA Group property: **start (left) for standard forms, end (right) for stepper forms**. Footer may be fixed to the bottom only if most fields below the first fold are optional; otherwise do not fix.

**Form Templates**: Multiple Steps (vertical stepper), Side Panel Form, Form Editor Form (complex, nested).

**Code**: `gux-form` (beta, StencilJS), one default slot for the form element. A Sandbox page exists.

**Content Guidance** (supporting-text hierarchy, highest level first): 1) page title/description, 2) section title/description (fieldsets), 3) specific field label ("Agent description", not "Description"), 4) help text sparingly. Do not use help text to compensate vague labels; remove help text that restates the label; placeholder only for example/format; same explanation on several fields -> move to section description.

**Error Management**
- Voice/tone: Informative (low-consequence), Reassuring (minor), Supportive (catastrophic). Principles: information over apology ("please"/"sorry" sparingly), empathy for the user not the product, own system errors (use "you"/"we"), stay positive/solution-focused.
- Prevent: every input has a visible label; required marked with asterisk (*) next to label plus legend at top "Fields marked with an asterisk (*) are required" (WCAG 2.0 Technique H90); if most are required: "All fields are required, except where marked as optional."; helper text below input (not placeholder); accept format variants and normalise; input masking where appropriate (e.g. (XXX) XXX-XXXX). Avoid silent auto-correct, forced casing, format rules in placeholders; offer "Did you mean..." suggestions with user confirmation.
- Detect/display: error state = red border + error message with filled red icon, message ends with a period; keep the user's data; **do not disable Submit**; inline below the field (below the fieldset container for groups); "<Field> is required", "<Field> already exists"; character counter states the max; section errors: red frame on section, message under the field. Top-of-page summary only as supplement (long forms, with links to each error), never primary. Modals/confirmation dialogs only for significant/critical errors (e.g. login required: preserve data, modal with login CTA, auto-submit after auth). **Toasts** for backend/system errors the user cannot fix, suggesting a next step ("Please try again later").
- Timing: **onBlur** preferred; onInput only for positive reinforcement or strict inputs (never error messages while typing); onSubmit always for final checks (client + server). One error: focus the field directly, no summary. Error removed when the user starts typing (onInput), revalidated on blur; errors auto-clear once corrected; focus returns to a logical place.
- Accessibility: `aria-invalid="true"` on the field; link message via `aria-describedby` (or `aria-errormessage`); live announcements via `aria-live` with `role="status"` or `role="alert"` (container truly hidden when no error).

### 1.7 File/Data Import (May 7, 2026)
- Start with a Button; choose primary/secondary/tertiary by action hierarchy. Short form -> Modal (use a **tertiary** button for the import action in forms so as not to interfere with action hierarchy); longer form or user benefits from seeing the background -> Side Panel.
- Source: upload file(s) from the machine or import from URL (or both).
- Status: Progress and Loading components; show estimated time, current position, relevant data details; simpler indicator if unavailable. Success/failure: show filename (both cases) and the reason for the error.
- Related: Buttons, Forms, Tooltips, File Import, Modal, Side Panel.

### 1.8 File/Data Export (May 7, 2026)
- Applies to tables and other resource lists. Initiate via an action whose accent follows action hierarchy (e.g. highest when records are selected). Modal hosts export options (e.g. rename file); Side Panel for longer forms (page text says "import form" here: copy error in source).
- Naming: sensible default name; allow rename; validate the extension after rename, or lock a single permitted extension as suffix so only the name is editable.
- Status: Progress/Loading components with estimated time, progress, file name; success/failure show file name + reason.

---
## 2. MOBILE EXPERIENCES

### 2.1 Getting Started
- Four mobile apps: **Insights, Tempo, Collaborate, Communicate**. The mobile design system is a subset of Spark foundations (color, typography, iconography, spacing) with augmented/reimagined components. Figma library "Mobile Design System" (Assets > Libraries > Your teams); toggles iOS and Android elements.
- Mixed approach: nativeOS elements + custom components. Native-referenced components: Menu, Modal (dialogs), Segmented Control, Toggle/Switch, Action Sheet (linked to Material Design 3 and Apple HIG).

### 2.2 Baseline
- **App Templates**: pre-built, meant to be detached; pick OS and background type ("alt-background" exists; no guidance yet on when to use it).
- **Navigation**: one unified structure with three views (Primary, Secondary, Side Menu); principles: app-level actions, ease of use, consistency.
- **Primary view**: top navbar + bottom tabset, both always present. Menu icon fixed (opens side menu, never replaced). Optional CTA group is "app specific, not page specific" (same on every primary page). Top-navbar slot for UI elements (date range selector in Tempo, segmented control in Collaborate); with slot content avoid CTAs, never a secondary CTA. Bottom tabset: **hard limit 4 tabs**, **solid icons only** with labels, active icon takes the active navigation colour, no settings tabs.
- **Secondary view** variants: content page (read-only; title + back button replacing menu icon; tabset visible with **no active tab**), chat page (Collaborate only; tabset hidden, only interaction block: text input with placeholder, primary send button, camera icon), filtering/action page (tabset replaced by **button dock** with primary/secondary/tertiary; primary closest to bottom of screen; title changes to convey action). Page title centred in navbar, not truncated (create a shortened alias); either back button or close icon always visible; close icon may be a CTA only in limited cases.
- **Side Menu view**: overlay with shroud; contains app name beside the "bold-g" logo (not generic "Genesys"), tab container (settings + non-crucial items, **hard limit 6 tabs**), profile avatar at bottom (name, image or initials, status; tap opens profile flows). Settings entries only here.

### 2.3 Mobile components (differences from desktop)
- **Button**: mobile buttons are "slightly enlarged" for touch (no px values in text; touch-target size not specified). Buttons mostly live in the navigation structure; outside it only **tertiary and/or ghost**. Avoid horizontal button groups; groups replace the bottom navbar; primary button at the very bottom of the group.
- **Card**: sizes default and stacked; types elevated, bordered, borderless, flat (importance shown by border/shadow); external title, internal title (default only), footnote; one card type per page; avoid overusing headers; footnotes for similar content / single-item cards.
- **Chip** (= Tag in Spark 4.0 / "pill"): states default and active; configurable icon and closable icon (simple close icon only); active chips first; labelled groups; keep groups short; if used, clearable icon on all active chips in a group.
- **Date Range Selector**: condensed field (fixed calendar icon, label with start and end) + expanded state in a **medium sheet with shroud (mandatory)**; shortcut chips on top; ghost button with month opens a native month wheel picker; bottom button group (secondary + primary; primary label shows the selected range). Used only in Tempo schedule tab (top-bar navigation).
- **Date/Time Picker**: condensed inputs (calendar icon for date, clock icon for time, fixed); 12h (AM/PM) or 24h configurable; expanded date picker in medium sheet with shroud (always); time-only: dropdown-like time wheel overlay or nested wheel in an expanded card; date shown as month, day, year; time uses native OS element.
- **Dropdown**: types ghost, structured, full width; accents selected, placeholder, active; menu native per OS; limit options (avoid more than 5/6); full-width dropdown at top of page; menu opens below, above if no space.
- **Inline Alert**: types information, warning, error, positive; fixed icons; max **2 lines**; optional close icon; page-wide only; at top of page.
- **Search**: types placeholder, populated, disabled; modifies the entire page content; no dropdown menu (unlike desktop); clear returns to placeholder.
- **Sheets**: container for secondary content (filtering, onboarding, actions); sizes **medium and large**, user-resizable via handle (stretching medium to large turns it into the large variant); medium has optional shroud (more complex content -> use shroud); optional close icon, title, button group; large sheet fully obscures the page; slot for custom content; when content overflows past the button deck the button area enters an **elevated state**.
- **Text Input**: structures "outline" (default; the only one on alt-background) and "solid" (white background only); sizes default and large (large for descriptions/notes, optional character counter, max one large per page); states placeholder, populated, error, disabled.
- **Toast**: bottom of screen, **20px gap above the bottom navigation bar**, aligned to page margins; max 2 lines; optional icon; optional right-side CTA (closes or opens content); dismissible by flick gesture; never at top, never on sheets, only on pages; bold allowed for emphasis.

### 2.4 Mobile patterns
- **Date & Time**: hour selection (condensed 12h/24h + native system element), single date (condensed month/day/year; calendar in medium sheet), date range (custom styled; only in Tempo schedule tab).
- **Filtering**: three methods: Search (large content; filters page content), Dropdown (single category/subcategory; native menu), Chips/Tags (multi-select; default vs active; title for filter group; "Clear all" ghost button as bulk reset).

---
## 3. SPARK DATA

### 3.1 Getting Started / Decision Tree
- Library of charts (Figma library "Spark Data", enable via Assets > Libraries > Your teams). Code components are **beta** and "need to be initialized before being used".
- Decision tree (Figma "Spark Data Decision Tree") helps pick the chart type; Figma/image only (no text). The Component Decision Tree (contribution) is a separate Figma file.

### 3.2 Chart foundations
- **Chart Header**: title (concise, descriptive) + optional subtitle; omit when the surrounding widget already has a title/subtitle.
- **Chart Typography / Palette**: extends Spark 4.0 text styles with chart-only heading and subheading styles, currently for **center titles of donut and gauge** charts; the breakpoints table for size choice is an image (values not in text). Code tab: "Coming soon!".
- **Axes**: x-axis bottom (usually time); y-axis left; a second y-axis on the right when needed. Grid lines centre-aligned to labels.
- **Gridlines**: use **one direction by default**. Horizontal for value comparison (default when Y is value-based, e.g. line chart time x value); vertical only when X alignment matters (discrete categories, time-window alignment, annotations/event markers, scheduling, dense multi-series). Both only when both axes need precise reading (forecasting, operational analytics, dense comparisons). Do not remove gridlines entirely when needed for comparison.
- **Titles/labels**: all charts with axes need titles and labels; labels concise, abbreviate first (100,000 = 100k) before truncating; number series start at 0 in equal increments. Axis labels do not wrap: truncate after **64px** with tooltip; when label width shrinks to **32px**, rotate **90 degrees**. Label count may be reduced if increments stay obvious. Axis titles/labels may be hidden only with caution (self-evident scale, previews).
- **Legend**: not needed for a single category; sorted following data series order (left-to-right horizontal, top-to-bottom vertical); default position **bottom**, right when space is plentiful; labels truncate at max **64px (approx. 10 characters)** with ellipsis plus tooltip on hover. Code docs show `legendPosition` default `'right'` (differs from design default; options: bottom, bottom-left, bottom-right, left, none, right, top, top-left, top-right).
- **Tooltip**: Spark 4.0 Flare Tooltip with **dark background**; shows values of the hovered datapoint(s); truncated text -> ellipsis + tooltip; single column (default, e.g. truncated label) vs **double column** (most charts: axis title/value or series/value); anchored (e.g. point on line chart) vs unanchored (multi-point, e.g. hovering a grid line).
- **States**: Empty (message, may explain how to get data), Error (actionable explanation), Loading (loading message). **Never render an empty chart.**

### 3.3 Chart types (status from Design tab)
Common behaviours: hover dims other elements (reduced opacity) and shows a tooltip; if click drilldown exists the cursor becomes a finger; keyboard focus shows a focus ring around the item with its tooltip; use the categorical palette. Accessibility and Examples tabs are "Coming soon!" on all chart pages.

| Chart | Status | Key rules |
|---|---|---|
| Area | Documentation in progress | Time-based x-axis; max **4** categories; stacked areas must not overlap (else line chart); sharp lines, no smoothing; null = zero; grid line dashed on hover; resizes horizontally and vertically |
| Bar (horizontal) | Ready for use | Categorical data; zero baseline; easy increments; categorical palette only, no shadows/patterns; null = zero, no bar; target line in front; gap between bars never above bar width, bars widen up to max **64px**; multi-bar: hovering a series label dims bars outside the series |
| Column | Ready for use | Same as bar, plus optional double y-axis (second axis on the right) |
| Line | Ready for use | Time x-axis; max 4 categories; sharp lines; no dash/dot line types; no shapes as data points; null series category hidden from chart but kept in legend; null point = zero; double y-axis; target line in front; point hover = anchored tooltip with dashed grid line; grid-line hover = unanchored tooltip with all points |
| Pie | Ready for use | Part-to-whole, max **5** data points; segments proportional to 360 degrees; always a full circle; sort largest to smallest from 12:00 clockwise; direct labels (below) |
| Donut | Ready for use | As pie; use donut instead of pie when showing extra info (big number/KPI) in the centre; centre header scales with chart |
| Gauge | Documentation in progress | One metric only; start at zero (bottom left); default categorical colour **teal**; optional target label and trend indicator as centre subtitle; not for change over time |
| Heat map | Documentation in progress | Complex data at a glance; not for small differences; categorical heat map exactly **3 categories** (Good-Okay-Bad, Yes-Maybe-No); gradient legend below chart; tile labels off by default; axis-label focus tooltip shows Min, Max, Avg of the row/column |
| Scatter | Ready for use | Trends/outliers; one colour per set; no shapes as dots (code has `useShape`); dots keep their size on resize; grid-line hover fills all dots |
| Bubble | Documentation in progress | 3 numeric variables; bubble **area** maps to the 3rd variable; one colour per set; do not exclude bubbles; bubbles resize proportionally |
| Sankey and Alluvial | Ready for use | Link thickness proportional to value; minimise link crossings; link hover: other links to **10%** opacity, other nodes **25%**; node hover has no tooltip; "subtle" mode turns all links to **cornflower/300** |
| Sparkline | Documentation in progress | Accompany with other info (chart, big number, table); optional trendline (sparkline in front); colours positive / neutral / negative; "mono" variant when many sparklines; no fade by default (fade optional) |

- **Pie/Donut labels**: a checkbox shows/hides label groups (series name, %, metric value); label groups **24px** above/below/left/right of chart, right-aligned; **16px** between % and metric value; label lines **1px** from the chart, pointing to the middle of the segment; **4px** gap between label group and line; horizontal line preferred, else vertical then horizontal.
- **Code (beta web components, StencilJS)**: `gux-chart-column-beta` (documented under both Bar and Column), `gux-chart-line-beta`, `gux-chart-pie-beta`, `gux-chart-donut-beta` (has `gauge` boolean, `centerText`, `centerSubText`, `innerRadius`, `outerRadius`, `showTooltip` default true), `gux-chart-scatter-plot-beta`; all depend on `gux-visualization-beta`. Common props: `chartData`, `chartLayers` (column), `colorFieldName`, `domainColor`, `labelColor`, `embedOptions`, `includeLegend`, `legendPosition`, `legendTitle`, `xAxisTitle`, `yAxisTitle`, `xFieldName`, `yFieldName`, `xTickLabelSlant` (45 degrees). Line extras: `includeDataPointMarkers`, `interpolation`, `strokeDash`. Area, bubble, gauge, heat map, sankey, sparkline: code "Coming soon". `embedOptions` suggests a Vega-style engine (inferred).

---
## 4. RESOURCES
- **Branding**: assets come from Marketing; Genesys Library (brand guidelines) and Global Branding page linked; brand questions: globalbrand@genesys.com. Brand components are in the main core Figma library. Logo variants: Full Color, Dark, Full Color White, Light. Adaptive G: Orange, Dark, Light. No font or logo file specifics in text.
- **Design / Libraries**: "Core" Figma library for all Spark.
- **Development / Code Sandbox**: `genesys-spark` playground; repo `https://bitbucket.org/inindca/genesys-spark/src/main/`; web components docs `https://apps.inindca.com/common-ui-docs/genesys-webcomponents` (from page links). These pages do not mention an npm package name or token/CSS delivery.
- **Inspecting Figma Styles as a Dev**: use the "Spark CSS Generator" Figma Dev Mode plugin (Inspect > Code dropdown > Browser codegen plugins > saved set "Genesys Cloud") to translate Figma styles into the package's existing CSS variables.
- **Naming conventions (branches)**: `<category>/<JIRA-code>_<description>`, e.g. `feature/GDS-0000_button_component`, `maintenance/GDS-1111_update_README`, `fix/GDS-1111_button_label`. Categories: fix, maintenance, feature. Description max **6 words**; snake_case enforced for code (`textfield_component`); Figma branches: no casing enforced. Jira code written as in the issue.
- **V4 migration (Figma)**: no rush; old designs may stay on the previous version, new work should use V4. Colors, Spacing, Sizing migrated to Figma **variables**; gradients stay detached fills; Text Styles and Effects remain styles. Old styles tagged `❌[DEPRECATED]`. Use spacing variables for gaps/padding. UI variables (e.g. `ui/card/border/default`) are hidden in V4 (scoped per component, avoids 300+ variables); equivalents exist in new variables (names not 1:1). Core components auto-update; their text/effect styles are hidden; coded components already apply styles.
- **V4 migration (Code)**: points to the migration guide README in genesys-spark (`docs/migration-guides/v4/readme.md`).
- Docs site stack: Supernova plus Figma backup (from contribution page).

---
## 5. CONTRIBUTION
- **Component Decision Tree**: Figma file "Spark Component Decision Tree" (inspired by Reony Tonneyck): guidelines for managing system requests and changes; image only.
- **Documentation contribution**: only Genesys employees' requests are approved. Documentation lives in Figma and Supernova (Figma is the backup). Parts 1-3 (Figma): Propstar plugin instance table, Eightshapes specs plugin, duplicate "COMPONENT TEMPLATE" page in the Supernova assets file under CORE COMPONENTS or the extension section; document Usage (do/don't, differences vs similar components, content guidelines, behaviour), Accessibility (keyboard interactions table, focus order), Examples. Parts 4-6 (Supernova, needs editor licence): add a row to the components table (name, one-sentence description, state, Figma component, extension; playground/repo links added later by the engineer), duplicate the template from `_TEMPLATES`, name it `_<ComponentName>`, place under Components or the extension subsection, fill Usage/Design (keep callout, embed specs frame)/Code (playground link, readme)/Accessibility/Examples tabs, send to the Design System team for review.

---
## 6. ACCESSIBILITY
- Standard: apps should be **WCAG 2.2 AA** compliant; Spark components built with accessibility in mind. POUR principles: Perceivable, Operable (keyboard alone), Understandable, Robust. Design principles: comparable experiences, consistency, give control (orientation, font size, zoom, contrast), offer choice, prioritise content.
- **Text contrast**: at least **4.5:1** (also placeholder, hover text, focus text). Exceptions: large text (at least 18pt, typically 24px, or 14pt bold, typically 18.66px) needs **3:1**; incidental (disabled, decorative, non-visible), logotypes.
- **Non-text contrast**: verified with **APCA** (context dependent: font weight, size) for active UI components and states, focus indicators, graphical objects.
- Visual: do not rely on colour alone (check in grayscale); logical heading hierarchy; descriptive labels; alt text; keyboard support via WAI-ARIA; HTML reading order matches visual order.
- Auditory: subtitles/transcripts, plain language, glossary, multiple contact methods. Cognitive: minimise load, consistency, familiar icons with labels, 1-2 typefaces, enough time/transport controls, shorter multi-step forms, confirm choices, feedback. Physical: larger click areas (label + padding as target), keyboard-only navigation with visible focus, skip-to-content, avoid timeouts, avoid cursor-dependent dynamic content.
- Motion/reduced motion: no dedicated guidance on these pages (not documented here).
- Resources: WCAG overview, Microsoft Inclusive Manual, WAVE, Lighthouse, Accessibility Insights, Axe browser plugin, Stark, Able, Color.review.

---
## 7. ABOUT US
- Requests for updates via an Intake Form (Microsoft Forms); support via Teams channel "Spark Design System", UX Studio Members, Designer's Design System Chat.
- Mission: build and curate fundamental foundations for a robust, accessible, clean design system aligned with brand and values; prioritise adoption by meeting design partners' core needs and connecting with PM/Engineering.

---
## Gaps (not in these text files)
- Mobile touch-target sizes, spacing values, heights of navbar/tabset/sheets: not in text (image-only).
- Page template regions/sizes; chart typography breakpoint table; fonts, npm package name, CSS token delivery: not documented in these pages.
