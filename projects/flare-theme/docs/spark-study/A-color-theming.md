# Spark Flare 4.0 - Colour tokens, structure, theming and dark mode

Source: spark.genesys.com crawl (Spark Flare 4.0 site; page dates 2024-2026 as stated per page). Facts only; anything inferred is marked **(inferred)**.

Files covered: `foundations__color__*` (accessibility, code, design, usage, palette: our-color-structure / background / foreground / border), `foundations__dark-mode-and-theming__*` (accessibility, code, design), `spark-data__chart-colors__*` (code, palette).

Conventions in the tables:
- Token path as on the site (`background / interactive / primary` becomes `background/interactive/primary`); the last segment (state/variant) is in its own column.
- **Light / Dark** values come from the swatches. Raw-HTML tooltips on each swatch read `Applied theme: light` / `Applied theme: dark`, confirming the order (first value = light, second = dark).
- **Light ref / Dark ref** are the core palette tokens each value references (tooltip `Referenced token: ...` in the raw HTML): family + step.
- The site gives **no CSS custom property name per token**. Only the Figma-to-CSS translation rule is given (section 3); full variable names would be **(inferred)** and are not listed row by row.

## 1. Colour structure and naming rules

- The palette has **3 categories** (page "Our color structure"): **Backgrounds** (colours for backgrounds), **Foregrounds** (content: text and icons), **Borders** (dividers, edges of elements).
- **Name rule:** background colours always start with `background`; foreground with `foreground`; border with `border`.
- Name pattern seen: `<category> / <group> / <subgroup> / <variant-or-state>`, e.g. `background / interactive / primary` + `default|hover|active`; `border / container / edges` + `hover`; `foreground / form_control / label` + `default`.
- Groups: `interactive`, `container`, `form_control`, `system` (with `custom_accents`, `status`, `progress_and_loading`), and for Spark Data `charts / categorical_data|numerical_data`.
- **Background** = colour of any *container* (an element with textual content): Card, Text Field, Button (not its label), Tooltip, Tag.
- **Foreground** = colour of any content element conveying information: icon, link, label on a Button, header/paragraph/input label/any text, checkbox or radio button.
- **Border** = colour of any border: Card border, dividers inside a Table, Text Field border, Alert border. Two types: **edges** (surround an element: Card, Tooltip, text input) and **dividers** (inside an element: inside a Button, between table cells, between sections of a form or text).
- Text emphasis: **high** (headings, bold text, input labels, menu items, quotes, important info), **mid** (paragraphs, descriptions, large bodies of text), **low** (captions, footnotes, image captions, fine print), plus a special **link** colour.
- Surface types: **Page** (bottom layer: main section of a page or a Side Panel) and **Elevated surface** (containers over the page: Widgets, Cards, modals, popovers).
- Interactive backgrounds have states `default`, `hover`, `active`; interactive **borders have no states** (one `divider` colour per variant).
- Interactive elements must use the right colour pairing per state (card in hover: hover background and hover edge).
- Source typos kept as written: `high_constrast` (background and border container tokens; the foreground token is spelled `high_contrast`), `costumer` (chat bubble).
- **Pairing rules (page "Usage"):** background colours go on containers and NEVER on text, icons or borders; foreground colours go on content and NEVER as page backgrounds. Colours are tested for a **minimum contrast of 3.1:1**; misuse breaks it.
- Recommended pairings: foreground container emphasis colours with page or elevated backgrounds; elevated backgrounds with edge border states (`background/container/elevated/hover` with `border/container/edges/hover`); system colours with the same status (`background/system/success/tonal_subtle` with `border/system/success`; foreground accents can be used alone); background and foreground custom accents together; interactive foreground with its own interactive background (`background/interactive/primary/default` with label `foreground/interactive/primary/default`); high-contrast foreground with high-contrast background; chat bubbles with high-emphasis foreground text.

## 2. Usage rules (page "Usage")

