# Spark (Flare 4.0) - Feedback and AI components

Source: files `components__feedback__*` and `components__ai-components__*` (crawled text, cross-checked with raw HTML).
Facts only. Marked (inferred) where not stated. Page dates are "page last updated" in the source.

**Global finding:** the docs are text-only for this scope. Pixel specs, colours, tokens, padding, radius, typography and motion are inside embedded Figma frames ("Specs" blocks, Figma file `JKbHmcf4nUF6C7Pj8M6MpY`, "Spark: Ember 2.0 - Core") and are NOT in the text/HTML. Values NOT stated in these files are listed as "Not documented in text". No component page in this scope documents hover/focus/pressed colours, easing or animation durations (except the 5 s AI glow and the sizes listed below). All web components are built with StencilJS, prefix `gux-`. Status of every documented component: "Ready for use!" (Notification Indicator and AI avatar are beta; AI Buttons / AI Indicator code = "Coming soon!").

Common accessibility checklist (appears on every page): colour not the only means of conveying info (WCAG AA); text contrast >= 4.5:1 small, >= 3:1 large; UI component contrast >= 3:1 (inactive excluded); keyboard interactions follow WCAG and are described.

---

# FEEDBACK

## 1. Blank State (`gux-blank-state`)
**Purpose:** shown when a section has no content/data (first use, empty results, errors). Gives clarity and a next step.

**Anatomy (numbered in Figma):**
1. Illustration (optional) = background (2) + main illustration (3) + optional semantic small icon (4: error, warning, info, success, add).
5. Title - short, clear, positive/constructive.
6. Body - 1 to 3 short lines: why empty + what to do.
7. CTA section (optional) = primary action (8) + optional secondary action (9). Max 2 buttons.

**Properties/settings (design):**
- Size: **Small** for compact layouts (widgets, side panels, cards), container <= **569px**; **Large** for page-level/wide containers >= **570px**.
- Layout: padding can be disabled (dense layouts); alignment left or center.
- Illustration: whole section toggle; main illustration chosen from predefined list; background type narrow (vertical) or wide (horizontal); fill solid (subtle) or gradient (emphasis); small icon (info, error, success, warning, add) can be turned off.
- CTA section: toggle; secondary action optional.
- Existing Blank States are upgraded to the new design by setting the `version` property.
- Light and dark mode examples exist (no token values in text).

**Types / when to use:**
| Type | When | Message focus | Actions | Visual |
|---|---|---|---|---|
| No data | first use / content deleted | why empty, how to begin | primary CTA create/add/import; optional secondary to docs/help | neutral or playful illustration, optional small icon (add, info) |
| Feedback | action produced no results (search/filters) | nothing matched, suggest adjustments | primary like "Refine Search" / "Clear Filters" | text-only or light illustration |
| Error | content can't display (system/network/permission) | what went wrong, non-technical | recovery: "Reload", "Try Again", help link | illustration or small icon with semantic meaning (error, warning) |
| Success | after completing a task / clearing content | confirm, nothing left | relevant next step or dismiss | positive illustration/checkmark |

**Content rules:**
- Title: few words, explain why empty, no end punctuation. Sentence case for title and body; Title Case for CTAs. Don't mix capital/lowercase.
- Body: max 3 lines, actionable, ends with a full stop, plain generic language, no jargon/product terms.
- CTAs: max 2 buttons; primary label 1-2 words (dismiss or most logical next step), secondary 1-2 words (alternative relevant step); no full stop.
- Positive tone ("Start by adding..." rather than "Nothing here yet").
- Illustrations: relevant, neutral or lightly playful; no negative/unrelated imagery.
- Background: match proportion to illustration (narrow for vertical art, wide for horizontal); solid = calm, gradient = emphasis/depth; avoid several gradients on one screen; don't use a background too narrow (illustration looks cropped).
- Small icon: use when illustration is neutral/abstract; skip if illustration already has a symbol (warning triangle, error X, question mark, happy/sad face); complement, don't repeat.
- Alignment: center for full-screen/large containers (> 570px, dashboards, page level); left for small containers (widgets, side panels, tables, cards); center also OK in small containers if it fits.
- Multiple blank states on one screen: text-only/smaller versions, no repeated illustrations/CTAs, one main action per view, prefer secondary CTAs if a primary exists elsewhere, only the most important gets visual emphasis.
- Tables: replace table body with the blank state; keep column headers/footers only if meaningful; announce empty state first to screen readers.
- Always give a meaningful action if one exists (no dead ends).

