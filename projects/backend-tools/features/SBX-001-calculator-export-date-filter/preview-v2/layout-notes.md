# SBX-001 DEF-02 - layout fix, widget structure (preview v2, for approval; nothing built)

Same widgets, texts and behaviour as design v0.3 section 5. Only the container structure and classes change. No inline style, no CustomStyle, no media queries (wrapping comes from flex-wrap + a flex-basis).

## Widget structure inside the screen
```
Container Filters (stays; row 1: the two switches, as today)
  Container  [display-flex flex-wrap align-items-center gap-base margin-bottom-s]
    Container [display-flex align-items-center filter-switch]   Switch + Label "Only Salesforce-linked analyses"
    Container [display-flex align-items-center filter-switch]   Switch + Label "Only active records"
Container Period (NEW, row 2, below the switches)  [display-flex flex-wrap align-items-flex-start gap-base margin-bottom-s]
  Container FromField [period-field display-flex flex-direction-column]
    Label "From" (targetWidget = FromDateInput)  [margin-bottom-s]
    Input FromDateInput (Date var FromDate)      [form-control]      OnChange = OnFilterChange
    Container [period-message]                    (empty, reserves the line)
  Container ToField [period-field display-flex flex-direction-column]
    Label "To" (targetWidget = ToDateInput)      [margin-bottom-s]
    Input ToDateInput (Date var ToDate)          [form-control]      OnChange = OnFilterChange
    Container [period-message]                    (the Input's own ValidationMessage is shown here, no extra widget)
  Container ClearField [period-clear]
    Button "Clear"                                [btn]               OnClick = ClearDatesOnClick
ExportNote (unchanged)
```
Previous v0.3 widgets (FromDateLabel, FromDateInput, ToDateLabel, ToDateInput, ClearDatesButton) keep their names; only their parents change. The old margin-left/right utility classes on the labels and on Clear are removed.

## Classes
| Class | Used on | Exists? | Note |
|---|---|---|---|
| `display-flex`, `flex-wrap`, `align-items-center`, `align-items-flex-start`, `flex-direction-column` | row / field containers | Yes, OutSystems UI utility (to confirm the exact spelling with `oml describe --css`; `display-flex`, `align-items-center`, `flex-wrap` are already on `Filters`) | |
| `gap-base` (16px) | Filters row 1, Period | Yes, OutSystems UI (`gap-s/base/m/l`) | confirm in the theme version |
| `margin-bottom-s` | rows, labels | Yes | already used on `Filters` |
| `form-control` | Date inputs | Yes (Input default) | validation red border and message come from the platform when `Valid = False` |
| `btn` | Clear | Yes | as in v0.3 |
| `filter-switch` | the two switch containers | **NEW** | `white-space: nowrap;` stops the switch labels wrapping into narrow columns |
| `period-field` | From / To containers | **NEW** | `flex: 0 1 220px; min-width: 0;` fixed comfortable width on desktop; on a narrow screen two fields no longer fit and wrap, each takes the full row |
| `period-message` | container under each input | **NEW** | `min-height: 20px;` reserves one line so the message appears without moving the row |
| `period-clear` | container around Clear | **NEW** | `padding-top: 28px;` (label height + gap) so Clear sits on the inputs' line |

New classes go in the module's own style sheet / the theme `_TH` for the app, never inline. Total new CSS: 4 one-line classes (about 5 declarations).

## Behaviour on the screens (see PNGs)
- 1280 px: switches on one line; period row: From, To, Clear on one line; the message sits under To in reserved space (the table does not move).
- 375 px: switches stack; From and To each take the row (wrap by themselves); Clear stays beside To (it fits next to the 220px field) or drops under it on narrower phones.
- Accessibility: Label above each input is bound (targetWidget); the message is the Input's own ValidationMessage; the toast on Export stays as designed.

## Doubts
1. Exact utility class names (`gap-base`, `align-items-flex-start`, `flex-direction-column`) must be checked in the real theme before building; if one is missing it becomes a named class (listed as NEW), never inline.
2. `period-clear` uses a fixed offset (28px). If the label font size changes, it needs adjusting; an alternative is a hidden spacer label, but that adds a widget.
3. On the phone there is a 20px empty gap under From (reserved message line). Acceptable, or drop `period-message` from From on phone only (needs a media query, so not proposed).
