# Spark Flare 4.0 - Forms and Inputs (part 2)

Source: crawled spark.genesys.com text pages only. Components: Phone Input, Radio Button, Range Slider, Rich Text Editor, Segmented Control, Selector Card, Spin Button, Star Ratings, Stepper, Text Area, Text Field, Time Picker, Time-Zone Picker, Toggle.

## Global caveat (read first)
- The crawled text contains almost NO pixel, colour or token values for these components. Anatomy, "Layout and Spacing", "Specs" and state visuals are Figma embeds or PNG images (alt text like "Ref to 7058:22595", "Layout and spacing", "Specs"). Exact sizes, colours, radius, typography and motion are therefore **not available in text**. Never invent them; read them from the Figma library (https://embed.figma.com/design/JKbHmcf4nUF6C7Pj8M6MpY/Spark--Flare-4.0---Core) or from the CSS in `..\css` if needed. "n/a in text" below means that.
- Only explicit values found: Stepper to content gap 40px (token `form_control.form_stepper.gap`); Stepper heading tokens `semantic/heading/lg/semi_bold` (page) and `semantic/heading/md/semi_bold` (step); Selector Card gap `spacing-2xs` (12px); RTE content block gap `spacing-xs` (16px); RTE menu placement spacing `4xs` (4px); Star Ratings gaps 4px / 8px; Phone Input menu max 6 countries visible; Segmented Control max 5 options; Radio group max 6 options; Text Area min 4 lines.
- No motion durations/easing, no responsive breakpoints, no focus-ring specs are in the text for any of these components.
- All components are Web Components built with StencilJS, prefix `gux-`. Status shown on pages: "Ready for use!" (Phone Input, Radio, Range Slider). Spin Button code/design pages say "Documentation in progress".
- Shared form-field API (the `gux-form-field-*` family): property `indicatorMark` (attr `indicator-mark`): `"none" | "optional" | "required"`, default `'required'` (required shows `*` for required fields and blank for optional; optional shows `(optional)` for optional and blank for required). Property `labelPosition` (attr `label-position`): `"above" | "beside" | "screenreader"`, default undefined. Common slots: `label` (required), `input` (required, native tag), `error` (optional message), `help` (optional message), `label-info` (optional label tooltip). Common dependencies: `gux-form-field-label-indicator`, `gux-icon`.
- Common accessibility design checklist on every page: colour is not the only means of conveying information (WCAG AA); text contrast >= 4.5:1 small, >= 3:1 large; UI component/state contrast >= 3:1 (inactive excluded); keyboard interactions documented per WCAG.
- Common state vocabulary from Figma property tables: default/enabled, hover, active, error, disabled, focus (boolean). Warning, success, readonly and loading states are only documented where noted (loading: Text Field, Toggle; readonly: Star Ratings).

---

## 1. Phone Input
- Purpose: lets users enter phone numbers into forms; may let the user select a country code. It is "a variation of the text field" (check Text Field docs for full input do/don't).
- Web component: `gux-form-field-phone` wrapping `gux-phone-input-beta` (slot text: "Required slot for gux-phone-input-beta tag").
- Anatomy (from Figma properties): country-code selector (dropdown, default code `1`), number input (placeholder/number default `00-0000-0000`), optional clear control (`clearable`), label (`show-label`), helper text (`show-helper-text`), error text.
- Figma properties: `state` = default | hover | active | error | disabled (default `default`); `placeholder` text `00-0000-0000`; `number` text `00-0000-0000`; `country code` text `1`; `show-helper-text` bool (true); `clearable` bool; `show-label` bool (true); `focus` bool; `populated` false|true (false); `placeholder` variant true|false (true). Matrix: every state x populated x placeholder (populated=true only with placeholder=false).
- States: default, hover, active, error, disabled (colours/tokens n/a in text). No warning/success/loading/readonly.
- Sizes, spacing, radius, typography, icons: n/a in text (Figma specs). Icon dependency `gux-icon` (chevron/clear inferred).
- Behaviour: validate number per selected country; country dropdown searchable by keyboard typing ("Mex" jumps to Mexico); input accepts digits only; country list alphabetical; number auto-separated with hyphens (also the placeholder); dropdown menu height shows up to 6 countries at once; default country auto-selected from user region, fallback to "unknown region" option.
- Validation/helper/error: slots `help` and `error`; validation depends on country. Text rules same as Text Field.
- Do/Don't: clear, to-the-point labels (keep label length limited, no punctuation); dropdown menu must show full country names without trimming at any input size and must not be resized below its min-width; always mask number and placeholder with hyphens (don't show unmasked number blocks).
- Accessibility: Tab alternates between dropdown and input (and between menu options when menu open); Space/Enter opens dropdown/selects input; typing letters jumps to a country. Checklist: colour, text contrast, UI contrast, keyboard. Roles/aria not stated.
- Responsive: n/a (only menu min-width rule).
- API: `indicatorMark`, `labelPosition` (shared); slots default, `error`, `help`, `label`, `label-info`. No events listed.
- Related: Forms pattern, Menu, Text Field.

## 2. Radio Button (group)
- Purpose: select exactly one option from a list of mutually exclusive options.
- Components: Radio Button Group Form Field (`gux-form-field-radio-group-beta`) containing Radio Buttons.
- Anatomy (Figma): group label (`group-label`, required) + optional label-info tooltip, N radio buttons each with label, optional per-radio helper text, group helper (`group-help`) / error (`group-error`).
- Figma properties, group: `qty` 2|3|4|5|6 (default 2); `state` default | disabled | error; `show-helper-text` true|false. Radio: `label` text (default "Label Text"); `show-helper-text`; `focus` bool; `state` enabled | hover | active | error | disabled; `value` unselected | selected; `ai-generated-display` false|true (AI-generated variant exists only for selected value in enabled/active/error/hover/disabled).
- States: enabled, hover, active, error, disabled, focus; each x selected/unselected; plus AI-generated selected display. Colours n/a in text.
- Sizes/spacing/typography: n/a in text.
- Behaviour: a selected radio cannot be deselected by click/tap. Tab into group focuses the selected radio, or the first if none selected. Arrow keys (left/right/up/down) move focus AND selection to previous/next, wrapping (last <-> first), selecting the newly focused radio even if the previous was unselected. Space selects focused radio if not selected.
- Usage rules: minimum 2 options (one option -> checkbox; options that involve activation -> Toggle; Yes/No is a fine radio use). Always include a descriptive group label (screen readers). Multiple selection -> checkboxes. Preselect one option by default so users can undo, EXCEPT when: unknown user preference, choice would be presumptuous/alienating (keep blank), or safety (force active choice). Use radios for fewer than 6 options (more than 6 -> single-select Dropdown); use radios when options should be compared side by side; dropdown hides options.
- Accessibility: keyboard as above; checklist colour/contrast/keyboard. Roles (radiogroup/radio) not stated in text (inferred).
- API `gux-form-field-radio-group-beta`: `disabled` boolean false (disables group); `indicatorMark` default 'required'; `required` boolean false. Slots: default, `group-error`, `group-help`, `group-label` (required), `group-label-info` (also `label-info`, tooltip). Deps: `gux-form-field-label-indicator`, `gux-icon`.
- Related: Forms, Checkbox.

## 3. Range Slider
- Purpose: select a value within a range.
- Anatomy: default slider has a label and ONE numeric/percent input that also displays the selected value (Figma "Anatomy", "Layout and Spacing" are images). Optional value in tooltip (`value-in-tooltip`) and display units.
- Variants (image alts): label only; label + value; label + value + descriptive text.
- States/sizes/colours/spacing: n/a in text.
- Behaviour: Up/Right Arrow increase value; Down/Left Arrow decrease.
- Usage rules: always provide descriptive label (unlabeled slider is ambiguous and inaccessible); use contextual labels, show a percentile label where applicable; if value is not a percentage, label the unit/value so numbers have context.
- Accessibility: keyboard above; checklist colour/contrast/keyboard. aria (slider role, aria-valuenow etc.) not stated (inferred need).
- API `gux-form-field-range`: `displayUnits` (display-units) string; `indicatorMark`; `labelPosition`; `valueInTooltip` (value-in-tooltip) boolean. Slots: `error`, `help`, `input` (required), `label` (required), `label-info`. Deps: label-indicator, `gux-tooltip-base-beta`, `gux-icon`.
- Related: Forms, Text Field.

## 4. Rich Text Editor (RTE)
- Purpose: complex control for data input and editing; format text and insert elements (hyperlinks, code blocks). Web component `gux-rich-text-editor-beta` (beta).
- Anatomy: (1) RTE Toolbar (options to show more buttons and button groups); (2) RTE Container (state styles are the same as Text Inputs); (3) Content Block (headings, text, code, quote). Toolbar contains Button Groups; each has RTE Buttons (use the Button component: icon-only or text dropdown), a Divider (show/hide on right or left side of group) and a Slot for more components.
- Content presets: Heading (levels 1, 2, 3), Paragraph, Code block, Quote block, Link. Spacing between any two content blocks = `spacing-xs` (16px). Custom content via the content-area slot (any component, custom sizing).
- States: container follows Text Input states (default/hover/focus/error/disabled; values n/a). `disabled` prop. Action `active` state (toggled formatting).
- Toolbar rules: group buttons meaningfully and order by relevance, don't mix formatting contexts; icon-only buttons AND dropdown options get tooltips on hover; dropdown tooltip shows a group name (e.g. "Rich Style" for heading 1/2/paragraph...), not the currently selected option name.
- Responsive: when toolbar does not fit horizontally, hidden options go into a Context Menu; entire Button Groups move together (never a fraction of a group), except the Insert Link button which always stays visible (needs display name + URL; avoids stacking menu/popover levels). Use the `button` instance property on `.RTE Button` to swap to Context Menu Button. Multi-level parents (e.g. Rich style) use a Menu placed next to the Context Menu, aligned to it, spacing 4xs (4px), on right or left depending on space; name the parent option by what it contains. Menu width tweak in Figma: label_subtext hug, Menu hug, horizontal gap Auto for parent options, ~40px right padding on one option. The coded component already does this responsively (inferred: no need to spec in designs).
- Draft discard: recommended; place on the right of the toolbar via the `global-action` slot to separate it. Inserting options needing input: Popover + Form.
- RTE-specific base components (restricted to RTE): RTE Menu (slot for custom content, e.g. RTE Rich Style List, RTE Color Palette).
- Accessibility: no accessibility page in the crawl for RTE. Dependencies show `gux-screen-reader-beta` used by menu and actions; tooltips via `gux-tooltip-beta`.
- API:
  - `gux-rich-text-editor-beta`: `disabled` bool false; event `guxToggleAction` CustomEvent<string>; slots `editor`, `global-action`, `inserting`, `lists-indentation`, `text-styling`, `typographical-emphasis`.
  - `gux-rich-text-editor-action`: `action` = blockQuote | bold | bulletList | clearFormatting | codeblock | delete | italic | orderedList | redo | strike | underline | undo; `active` bool; `disabled`; `isActive` (is-active) DEPRECATED, use `active`; event `guxinternalactionclick`.
  - `gux-rich-text-editor-action-text-highlight`: `active`, `disabled`, deprecated `isActive`; events `guxinternalactionclick`, `noHighlightAction`; slot for `gux-rich-highlight-list-item`s.
  - `gux-rich-highlight-list-item`: `disabled`; `highlight` = blue | blueberry | coral | inherit | island | islandaqua | mango | mineral | orange | pear | raspberry | tomato (default `'orange'`); `value`.
  - `gux-rich-text-editor-action-rich-style`: `disabled`, `value`; event `guxinternalactionclick`; slot of `gux-rich-style-list-item`.
  - `gux-rich-style-list-item`: `disabled`, `value`; slot `text`.
  - `gux-rich-text-editor-action-link`: `active`, `disabled`, deprecated `isActive`; event `linkOptions` CustomEvent<{textToDisplay: string; href: string}>; uses popover, `gux-form-field-text-like`, cta group, button.
  - `gux-rich-text-editor-action-group`: `disabled`, `hideActionDivider` (hide-action-divider) false; slots default, `actions`.
  - `gux-rich-text-editor-menu` (default slot), `gux-rich-text-editor-list` (`value`; event `internallistitemsupdated`; methods `guxFocusFirstItem()`, `guxFocusLastItem()`), `gux-rich-text-editor-sub-list` (`disabled`, `label`).
- Related: Menu, Text Area, Tooltip, Popover, Modal, Forms, Toggle.

## 5. Segmented Control
- Purpose: change the visualization of data (not navigation, not on/off, not filtering).
- Anatomy: container of segments (buttons) separated by dividers (`gux-segmented-control-divider`); each item: optional icon + text; icon-only mode needs tooltip. Figma "Anatomy" and "Layout and Spacing" are images for both the Component and the Segmented Control Button (values n/a in text).
- Variants: icon-only, icon+text, text-only (one control must stay consistent in one type). `alignment`: `start` (default, hugs content) or `fullWidth` (fills container, equal-width segments).
- States: hover, focus, active (selected), disabled (control or item). Recommended explicitly: "Add hover, focus, and active states". Colours n/a.
- Behaviour: transition between options immediate, no page navigation; one option always selected; only one state at a time; do not resize beyond original constraints; max 5 options (strong recommendation).
- Content: clear, short labels, no punctuation, Title Case. Icon-only must have hover tooltips.
- Do/Don't: not for local navigation (use Tabs); not for On/Off (use Toggle); not for filters (filters show curated elements).
- Accessibility: Space/Enter executes the button action; Tab alternates between options (per docs; no arrow-key note). Role: treated like a list where each item contains a button; the active button needs `aria-selected`. Focus order shown in image.
- API `gux-segmented-control`: native events `change`, `input` (InputEvent); props `alignment` "fullWidth"|"start" ('start'), `disabled` false, `value`; slot: list of `gux-segmented-control-item`. `gux-segmented-control-item`: `disabled`, `iconOnly` (icon-only) false, `selected` false, `value`; slots `icon` (optional), `text` (required). Deps: `gux-tooltip-beta`, `gux-segmented-control-divider`.
- Related: Toggle, Range Slider, Selector Card.

## 6. Selector Card
- Purpose: "supercharged" radio/checkbox; holds icon and description to explain options.
- Variants: `simple` (default; icon + label; for use in a bigger form on the same page) and `descriptive` (icon + label + description; for stand-alone use or multi-step forms). Optional badge slot.
- Anatomy: card with icon (required), label (required, <= 2 lines), description (optional, descriptive variant, <= 3 lines), optional badge, hidden input (radio or checkbox).
- States, sizes, colours: n/a in text (Figma specs frames; "Specs" embed).
- Behaviour: cards laid out horizontally with gap `spacing-2xs` (12px) (docs say "stacked horizontally"). Acts as radio (single select) or checkbox (multi-select); you must always tell users when the cluster allows multi-select.
- Content: simple labels in sentence case, describe the option directly, not more than 2 lines, do not mix sentences with single-word options. Don't use simple cards without icons or descriptive cards without descriptions. Use selector cards when a plain radio label is not enough.
- Accessibility: Tab moves between selector-card groups; arrow keys move among cards in a group; Space/Enter selects focused card. Focus order left to right. Dep `gux-screen-reader-beta`.
- API: `gux-selector-cards-beta` (slot for cards); `gux-selector-card` prop `variant` "descriptive"|"simple" ('simple'); slots `badge`, `description`, `icon` (required), `input` (required), `label` (required).
- Related: Forms, Checkbox, Radio Button, Segmented Control. Usage-example page: "Example in Product" (widget with input, selector cards for widget type, filter tags).

## 7. Spin Button
- Purpose: two-segment control that increases/decreases a numeric value in a field incrementally. Implemented as `gux-form-field-number` (docs: "Documentation in progress").
- Anatomy/spec: image only ("Anatomy", "Spin Button Specs"); values n/a.
- Behaviour: step buttons must change value by the same configured amount both ways (e.g. +/-5; don't increment by 5 and decrement by 1). Label always descriptive and specific (name of the value); avoid generic labels.
- Accessibility: Tab enters the field; tabbing into a field with text highlights the text. Arrow keys on the input not documented. Checklist: colour/contrast/keyboard.
- API `gux-form-field-number`: `clearable` boolean; `indicatorMark` 'required'; `labelPosition`; `textAlign` (text-align) "end"|"start" default `'end'`; method `guxForceUpdate()`; slots `error`, `help`, `input`, `label`, `label-info`; shadow part `input-section` (style input container). Deps: label-indicator, `gux-form-field-input-clear-button`, `gux-icon`; used by `gux-pagination-ellipsis-button`.
- Related: Forms, Text Field, Text Area, Dropdown.

## 8. Star Ratings
- Purpose: icon-based input to measure proficiency and/or popularity. Component `gux-rating`.
- Variants: default; `compact` (shortened; must always carry the counter label, otherwise meaning is lost); `increment` "default" | "half" (half-star steps); `readonly`; `disabled`. Figma has "rating", "shortened" and "group" specifications (images).
- Sizes/spacing: gap between stars 4px (tight; for narrow containers) or 8px (use in ample width to reduce clustering). Star icon size/colours n/a in text.
- Behaviour: stars fill left to right in sequential order, never out of order. Max 5 stars recommended (default `maxValue` 5); long rows are hard to read at a glance. Include a label for context. Use in isolation only when placement makes sense in context.
- Accessibility: Arrow Up/Right fills the next unfilled star; Arrow Down/Left un-fills a filled star.
- API `gux-rating`: native events `change`, `input` (InputEvent); props `compact` false, `disabled` false, `increment` 'default', `maxValue` (max-value) number 5, `readonly` false, `value` number 0. Deps: `gux-icon`, `gux-button`, `gux-popover-beta` (compact popover, inferred).
- Related: Forms, Spin Button.

## 9. Stepper
- Purpose: guides users through multi-step processes, showing progress and current position. Component `gux-stepper-beta` + `gux-step` + `gux-step-title`.
- Variants: orientation `horizontal` (default) or `vertical` (choose by screen real estate); linear (strict order, no skipping) vs non-linear (revisit/skip); optional "review" variant/summary step (suggested).
- Step statuses (`status`): `incomplete` (default), `completed`, `error`; plus `disabled`; active step via `activeStepId`.
- Anatomy: step indicator (uses `gux-icon`), title (`gux-step-title`, `gux-truncate`), optional helper text slot `helper`.
- Text rules: step title and helper max 2 lines, truncated beyond; sentence case (first letter only capitalised), no end punctuation; titles succinct (aim < 25-30 characters); helper brief and supplementary.
- Error handling: stepper is only a high-level indicator; specific validation text stays inline at the field. Error state appears immediately after failed validation; helper text changes to a high-level instruction such as "Review and correct the information" (never e.g. "Your email address is invalid"); error and helper revert automatically as soon as fields validate.
- Navigation: step title area is clickable (previous/future in non-linear flows); ALWAYS provide separate Next/Back/Submit buttons in the form footer, right-aligned; consider fixed positioning of stepper and buttons in long scrolling forms.
- Spacing: internal spacing is handled by the component (no custom adjustment); gap between stepper and content = 40px (`form_control.form_stepper.gap`).
- Integration: main page header `semantic/heading/lg/semi_bold`; secondary heading matching the active step title `semantic/heading/md/semi_bold`. Steps should be distinct logical phases, not overly granular.
- Accessibility: vertical stepper Up/Down arrows move between steps; horizontal Left/Right arrows; Space/Enter activates the focused step (makes it current and scrolls it into view). Roles/aria not stated.
- API `gux-stepper-beta`: `activeStepId` (active-step-id) string; `disabled` false; `orientation` 'horizontal'; event `guxactivestepchange` CustomEvent<string>; slot for `gux-step`. `gux-step`: `disabled`, `status` "completed"|"error"|"incomplete" ('incomplete'), `stepId` (step-id); event `internalactivatestep`; method `guxSetActive(active: boolean)`; slots `helper`, `title`. `gux-step-title`: event `internalactivestepchange`; text slot.
- Related: Buttons, Forms, Tooltips, File/Data Export and Import patterns.

## 10. Text Area
- Purpose: resizable text box for multiple lines of standard text (messages, notes, descriptions, paragraphs). Component `gux-form-field-textarea`.
- Anatomy: label (+ indicator mark, label-info), textarea, help/error messages, optional character counter (`character-limit`; uses `gux-screen-reader-beta`). Specs and "Layout and Spacing" are images; states/sizes/colours n/a in text.
- Rules: width must show enough data; minimum height at least 4 lines of text. Use over Text Field for long text. Always a descriptive label. Placeholder optional, shows an example of desired input, not a repeat of the label, not a generic description, and never to say the field is mandatory.
- Accessibility: Tab enters the field; tabbing into a field with text highlights the text. Checklist colour/contrast/keyboard.
- API: `characterLimit` (character-limit) number 0 (max chars); `indicatorMark`; `labelPosition`; `resize` "auto"|"manual"|"none" (undefined); event `guxcharacterlimitexceeded` CustomEvent<boolean>; slots `error`, `help`, `input`, `label`, `label-info`.
- Related: Forms, Text Field, Spin Button, Dropdown, Stepper.

## 11. Text Field
- Purpose: single-line text input for short, specific data (names, passwords, numbers, email). Docs subtitle (copied from text area) says "resizable text box for multiple lines" (a docs inconsistency; the usage page says single-line). Component `gux-form-field-text-like`.
- Anatomy: label (+ indicator mark, label-info), input with optional `prefix` / `suffix` slots, optional clear button (`clearable`, `gux-form-field-input-clear-button` with tooltip), optional loading spinner (`gux-radial-loading`), character counter, help/error messages. Figma anatomy and layout/spacing are images; values n/a.
- States: documented in Figma images; text confirms a loading state (`loading` prop) and error (error slot). Colours n/a.
- Rules: use text field for short responses, text area for sentences. Descriptive, specific labels (e.g. name of the segment); avoid generic labels. Placeholder optional, example of desired input; not a label repeat; never to indicate mandatory. Loading indicator uses the team's loading component (radial loading).
- Accessibility: Tab enters the field; tabbing into a field with text highlights the text. Checklist colour/contrast/keyboard.
- API `gux-form-field-text-like`: `characterLimit` (character-limit) number 0; `clearable` boolean; `indicatorMark` 'required'; `labelPosition`; `loading` boolean false; event `guxcharacterlimitexceeded` CustomEvent<boolean>; method `guxForceUpdate()`; slots `error`, `help`, `input`, `label`, `label-info`, `prefix`, `suffix`. Used by `gux-pagination-buttons-legacy`, `gux-rich-text-editor-action-link`.
- Related: Forms, Text Area, Spin Button, Dropdown.

## 12. Time Picker
- Purpose: select a specific time. Component `gux-form-field-time-picker` wrapping `gux-time-picker` (slot text: "Required slot for gux-time-picker tag").
- Anatomy/specs: images (Anatomy, Layout and Spacing, Specs); values n/a. Input field plus dropdown of suggested times (inferred from keyboard doc).
- Rules: include an AM/PM selector whenever 12-hour format is used; format (12h vs 24h) must match the user's locale (don't use 12h for 24h locales and vice versa).
- Accessibility: Tab / Shift+Tab move to next/previous interactive element within the picker; Up/Down arrows cycle through time values in the input; Enter applies the selected time from the dropdown of suggested times. Checklist notes WCAG 2.0.
- API: `indicatorMark`, `labelPosition`; slots default (gux-time-picker), `error`, `help`, `label`, `label-info`. Deps: label-indicator, `gux-icon`.
- Related: Forms, Time-Zone Picker, Date Picker, Text Field.

## 13. Time-Zone Picker
- Purpose: allows users to change the local time on a UI. Component `gux-form-field-time-zone-picker` wrapping `gux-time-zone-picker-beta`.
- Behaviour: dropdown with searchable list; Space/Enter opens the dropdown and enables search; typing filters the list; Up/Down arrows navigate options; Enter/select chooses the option and collapses the list.
- Anatomy/spacing: images only (n/a in text).
- Time-Zone List page: sample data table for designs, format `City, Country (UTC+hh:mm)` (e.g. "Abidjan, Cote d'Ivoire (UTC+00:00)", "Adak, United States (UTC-09:00)"); list source https://timezonedb.com/time-zones. Offsets include half/quarter hours (e.g. Beulah, Australia UTC+10:30); the list has duplicate city names across countries.
- Accessibility: dropdown must have `aria-expanded` and `aria-haspopup` set accordingly; focus order starts at the dropdown then moves to options in the list. Checklist colour/contrast/keyboard.
- API: `indicatorMark`, `labelPosition`; slots default (gux-time-zone-picker-beta), `error`, `help`, `label`, `label-info`. Deps: label-indicator, `gux-icon`.
- Related: Time Picker.

## 14. Toggle
- Purpose: digital on/off switch with always a default value; two mutually exclusive options; must give immediate results. Component `gux-toggle` (native checkbox inside; supports dark theme).
- Anatomy: switch slider (`gux-toggle-slider`, `gux-icon`), label, optional checked/unchecked labels, optional loading indicator (`gux-radial-loading`), error message, announcer (`gux-announce-beta` for screen reader announcement, inferred). Figma "Toggle Specs" and "Layout and Spacing" are images (values n/a).
- States: checked/unchecked, disabled, loading (`loading`), error (`error-message`); colours n/a.
- Behaviour: apply change instantly, no Save/Submit; if an extra button is required (e.g. in forms), use a Checkbox instead. If `checkedLabel`/`uncheckedLabel` are given, the label appears on the right. Keep label constant regardless of state; do not add "on/off" or swap label text (confuses assistive-tech users). Emits `check` on state change. Space and Enter are bound.
- Accessibility: Space flips the state (code docs also say Enter). Checklist colour/contrast/keyboard.
- API `gux-toggle`: `checked` false; `checkedLabel` (checked-label) string; `disabled` false; `displayInline` (display-inline) false; `errorMessage` (error-message) string; `label` string; `labelPosition` (label-position) "left"|"right" ('right'); `loading` false; `uncheckedLabel` (unchecked-label) string; event `check` CustomEvent<boolean>.
- Related: Forms, Checkbox, Segmented Control (do not use segmented control as on/off).
