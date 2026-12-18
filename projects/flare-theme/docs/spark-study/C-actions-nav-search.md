# Spark (Flare 4.0) - Actions, Navigation, Search components

Source: crawled text of spark.genesys.com (files `components__actions__*`, `components__navigation__*`, `components__search__*`). Web component prefix `gux-`, built with StencilJS.

## Global caveat (important)
- The crawled text contains **no pixel values, no colour tokens, no typography, no spacing/radius numbers, no motion durations/easing and no CSS/HTML code samples** for any of these components. Anatomy, "Specs", "Layout and Spacing" and state visuals are embedded Figma frames / images (alt text only, e.g. "Tab Item", "Tabs Set"). Raw HTML checked: no `<pre>` code samples beyond Mermaid dependency graphs; the only px values found are site-chrome (icons 16/20 px etc.), not component specs.
- Everything below is therefore limited to: Figma instance properties/variants, API (properties/attributes/events/slots/methods), usage do/don't, keyboard/accessibility text, dependencies. Exact px/tokens = **not documented in these pages**. Anything marked (inferred) is not stated in the source.
- Common Design Checklist on every a11y page (WCAG AA): colour not the only means of conveying info; text contrast >= 4.5:1 small / >= 3:1 large; UI component contrast (identifying elements and states, except inactive) >= 3:1; keyboard interactions follow WCAG (Copy To Clipboard, Links cite WCAG 2.2 / 2.0 respectively).
- Common status: "Ready for use!" for all components that show a status block.
- Figma states listed per component are state variants only; no per-state colour tokens are given.
- "Tooltip" props on buttons: `tooltip-contrast` = `default | high`.
- Two docs sections appear on each page: Usage, Design, Code, Sandbox, Accessibility (Sandbox is an embedded live demo, no text).

---

# ACTIONS

## Buttons Overview
- Purpose: "An interactive element in various styles that allows users to take actions." A button component is a standardized, reusable clickable element with consistent style and behaviour across UIs.
- Family: Basic Button, Action Button, Multi Button, In-Line Button (plus AI Components > AI Radio Button, out of scope).

## Basic Button (`gux-button`)
- Purpose: interactive element in various styles that allows users to take actions. Code description: "simple button having some styling on it".
- Variants (accent): code `copilot | danger | ghost | inline | primary | secondary | subtle | tertiary` (default `secondary`). Figma `accent`: primary | secondary | tertiary | ghost | danger | subtle (Figma default `primary`).
- Figma type: `standard | icon-only` (default standard).
- Figma states: default | hover | active | disabled (Figma `state`); `focus` Boolean (focus ring variant). Subtle exists as icon-only with default/hover/active/disabled. No loading/error state documented.
- Figma instance props: label (Text, default "Button"), icon-start (Boolean), icon-end (Boolean), icon-start-glyph / icon-end-glyph (InstanceSwap, default `diamond-regular`), tooltip (Boolean, default true).
- Sizes/spacing/radius/typography/colours: not documented in text.
- Icons: may sit either side of label (icon-start / icon-end). Strongly recommended BEFORE the label (easier to scan). Icon + label useful when many elements share a space (e.g. table toolbar with multiple buttons); conveys vague/less common actions since label always visible; NOT for CTA actions / form CTAs (user should read the full label).
- Icon-only: only when space is limited or to reduce cognitive load; only with universally understood icons (X dismiss, floppy disk save, pencil edit, trash delete). All icons have tooltips, but user should not need to hover every icon-only button. Follow tooltip guidelines for which icons need a tooltip.
- Labels: concise, clear, no punctuation marks, limit length, **title case always**.
- Dangerous actions: always put trigger under a confirmation modal; never generic labels ("Ok", "Continue", "Confirm", "Accept"); verb/action first, e.g. "Delete key".
- Only 1 primary button per application area; do not list individual actions as multiple basic buttons (use Action/Multi Button if multiple options, esp. when space is lacking); use Basic Button when only 1 action available.
- Dismiss Button: for a subtler dismiss action use the Dismiss Button, not an icon-only Button variant. Used in Side Sheet, Modal, Popover, Toast.
- Keyboard: Space or Enter executes the button action.
- API (properties): `accent` (default `'secondary'`), `autofocus` (boolean, false), `disabled` (boolean, false), `gux-title` (`guxTitle`, string, undefined), `show-tooltip` (boolean, true; "Set to false to hide the tooltip while keeping the aria-label for accessibility"), `tooltip-contrast` (`default|high`, default), `type` (`button|reset|submit`, default `button`). Slots: `content`. No events documented. Depends on `gux-tooltip-beta`; used by `gux-pagination-ellipsis-button`, `gux-rating`, `gux-rich-text-editor-action-link`.
- Code: no markup sample shown.

