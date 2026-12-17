# Spark Flare 4.0 - Forms & Inputs (batch 1)

Source: crawled text of spark.genesys.com, files `components__forms-and-inputs__<X>__*`.
Scope: inputs-overview, calendar (overview, date-picker, date-and-time-picker, month-picker), checkbox, color-picker, context-menu, dropdown (overview, single, multi), file-upload, flyout-menu, form-control-primitives (field label, field help), form-footer, menu.

**IMPORTANT coverage note (facts):** The crawled text contains almost NO pixel values, colour values, token names, radius, typography or motion durations for these components. All visual specs ("Specs" sections) are embedded Figma frames/images and are not in the text. The only exact visual values in the text are in Form Footer (32px, 16px, 1px, cornflower 200, tokens `forms-formBody-marginBottom`, `forms-formFooter-verticalPadding`, `forms-formFooter-separator`) and a few tokens named in Calendar/Checkbox (none). Where a requested attribute is not in the docs it is marked "not documented in text". Component names in code are `gux-*` (Stencil web components).

Common to all component Design pages: "Due to how browsers process drop shadows, the component might look different than in the images" (Date Picker, Month Picker, Dropdowns). Common to all Accessibility pages: design checklist with 4 items - accessible use of colour (not sole means, WCAG AA), contrast for text (4.5:1 small, 3:1 large), contrast for UI components (3:1, except inactive), keyboard interactions (WCAG 2.0 on Date Picker, WCAG 2.2 on Month Picker/Checkbox, "WCAG" elsewhere).

---

## 0. Inputs overview

- Purpose: input/form fields are interactive controls for web forms that accept user data.
- Two categories:
  - **Text-based** (typed data: names, phone numbers, passwords, dates): Text Field, Text Area, Rich Text Editor (RTE: format text, hyperlinks, code blocks), Date Picker (single date or range), Month Picker, Time Picker, Time-Zone Picker (change local time on a UI), Single-Select Dropdown, Multi-Select Dropdown, Spin Button (two-segment control incrementing/decrementing numeric value).
  - **Click-based** (non-typed: click or single key press Enter/Space): Star Rating, Toggle (on/off, always has default, mutually exclusive, immediate result), Checkbox, Radio Button (one of mutually exclusive list), Range Slider, Selector Card ("supercharged radio/checkbox" with icons and description), Segmented Control (changing visualization of data), Color Picker.
- Note (inferred): the overview lists Single/Multi dropdown under text-based even though they are selection controls.
- Links: Accessibility.

---

## 1. Calendar

### 1.0 Calendar overview
- "A pre-designed and pre-built calendar component" to display a calendar in a UI; standard, consistent way to display/interact with dates and times in web/mobile apps.
- Children: Date Picker, Month Picker (Date and Time Picker is "not a separate component; it belongs to the Date Picker").
- Code: custom elements `gux-datepicker`, `gux-calendar`, `gux-month-picker(-beta)`, `gux-month-calendar`, `gux-date-time-beta`.

### 1.1 Date Picker (single day and range)
**Purpose:** lets users select a single day (Day) or a range (Range). Same component as Date & Time Picker, configured without time. Status: Ready for use.

**Variants / Figma properties**
- Date Picker - Day:
  - `type`: date and time | date (default date)
  - `state`: enabled | active | disabled | active-date | active-time (default enabled)
  - `show-calendar`: boolean
  - `focus-icon`: true|false (false); `hover-icon`: false|true (false)
  - `focus-field`: none | focus | date | time (none); `hover-field`: date | hover | none | time (none)
- Calendar - Day: `time-picker` true|false (false).
- Date Picker - Range:
  - `type`: date | date and time
  - `state`: active-end-field | active-start-field | disabled | enabled (enabled)
  - `show-calendar`, `focus-icon`, `hover-icon`
  - `focus-field`: none | end-field | start-field | start-date-field | start-time-field | end-date-field | end-time-field
  - `hover-field`: same set as focus-field
  - `label-position`: top | left (default left)
- Calendar - Range: `presets` true|false (false), `time-picker` true|false (false).

**States** (from property set): enabled, hover (hover-field + hover-icon), focus (focus-field + focus-icon), active (calendar open; active-date / active-time / active-start-field / active-end-field), disabled. No error/readonly state in Design page; error handling is described in section 1.2 (inline error text, red icon).

