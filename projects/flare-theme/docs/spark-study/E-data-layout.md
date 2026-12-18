# Spark (Flare 4.0) - Data Display and Layout and Containers

Source: crawled text of `components__data-display__*` and `components__layout-and-containers__*` (95 files). Facts only; "(inferred)" marks inference.

**Global limitation of the source:** most visual specs (exact px for avatar/badge/tag/card/accordion, colour tokens per state, typography, motion durations/easing) live in embedded Figma frames and are NOT present in the text or raw HTML. Where a value is not listed below, the docs do not state it in text. No HTML/CSS usage samples exist in the pages except the Composed Table migration sample. Code pages are Stencil auto-docs (properties/events/slots only). Doc footer reads "Spark Flare 4.0"; components named `gux-*`.

Component status markers seen: Avatar/Avatar Group/Add-Change-Image = "β" (beta, tags `*-beta`), status "Ready for use!"; Badges = "Documentation in progress"; Tag = Ready; Bulk Selection Toolbar = code "Implementation pending" (COMUI-5286); Filter Indicator Group = "NOT CODED".

---

## 1. Avatar (`gux-avatar-beta`) - Data Display
**Purpose:** graphical representation of a user via profile picture or initials. Core extension.

**Content types:** user initials (default) or user image (slot `image`, "standard photo treatment").
- Initials: system picks an accent colour from the name (predetermined accent+text colour pairs guaranteeing min 3:1 contrast, "AA WCAG 2"); different accents help distinguish same initials. JA/zh-CN/KO names must be "LastName FirstName"; "Doe, John" -> "JD"; names without space show first 2 characters.
**Sizes:** 4 - `large` (default), `medium`, `small`, `xsmall` (px not in text).
**Presence** (colour ring and/or icon badge), 6 presences: available, busy, away, on-queue, offline, out-of-office. Sub-presences: Busy -> Meeting; Away -> Break, Meal, Training. (API values: available, away, break, busy, idle, meal, meeting, none, offline, on-queue, out-of-office, training.)
- Ring alone when presence not critical. Ring + badge when presence is critical, esp. small sizes / dense pages. Do not rely on ring colour alone (badge icon adds a non-colour cue). Only notifications override a presence badge. Don't layer ring with badges of incompatible semantics.
- **Notifications:** notification badge strokes the avatar when a new event arrives.
- **UC integration:** logo for Teams, Zoom, 8x8 - large size only.
**Interaction:** avatar alone is non-interactive; inside a button/link it follows the parent (keyboard). Tooltip (`tooltip-enabled`, default true) when in a button/link.
**Accessibility:** needs proper ARIA labels when used as button/link; `label` prop = accessible label.
**API (`gux-avatar-beta`):** `accent` ("0"-"12","auto","default","inherit"; default `default`), `badge` bool=false, `label` string, `name` (required), `notifications` bool=false, `presence` (default `none`; needs badge or ring), `ring` bool=false, `size` (default `large`), `tooltipEnabled`=true, `ucIntegration` ("8x8"|"none"|"teams"|"zoom"; default none). Methods `hideTooltip()`, `showTooltip()`. Slot `image`. Deps: gux-icon, gux-tooltip-beta. Also `gux-avatar-focusable-beta` (default slot).