## Action Button (`gux-action-button`)
- Purpose: lets users select an option in a menu of multiple options **without executing it immediately**. Split-style: a main button (executes the selected/default action) plus a chevron that opens the menu.
- Variants (accent): `danger | primary | secondary | tertiary` (code default `secondary`; Figma default `primary`).
- Figma props: accent, label (default "Button"), icon-start (Boolean, default true; glyph default `diamond-regular`), focus-start / focus-end (Boolean, focus on the main part vs chevron), start-state / end-state (`default | hover | active | disabled`) - i.e. the button segment and the chevron segment have independent states.
- Anatomy/sizes/colours: Figma-embedded only.
- Usage: use when related actions can be grouped in a dropdown and activated by clicking a labelled button; unlike Multi Button there is a "default" action (contrast stated: Multi Button has none). Do: use when more than 1 option available. Don't: when only 1 option; don't list individual options as basic buttons (esp. primary). Labels concise, no punctuation, direct about outcome unless context is clear.
- Keyboard: Space/Enter on button = executes selected action; Space/Enter on chevron = opens menu; Up/Down arrows (menu open) = cycle options; Space/Enter on menu item = selects action. Focus order: left to right, then the menu (if visible).
- API: properties `accent` (`danger|primary|secondary|tertiary`, 'secondary'), `disabled` (false), `is-open` (`isOpen`, false), `type` (`button|reset|submit`, 'button'). Events: `actionClick` (CustomEvent), `close`, `open`. Slots: default; `title` (icon and button text). Depends on `gux-popup`, `gux-button-slot`, `gux-icon`, `gux-list`.

## Multi Button (`gux-button-multi`)
- Purpose: user chooses among a range of options; **the action triggers as soon as a menu item is clicked**. No "default" action (unlike Action Button).
- Variants (accent): `primary | secondary | tertiary | danger` (code default `secondary`; Figma default `primary`). Figma type: `standard | icon-only`; state `default | hover | disabled | active`; label (default "Button"); icon-start (Boolean true, glyph `diamond-regular`); focus (Boolean). Figma shows "MultiButton + Menu".
- Usage: group related actions in a dropdown; use when multiple options (esp. all primary) or limited real estate; not when only 1 option; labels concise/no punctuation/direct about outcome.
- Keyboard: Space/Enter on button = opens menu; Up/Down (menu open) = cycle options; Space/Enter on item = executes action. Focus order: button first, then menu.
- API: `accent` (secondary), `disabled` (false), `gux-aria-label` (`guxAriaLabel`, string, '' - "Aria label for button tag"), `is-open` (false). Events `open`, `close`. Slots: default; `title` (icon + text). Depends on `gux-popup`, `gux-button-slot`, `gux-icon`, `gux-list`.