**Accessibility:** Keyboard: Tab alternates between Primary and Secondary buttons; Space/Enter executes the button. Illustrations are decorative: `alt=""`; never put essential text inside an illustration; essential message in title/body/CTA. Replace the element that would normally show; avoid forcing screen readers through irrelevant structure (table headers/footers) before the message; place at logical reading order. Links/CTAs describe destination ("not Click here"). Sufficient tap targets. No role/aria/live region specified.

**Responsive:** Small <= 569px, Large >= 570px (see above).

**API (`gux-blank-state`):** no properties listed. Slots: `additional-guidance`, `call-to-action` (message CTA button), `image` (`gux-icon` element), `primary-message` (**required**). Depends on `gux-button-slot`. (Also `version` property mentioned in design page.)

---

## 2. In-Line Alert Banners (`gux-inline-alert`)
**Purpose:** non-modal message related to objects in a view.

**Variants (Figma `variant`):** information (default), error, success, warning. Instance props: `text` (default "This is an example of an alert message."), `variant`.
**Code API:** property `accent`: `"error" | "info" | "success" | "warning"`, default `'info'`. Slots: default/`content` (message). Dependencies: `gux-icon`, `gux-screen-reader-beta` (screen-reader text for the type).
**Sizes/colours/spacing/typography:** Not documented in text (Figma specs only).
**States:** none; component is not interactive.
**Icons:** pre-defined per type; keep them; don't swap for custom icons (universal mental models).
**Usage do/don't:**
- Keep pre-defined icons and colours; keep colour paired with its own icon; never mix colours/icons across types; don't change colours.
- Keep content concise (phrases/short sentences); only info relevant to the user's current actions.
- Emphasis inside the alert: bold font weight.
**Accessibility:** not interactive, no keyboard interaction; colour not sole signal (icon + screen-reader text via `gux-screen-reader-beta`); no role/aria listed on page (inferred: type announced through the screen-reader dependency).

---

## 3. Modal (`gux-modal`)
**Purpose:** direct attention to a task/information through a window overlaying page content.

**Figma instance props:** `size` small | medium | large (default small); `title` (default "Modal Title"); `show-start-icon` (bool); `CTA Group` (bool, default true); `show-title` (bool, default true). Pixel sizes: not documented in text. Drop shadow noted as rendering differently per browser.
**Code API:**
- Properties: `open` (boolean, false; proxy for `showModal()`/`close()` - safe to toggle, unlike native `<dialog>`), `overlayDismiss` / `overlay-dismiss` (boolean, false), `size` `"dynamic" | "large" | "medium" | "small"` default `'dynamic'`.
- Event: `guxdismiss` (CustomEvent<void>) fired when user dismisses.
- Methods: `showModal(): Promise<void>`, `close(): Promise<void>`.
- Slots: `title`, `content`, `footer`, `start-align-buttons`, `end-align-buttons`. Depends on `gux-dismiss-button` (-> `gux-button-slot`, `gux-icon`).
**Behaviour:** overlays page; Esc closes; keyboard constrained to dialog (focus trap); overlay click dismissal disabled by default.
**Enable overlay dismiss ONLY if:** content has no critical/essential info; not a "DANGER" variant; no large form / progress that can be lost (code editor, multi-step form, > 5 form fields). The overlay itself is not focusable, so the dismiss button must remain visible for keyboard/screen-reader users.
**Usage:**
- Clear, concise language; to-the-point messaging (e.g. warning for permanent actions).
- Use to prevent errors (hard-to-reverse steps) and to simplify workflows (e.g. choose role first; wizard splitting a long task - 5 screens ok, 30 screens not ok, user gets locked and may lose data).
- Keep instructions simple, limited context; don't crowd one screen to reduce steps.
- Don't interrupt workflow without added value.
- Buttons: see CTA Group (up to 3 CTAs) and Button docs. Related: Side Sheet (slides in from right edge, supplementary content), CTA Group.
**Accessibility:** Keys: Tab cycles focusable components (trapped in dialog); Esc closes; Space/Enter activates buttons. Role/aria not stated in text (inferred: native dialog semantics via `showModal`). Example page: modal with selector-cards input as content.