## 2. Avatar Group (`gux-avatar-group-beta`)
**Purpose:** collection of avatars for multiple users.
- Hover/focus on an avatar shows tooltip with full name (don't omit). Overflow: counter styled like an avatar at end of stack; hover lists remaining names. Don't allow unlimited stacking.
- **Keyboard:** Tab alternates between avatars in stack; Space/Enter opens tooltip with user name. Focus order left to right.
- **API:** `gux-avatar-group-beta` prop `quantity` number (default 7); slot for `gux-avatar-group-item-beta`. `gux-avatar-overflow-beta` (method `guxClose()`, slot of overflow items), `gux-avatar-overflow-item-beta` (`accent` default `auto`, `name`; slot image), `gux-avatar-group-item-beta` (`accent` default auto, `name` required; method `hideTooltip()`; slot image), `gux-avatar-group-add-item-beta` (method `hideTooltip()`; add button with tooltip). Deps: gux-tooltip-beta.

## 3. Add/Change-Image (`gux-avatar-change-photo-beta`)
**Purpose:** edit/change the user's avatar photo (used in profile section).
- Hover or tab on avatar: shroud overlay + camera icon; tooltip "Edit profile photo". Updated avatar shows everywhere it's used.
- **Keyboard:** Tab once in, once out; Space/Enter opens the edit-photo interface. Behaves as button; focus state highlights avatar; tooltip and `aria-label` = "Edit profile photo".
- **API:** event `guxchangephoto` (CustomEvent<void>); slot `avatar` (a `gux-avatar-beta`). Deps: gux-icon, gux-screen-reader-beta, gux-tooltip-beta.

## 4. Badges (`gux-badge`)
**Purpose:** static, non-interactive status labels/counts (use Tags for interaction).
- Variants: `accent` "error"|"info"|"inherit"|"success"|"warning" (default `info`); `bold` bool=false (bold vs subtle); `tooltipContrast` "default"|"high". Slot: required label.
- **Do/Don't:** use Figma component settings/alias tokens for accessible colour combos; use predefined semantic colours, don't alter; same style (all bold or all subtle) per layout - don't mix; informational only, not interactive; no icon-only badges - always text label (with optional icon).
- **A11y:** keyboard guidance "coming soon"; checklist: not colour alone, text 4.5:1 (3:1 large), UI 3:1. Deps: gux-tooltip-title, gux-screen-reader-beta.
- Used as the status badge in Side Panel header (slot `badge`).

## 5. Tag (`gux-tag`)
**Purpose:** interactive element to categorize content, surface active filters, attach keywords. Not for static status (use Badge); not a Button.
**Anatomy:** container (accent + emphasis), label, dismiss (x) control when removable.
**Variants:** `size` small (default)|large; `emphasis` bold (default)|subtle; `accent` 1-10, default (neutral), inherit; `removable`; `disabled`; `tooltipContrast` default|high (raise to high on busy backgrounds).
**Behaviour:** focus indicator + hover state; removable tag highlights remove control on hover; disabled = dimmed, no interaction. Remove emits `guxdelete` (CustomEvent<string>). Long labels truncate; tooltip on hover/focus shows full text. Labels: sentence case, 1-2 words, front-load meaning. Groups wrap, don't truncate the set; align to leading edge/baseline. Adapts light/dark.
**Slots:** default (label); `remove-button-label` (overrides remove button accessible name entirely; default "Remove tag with label: {label}").
**A11y:** name from label; removable: only remove control is focusable, name via `aria-labelledby` ("Remove Billing"). Groups: `<ul>/<li>` for count; up to 5 removable tags = each remove control a tab stop; >5 or unbounded: `role="grid"`, single tab stop, arrows. Keys: Tab/Shift+Tab; Backspace/Delete removes; Enter/Space activates remove; arrows + Home/End (grid only). `aria-disabled` on disabled remove control; `aria-live="polite"` announces removal ("Billing removed"). After removal focus -> next tag's remove control (or tag in grid), previous if last, else related input, else group container `tabindex="-1"`. Remove target min 24x24 CSS px (WCAG 2.2 AA). Truncated label must not rely on hover-only tooltip. Zoom 200% wraps.
**Do/Don't:** use library colour combos (accessible, in parity with data-viz colours); don't change fore/background colours; don't use removable tag for non-deletable value.
Deps: gux-tooltip-title, gux-screen-reader-beta, gux-icon.

---
## 6. Data Tables - overview
Parts: Composed Table (prebuilt `gux-table`), Column Header, Column Multi-select, Table Toolbar, Pagination, Status Indicator, Inline Dropdown, Table Cell, Customize Columns, In-Table Link, Filter Container, Filter Indicator Group, Bulk Selection Toolbar. Features: sorting, filtering, searching. A Figma template exists. (Pages "Filter Container" are, in the crawl, a duplicate of Inline Dropdown content incl. `gux-inline-dropdown` API - see section 14.)

## 7. Composed Table (`gux-table`)
**Purpose:** pre-built table of rows and columns.
**API:** props `compact` bool=false (row density), `emptyMessage` (`empty-message`), `objectTable` bool=false (object-table styles), `resizableColumns` bool. Events `guxcolumnresized` (GuxTableColumnResizedState), `guxselectionchanged` (GuxTableSelectedState), `guxsortchanged` (GuxTableSortState). Methods `getColumnWidths()` (px of user-resized columns only), `getSelected()`, `setColumnWidths({colName:number})` (ignored unless resizableColumns; widths stay drag-adjustable). Slots `data` (a `<table>`), `blank-state` (gux-blank-state-beta).
**Sorting API change:** sortable column = put `<gux-sort-control />` inside the `<th>` (old `data-sortable` attribute removed); `aria-sort="ascending"` and `data-column-name` stay on th.
```html
<gux-table><table slot="data"><thead><tr>
 <th data-column-name="c1" aria-sort="ascending">Column 1 Header <gux-sort-control /></th>
 <th data-column-name="c2">Column 2 Header <gux-sort-control /></th>
 <th>Column 3 Header</th></tr></thead><tbody>...</tbody></table></gux-table>
```
**Usage rules:** text cells left-aligned (no centre); missing values = dash for text, "0" for numeric (never blank); pagination directly below table even with few rows or empty state; max 6 columns by default (rest into Customize Columns); sparing non-text elements (status, avatars, badges); header active state only when sorting applied; truncate overflow text so rows keep consistent height (use side panel/modal for full content; no wrapping); fixed columns at far left only (caution combining with multi-select); one row size per table - default "comfy", "compact" for dense; selection shown by checked checkbox in multi-select column, not row hover; zebra striping consistent; customize empty-state label to table content, no extra instructions/actions.
**Responsive:** 1440-1919px = default (large). 1024-1439px (medium): table toolbar buttons -> icon-only (automatically at 1024px); pagination sticky when height overflows. 480-1023px (small): filter button icon-only; CTA stays icon+text until no space; search field shrinks to 200px width; hidden overflow columns indicated by elevation shadow on right edge of visible area, scrollbar appears on scroll attempt; horizontal scroll/collapse less critical columns. 1920px+: default start-aligned grid with fixed max width; fluid layout only for dense data/cross-column comparison; pagination sticky when taller than viewport. Use Figma Grid Layout.
**A11y:** keyboard guidance "coming soon"; standard colour/contrast checklist.

## 8. Column Header
Top cell of a column: label + column-wide selection and sorting. Variants: Column Header, Column Header Multiselect (anatomy/layout specs are Figma only). Active state only when sorting applied. Sorting via `gux-sort-control`; `aria-sort`.

## 9. Column Multi-select (`gux-row-select`)
Embedded checkbox for row selection. Props: `disabled`, `label` (row-specific accessible label REQUIRED, e.g. "Select row for John Doe"; fallback "Select Table Row" + console warning), `selected` bool=false. Event `internalrowselectchange`. Uses gux-form-field-checkbox. Header checkbox is tri-state (none / minus partial / checked all).

## 10. Table Cell / In-Table Link / Customize Columns
- **Table Cell:** smallest unit (text, numbers, icons). Switch to "In-Table Cell" to nest Status Indicator / Inline Dropdown. Specs in Figma.
- **In-Table Link:** clickable link in a cell for navigation/actions. Specs in Figma.
- **Customize Columns:** control (modal) to select/toggle hidden columns. Specs in Figma.

## 11. Table Toolbar (`gux-table-toolbar`)
Toolbar of table actions. Slots: `contextual-actions`, `menu-actions`, `permanent-actions`, `primary-action`, `search-and-filter`. Children: `gux-table-toolbar-action` (props `accent` ghost|primary|secondary (default secondary), `action` add|delete|export|import|refresh|revert, `disabled`, `iconOnly`), `gux-table-toolbar-custom-action` (`accent`, `disabled`, `iconOnly`, `tooltipContrast`; slots `icon`, `text`), `gux-table-toolbar-menu-button` (`showMenu`, `tooltipContrast`; default slot). Variants in design: Table Toolbar Main, Table Toolbar Button Group. Rules: only one primary action; keep actions relevant, avoid clutter. Responsive: see 7.

## 12. Pagination (`gux-pagination`)
Splits table content into pages. Props: `currentPage`=1, `disabled`, `itemsPerPage` 25(default)|50|75|100, `label` (nav landmark), `layout` "advanced"(default)|"simple", `showItemsPerPage` (default true advanced / false simple), `totalItems`=0. Event `guxpaginationchange` {currentPage, itemsPerPage}. Total pages computed. Sub-components: item-counts, items-per-page (dropdown), buttons, ellipsis-button (popover with number field "go to page", event `goToPage`). `gux-pagination-cursor` (props `hasNext`, `hasPrevious`, `itemsPerPage`, `label`, `layout` default simple; events `guxitemsperpagechange`, `guxPaginationCursorchange` "next"|"previous") for cases where item count cannot be computed.
Usage: below the content (not above); advanced whenever possible, simple for limited data/space; sticky on tall tables.

## 13. Status Indicator (`gux-status-indicator-beta`)
Static status in a table. Anatomy: status glyph (4 semantic: negative, information, positive, warning/neutral) + help text. Hover changes background layer; optional tooltip (slot `tooltip-text`) after hovering > 3 seconds. API: `accent` error|inactive|info|success|warning (default info); slots default (text), `tooltip-text`. Figma props: state default|hover; accent info|neutral|success|warning|error; label; tooltip; interactive (false). Keyboard: Esc closes tooltip.
Rules: tables only (use Badge elsewhere); sparing; "all or nothing" per column (no other component/text in same column); one label per semantic status, short, no truncation. Semantic mapping - Positive: Active, Ready, In-use, Available, Connected, Enabled; Neutral/Warning: In-progress, Work-in-progress, Incomplete, Processing, On-hold; Negative: Deleted, Error, Failed, Blocked, Invalid, Terminated; Information: Alert, System-update, Notice, Status, Notification, Advisory.

## 14. Inline Dropdown (`gux-inline-dropdown-beta`) and Filter Container
(Filter Container pages in the crawl carry identical Inline Dropdown text/API; documented once.)
Quick in-table actions + status display. Props: `disabled`, `placeholder`, `required`, `screenreaderText` (required, read before value), `value`. Events `guxcollapsed`, `guxexpanded`. Slot: `gux-listbox` with options. Deps gux-truncate, gux-icon, gux-popup.
States: default (label + 12px gap + chevron; truncation if cell is 100% filled); hover (bg transparent aligning with row hover accent, chevron colour changes); selected/active (selected-accent background, `custom-chevron-up` chevron with changed colour). Status glyph shown in menu options (property status-glyph). Max 3 menu options (intentional, avoids duplicate statuses; 4 status icons exist). Figma props: state default|hover|selected; status-glyph; label.
Rules: tables only (else use standard dropdown); one inline-dropdown column per table; consistent label per semantic status; truncate menu to avoid obscuring table. Keyboard: Esc closes hover tooltip. Same semantic mapping as 13.

## 15. Filter Indicator Group (NOT CODED)
Shows applied table filters as removable Tags. Anatomy: label container (label + applied count, e.g. "Applied filters (3):"), filters slot, filter tag (simple or grouped), overflow counter (+3), menu (values, each removable, own Clear all), Clear all (ghost/in-line, tertiary button), expand toggle (See more / See less + chevron; in-line button).
Variants (`overflow`): none | collapsed (~2 rows high + See more) | expanded (all wrap + See less). Filter tag height 32px; group min width 560px, max 1856px (intermediate placement). Advanced variant inside filter side panel (state collapsed/expanded, expandable button).
Spacing tokens: label-to-tags gap `data_table_items/filter_indicator_group/intermediate/gap` 24px; between tags `.../gap` 8px; expand button top padding `.../intermediate/expand_button/padding_top` 4px. Placed directly above table, below toolbar with 12px gap.
Behaviour: appears only when filters applied (never "0" label); live state; removal/Clear all updates table immediately, no confirmation. Grouped values joined " / " (space-slash-space). Tag > 320px truncates with middle truncation. Overflow menu appears on hovering counter. Grouped tag with one value reduces to simple tag (no counter/menu). Clear all always last, beside last tag (last visible when collapsed), kept visible when >1 filter. Basic filtering: use Tag from multiselect dropdown, not this component.
A11y: group named via `aria-labelledby`; dismiss name "Remove Status filter"; counter text "plus 3 more"; `aria-expanded` on trigger and toggle; `aria-live="polite"` count; menu `role="menu"/"menuitem"`. Keys: Tab/Shift+Tab; Enter/Space; Up/Down in menu; Esc closes menu returning focus to trigger. After remove focus -> adjacent chip or Clear all; See more/less keeps focus on toggle.

## 16. Bulk Selection Toolbar (code pending, COMUI-5286)
Contextual bar shown when >=1 row selected; hidden when cleared/Cancel/all deselected.
**Anatomy:** container, count label ("N selected"), Select-all button (in-line Link; only when all rows on page selected; label "Select all N"; not a checkbox), divider, "Show only selected" toggle (`role="switch"`), actions slot, Cancel (always present, built from in-line Link, last, low emphasis), "More actions" overflow menu (collapses automatically; items flow back out).
**Specs:** min width 560, max 1856, height 56, radius 8, 1px border (#CAD1E1, token `border/container/edges/bulk_selection_toolbar/default`); padding vertical 12 / horizontal 16; gap between sides 16; inner gap 8; divider 1x32. Tokens `data_table_items/bulk_selection_toolbar/{padding_vertical,padding_horizontal,gap,gap_inner,divider/width,divider/height,border_radius,min_width,max_width}`. Single size. RTL mirrors sides. Summary at start, actions at end.
**Props:** `cta-slot`, `show-toggle` (true), `show-select-all` (false), `count` ("N selected").
**Row/cell colours (Light/Dark):** hover #D5DEF7/#465066 (`data_table_items/cell/hover_background_color`); selected #C1CFF4/#485675 (`selected_background_color`); selected+hover #ADBFF0/#364A72 (`selected_hover_background_color`); default #FFFFFF (`default_background_color`); zebra alt #EBEDF5 (`alt_background_color`).
**Rules:** destructive action (Delete) distinct style, last in group, confirmation required; copy row kebab actions as individual controls; no table-wide controls (filter/search/columns) in it; don't rely on bg colour alone for selection.
**A11y:** `role="toolbar"` + `aria-label` ("Bulk actions"), roving tabindex (single tab stop); Left/Right, Home/End, Enter/Space, Esc (closes menu, focus to menu button); "More actions" `aria-haspopup="menu"` `aria-expanded`, menu/menuitem; count in `role="status"` live region (present before first selection; "25 selected. Select all 146 is available."); focus does not move when toolbar appears; on dismissal focus returns to header select-all checkbox; after Select-all, focus to next toolbar control; if focused action collapses, focus goes to "More actions".

---
## 17. Accordion (`gux-accordion` + `gux-accordion-section`) - Layout and Containers
Collapse/expand content sections; can sit in page or inside Side Panel/tile.
**API accordion:** `singleOpenSection` bool=false; slot of sections. **Section:** `arrowPosition` start|end (default end), `contentLayout` text (default padding)|custom (no padding), `disabled`, `open`, `reverseHeadings` bool=false; events `guxopened`, `guxclosed`; slots `header` (required), `subheader`, `icon`, `content`. Dep gux-icon.
**Figma props:** open false|true; state default|hover|disabled; focus; content-type -|text|slot; arrow-position end|start; reverse-headings. Uses a native Figma slot (not all custom patterns supported in code).
**Rules:** brief single-line unique titles; chevron on the right (end), not next to label.
**Keyboard:** Enter/Space toggles focused header; Tab/Shift+Tab between headers.

## 18. Card (`gux-card`)
Groups related concepts. `accent`: bordered (default) | borderless | raised. Default slot. New card border-radius still in development (not in repo). Rules: group only related content; avoid over-nesting (some nesting ok for hierarchy); content left-aligned; cards not scrollable (no hidden overflow). Non-interactive; a11y = colour/contrast checklist only. Drop shadows may render differently in docs images.

## 19. Side Panel (side sheet)
Slides in from the right edge for supplementary flows that exceed a modal but do not warrant a page.
**Types:** Regular/dynamic (`gux-side-sheet-beta`) pushes/compresses page content; Modal (`gux-modal-side-panel-beta`) overlays page.
**Widths:** Small 400px (filtering, page tasks), Medium 560px (default), Large 960px (modal only; large data/tables). Dynamic max 40% of page. Don't alter widths.
**Motion:** slides in from right; modal: shroud appears first, then panel slides in; dynamic: page content compresses as it enters (durations/easing not documented).
**Scroll:** body scrolls; header and footer fixed.
**Layout rules:** dynamic panel just below top navigation (doesn't affect nav); header title 2-3 words; medium title size default, large only for high-priority/nav-based panels; description separated from header by divider; external link in header for further info (not beside description; only relevant pages); tabs in header directly under title, overflow via kebab menu; status badge not immediately next to title; footer CTA group aligned to start (up to 3 CTAs, form-footer alignment, not right-aligned dialog style).
**API `gux-modal-side-panel-beta`:** `open`, `size` small|medium(default)|large; event `guxdismiss`; methods `showModal()`, `close()`; slots `header`, `description`, `content`, `footer`. **`gux-side-sheet-beta`:** `expanded`, `guxDismissible` (true), `size` default small; slots `header`(req), `content`(req), `tabs`, `footer`; shadow part `gux-side-panel-content-wrapper`. **`gux-side-panel-header`:** slots `icon` (left), `title`, `badge` (right), `description` (truncated to 3 lines); event `guxdismiss`. **`gux-side-sheet-heading`:** `level` 1-6 (1), `size` default|large. Deps gux-dismiss-button, gux-truncate.
**Figma props:** header-icon, title-text, description, header, status-badge, external-link, tabset, footer, nav-based, title-size large|default; modal: width.
**Keyboard:** Esc closes; Tab cycles interactive elements; Space/Enter activate/close.