## In-Line Button (`gux-button` with `accent="inline"`)
- Purpose: lightweight action control within content/text/compact layouts; performs an action (not navigation) without disrupting reading flow or competing with primary actions. Looks like a Link but behaves like a Button (`<button>`).
- Implementation: use `gux-button` and set accent to `"inline"` (same API as Basic Button above).
- Figma props: text (Text), icon-start / icon-end (Boolean) + glyph InstanceSwap (default `diamond-regular`), focus (Boolean), state `enabled | hover | active | visited | disabled` (default enabled).
- Deprecation note: the **underlined In-line Button variant is being deprecated** and should not be used in new designs; current Spark component aligns with Genesys WCL (no underlined variant).
- Use when: action inside text/supporting content; supports current task but not primary; limited space; action closely tied to nearby content; text-styled trigger better than contained button ("Learn More", "View Details", "Try Again").
- Do not use when: primary/most important action; navigates to page/URL (use Link); destructive/high risk; dismiss/close in Side Sheet/Modal/Popover/Toast (use Dismiss Button); multiple in-line actions in the same block.
- Rule of thumb: in-line button = action in current experience (copy, open menu, launch modal, retry, update data); link = navigate (page, view, section, document, external). Choose by purpose, not appearance. In-line Link = in-text redirecting links; Standard Link = stand-alone links needing a link icon.
- Component chooser (user goal -> component, expectation): navigate internal/external, open docs, open another app = Link ("Take me somewhere"); open modal/drawer/side sheet/dropdown = In-line Button ("Show something here"); copy content, retry, trigger workflow without leaving page = In-line Button ("Perform an action"); expand/reveal/update in place = ("Change something here"); open contextual details = ("Show something here"); show more/view details inline = ("Reveal something here"); open confirmation dialog = ("Confirm an action here").
- Keyboard: Space/Enter executes the action.

## Copy To Clipboard (`gux-copy-to-clipboard`)
- Purpose: lets the user copy links, code snippets and more; simplifies selecting text and copying, especially complex or large content.
- Figma: state `default | hover | copied | error`; text (default "Text To Copy"). Note: drop shadows may render differently in images.
- Usage: Do use for user actions to copy a relevant text snippet. Don't use for random text or large swaths of in-text information.
- Accessibility: keyboard guidelines "Coming soon" (not documented). Only the WCAG checklist (WCAG 2.2).
- API: `label` (string, undefined), `tooltip-contrast` (`default|high`, default). Slot: `content`. Depends on `gux-icon`, `gux-tooltip`.

## CTA Group (`gux-cta-group`)
- Purpose: up to **three (3)** CTA buttons for forms or dialog-type components (submit-type actions).
- Anatomy (via Figma props): primary button (always shown), secondary button (optional), dismissal button (optional).
- Figma props: align `start | end` (default start), show-secondary-button (true), show-dismiss-button (true), dangerous (`true|false`, false). Figma name "CTA Group (beta)".
- Button purposes: Primary = main action / move to next step, always displayed. Secondary = action affecting the whole form (e.g. "Saving a draft"), not forward/backward; if >1 secondary needed use a secondary multi-button. Dismissal = move backward ("Cancel", "Going Back").
- Dangerous actions: swap primary for a DANGER button (`dangerous`); ideally inside a confirmation modal explaining consequences.
- Multiple actions: use action buttons rather than extra buttons for >2 actions; related primary actions only (e.g. "Save and exit" / "Save and continue"). Don't add buttons beside the group to show more than 3 actions.
- Alignment: start (left) when the group ends a form so actions line up with fields (forms on a page, side panels modal and dynamic; the side panel footer uses the Form Footer component - a deliberate exception to the dialog rule). End (right) in modals, popovers and toasts. In code default is start; use `align="end"` for modals/popovers/toasts.
- Content: avoid icons in any CTA buttons (legibility, avoid misunderstanding).
- Do: use for submit-type actions in forms/dialogs. Don't: use as a toolbar (a toolbar groups actions with immediate effect, e.g. chat rich text options, table actions).
- Keyboard: Tab moves to next action; Space/Enter submits selected action. Focus order: left-to-right for start alignment; **right-to-left for end alignment**.
- API: `align` (`start|end`, 'start'), `dangerous` (boolean, false: primary gets danger accent). Slots: `dismiss`, `primary`, `secondary`. Used by `gux-rich-text-editor-action-link`, `gux-toast`.