**Usage (do/don't)**
- Use labels (labels are built in for range selection). Don't omit labels.
- Use range selection for ranges; don't combine two single date pickers manually.
- Use Date Picker for dates; don't use a Text Field for dates.
- Related: Forms, Month Picker, Time Picker.

**Accessibility (keyboard)**
- Tab: focus input text and open calendar; Tab again: next interactive element in the picker. Shift+Tab: previous.
- Up/Down Arrow: cycle available date values in input.
- Enter: closes calendar and applies selected date. Esc: closes calendar, no longer focused.
- In calendar: Arrow keys move focus between dates. Space/Enter: single - closes and applies; range - first selected date goes to "start" field, Enter/Space on another date closes and applies it to "end" field.

**API: `gux-datepicker`**
| Property | Attribute | Type | Default |
|---|---|---|---|
| disabled | disabled | boolean | false |
| format | format | string | undefined (default mm/dd/yyyy) |
| label | label | string (single, or two comma-separated for range) | '' |
| labelPosition | label-position | "above" \| "beside" \| "screenreader" | 'beside' |
| maxDate | max-date | string | '' |
| minDate | min-date | string | '' |
| mode | mode | "range" \| "single" | 'single' |
| numberOfMonths | number-of-months | number | 1 |
| startDayOfWeek | start-day-of-week | 0-7 (1 Monday ... 7 Sunday) | undefined |
| value | value | string | undefined |
- Event: `input` (CustomEvent<string>) - triggered when user selects a date.
- Depends on: gux-icon, gux-calendar (gux-calendar -> gux-screen-reader-beta, gux-icon). Built with StencilJS.

### 1.2 Date and Time Picker (same component, `type: date-and-time`)
**Purpose:** choose single dates or ranges, with or without time, via typing or calendar selection.

**Components / anatomy**
- Input Field (variants: single date, date and time, date range, date and time range), Calendar (Day: single date or date+time; Range: date ranges, date+time ranges, ranges with presets), CTA Section (bottom of calendar: Clear, Cancel, Apply), Presets (up to 11 preset buttons, optional scrolling if more), Calendar Menu Cell (date cell states: default, selected, disabled).
- Combination of the Date Picker and Time Picker components.
- Anatomy numbering: 1 date and time input fields (editable); 2 date input; 3 time input; 4 label (start/end); 5 date values; 6 calendar button (opens calendar); 7 time values; 8 AM/PM selector; 9 time button (opens time dropdown); 10 preset selection; 11 preset button; 12 calendar section (month view); 13 calendar header (month picker area); 14 calendar days; 15 time picker input fields; 16 label; 17 time picker input field; 18 time picker dropdown menu; 19 menu option; 20 CTA section; 21 Clear; 22 Cancel; 23 Apply.

**Key properties (Design page)**
- Day: `type` date | date-and-time (in date-and-time, date + time combined in one field "with a 0px gap between pickers"); `state` enabled/disabled (+ active for date, active-date/active-time for date-and-time); `focus-field`, `hover-field`, `focus-icon`/`hover-icon` (calendar icon for date, clock icon for time); `show-calendar` (available in enabled, active, active-date/time; hidden if hover-field != none or focus-icon/hover-icon on).
- Range: `type`, `state` (enabled, disabled, active-start, active-end), `label-position` (top or left for date-only; top only when time included), focus/hover fields (start-date-field, start-time-field, end-date-field, end-time-field), `show-calendar` (disabled if focus-icon or any hover property active).

**Behaviour**
- Defaults: calendar highlights today but preselects nothing; opens to current month (Range: two-month span, current + next); today focused with keyboard; no date/time selected.
- Presets affect date only; time unchanged; selecting a preset auto-fills the range.
- Empty state shows format: time placeholder `HH:MM AM/PM`; date formats by region: YYYY/MM/DD, DD/MM/YYYY, MM/DD/YYYY.
- CTA buttons: **Clear** always enabled, clears all fields, calendar stays open. **Cancel** always enabled, reverts to last confirmed selection; clicking outside the calendar = Cancel. **Apply** enabled when: single date selected (date picker); a date selected (date+time, time optional); a range selected; range+time (time optional); range or preset selected (range+time+presets). No time chosen -> standard fallback time. Apply inactive if no changes made.
- Range selection logic: can start from either end; 2nd click decides start vs end (earlier than first -> becomes start; later -> becomes end); complete when both defined. 3rd click later than start changes end; 3rd click earlier than start changes start and end must be selected again. Same value allowed for start and end (single-day interval); can be restricted at implementation level.
- Time first: clicking the time input opens the full calendar (not a standalone dropdown); user can pick date or time there. Applies to Day and Range.

**Validation / helper text**
- Clear label above or next to component (Date, Date & Time, Date Range). Helper examples: "Format: YYYY-MM-DD", "Select a start and end date". Placeholder = example only, no critical instructions.
- Inline errors directly below the input, with red icon and clear text. Types: invalid date format, out of allowed range, missing required date. Date&Time adds invalid time format, time outside allowed hour. Range adds invalid start/end, Start > End, missing start/end, range exceeds limits (e.g. max 30 days). Date&Time Range adds invalid datetime combination, start after end.
- Always preserve user input even if invalid. Range: error under the specific invalid field; for cross-field logic error may show on both, primarily under origin field.
- Validation timing: when user leaves the field or closes the panel (format + range logic). Errors disappear automatically as soon as corrected; focus returns to a logical place (typically corrected field); range error removed immediately when range becomes valid.
- Do: single Date and Time Picker with date-and-time type, clear labels/placeholders. Don't: combine Date Picker + standalone Time Picker; omit label.

**Accessibility (keyboard)**
- Main input: Tab focuses input, again -> calendar icon; Shift+Tab previous; Up/Down cycle values; Enter on calendar icon opens/closes calendar or time list; Esc closes calendar, focus returns to input/calendar icon.
- Calendar: Arrows move between dates; Enter selects; Tab moves to time picker field inside calendar.
- Time picker: Arrows cycle values; Tab -> clock icon, Tab again -> first CTA; Shift+Tab back; Enter on clock icon opens time list (arrow-navigable).
- CTA group: Tab/Shift+Tab move between actions; Enter populates selected values into main input.
- Time-first flow: focus time input -> calendar opens with today focused -> pick time -> AM/PM selector -> Apply.

**API `gux-date-time-beta`** (display component): `datetime` (ISO string, default `new Date().toISOString()`), `format` "full"|"long"|"medium"|"short" (default 'short'), `time-zone` (string, undefined). Built with StencilJS.

### 1.3 Month Picker
- Purpose: select a month. Use for month input; don't use a text field for months. Related: Date Picker, Time Picker, Forms.
- Figma: `state` default | hover | active | disabled | focus-calendar | focus-input (default); `calendar-align` end | start (start). Calendar Month sub-component has no properties.
- Keyboard: Tab focuses calendar icon; Enter opens dropdown calendar; Esc closes. In calendar: Arrows move between months; Space/Enter closes and applies.
- API `gux-month-picker(-beta)`: `disabled` (boolean, false), `min`, `max`, `value` (ISO `yyyy-mm`, undefined). Depends on gux-icon, gux-screen-reader-beta, gux-month-calendar, gux-popup.
- `gux-month-calendar`: `min`, `max`, `value`; method `guxFocus(iSOYearMonth)`. `gux-month-list`: method `guxFocusFirstItem()`; slot "month name". `gux-month-list-item`: `disabled`, `selected` (boolean false), `value`; default slot.

---

## 2. Checkbox
- **Purpose:** basic element that can be marked selected; used in lists for multiple selection.
- **Variants:** Single checkbox; Checkbox Group Form Field; Nested Group (parent checkbox controls and indicates children; partial state = one or more children selected).
- **Figma props - Checkbox:** `label` (text, default "Label"); `show-helper-text`; `focus` boolean; `state` enabled | hover | disabled | active | error (enabled); `value` unselected | partial | selected (unselected); `show-label` True/False (True); `ai-generated-display` true/false (false; AI-generated variant, API slot `sparkle-indicator`).
- **Figma props - Group:** `qty` 2-6 (2); `state` default | disabled | error (default); `show-helper-text` (true).
- States: enabled, hover, active, error, disabled, crossed with unselected/selected/partial and with/without label (visual specs not in text).
- **Usage:** use for independent related options. Radio instead when only one selectable. Checkbox vs Toggle: checkbox for a selection (saved in an additional step); Toggle for activation with instant effect. Nested checkboxes preferred over many toggles. Limit group to max 6 items; above 6 or to save space use Multi-select Dropdown.
- **Keyboard:** Space/Enter toggles; if partial initially it becomes selected first, then alternates normally. Tab moves to next option in group.
- **API `gux-form-field-checkbox-group`:** `disabled` (false), `indicator-mark` "none"|"optional"|"required" (default 'required'), `required` (false). Slots: default, `group-checkbox`, `group-error`, `group-help`, `group-label` (required), `group-label-info`. Depends on gux-form-field-label-indicator, gux-icon.
- **API `gux-form-field-checkbox`:** `has-group-disabled`, `has-group-error` (boolean false), `label-position` "beside"|"screenreader" (beside). Method `guxshowglow()`. Slots: `error`, `help`, `input` (required), `label` (required), `sparkle-indicator`. Used by gux-all-row-select, gux-column-manager, gux-row-select.

---

## 3. Color Picker
- **Purpose:** configurable interface for colour selection; wraps native browser colour input (visual spectrum or `#rrggbb` hex entry). Example: widget border customization. Status Ready for use.
- **Figma props:** `state` default | hover | active | error | disabled; `show-label` (true); `focus`; `show-helper-text` (true); `label-position` above | beside (above). Focus: `tabindex=0`.
- **Usage:** use for free colour choice; for tested swatches consider bespoke swatch picker (contact Spark Design Team). Don't use it for backgrounds, text or other colours that affect text contrast (accessibility risk).
- **Labels:** two alignments, above (recommended for forms) and beside (for horizontal stacks). Don't mix alignments in a form. Short labels with keywords in first two words.
- **Keyboard:** Tab to navigate to the input; Space/Enter opens the browser colour picker. Focus order inside the picker is decided by the browser (native, accessible).
- **API `gux-form-field-color`:** `indicator-mark` (default 'required'), `label-position` "above"|"beside"|"screenreader" (undefined), `show-hex-code` boolean false (shows hex beside input). Method `guxForceUpdate()`. Slots: error, help, input (required), label (required), label-info. Depends on gux-form-field-label-indicator, gux-screen-reader-beta, gux-icon.

---

## 4. Context Menu
- **Purpose:** small set of relevant actions for a control, content piece, view or UI area without cluttering the interface. Typical use: per-row menu in a table.
- **Figma props - Context Menu Button:** `align` - | start | end; `state` default | hover | active | disabled; `variant` compact | default (default).
- **Usage:** attach to one element for secondary commands; avoid gear or hamburger icons (read as global menus); max 10 items where possible (no scrolling); most-used at top; destructive actions below the primary set. Reposition near screen edges (don't let the screen cut the menu, especially responsive).
- **In data tables:** context menu column as the LAST column; keep all context menu cells in one column, not mixed; menu applies to the entire row; for a cell-specific menu use Flyout Menus. Related: Data Tables, Menu.
- **Keyboard:** Space/Enter open menu and activate focused item; Arrow keys or Tab move through items; Esc or Enter close menu.
- **API `gux-context-menu`:** `compact` (boolean false; pair with gux-table), `disabled` (false), `is-open` (false; for testing), `placement` 12 values (bottom, bottom-end, bottom-start, left, left-end, left-start, right..., top...) default 'bottom-start', `screenreader-text` (string; default "context menu"). Default slot. Depends on gux-popup, gux-button-slot, gux-screen-reader-beta, gux-icon, gux-list.

---

## 5. Dropdown

### 5.0 Overview
Standardized reusable list of options in a dropdown menu; consistent style/behaviour. Children: Single-Select, Multi-Select. Design "uses the Menu Component for displaying the list of options" (Single-Select specs).

### 5.1 Single-Select Dropdown
- **Purpose:** list of options in limited space.
- **Figma props:** `state` enabled | hover | active | invalid | disabled (enabled); `groups` true|false (false); `populated` (false); `placeholder` (true); `quick-filter` (false). Tree view variant: `state` (same), `populated`, `placeholder`.
- **Usage:** enable scrolling generally when more than 10 options (exceptions e.g. 12 months). Always expand downward (except pagination); leave space, don't let container truncate. Quick filter: for familiar lists easier to type (months, countries, states, cities) and very long lists.
- **Keyboard:** Down Arrow expands; Tab or Down Arrow focuses an option when expanded; Space/Enter selects focused option.
- **API:** wrap in `gux-form-field-dropdown`/`gux-form-field-select` (`indicator-mark`, `label-position` above|beside|screenreader; slots default, error, help, input, label, label-info) around `gux-dropdown`.
- **`gux-dropdown`:** `disabled`, `exceed-target-width` (popup wider than input; default min-width = input width), `filter-type` "custom"|"none"|"starts-with" ('none'), `has-error`, `loading`, `placeholder`, `required`, `value`. Events `guxcollapsed`, `guxexpanded`, `guxfilter` (CustomEvent<string>). Slot: `gux-listbox` with valid option children. Depends on gux-truncate, gux-icon, gux-screen-reader-beta, gux-radial-loading (loading state), gux-popup. Used by pagination items-per-page, time-zone picker.

### 5.2 Multi-Select Dropdown
- **Purpose:** choose multiple options from a list.
- **Figma props:** same as single (`quick filter` false|true) + Multi-Select Tree View Dropdown variant.
- **Usage:** when user may pick more than one attribute; don't for conflicting selections. Overflow: truncate with ellipsis (...), tooltip with full label on hover; avoid multi-line. Reset: provide clear-all per category and across categories. Max selection limit: disable only remaining unselected options, never the whole control (users can still remove). Select-all: label states "all options" with counter of selected/total; reflects menu selection state; sticky at top on long lists (e.g. 200+). Placement as single.
- **Keyboard:** same as single (Down expands, Tab/Down focus option, Space/Enter select).
- **API `gux-dropdown-multi`:** same props as gux-dropdown (`disabled`, `exceed-target-width`, `filter-type`, `has-error`, `loading`, `placeholder`, `required`, `value`); events `guxcollapsed`, `guxexpanded`, `guxcreateoption`, `guxfilter`; method `getSelectedValues()`; slot `gux-listbox-multi` with `gux-option-multi`, `gux-select-all`. `gux-dropdown-multi-tag`: `disabled`, `number-selected` (0); event `internalclearselected` (click on remove button).

---

## 6. File Upload
- **Purpose:** select and upload files from device within a user flow. Two variants: simple (button) and drag and drop.
- **Anatomy (simple):** label, help text, upload button, file card, dismiss button. **(Drag and drop):** heading, help text, drop zone, drop zone label, upload button, file card, dismiss button.
- **Status of a file card (`gux-file-list-item`):** default | error | loading | success. Loading uses `gux-radial-loading`; error info via `gux-icon-tooltip-beta`.
- **Best practices:** include concise formatted instructions on acceptance criteria (help text); button/drop-zone labels concise and say what happens; keep the button inside the drop zone (accessibility); error message states the cause, with error helper telling how to fix; CTA hierarchy: if layout already has a primary button use the tertiary variant for the upload button; single-file flows: relabel button to show a new upload overwrites; responsive: filenames truncate, hover shows tooltip. Related: Buttons, Tooltips, File/Data Import & Export patterns, Rich Text Editor.
- **Keyboard:** Tab from upload button to dismiss button(s) of file cards; Space/Enter triggers file selection or removes file on dismiss. Focus order left to right.
- **API `gux-form-field-file-beta`:** `drag-and-drop` boolean false, `indicator-mark` (default 'required'); slots error, help, input (required), label (required), label-info.
- **`gux-file-list-item`:** `disabled`, `index` (required, number), `name` (required), `status`; event `guxremovefile` (CustomEvent<number>); slots `additional-info-content`, `additional-info-header`.

---

## 7. Flyout Menu
- **Purpose:** derived from a popover; drill-down/nested menus and lists.
- **Figma props:** `options` 1-10 (1); parent | child.
- **Usage:** keyboard shortcuts only on final (leaf) items - no right-aligned labels next to the right arrow; reveal on **hover only** (not click); limit hierarchy depth (deep menus confuse and imprecise mouse movement may close them). Related: Menu, Multi-Select Dropdown.
- **Keyboard:** Space/Enter select highlighted item; Arrow keys move within items; Left/Right navigate between levels.
- **API:** `gux-flyout-menu` slots `menu` (gux-menu element) and `target`; depends on gux-announce-beta. Menu children: `gux-submenu` (`label` string; method `guxFocus()`; slot menu-option/submenu collection; uses gux-truncate, gux-icon), `gux-menu-option` (method `guxFocus()`; slot text; uses gux-truncate). (Page labels are all "gux-flyout-menu"; mapping to submenu/menu-option is inferred.)

---

## 8. Form Field Primitives (Form Field Label and Form Field Help, both beta)
Primitives already embedded in all Form & Input components; do not add manually.

### 8.1 Form Field Label - beta
- **Required indicator options:** Required (asterisk; add "Fields marked with an asterisk (*) are required" at top of form), Optional ("(optional)", preferred when most inputs are required), No indicator (small forms, e.g. sign in). Use sparingly. Code attribute: `indicator-mark` none|optional|required.
- **Length:** brief and single-line; multi-line allowed for question/phrase.
- **Tooltip trigger:** Info icon (non-critical extra insight: context, format guidelines, purpose, validation rules) and Question icon (user may ask "why/what does this mean": complex info, user assistance). Critical info goes in help text. Figma multiline has no tooltip option (available in web components). Keep tooltips brief, don't overuse, don't rely on hover only on touch devices.
- **Tooltip vs help text:** tooltip = hidden quick hint; help text = persistent, crucial info (format, limits).
- **Accessibility:** Tab opens the tooltip trigger; associate label with input (`<label for="username">`); avoid auto-hiding tooltips for keyboard users.

### 8.2 Form Field Help - beta
- Shows either help (informative description) OR an error message, never both: error replaces description; once resolved the description returns.
- Text: concise, consistent tone; end with a full stop; no exclamation/question marks/ellipses; error messages must give a solution, not generic text.
- Keyboard: Tab navigates to help text; Shift+Tab away.
- Slots in field components: `help`, `error` (also `group-help`, `group-error` for groups).

---

## 9. Form Footer
- **Purpose:** always the last part of a form; holds the form CTAs (CTA Group, up to 3 CTAs; depends on CTA Group component).
- **Anatomy:** 1 separator (border differentiating footer); 2 content (default: CTA Group).
- **Figma props:** `device` desktop | mobile (desktop); `placement` standard-forms | stepper-forms | mobile-forms (standard-forms); instances: desktop/page, mobile/page, desktop/side-sheet.
- **Exact values (docs):**
  - Separator: token `forms-formFooter-separator` = 1px width, cornflower 200.
  - Top margin between footer and rest of form: min **32px** (`forms-formBody-marginBottom`).
  - Content vertical padding: **16px** (`forms-formFooter-verticalPadding`).
  - Horizontal padding: separator spans whole parent container; content padding aligns with fields above (desktop/mobile/side sheet values shown in images only).
- **Alignment:** left (default for page forms; focus order left to right); right for dialog-type parents (modal, popover, toast) - focus order right to left.
- **Behaviour:** Desktop - may be fixed at bottom if form is taller than screen, but only if most fields below the first fold are optional; otherwise do not fix. Mobile - stack buttons vertically; if more than two buttons, do not fix.
- **Keyboard:** Tab next action; Space/Enter submits the selected action.
- **API `gux-form-footer`:** `placement` "page-desktop" | "page-mobile" | "side-sheet-desktop" (default 'page-desktop'); one slot for footer content. Related: CTA Group, Form Templates.

---

## 10. Menu (documentation in progress)
- **Purpose:** collection of options/commands to perform actions or navigate; permanently visible (menu bars) or expandable.
- **Figma props:** `scrollbar` boolean; `show-select-all` boolean; `no results` true|false (false). Built with native **Figma slots** (preferred options: simple menu options, checkboxes, single-select tree items, multi-select tree items, groups; each Group has its own slot; custom content allowed but may need engineering support).
- **Best practices:** short clear labels; group related actions; icons only when they improve recognition; destructive actions last and visually separated; avoid too many actions; consistent slot placement.
- **Dos/Don'ts:** keyboard shortcuts on leaf items only; open submenus on hover; limit depth; align first child item with its parent.
- **Keyboard:** Space/Enter select; Arrow keys move, Left/Right between levels.
- **API:** same `gux-flyout-menu`/`gux-submenu`/`gux-menu-option` entries as section 7 (`label`, `guxFocus()`, slots). Related: Flyout Menu, Context Menu.

---

## Gaps (not in text, would need Figma/CSS source)
Exact sizes (heights, widths), padding, radius, typography, per-state colours/tokens, icon sizes, motion durations/easing, popup offsets for every component here except Form Footer. Responsive behaviour is documented only for File Upload (truncation + tooltip), Form Footer (mobile stacking), Context Menu (edge repositioning).