---

## 4. Notification Indicator (`gux-notification-indicator-beta`, BETA)
**Purpose:** overlay a dot, count or small icon on a host element (icon button, avatar, tab, menu item) to flag new/unseen/pending items. Pattern is under research and will change (may be split into notifications / status / presence). **Current guidance: use only the red dot (error accent) for notifications; avoid other colours.** (Guidance explicitly "not finalised".)

**Anatomy:** Indicator (shape with accent colour), Content (nothing = dot, count, or glyph), Host element.
**Sizes:** small, medium, large (default large). Pixel values not documented in text.
**Types:** dot, numeric, icon.
**Accents:** `error`, `info-bold` (default), `info-subtle`, `success`, `warning` (research: use error/red only).
**Overflow:** `overflow` property `10 | 100`, default 10 -> display "9+" (threshold 10) or "99+" (threshold 100). Count 0 shows no indicator (or dot, depending on configuration). Never negative; whole numbers only.
**Alignment:** placement images for dot, icon, number, overflow dual/single digit (no coordinates in text).
**Behaviours:** non-interactive; host handles hover/focus/activation. Light/dark/high-contrast behaviour: TBD.
**Usage:** at most one per host; don't stack competing indicators; host must lead to what it reports; destination must also communicate the state (cue only); dot for presence, numeric for countable things; icon type = single recognisable glyph, no text, don't put an icon-only indicator on an icon-only button. Don't use for static content, don't show count when only presence matters, don't let long counts overrun.
**When not to use:** inline labelling of text/records -> Badge; message needs words -> Toast or inline message; table selection count -> Status indicator; applied filters -> Filter Indicator Group.
**API:** `accent`, `count` (number, 0), `overflow` (10|100, 10), `size` (small|medium|large, large); slot `icon`; depends on `gux-screen-reader-beta`.
**Accessibility (WCAG 2.2 AA):** indicator has no accessible name; meaning conveyed via host's accessible name (e.g. "Messages, 3 unread" button); not a focus stop, doesn't manage focus; screen-reader text from `gux-screen-reader-beta`; count text >= 4.5:1 against fill; shape >= 3:1 against background; legible at 200% zoom; focus visible on host. Tests: screen reader announces count/state from host; contrast checks; no colour-only meaning; 200% zoom.

---