## Links (anchor `<a>`; breadcrumb uses `gux-link-beta`)
- Purpose: navigate users to another location.
- Variants: `standalone | in-line` (Figma default standalone); size `sm | md` (md); states `default | hover | active | visited | disabled`; focus Boolean; glyph InstanceSwap default `arrow-up-right-from-square-regular` (external-link icon); text.
- Anatomy: link text (describes destination); icon (extra context on destination; use external-link icon for external destinations; inline links enable the **External** property; standalone links may use other icons for resource types).
- Inline link: within text flow; quick references/supplementary details; icon only if leading to external page; **always underlined**; don't use alone.
- Standalone link: on its own or right after a content block; usable in tables; should be paired with an end icon (icon-end); **not underlined - only hover state shows underline**; not within a block of text.
- Opening: same tab for internal navigation, moving between pages, most external links; new tab for external docs to reference while continuing a task, downloads, links that would interrupt an in-progress workflow; no new tab without a clear reason.
- Best practice: one meaningful link per sentence. Breadcrumbs use standalone links with icon-end hidden (internal navigation shows no external-link icon).
- Link vs Button: buttons initiate an action (submit, configure); links navigate. Link vs in-line button: see In-Line Button chooser (same table).
- Keyboard: Tab focuses link (focus state); Space or Enter opens the resource (WCAG 2.0 stated).
- Code: "An anchor element will be styled automatically when the base spark CSS is added." No sample markup in text; (inferred) plain `<a href>` is styled by base Spark CSS.

---

# NAVIGATION

## Tabs (overview)
- Purpose: tabbed navigation organising content/functionality into distinct tabs switched in place; clicking a tab shows its content in the main area and hides others. Sub-components: Tab Item, Tab Set.

## Tab Set (`gux-tabs`, panels `gux-tab-panel`, list `gux-tabs-list`)
- Purpose: basic component to switch between content within one single view.
- Figma ("Tabs Set"): align `start | center | full-width` (start); orientation `horizontal | vertical` (horizontal). Instance table: start/horizontal, start/vertical, center/horizontal, full-width/horizontal.
- Keyboard: Tab places focus on the active tab element; Shift+Tab returns user to the selected tab. (Arrow-key behaviour not documented.)
- API (`gux-tabs`): `active-tab` (`activeTab`, tabId string), `alignment` (`center|fullWidth|left`, 'left'), `orientation` (`horizontal|vertical`, 'horizontal'). Event `guxactivetabchange` (CustomEvent<string>). Method `guxActivate(tabId: string): Promise<void>`. Slots: default = collection of `gux-tab-panel`; `tab-list` = `gux-tab-list` element.
- Usage page: points to Tab Item guidelines only.

## Tab Item (`gux-tab`, documented under `gux-tabs-list` repo entry; depends on `gux-tooltip-title`)
- Purpose: basic component allowing switching between content in one view.
- Figma props: state `enabled | hover | active | disabled`; focus Boolean; icon-start Boolean + icon InstanceSwap (`diamond-regular`); label (default "Tab Item"); icon-only `false|true`; fixed-width `false|true`; orientation `horizontal|vertical`. Instance table includes combinations of state x icon-only x fixed-width x orientation (icon-only appears with fixed-width true).
- Usage: keep label style consistent within a group (all icons, all text, or all text + icon); short descriptive labels, fit full title in container to avoid truncation; tooltip for long (truncated) and icon-only labels (displays full label on hover); avoid multiple levels of tabs (nested tabs) - use other organisation; don't use the same variation/orientation for nested tabs, keep a clear hierarchy.
- Accessibility: refers to Tab Set guidelines.
- API: `gux-disabled` (`guxDisabled`, false), `tab-id` (string), `tooltip-contrast` (`default|high`). Event `internalactivatetabpanel` (CustomEvent<string>). Methods `guxFocus()`, `guxGetActive()`, `guxSetActive(active: boolean)` (all Promise). Slot: `text`.

## Advanced Tabs (overview)
- Tabbed navigation "with added complexity or functionality" (same switching model as Tabs). Sub-components: Advanced Tab Item, Advanced Tabs Sets, Advanced Tab Elements.