- Icons next to text (heading, paragraph) use the same colour/emphasis as that text.
- Icons as indicators: use system accent colours (e.g. error accent with an error icon). Agent status colours are **background** tokens because agent icons sit on badges that carry the status colour (`background/system/status/*`).
- Icons as interactive elements: prefer icon-only buttons (colours already applied); if built from scratch use interactive foreground colours and always provide hover, active and focus states.
- Icons in form fields use a special colour (`foreground/form_control/text_input/icon`).
- AI features: a specific **gradient** denotes AI. Background gradients (Default / Hover / Active) go on Badges, Cards; the AI Badge uses the Hover background (higher hierarchy), Active for more visual weight, although it is not interactive. An AI foreground gradient is used on AI icons. AI borders are **shadow styles**, not borders (code constraint), applied that way in Figma and code; pair with an AI background. **Gradient values and token names are images on the site, not in the text: not available.**
- Text highlight: a colour to highlight part of a text when high emphasis is not enough; also usable over chat bubbles. **Token name and value are image-only: not available.**
- Brand colour (#ff451a) only for Genesys logos, NEVER as a background (contrast).
- Foreground custom accents `light`/`dark` go over background custom accents; the designer chooses; aim for 3:1.

## 3. Colour tokens as CSS variables (page "Color / Code")

- Styling is done through CSS variables ("all our CSS variables can be found here": a link, the list is not on the page).
- Figma token to CSS variable translation (Style Dictionary):
  1. slashes become hyphens: `foreground/container/high_emphasis` -> `foreground-container-high_emphasis`
  2. snake_case words become camelCase: `foreground-container-highEmphasis`
  3. prefix = `gse` + token level; levels are `core`, `semantic`, `ui`. Advice: test `semantic` first (most designer-facing colours are there).
  4. Result: `--gse-semantic-foreground-container-highEmphasis`
- Same rule applied (inferred, not listed on the site): `background/interactive/primary/default` -> `--gse-semantic-background-interactive-primary-default`; `border/system/focus` -> `--gse-semantic-border-system-focus`; `background/container/high_constrast/default` -> `--gse-semantic-background-container-highConstrast-default`.
- Figma Dev Mode can be used to inspect styles and get the CSS vars.
- In Figma: enable the library, select a layer, apply the variable in Fill or Stroke; values switch with the theme. Search the variable menu by `background`, `foreground` or `border`.

## 4. Theming and dark mode

### 4.1 Code
- Themes and modes are only available on **V4**.
- **Theme** is set only at component initialisation, as a parameter:
```js
import { registerSparkComponents } from 'genesys-spark';
registerSparkComponents({theme: 'legacy'});
```
- The only theme named is `'legacy'`; the default theme is **Flare** (page: "the default Flare theme").
- **Dark mode** is only on the default **Flare** theme, not Legacy. Apply it with the `flare-mode` attribute on any HTML element that uses Flare colours; it affects the element's children too:
```html
<gux-card flare-mode="dark">
  I'm a Dark Mode card!
  <gux-button>I'm a Dark Mode button too!</gux-button>
</gux-card>
```
- Only `flare-mode="dark"` is shown. Not documented in these pages: class names, a `light` value, prefers-color-scheme handling, how to override token values or CSS variables per theme.
- Showing the option to users: see the "Themes and Modes Patterns" page (outside this scope).
### 4.2 Design (Figma)
- All components, colours and text styles support theming and dark mode through Figma **variable mode switching**.
- Select an element, Appearance/Layer section, click "Apply variable mode" (hexagon icon), choose theme and/or mode; the element and its sublayers change.
- Themes: Flare (default) and Legacy (`theme/legacy`). Modes: Light and Dark (`mode/dark`). Dark is Flare-only.
- A "Theming playground" Figma file exists (duplicate or branch to test).
### 4.3 Accessibility of themes and modes
- WCAG: 1.4.3 Contrast Minimum AA (normal text 4.5:1, large text 3:1); 1.4.11 Non-text Contrast AA (3:1 for icons, borders, states, meaningful UI); 1.4.1 Use of Color A.
- Use theme-aware semantic tokens; avoid hardcoded colours.
- Validate all states in every mode: hover, active, selected, disabled, focus.
- Embedded widgets, legacy views and external content should inherit the active theme; do not mix light and dark surfaces in the same flow.
- Keep typography hierarchy clear in dark mode; icons, borders, surfaces must stay distinguishable.
- Common issues: components not adapting to dark mode; low contrast in hover/selected; hardcoded colours breaking theme parity; embedded content staying in light mode; mixing legacy and current components; interaction states hard to see in dark mode.
- Checklist: elements respond to theme changes; text and UI meet contrast; states visible in every mode; embedded content supports the active theme; semantic tokens instead of hardcoded colours.

## 5. Colour accessibility rules (page "Color / Accessibility")

- WCAG: 1.4.3 (AA) text normal 4.5:1, large 3:1; 1.4.11 (AA) non-text min 3:1; 1.4.1 (A) colour must not be the only way to communicate meaning, status or state.
- Always use approved foreground/background pairings; new or novel text combinations must be validated.
- Text contrast against any background: 4.5:1 or higher.
- Graphical assets (icon, vector shape, illustration, input border): page says both "3:1" and "3.1:1 or higher" (inconsistent wording).
- Check with Figma's contrast tool when needed.
- Focus: all focus outlines use the focus token (page text writes `border/focus`; the palette lists it as Border > System > Focus outline, `border/system/focus`, #5476d5 in both themes). No custom focus styles.
- Common issues: custom pairings failing contrast; low-contrast icons/borders; colour as sole indicator; custom focus styles.
- Checklist: text contrast; icon/graphic contrast; approved pairings; focus token; no meaning by colour alone.

## 6. Background tokens

### 6.1 Interactive
| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `background/interactive/primary` | default | `#2143a2` | azure_blue 600 | `#2143a2` | azure_blue 600 | The background color of primary actions in the default state. |
| `background/interactive/primary` | hover | `#19327a` | azure_blue 700 | `#19327a` | azure_blue 700 | The background color of primary actions in the hover state. |
| `background/interactive/primary` | active | `#102251` | azure_blue 800 | `#102251` | azure_blue 800 | The background color of primary actions in the active state. |
| `background/interactive/secondary` | default | `#e7e9f9` | primary 40 | `#465066` | primary 40d | The background color of secondary actions in the default state. |
| `background/interactive/secondary` | hover | `#d5def7` | azure_blue 100 | `#485675` | primary 50d | The background color of secondary actions in the hover state. |
| `background/interactive/secondary` | active | `#adbff0` | azure_blue 200 | `#364a72` | primary 60d | The background color of secondary actions in the active state. |
| `background/interactive/tertiary` | default | `rgba(0,0,0,0%)` | transparent | `rgba(0,0,0,0%)` | transparent | The background color of tertiary actions in the default state. |
| `background/interactive/tertiary` | hover | `#19327a` | azure_blue 700 | `#19327a` | azure_blue 700 | The background color of tertiary actions in the hover state. |
| `background/interactive/tertiary` | active | `#102251` | azure_blue 800 | `#102251` | azure_blue 800 | The background color of tertiary actions in the active state. |
| `background/interactive/ghost` | default | `rgba(0,0,0,0%)` | transparent | `rgba(0,0,0,0%)` | transparent | The background color of dismissal actions in the default state. |
| `background/interactive/ghost` | hover | `#d5def7` | azure_blue 100 | `#485675` | primary 50d | The background color of dismissal actions in the hover state. |
| `background/interactive/ghost` | active | `#adbff0` | azure_blue 200 | `#364a72` | primary 60d | The background color of dismissal actions in the active state. |
| `background/interactive/subtle` | default | `#ffffff` | white | `#131315` | 1000 | The background color of subtle dismissal actions, like close buttons on modals; in the default state. |
| `background/interactive/subtle` | hover | `#d5def7` | azure_blue 100 | `#485675` | primary 50d | The background color of subtle dismissal actions, like close buttons on modals; in the hover state. |
| `background/interactive/subtle` | active | `#adbff0` | azure_blue 200 | `#364a72` | primary 60d | The background color of subtle dismissal actions, like close buttons on modals; in the active state. |
| `background/interactive/danger` | default | `#e22245` | pepper 500 | `#881429` | pepper 700 | The background color of danger actions in the default state. |
| `background/interactive/danger` | hover | `#881429` | pepper 700 | `#e22245` | pepper 500 | The background color of danger actions in the hover state. |
| `background/interactive/danger` | active | `#440a15` | pepper 900 | `#440a15` | pepper 900 | The background color of danger actions in the active state. |

### 6.2 Container
| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `background/container/page` | default | `#ffffff` | white | `#2a2a2e` | haze 900 | The default background color for a page. |
| `background/container/page` | tonal_subtle | `#f5f6fa` | haze 50 | `#1e1e21` | haze 950 | A more subtle background color for a page, ideal for highlight surfaces that are over the background, for example, a dashboard with different panels. |
| `background/container/page` | tonal_medium | `#ebedf5` | haze 100 | `#131315` | 1000 | The background color to highlight elements in the background, for example, the row of a table. |
| `background/container/page` | tonal_high | `#d5def7` | azure_blue 100 | `#485675` | primary 50d | The background color to highlight elements in the background, for example, the alternated row of a table. |
| `background/container/elevated` | default | `#ffffff` | white | `#2a2a2e` | haze 900 | The background color for the default state of an elevated surface like modals, popovers, cards, etc. |
| `background/container/elevated` | hover | `#e7e9f9` | primary 40 | `#465066` | primary 40d | The background color for the hover state of an elevated surface like modals, popovers, cards, etc. |
| `background/container/elevated` | active | `#adbff0` | azure_blue 200 | `#485675` | primary 50d | The background color for the active state of an elevated surface like modals, popovers, cards, etc. |
| `background/container/elevated` | error | `#f3a7b5` | pepper 200 | `#440a15` | pepper 900 | The color of surfaces that are in an error state. |
| `background/container/elevated` | header | `#f5f6fa` | haze 50 | `#3e4044` | haze 850 |  |
| `background/container/elevated` | active_subtle | `#d5def7` | azure_blue 100 | `#485675` | primary 50d |  |
| `background/container/high_constrast` | default | `#2a2a2e` | haze 900 | `#ffffff` | white | The background color for the default state of a surface that needs to pop up in pages with a lot of content, like tooltips on dashboards. |
| `background/container/high_constrast` | hover | `#081129` | azure_blue 950 | `#d5def7` | azure_blue 100 | The background color for the hover state of a surface that needs to pop up in pages with a lot of content, like tooltips on dashboards. |
| `background/container/high_constrast` | active | `#0c193d` | azure_blue 900 | `#adbff0` | azure_blue 200 | The background color for the active state of a surface that needs to pop up in pages with a lot of content, like tooltips on dashboards. |
| `background/container/chat_bubble` | agent | `#f5f6fa` | chat_bubble 10 | `` |  | This color is used as the background color of chat bubbles that come from the agent. |
| `background/container/chat_bubble` | costumer | `#e6f4fa` | chat_bubble 20 | `` |  | This color is used as the background color of chat bubbles that come from a costumer. |
| `background/container/chat_bubble` | bot | `#ffece8` | chat_bubble 30 | `` |  | This color is used as the background color of chat bubbles that come from a bot. |
| `background/container/chat_bubble` | public | `#fff4dc` | chat_bubble 40 | `` |  | This color is used as the background color of chat bubbles that are sent to a public channel. |
| `background/container/chat_bubble` | digital_consultation | `#eee3ff` | chat_bubble 50 | `` |  | This color is used as the background color of chat bubbles that come from a digital consultation. |

Notes: chat bubble values have one value only on the site (no dark value; refs `chat_bubble 10..50`). `elevated/header` and `elevated/active_subtle` have no description on the page. AI backgrounds (Default/Hover/Active) and Text highlight exist but are image-only: no names or values in the text.

### 6.3 Form control
| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `background/form_control/text_input` | track | `#ffffff` | white | `#1e1e21` | haze 950 | The default background color for inputs. |
| `background/form_control/click_input` | track | `#c1c6d4` | haze 300 | `#848891` | haze 600 | The color used for the tracks of click-based components,like the container of the toggle or the track of the slider. |

### 6.4 System: feedback (`background/system/<status>/tonal_*`)

The page lists only variant and value; the status group names (error, warning, success, info, neutral) are **(inferred)** from the descriptions and from the one explicit path `background/system/success/tonal_subtle`. Page order: error, warning, success, info, neutral.

| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `background/system/error/tonal_medium (group name inferred)` | - | `#f3a7b5` | pepper 200 | `#440a15` | pepper 900 | The default background color for smaller error elements like badges that need a slightly more saturated color that tonal_subtle because of their size. |
| `background/system/error/tonal_subtle (group name inferred)` | - | `#f9d3da` | pepper 100 | `#2d070e` | 1000 | The default background color for error elements like alerts. |
| `background/system/warning/tonal_medium (group name inferred)` | - | `#fce9b2` | honey 200 | `#6c5619` | honey 800 | The default background color for smaller warning elements like badges that need a slightly more saturated color that tonal_subtle because of their size. |
| `background/system/warning/tonal_subtle (group name inferred)` | - | `#fef4d8` | honey 100 | `#3d300c` | honey 900 | The default background color for warning elements like alerts. |
| `background/system/success/tonal_medium (group name inferred)` | - | `#9de1cd` | emerald 200 | `#044834` | emerald 800 | The default background color for smaller success elements like badges that need a slightly more saturated color that tonal_subtle because of their size. |
| `background/system/success/tonal_subtle (group name inferred)` | - | `#cef0e6` | emerald 100 | `#02241a` | 1000 | The default background color for success elements like alerts. |
| `background/system/info/tonal_medium (group name inferred)` | - | `#dfe3ec` | genesys_navy 100 | `#263b73` | genesys_navy 700 | The default background color for smaller info elements like badges that need a slightly more saturated color that tonal_subtle because of their size. |
| `background/system/info/tonal_subtle (group name inferred)` | - | `#f0f1f5` | genesys_navy 50 | `#141c34` | genesys_navy 900 | The default background color for info elements like alerts. |
| `background/system/neutral/tonal_medium (group name inferred)` | - | `#d5def7` | azure_blue 100 | `#102251` | azure_blue 800 | Although this tokens has the same value as tonal_subtle, it is needed to match the structure of the other statuses. |
| `background/system/neutral/tonal_subtle (group name inferred)` | - | `#d5def7` | azure_blue 100 | `#102251` | azure_blue 800 | The default background color for neutral feedback elements like alerts. |

### 6.5 System: agent status, progress and loading, custom accents
| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `background/system/status` | available | `#09b581` | emerald 500 | `#09b581` | emerald 500 |  |
| `background/system/status` | busy | `#e22245` | pepper 500 | `#e22245` | pepper 500 |  |
| `background/system/status` | away | `#f8c73e` | honey 500 | `#f8c73e` | honey 500 |  |
| `background/system/status` | on_queue | `#2143a2` | azure_blue 600 | `#2954cb` | azure_blue 500 |  |
| `background/system/status` | offline | `#848891` | haze 600 | `#848891` | haze 600 |  |
| `background/system/status` | out_of_office | `#b74ba4` | raspberry 700 | `#b74ba4` | raspberry 700 |  |
| `background/system/status` | notification | `#ff451a` | genesys_orange 500 | `#ff451a` | genesys_orange 500 |  |
| `background/system/status` | available_reduced | `#9de1cd` |  | `#9de1cd` |  |  |
| `background/system/status` | busy_reduced | `#f4a7b5` |  | `#f4a7b5` |  |  |
| `background/system/status` | away_reduced | `#fce9b2` |  | `#fce9b2` |  |  |
| `background/system/status` | on_queue_reduced | `#a6b4da` |  | `#a6b4da` |  |  |
| `background/system/status` | offline_reduced | `#cecfd3` |  | `#cecfd3` |  |  |
| `background/system/status` | out_of_office_reduced | `#e2b7db` |  | `#e2b7db` |  |  |
| `background/system/status` | available_reduced | `#9de1cd` |  | `#1d624f` |  |  |
| `background/system/status` | busy_reduced | `#f4a7b5` |  | `#742737` |  |  |
| `background/system/status` | away_reduced | `#fce9b2` |  | `#7c6934` |  |  |
| `background/system/status` | on_queue_reduced | `#a6b4da` |  | `#2a3b6d` |  |  |
| `background/system/status` | offline_reduced | `#cecfd3` |  | `#4e5056` |  |  |
| `background/system/status` | out_of_office_reduced | `#e2b7db` |  | `#62375d` |  |  |
| `background/system/progress_and_loading` | default | `#d5def7` | azure_blue 100 | `#465066` | primary 40d | The color to indicate that this progress has not been achieved. |
| `background/system/progress_and_loading` | progressed | `#2143a2` | azure_blue 600 | `#5476d5` | azure_blue 400 | The color to indicate that this progress in a component. |
| `background/system/custom_accents/bold` | accent_1 | `#263b73` | genesys_navy 700 | `#3d538f` | genesys_navy 600 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_2 | `#596ea6` | genesys_navy 500 | `#6a6d75` | haze 700 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_3 | `#54c6ab` | jade 600 | `#327767` | jade 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_4 | `#056385` | island 700 | `#056385` | island 700 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_5 | `#607732` | pear 800 | `#607732` | pear 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_6 | `#467aae` | mineral 700 | `#233d57` | mineral 900 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_7 | `#8a5ecc` | plum 700 | `#674699` | plum 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_8 | `#89387b` | raspberry 800 | `#89387b` | raspberry 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_9 | `#ff5c77` | coral 600 | `#993747` | coral 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_10 | `#992910` | genesys_orange 700 | `#992910` | genesys_orange 700 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_11 | `#ffc650` | mango 600 | `#664f20` | mango 900 | A custom accent used mostly for tags. |
| `background/system/custom_accents/bold` | accent_12 | `#81cbe5` | island 300 | `#117fa7` | 120d | A custom accent used in search component |
| `background/system/custom_accents/bold` | accent_13 | `#5798d9` | mineral 600 | `#345b82` | mineral 800 |  |
| `background/system/custom_accents/subtle` | accent_1 | `#9faac6` | genesys_navy 300 | `#152550` | genesys_navy 800 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_2 | `#b2b7c4` | haze 400 | `#3e4044` | haze 850 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_3 | `#cceee6` | jade 200 | `#193b33` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_4 | `#81cbe5` | island 300 | `#003447` | island 900 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_5 | `#c6dd98` | pear 400 | `#303b19` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_6 | `#9ac1e8` | mineral 400 | `#1a2e41` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_7 | `#cdacff` | plum 400 | `#34234d` | plum 950 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_8 | `#ef9ee1` | raspberry 400 | `#451c3e` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_9 | `#ff9dad` | coral 400 | `#4d1c24` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_10 | `#ffb5a3` | genesys_orange 200 | `#661c0a` | genesys_orange 800 |  |
| `background/system/custom_accents/subtle` | accent_11 | `#ffdd96` | mango 400 | `#4d3b18` | 1000 | A custom accent used mostly for tags. |
| `background/system/custom_accents/subtle` | accent_12 | `#9fd6ea` | island 200 | `#04445c` | island 800 | A custom accent used in search component |

Notes: the page shows two sets of `*_reduced` status rows. The first set has identical light/dark values (no refs); the second has the same light values and distinct dark values. Both published as shown; which applies is not stated (second = theme-aware dark set is **(inferred)**). Status tokens are used mostly on Avatars. `custom_accents/bold/accent_13` has no description; accent_12 is "used in search component", the others "mostly for tags"; `subtle` has accent_1..accent_12 only.

## 7. Foreground tokens

| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `foreground/container/text (inferred)` | high_emphasis | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color for high emphasis content on surfaces, like headings, subheadings, quotes or bold text. |
| `foreground/container/text (inferred)` | mid_emphasis | `#4f5157` | haze 800 | `#b2b7c4` | haze 400 | The default color for medium emphasis content on surfaces, like normal paragraphs. |
| `foreground/container/text (inferred)` | low_emphasis | `#6a6d75` | haze 700 | `#c1c6d4` | haze 300 | The default color for low emphasis content on surfaces, like captions or fine print. |
| `foreground/interactive/link` | default | `#2143a2` | azure_blue 600 | `#829ce5` | azure_blue 300 | The default color of links. |
| `foreground/interactive/link` | active | `#102251` | azure_blue 800 | `#d5def7` | azure_blue 100 | The active color of links. |
| `foreground/interactive/link` | hover | `#19327a` | azure_blue 700 | `#adbff0` | azure_blue 200 | The hover color of links. |
| `foreground/interactive/link` | visited | `#3d538f` | genesys_navy 600 | `#808db2` | genesys_navy 400 | The  color of links when  they were already visited. |
| `foreground/container/high_contrast` | high_emphasis | `#ffffff` | white | `#1e1e21` | haze 950 | The default color for high emphasis content on high contrast surfaces, like headings, subheadings, quotes or bold text. |
| `foreground/container/high_contrast` | mid_emphasis | `#dce1ed` | haze 150 | `#3e4044` | haze 850 | The default color for medium emphasis content on high contrast surfaces, like normal paragraphs. |
| `foreground/container/high_contrast` | low_emphasis | `#c1c6d4` | haze 300 | `#4f5157` | haze 800 | The default color for low emphasis content on high contrast surfaces, like captions or fine print. |
| `foreground/container/high_contrast` | brand | `#ff451a` | brand 10 | `` |  | The brand color, mostly used for logos on surfaces. |
| `foreground/interactive/primary` | default | `#ffffff` | white | `#ffffff` | white |  |
| `foreground/interactive/primary` | active | `#ffffff` | white | `#ffffff` | white |  |
| `foreground/interactive/primary` | hover | `#ffffff` | white | `#ffffff` | white |  |
| `foreground/interactive/secondary` | default | `#2143a2` | azure_blue 600 | `#ffffff` | white | The color for foreground elements that are over a secondary/default background. |
| `foreground/interactive/secondary` | active | `#102251` | azure_blue 800 | `#ffffff` | white | The color for foreground elements that are over a secondary/active background. |
| `foreground/interactive/secondary` | hover | `#19327a` | azure_blue 700 | `#ffffff` | white | The color for foreground elements that are over a secondary/hover background. |
| `foreground/interactive/tertiary` | default | `#2143a2` | azure_blue 600 | `#adbff0` | azure_blue 200 | The color for foreground elements that are over a tertiary/default background. |
| `foreground/interactive/tertiary` | active | `#ffffff` | white | `#ffffff` | white | The color for foreground elements that are over a tertiary/active background. |
| `foreground/interactive/tertiary` | hover | `#ffffff` | white | `#d5def7` | azure_blue 100 | The color for foreground elements that are over a tertiary/hover background. |
| `foreground/interactive/ghost` | default | `#2143a2` | azure_blue 600 | `#adbff0` | azure_blue 200 | The color for foreground elements that are over a ghost/default background. |
| `foreground/interactive/ghost` | active | `#102251` | azure_blue 800 | `#ffffff` | white | The color for foreground elements that are over a ghost/active background. |
| `foreground/interactive/ghost` | hover | `#19327a` | azure_blue 700 | `#d5def7` | azure_blue 100 | The color for foreground elements that are over a ghost/hover background. |
| `foreground/interactive/subtle` | default | `#4f5157` | haze 800 | `#b2b7c4` | haze 400 | The color for foreground elements that are over a subtle/default background. |
| `foreground/interactive/subtle` | active | `#2a2a2e` | haze 900 | `#ffffff` | white | The color for foreground elements that are over a subtle/active background. |
| `foreground/interactive/subtle` | hover | `#3e4044` | haze 850 | `#cad1e1` | haze 200 | The color for foreground elements that are over a subtle/hover background. |
| `foreground/interactive/danger` | default | `#ffffff` | white | `#ffffff` | white | The color for foreground elements that are over a danger/default background. |
| `foreground/interactive/danger` | active | `#ffffff` | white | `#ffffff` | white | The color for foreground elements that are over a danger/active background. |
| `foreground/interactive/danger` | hover | `#ffffff` | white | `#ffffff` | white | The color for foreground elements that are over a danger/hover background. |
| `foreground/interactive/indicator` | default | `#5476d5` | azure_blue 400 | `#5476d5` | azure_blue 400 | this is used to the selected indicator for the data table headers |
| `foreground/form_control/text_input` | placeholder | `#6a6d75` | haze 700 | `#c1c6d4` | haze 300 | The default color of placeholder content on an input. |
| `foreground/form_control/text_input` | populated | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color of populated content on an input. |
| `foreground/form_control/text_input` | icon | `#6a6d75` | haze 700 | `#c1c6d4` | haze 300 | The default color of icons on an input. |
| `foreground/form_control/click_input` | enabled | `#a3a8b5` | haze 500 | `#848891` | haze 600 | The color we use for foreground elements on click-based inputs when they are enabled but not selected. |
| `foreground/form_control/click_input` | selected | `#2143a2` | azure_blue 600 | `#5476d5` | azure_blue 400 | The color we use for foreground elements on click-based inputs when they are selected. |
| `foreground/form_control/click_input` | hover | `#19327a` | azure_blue 700 | `#829ce5` | azure_blue 300 | The color we use for foreground elements on click-based inputs when they are on the hover state. |
| `foreground/form_control/click_input` | active | `#102251` | azure_blue 800 | `#adbff0` | azure_blue 200 | The color we use for foreground elements on click-based inputs when they are on the active state. |
| `foreground/form_control/click_input` | error | `#b51b37` | pepper 600 | `#e84e6a` | pepper 400 |  |
| `foreground/form_control/label` | default | `#2a2a2e` | haze 900 | `#ffffff` | white | The color for the content of input labels. |
| `foreground/form_control/label` | required_accent | `#b51b37` | pepper 600 | `#e84e6a` | pepper 400 | The color we used for the required indicator. |
| `foreground/form_control/label` | optional_accent | `#4f5157` | haze 800 | `#b2b7c4` | haze 400 | The color we used for optional indicator in labels |
| `foreground/form_control/label` | tooltip | `#4f5157` | haze 800 | `#b2b7c4` | haze 400 | The color we used for tooltip in labels |
| `foreground/form_control/help_text` | default | `#6a6d75` | haze 700 | `#c1c6d4` | haze 300 | The color we used for the default helper text. |
| `foreground/form_control/help_text` | error | `#b51b37` | pepper 600 | `#e84e6a` | pepper 400 | The color we used for the error helper text. |
| `foreground/system/info` | high_emphasis | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color for high emphasis content on info backgrounds, like headings, subheadings, quotes or bold text or links. |
| `foreground/system/info` | accent | `#3d538f` | genesys_navy 600 | `#596ea6` | genesys_navy 500 | The color for content on info backgrounds that we want to highlight, like the info icon on an alert. |
| `foreground/system/success` | high_emphasis | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color for high emphasis content on success backgrounds, like headings, subheadings, quotes or bold text or links. |
| `foreground/system/success` | accent | `#056d4d` | emerald 700 | `#09b581` | emerald 500 | The color for content on success backgrounds that we want to highlight, like the info icon on an alert. |
| `foreground/system/warning` | high_emphasis | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color for high emphasis content on warning backgrounds, like headings, subheadings, quotes or bold text or links. |
| `foreground/system/warning` | accent | `#9a7b25` | honey 700 | `#f8c73e` | honey 500 | The color for content on warning backgrounds that we want to highlight, like the info icon on an alert. |
| `foreground/system/error` | high_emphasis | `#2a2a2e` | haze 900 | `#ffffff` | white | The default color for high emphasis content on error backgrounds, like headings, subheadings, quotes or bold text or links. |
| `foreground/system/error` | accent | `#b51b37` | pepper 600 | `#e84e6a` | pepper 400 | The color for content on error backgrounds that we want to highlight, like the info icon on an alert. |
| `foreground/system/custom_accents` | light | `#ffffff` | white | `#ffffff` | white | The recommended color for contetn that is on a custom accent background that doesn't pass the contrast check with the dark color. |
| `foreground/system/custom_accents` | dark | `#2a2a2e` | haze 900 | `#ffffff` | white | The recommended color for contetn that is on a custom accent background that doesn't pass the contrast check with the light color. |

Notes: the three text rows have no path on the page; `foreground/container/high_emphasis` is the example on the Code page, so group `foreground/container/<emphasis>` is the text group **(inferred)**. Primary rows: in the source the second row is labelled "active" with description "over a primary/hover background" and the third "hover" with "over a primary/active background" (all white, so no visible effect). Brand: one value (#ff451a), path not printed on the page (listed after the high-contrast group; inferred). `foreground/interactive/indicator` is "the selected indicator for the data table headers".

## 8. Border tokens

| Token path | State/variant | Light | Light ref | Dark | Dark ref | Purpose (from page) |
|---|---|---|---|---|---|---|
| `border/container/edges` | high_emphasis | `#3e4044` | haze 850 | `#cad1e1` | haze 200 | The default color for the edge borders of high-emphasis surfaces e.g dark tooltip |
| `border/container/edges` | hover | `#5476d5` | azure_blue 400 | `#2954cb` | azure_blue 500 | The color for the edge borders of surfaces that are on the hover state, like the bottom border of a tab. |
| `border/container/edges` | enabled | `#2143a2` | azure_blue 600 | `#2143a2` | azure_blue 600 | The color for the edge borders of high contrast surfaces that are enabled, like the bottom border of a selected tab. |
| `border/container/edges` | active | `#19327a` | azure_blue 700 | `#5476d5` | azure_blue 400 | The color for the edge borders of surfaces that are on the active state, like the bottom border of a tab. |
| `border/container/edges` | default | `#c1c6d4` | haze 300 | `#4f5157` | haze 800 | The default color for the edge borders of surfaces, we mostly use it to add some elevation for cards. |
| `border/container/edges` | error | `#e22245` | pepper 500 | `#881429` | pepper 700 | The color for the edge borders of surfaces that are on the error state, like the border of a card in an error state. |
| `border/container/edges` | default_light | `#bfc6d9` | genesys_navy 200 | `#ffffff` | (not given) |  |
| `border/container/edges` | low_emphasis | `#6a6d75` | haze 700 | `#6a6d75` | haze 700 |  |
| `border/container/edges` | mid_emphasis | `#829ce5` | azure_blue 300 | `#829ce5` | azure_blue 300 |  |
| `border/container/edges/data_table` | default | `#cad1e1` | haze 200 | `#3e4044` | haze 850 | This is used for default border for datatables |
| `border/container/dividers (inferred)` | divider | `#dce1ed` | haze 150 | `#4f5157` | haze 800 | The default color for dividers inside surfaces. |
| `border/interactive/primary` | divider | `#ffffff` | white | `#1e1e21` | haze 950 | The color for dividers inside interactive/primary  elements. |
| `border/interactive/secondary` | divider | `#ffffff` | white | `#1e1e21` | haze 950 | The color for dividers inside interactive/secondary elements. |
| `border/interactive/tertiary` | divider | `#2143a2` | azure_blue 600 | `#adbff0` | azure_blue 200 | The color for dividers inside interactive/tertiary elements. |
| `border/interactive/danger` | divider | `#ffffff` | white | `#1e1e21` | haze 950 | The color for dividers inside interactive/danger elements. |
| `border/container/high_constrast` | default | `#6a6d75` | haze 700 | `#c1c6d4` | haze 300 | The default color for the edge borders of high contrast surfaces. |
| `border/container/high_constrast` | enabled | `#2143a2` | azure_blue 600 | `#2143a2` | azure_blue 600 | The color for the edge borders of high contrast surfaces that are enabled. |
| `border/container/high_constrast` | hover | `#102251` | azure_blue 800 | `#19327a` | azure_blue 700 | The color for the edge borders of high contrast surfaces that are on the hover state. |
| `border/container/high_constrast` | active | `#19327a` | azure_blue 700 | `#5476d5` | azure_blue 400 | The color for the edge borders of high contrast surfaces that are on the active state. |
| `border/form_control/text_input` | default | `#a3a8b5` | haze 500 | `#848891` | haze 600 | The border for inputs edges in the default state. |
| `border/form_control/text_input` | hover | `#19327a` | azure_blue 700 | `#829ce5` | azure_blue 300 | The border for inputs edges in the hover state. |
| `border/form_control/text_input` | active | `#102251` | azure_blue 800 | `#adbff0` | azure_blue 200 | The border for inputs edges in the active state. |
| `border/form_control/text_input` | error | `#e22245` | pepper 500 | `#e22245` | pepper 500 | The border for inputs edges in the error state. |
| `border/system` | info | `#bfc6d9` | genesys_navy 200 | `#263b73` | genesys_navy 700 | The default borders for elements that have a feedback/info background. |
| `border/system` | warning | `#fce9b2` | honey 200 | `#6c5619` | honey 800 | The default borders for elements that have a feedback/warning background. |
| `border/system` | success | `#9de1cd` | emerald 200 | `#044834` | emerald 800 | The default borders for elements that have a feedback/success background. |
| `border/system` | error | `#f3a7b5` | pepper 200 | `#5a0e1c` | pepper 800 | The default borders for elements that have a feedback/error background. |
| `border/system` | primary | `#829ce5` | azure_blue 300 | `#102251` | azure_blue 800 | The default borders for elements that have a feedback/primary background. |
| `border/system` | focus | `#5476d5` | azure_blue 400 | `#5476d5` | azure_blue 400 | The color we use for focus outlines. |

Notes: the `border/container/dividers` path is **(inferred)**; the page shows only the value under the Dividers heading (`#dce1ed` / `#4f5157`, label `divider`). `edges/default_light` dark ref not shown. AI gradient borders are shadow styles; values not in text. Interactive borders have no states.

## 9. Chart colours (Spark Data)

Chart colours use the Spark 4.0 palette as base, used in a specific **order**, all meeting accessibility standards. Categorical: one colour per distinct category, in the specified order. Numerical: heatmap-type scales light to dark; also colours for a categorical heatmap. The chart colours Code page only says "Coming soon!" (no CSS variable names, no code).

### 9.1 Categorical (`charts/categorical_data/*`)

Page display order: subtle, category2, category8, category1, category10, category9, category6, category4, category5, category3, category7. Whether this is the recommended usage order is not stated (inferred: number order). "default" = main colour; "shading" = lighter/secondary variant. Default purpose text: "We use this color to identify a specific category in charts."

| Token | Variant | Light | Light ref | Dark | Dark ref |
|---|---|---|---|---|---|
| `charts/categorical_data/subtle` | default | `#cad1e1` | haze 200 | `#848891` | haze 600 |
| `charts/categorical_data/category2` | default | `#5798d9` | mineral 600 | `#467aae` | mineral 700 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#abcbec` |  | `#3e6389` |  |
| `charts/categorical_data/category2` | default | `#c6dd98` | pear 400 | `#a0c654` | pear 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#e2eecb` |  | `#7e9949` |  |
| `charts/categorical_data/category2` | default | `#056385` | island 700 | `#53bee5` | island 400 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#82b1c2` |  | `#4793b0` |  |
| `charts/categorical_data/category2` | default | `#263b73` | genesys_navy 700 | `#3d538f` | genesys_navy 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#939db9` |  | `#384773` |  |
| `charts/categorical_data/category2` | default | `#54c6ab` | jade 600 | `#54c6ab` | jade 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#aae2d5` |  | `#489987` |  |
| `charts/categorical_data/category2` | default | `#ffb5a3` | genesys_orange 200 | `#cc3715` | genesys_orange 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#ffdad1` |  | `#9d331c` |  |
| `charts/categorical_data/category2` | default | `#89387b` | raspberry 800 | `#e55ecd` | raspberry 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#c49cbd` |  | `#af4f9f` |  |
| `charts/categorical_data/category2` | default | `#ff5c77` | coral 600 | `#ff5c77` | coral 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#ffadbb` |  | `#c14e62` |  |
| `charts/categorical_data/category2` | default | `#ac75ff` | plum 600 | `#ac75ff` | plum 600 |
| `charts/categorical_data/category2` | charts / categorical_data / | `#d5baff` |  | `#865fc2` |  |
| `charts/categorical_data/category2` | default | `#ffc650` | mango 600 | `#ffc650` | mango 600 |
| `charts/categorical_data/category2` | Numerical Data Colors | `#ffe2a8` |  | `#c19946` |  |

### 9.2 Numerical (`charts/numerical_data/*`)

| Token | Variant | Light | Light ref | Dark | Dark ref |
|---|---|---|---|---|---|
| `charts/numerical_data/single_color` | level1 | `#cdeaf5` | island 100 | `#e6f4fa` | island 50 |
| `charts/numerical_data/single_color` | level2 | `#9fd6ea` | island 200 | `#cdeaf5` | island 100 |
| `charts/numerical_data/single_color` | level3 | `#81cbe5` | island 300 | `#9fd6ea` | island 200 |
| `charts/numerical_data/single_color` | level4 | `#53bee5` | island 400 | `#81cbe5` | island 300 |
| `charts/numerical_data/single_color` | level5 | `#28afe0` | island 500 | `#53bee5` | island 400 |
| `charts/numerical_data/single_color` | level6 | `#1589b2` | island 600 | `#28afe0` | island 500 |
| `charts/numerical_data/single_color` | level7 | `#056385` | island 700 | `#1589b2` | island 600 |
| `charts/numerical_data/single_color` | level8 | `#04445c` | island 800 | `#056385` | island 700 |
| `charts/numerical_data/single_color` | level9 | `#002533` | island 950 | `#04445c` | island 800 |
| `charts/numerical_data/single_color` | level10 | `#052a38` | 1000 | `#003447` | island 900 |
| `charts/numerical_data/multi_color` | green | `#81cbe5` | island 300 | `#53bee5` | island 400 |
| `charts/numerical_data/multi_color` | red | `#ff9dad` | coral 400 | `#ff7d92` | coral 500 |
| `charts/numerical_data/multi_color` | yellow | `#ffdd96` | mango 400 | `#ffd173` | mango 500 |

Note: multi_color `green` references `island 300` (blue #81cbe5 / #53bee5); reproduced as published.

## 10. Core palette scales (from swatch references)

Hex per step as referenced by the documented tokens; only referenced steps appear (the site does not publish full scales on these pages). Steps ending in `d` (e.g. `primary 40d`) are dark-mode steps. A reference shown without hue (`1000`, `120d`) is listed under "(no hue)"; the several hex values under `1000` show it is a per-hue step (inferred).

| Family | Step | Hex |
|---|---|---|
| (no hue) 1000 |  | #02241a, #052a38, #131315, #193b33, #1a2e41, #2d070e, #303b19, #451c3e, #4d1c24, #4d3b18 |
| (no hue) 120d |  | #117fa7 |
| (no hue) white |  | #ffffff |
| azure_blue | 100 | #d5def7 |
| azure_blue | 200 | #adbff0 |
| azure_blue | 300 | #829ce5 |
| azure_blue | 400 | #5476d5 |
| azure_blue | 500 | #2954cb |
| azure_blue | 600 | #2143a2 |
| azure_blue | 700 | #19327a |
| azure_blue | 800 | #102251 |
| azure_blue | 900 | #0c193d |
| azure_blue | 950 | #081129 |
| brand | 10 | #ff451a |
| chat_bubble | 10 | #f5f6fa |
| chat_bubble | 20 | #e6f4fa |
| chat_bubble | 30 | #ffece8 |
| chat_bubble | 40 | #fff4dc |
| chat_bubble | 50 | #eee3ff |
| coral | 400 | #ff9dad |
| coral | 500 | #ff7d92 |
| coral | 600 | #ff5c77 |
| coral | 800 | #993747 |
| emerald | 100 | #cef0e6 |
| emerald | 200 | #9de1cd |
| emerald | 500 | #09b581 |
| emerald | 700 | #056d4d |
| emerald | 800 | #044834 |
| genesys_navy | 50 | #f0f1f5 |
| genesys_navy | 100 | #dfe3ec |
| genesys_navy | 200 | #bfc6d9 |
| genesys_navy | 300 | #9faac6 |
| genesys_navy | 400 | #808db2 |
| genesys_navy | 500 | #596ea6 |
| genesys_navy | 600 | #3d538f |
| genesys_navy | 700 | #263b73 |
| genesys_navy | 800 | #152550 |
| genesys_navy | 900 | #141c34 |
| genesys_orange | 200 | #ffb5a3 |
| genesys_orange | 500 | #ff451a |
| genesys_orange | 600 | #cc3715 |
| genesys_orange | 700 | #992910 |
| genesys_orange | 800 | #661c0a |
| haze | 50 | #f5f6fa |
| haze | 100 | #ebedf5 |
| haze | 150 | #dce1ed |
| haze | 200 | #cad1e1 |
| haze | 300 | #c1c6d4 |
| haze | 400 | #b2b7c4 |
| haze | 500 | #a3a8b5 |
| haze | 600 | #848891 |
| haze | 700 | #6a6d75 |
| haze | 800 | #4f5157 |
| haze | 850 | #3e4044 |
| haze | 900 | #2a2a2e |
| haze | 950 | #1e1e21 |
| honey | 100 | #fef4d8 |
| honey | 200 | #fce9b2 |
| honey | 500 | #f8c73e |
| honey | 700 | #9a7b25 |
| honey | 800 | #6c5619 |
| honey | 900 | #3d300c |
| island | 50 | #e6f4fa |
| island | 100 | #cdeaf5 |
| island | 200 | #9fd6ea |
| island | 300 | #81cbe5 |
| island | 400 | #53bee5 |
| island | 500 | #28afe0 |
| island | 600 | #1589b2 |
| island | 700 | #056385 |
| island | 800 | #04445c |
| island | 900 | #003447 |
| island | 950 | #002533 |
| jade | 200 | #cceee6 |
| jade | 600 | #54c6ab |
| jade | 800 | #327767 |
| mango | 400 | #ffdd96 |
| mango | 500 | #ffd173 |
| mango | 600 | #ffc650 |
| mango | 900 | #664f20 |
| mineral | 400 | #9ac1e8 |
| mineral | 600 | #5798d9 |
| mineral | 700 | #467aae |
| mineral | 800 | #345b82 |
| mineral | 900 | #233d57 |
| pear | 400 | #c6dd98 |
| pear | 600 | #a0c654 |
| pear | 800 | #607732 |
| pepper | 100 | #f9d3da |
| pepper | 200 | #f3a7b5 |
| pepper | 400 | #e84e6a |
| pepper | 500 | #e22245 |
| pepper | 600 | #b51b37 |
| pepper | 700 | #881429 |
| pepper | 800 | #5a0e1c |
| pepper | 900 | #440a15 |
| plum | 400 | #cdacff |
| plum | 600 | #ac75ff |
| plum | 700 | #8a5ecc |
| plum | 800 | #674699 |
| plum | 950 | #34234d |
| primary | 40 | #e7e9f9 |
| primary | 40d | #465066 |
| primary | 50d | #485675 |
| primary | 60d | #364a72 |
| raspberry | 400 | #ef9ee1 |
| raspberry | 600 | #e55ecd |
| raspberry | 700 | #b74ba4 |
| raspberry | 800 | #89387b |

## 11. Gaps

- No per-token CSS variable names on these pages (only the translation rule).
- AI gradients (background, foreground, border) and text highlight: image-only, no values.
- Disabled state colours: not documented here.
- Dark mode: only `flare-mode="dark"`; no light value, class, or override mechanism documented.
- 3:1 vs 3.1:1 wording inconsistency (section 5).