## 5. Popovers (`gux-popover`)
**Purpose:** a layer that pops up over other elements; click-triggered, persistent, for longer interactions with rich data/actions.
**Figma instance props:** `title` (bool, true), `body-copy` (bool, true), `show-content-slot` (bool, true), `body-copy` text (default "Body copy"), `title` text (default "Title"), `clearable` (bool, true), `header` (bool, true), `CTA-group` (bool, true), `anchor-side` top|bottom|left|right (default top), `anchor-position` bottom|center|left|right|top (default left). Combos shown: top/bottom x left/right/center; left/right x center/bottom/top (14 variants). Size/shadow/colours: not documented in text.
**Code API:**
- `closeOnClickOutside` / `close-on-click-outside` (boolean, false)
- `displayDismissButton` / `display-dismiss-button` (boolean, undefined)
- `for` (string): id of anchor element
- `isOpen` / `is-open` (boolean, false)
- `position`: bottom (default), bottom-end, bottom-start, left, left-end, left-start, right, right-end, right-start, top, top-end, top-start (follows Floating UI placement); arrow positioned per it
- Event `guxdismiss`
- Slots: default (content), `title`. Depends on `gux-dismiss-button`; used by `gux-pagination-ellipsis-button`.
- Listed improvements (no Jira): dark theme, `gux-popover-paragraph`, `gux-popover-list` / option.
**Behaviour:** Space/Enter on referenced object invokes; on close button dismisses. Tab / Shift+Tab move focus among interactive elements inside popover.
**Usage:** must float fully within viewport (do not alter anchor positions so it's always visible - see do/don't as written: "Alter the anchor positions..." is the Don't); simplify content; popover vs tooltip: popover = click, persistent, actions possible; tooltip = hover, no interaction, self-dismiss. Optional CTA group: omit when popover sits in a form field and submit happens at form level (avoid duplicate friction). Related: CTA Group (up to 3 CTAs), Tooltips, Modal.
**Accessibility:** keyboard as above; role/aria not documented in text.

---

## 6. Progress and Loading
Shared description: "express an unspecified wait time or display the length of a process."

### 6a. Spinner Loader (`gux-radial-progress`)
- Known progress -> radial indicator + completed percentage; unknown (no `value`) -> simple loading spinner.
- Props: `max` (number, 100), `value` (number, undefined), `screenreaderText` / `screenreader-text` (string, '', **required localized accessible label**). Depends on `gux-radial-loading`.
- Sizes: predefined only (specific px not in text); do not resize arbitrarily.
- Usage: "full page loading circle" only for full page loading (not in content containers, not as progress circle); "circle loading circle" in modals, text fields, widgets (not for full page).
- Accessibility: only the screen-reader label property; no extra aria listed.

### 6b. Loading Placeholder (`gux-loading-message`)
- Anatomy and states shown in Figma only ("Loading Placeholder States", "Spinner Specs"); no text values.
- Slots: `progress` (**required**), `primary-guidance` (**required**), `primary-message`, `additional-guidance`.
- Usage guidelines identical to Spinner Loader (proper circle per context; only predefined sizes).
- Accessibility: only checklist; no keyboard interaction.

---

## 7. Toasts (`gux-toast`)
**Purpose:** brief, temporary notification, noticed without disrupting or requiring action.
**Variants (Figma `variant`):** success (default), warning, error, information, action. Props: `title` (bool, true; text default "Title"), `text` (default "Body copy"), `link` (bool, true), `CTA Group` (bool, true). Each variant exists with title true/false.
**Code API:** `toastType` / `toast-type`: `"action" | "error" | "info" | "success" | "warning"` default `'success'`. Event `guxdismiss`. Slots: `icon` (required for action type), `link` (optional, any type except action), `message` (required), `primary-button` (required in action toast), `secondary-button` (optional in action toast), `title` (optional). Dependencies: `gux-icon`, `gux-link-beta`, `gux-cta-group`, `gux-button-slot`, `gux-truncate` (-> `gux-tooltip`), `gux-dismiss-button`.
**Placement/stacking:** default top right (desktop); **16px** from top of viewport; bottom right allowed only if top right is not noticeable/disruptive; newest toast appears above previous; gap between stacked toasts **4px**. Avoid placing at bottom by default.
**Timing:** "can be timed before disappearing" - no seconds value documented. Not documented: motion/easing.
**Content:** must contain text (no empty or icon-only toast); concise - long text wraps to a second line and eventually truncates (`gux-truncate`).
**Usage:** for confirmations, notifications, low-priority alerts; avoid excess (fatigue); use modals/dialogs for high priority/required action; action toast with CTAs for reminders needing a response; a warning toast suits a reminder that needs no explicit action.
**Keyboard:** Tab/Shift+Tab move between button and close button; Space/Enter on close dismisses, on button runs action; Esc dismisses (same as close); navigation constrained to the toast, Tab cycles.
**Accessibility:** live region/role not documented in text.
**Related:** CTA Group, In-Line Alert Banners, Modal, Popovers.

---

## 8. Tooltips (`gux-tooltip`, `gux-title-tooltip`)
**Purpose:** contextual help on hover; informative, non-actionable, self-dismissing.
**Figma props:** `show-start-icon` (bool), `start-icon` (default `diamond-regular`), `anchor` none|left|right|bottom|top (default none), `text` (default "Tooltip Message"), `contrast` default|high (default default). Dimensions/colours: not in text.
**Code API (`gux-tooltip`):** `for` (id of anchor, parent element if omitted); `placement` default `bottom-start` (options bottom, bottom-end, bottom-start, left, left-end, left-start, right, right-end, right-start, top, top-end, top-start); `contrast` `"default" | "high"` default `'default'`; `accent` `"dark" | "light"` default `'light'` **[DEPRECATED, removed in v5; light -> default, dark -> high]**. Methods `showTooltip()`, `hideTooltip()`. Slots: default, `content`. Used by `gux-copy-to-clipboard`, `gux-pagination-ellipsis-button`, `gux-table-toolbar-custom-action`, `gux-tooltip-title`, `gux-truncate`.
`gux-title-tooltip`: `contrast` (default|high), methods `setShowTooltip()`, `setHideTooltip()`; used by `gux-badge`, `gux-tab`, `gux-tab-advanced`, `gux-tag`; depends on `gux-tooltip`.
**Behaviour:** shown on hover of node, below by default; position auto-adjusts if there is not enough space bottom/right. A tooltip is NOT shown inside a disabled element (not keyboard focusable).
**Sample:**
```html
<div><button>Button</button><gux-tooltip>My great tooltip</gux-tooltip></div>
<button id="needs-tooltip">Button</button>
<gux-tooltip for="needs-tooltip">My great tooltip</gux-tooltip>
```
**Usage:** use on icon-only buttons; concise (avoid > 3-4 lines; important info should not be hidden); no actions inside; disappears immediately when hover ends; high-contrast version (darker) for packed UI such as dashboards/charts, but it can overpower hierarchy on less dense screens, especially several at once; use popover when persistent context needed.
**Accessibility:** checklist only on page; keyboard/focus triggering implied by "not focusable" note (inferred: shows on focus too).

---

# AI COMPONENTS

## 9. AI Avatar (`gux-ai-avatar-beta`)
**Purpose:** visual marker for agentic virtual agents (AVAs): AI-generated human portrait in a neumorphic circular frame with an AI sparkle badge. Internal (AI Studio) only; no presence/interaction state. Distinguishes AVAs, guides, Copilots.
**Anatomy (5 layers):** 1 outer ring (neumorphic drop shadow via token `effects/shadows/30`, adapts light/dark); 2 AI gradient ring (orange-to-teal circular border); 3 profile frame (circle, cream-to-white gradient fill, inner shadow); 4 profile-frame slot (portrait, layer named `[COPY-ME]profile-frame`); 5 AI sparkle badge (circle top right, icon `custom-sparkles-solid`). Style name "Neumorphic-Nimbus".
**Size:** set by context (AVA card, message preview, navigation); do not resize outside; keep sparkle badge legible. px not documented.
**API:** `appearance` `"feminine" | "masculine" | "neutral"` default `'neutral'`; `number` 1-52 (default 1; numbering non-sequential in places, follow library options). Depends on `gux-ava-portraits-beta`, `gux-ai-sparkle-badge-beta`.
**Behaviour:** static; no hover/focus/active/disabled/loading state (use product placeholder while loading).
**Usage:** only for AVAs, never humans (use standard Avatar); don't crop/hide badge; pair with visible name label (e.g. "Agentic Virtual Agent, Wealth Management Agent"; not "Virtual Assistant"); assign portrait randomly, not by role; centre vertically with adjacent text; keep consistent spacing in lists/grids (Spark spacing foundation); `custom-sparkles-solid` restricted to AI features; don't add extra indicators over the badge; don't substitute a generic avatar.
**Accessibility:** decorative with visible label -> `alt=""` or `aria-hidden="true"`; no visible label or interactive -> `aria-label="[Agent name] AI avatar"`, `role="img"` if non-img container; in interactive parent, name describes the action ("Open Genesys AI assistant"); not focusable; keyboard inherited from wrapper; test at 200% zoom and light/dark.

## 10. AI Badge (no code)
**Purpose:** transparency about Genesys products powered mostly/exclusively by AI; also marketing. Reserved for "headline" products; not every AI feature gets it.
**Usage:** top-most level of a page only, next to the page header; not in modals or beside subheaders; not for highlighting a single feature; avoid on a modal header unless it is the page's main feature. Code page: markdown failed to render ("Unable to render Markdown block"). Design: no content in text. Sizes/colours: not documented.

## 11. AI Buttons
- **AI-Powered Primary Button:** label + AI sparkle; use when the main action of the interface is AI-powered; not needed if no immediate AI action; if AI powers multiple actions use standard Primary/Secondary.
- **AI Secondary Button:** same as regular secondary; may include sparkle icon to reinforce AI action IF the feature is not low-risk; omit sparkle if low-risk AND many options; use when not low-risk and few secondary buttons.
- Code: "Coming soon!".

## 12. AI Copilot Button (`gux-button-slot` `accent="copilot"`)
- Only for triggering Copilot; only place: Global Navigation, between Avatar and queue toggle; never a multi-purpose AI button.
- API (`gux-button-slot`): `accent` `"copilot" | "danger" | "ghost" | "inline" | "primary" | "secondary" | "tertiary"` default `'secondary'`; `iconOnly` / `icon-only` (boolean). Slot: `button`, `input[type=button|submit]`. Used by many components (gux-toast, gux-blank-state, gux-dismiss-button, gux-prompt-input-beta, ...).
- Design page has no content (component checklist block failed to render).

## 13. AI In-line Alert (`gux-actionable-inline-alert-beta`)
- Variant of In-line Alert; communicates what the AI feature does, risk, links to resources; may combine with AI badge; mostly configuration/admin pages. Supports an action and an in-line link. Do not use as a floating toast.
- Slots: `action-buttons`, `content`, `icon`. Props not documented. Design content not in text.

## 14. AI Indicator (code: coming soon)
- Drives transparency on which capabilities are AI-powered; uses Popover on press (purpose of AI, risk, docs link). Not needed when little/no risk (e.g. behind-the-scenes recommendations).
- Place by sub-features in sections/panels; not at page top-level, not next to header, not alongside AI badge.
- Popover text: brief, emphasise the "so what", include "Learn more" link. Good: "AI suggests likely outcomes based on the call's context to speed agent wrap-up. Review before applying to ensure accuracy. Learn more." Bad: factual statement of result ("The codes below were suggested by AI.") and long multi-sentence explanations.

## 15. AI form variants (AI Checkbox, AI Radio Button, AI Textarea, AI Textfield)
Variants of Checkbox / Radio Button / Text Area / Textfield indicating the value was populated by AI.
- **User responsibility:** use only for pure AI content; if user changes it (adds, deletes parts; deselects AI-selected checkbox/radio) it reverts to the default component (user owns it).
- **AI glow:** shown ONLY for the first **5 seconds** after generation; not for hover or prolonged periods.
- **Sparkle icon:** cannot be hidden; acts as tooltip with brief disclaimer on hover.
- **Loading/generating:** component disabled while AI generates; user cannot edit.
- No px/colour/token values or code API in text.

## 16. AI Spinner Loader
Variant of Loader Spinner for any AI loading/generating process; recommended for larger features occupying much of the screen (e.g. side panel). No sizes/code documented.