## Advanced Tabs Sets (`gux-tabs-advanced`)
- Figma: variant `overflow | standard` (default standard).
- Keyboard: Tab places focus on the active tab; Shift+Tab returns to the selected tab.
- API: `active-tab` (string); event `guxactivetabchange`; method `guxActivate(tabId)`. Slots: default = collection of `gux-tab-advanced-panel`; `tab-list` = `gux-tab-advanced-list`.

## Advanced Tab Item (`gux-tab-advanced`, panel `gux-tab-advanced-panel`, list `gux-tab-advanced-list`)
- Figma props identical to Tab Item (state enabled/hover/active/disabled, focus, icon-start, icon-only, fixed-width, orientation horizontal/vertical, label default "Tab Item"); vertical variants listed in instance table.
- Usage: labels must include text (icons allowed with text, never icon-only); long truncated labels must have a tooltip on hover; avoid nested tabs / do not use same variation or orientation across levels.
- API `gux-tab-advanced`: `gux-disabled`, `tab-id`, `tooltip-contrast`; event `internalactivatetabpanel`; methods `guxFocus`, `guxGetActive`, `guxSetActive`. Slots: default (`gux-icon` optional + text node required), `dropdown-options` (optional; must slot a `gux-list` with `gux-list-item` children). Depends on `gux-button-slot`, `gux-icon`, `gux-screen-reader-beta`, `gux-popover-list`, `gux-tooltip-title`.
- `gux-tab-advanced-panel`: `tab-id`; event `guxactivepanelchange` (CustomEvent<string>); method `guxSetActive(active)`; slot `content`.
- `gux-tab-advanced-list`: `allow-sort` (drag/drop sorting, true), `show-new-tab-button` (true), `tab-limit` (number, Infinity). Events `newTab`, `sortChanged` (CustomEvent<string[]>). Method `guxSetActive(activeTab: string)`. Slots: default, `add-tab`.

## Advanced Tab Elements
- Elements with Figma anatomy/"Layout and Spacing" specs (images only): **Menu Button (Default)** and **Advanced Tab Button**. Text says a menu button is added by placing a `gux-list` with children in the `dropdown-options` slot. Keyboard same as Tab Set (a11y page contains no text beyond header).

## Breadcrumbs (`gux-breadcrumbs`, `gux-breadcrumb-item`)
- Purpose: shows the user's current location in the application (most visible in Admin area of Genesys Cloud).
- Figma: levels `4 | 3 | 2` (default 4); variant `primary | secondary` (primary).
- Usage: no need to build landing pages for each breadcrumb. Primary breadcrumbs must always precede secondary ones in the hierarchy (never secondary in place of primary). Start with a secondary location to reduce redundancy (e.g. do not show the Admin section as first node when the page is already in Admin).
- Items are standalone links with the end icon hidden (see Links).
- Keyboard: Tab focuses next element.
- API: `gux-breadcrumbs` `accent` (`primary|secondary`, 'primary'), slot = collection of `gux-breadcrumb-item`. `gux-breadcrumb-item`: `href` (string), slot content; depends on `gux-link-beta`. (Not documented: aria-label / `aria-current` / `<nav>` semantics.)

## Tree View (`gux-tree`, `gux-tree-multi-beta`; items `gux-branch/gux-leaf`, `gux-branch-multi/gux-leaf-multi`)
- Purpose: hierarchical navigation control displaying nested data in expandable/collapsible structure showing parent/child relationships.
- Anatomy: branches and leafs; header title (context; comfy only); search field (large trees); selection bookmark (extra visual cue for selection); select-all (multi-select); selected background; hover background; expand/collapse chevron; optional branch icon; quantity meter; context badge; parent checkbox (multi-select) reflecting child status.
- Variants: single-select (only one selected leaf at a time) and multi-select; sizes `comfy | compact`; alignment `start | end` (chevron left default / right).
- States shown: default, hover, selected for leaf and branch (colour/tokens not in text).
- Rules: chevron default left; if right, ALL chevrons in group right (no mixing). Header title only with comfy size, not compact. Icons on branches (not leafs) - all or none. Quantity meter on branches and leafs - all or none. Level limits: branches to level 3 (grandchild), leafs to level 4 (great-grandchild). Badges on branches only, not on leafs nor grandchild-level branches. Do not mix comfy and compact. Multi-select: leaf selection reflected at branch level.
- Search: useful for large trees (16+ parent branches); placeholder when unselected; after three letters typed the tree filters to relevant leafs (branch always shown with leaf); on completion the closest matching leaf is shown with its full level path.
- Accessibility (ARIA): required: `role="tree"` (container), `role="tree item"` as written in source (items; (inferred) should be `treeitem`), `aria-expanded` (parent items), `aria-level` (all, 1-4), `aria-setsize`, `aria-posinset`, `aria-labelledby` (tree), `aria-selected` (items when applicable). Optional: `aria-describedby`, `aria-owns` (DOM vs visual hierarchy mismatch), `aria-activedescendant` (single tab stop).
- Keyboard: Tab = focus tree (if on item, next element in tab sequence); Shift+Tab = previous element; Down/Up = next/previous visible item (no-op at ends); Right = closed branch expands, open branch or leaf moves to first child, last leaf does nothing; Left = open branch collapses, closed branch or leaf moves up a level; Home = first item; End = last visible item; Enter/Space = activate item. Focus order top to bottom.
- API: `gux-tree` and `gux-tree-multi-beta`: `alignment` (`end|start`, 'start'), `disabled` (boolean), `size` (`comfy|compact`, 'comfy'), `value` (string; '' for multi, undefined for single). Slot default: `gux-branch`/`gux-leaf` (single) or `gux-branch-multi`/`gux-leaf-multi` (multi). No events listed.
- Related: Search, Forms & Inputs, Side Panel, Tab Set.

---

# SEARCH

## Search overview
- Pre-built component for search within a UI; usually a search bar/input plus icon/text indicating search. Variants: Standard (more general searches), Content (search a specific keyword in a sea of content), and a File Upload entry also listed in navigation (out of scope).

## Standard Search (`gux-form-field-search`)
- Purpose: query for results; the most commonly used option; results are extracted into a list of just the results.
- Use when results can be isolated (e.g. list of articles filtered from a library). Don't use content search for very large collections.
- Anatomy/Layout and Spacing/specs: Figma images only. From dependencies: label (with required/optional indicator), search icon (`gux-icon`), input, clear button (`gux-form-field-input-clear-button`, with `gux-tooltip-beta`), help/error text slots.
- API: `indicator-mark` (`none|optional|required`, default 'required': `*` for required, blank for optional; when `optional`, shows "(optional)"), `label-position` (`above|beside|screenreader`, undefined). Method `guxForceUpdate()`. Slots: `error` (optional), `help` (optional), `input` (required), `label` (required), `label-info` (optional tooltip). Used by `gux-advanced-dropdown-legacy`.
- Keyboard: Enter (when applicable) activates the query. Clear button is **intentionally excluded from tab order** and follows native `<input type="search">`; users clear with Backspace/Delete/select-all+delete.
- Markup: slotted native `<input>` (type search inferred from the note) and `<label>`.

## Content Search (`gux-content-search`)
- Purpose: query that **highlights results within the content**, preserving context (e.g. a keyword in a transcript). Do not use standard search for transcripts (loses context).
- API: `current-match` (number, 0: current match to highlight), `match-count` (number, 0). Event `guxcurrentmatchchanged` (CustomEvent<number>). Method `clear()` (Promise; clears the input). Slot: required slot for input tag. Depends on `gux-icon`; used by `gux-column-manager`.
- Keyboard: Enter (when applicable) activates search; same clear-button note as Standard (excluded from tab order, native search behaviour). Prev/next match keys not documented.
- Design: anatomy/spacing in Figma images only.

---

## Gaps to resolve elsewhere (not in these pages)
- Pixel sizes, paddings, radii, typography, token names for every component above (likely in Foundations/Size/Spacing/Color pages or Figma).
- Motion durations/easing, loading states (no button loading state documented), error states (only Copy To Clipboard has `error`).
- HTML/CSS usage samples (only Mermaid dependency graphs and attribute tables exist in the text).
