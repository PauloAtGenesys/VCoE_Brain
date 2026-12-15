# SBX-003 preview - "Analyses in period" (for approval; nothing built)

All numbers and rows in the images are **invented samples**. Only one thing is added to the real `CalculatorExport` screen; everything else is a copy of the current look (SBX-001 QA screenshots).

## Widget tree (only the area around the change)
```
Container Filters (unchanged: switches)
Container Period (unchanged: From, To, Clear)
Container ExportNote  [font-size-s text-neutral-7]            (unchanged)
  Text "Export includes only Salesforce-linked usage and follows the selected period."
Container AnalysesInPeriod  [font-size-s text-neutral-7 margin-bottom-base]   NEW
  Text "Analyses in period: "
  Expression AnalysesInPeriodCount (Number, formatted with thousands separator)  [font-bold]
Table (unchanged)
```
`ExportNote` keeps its current classes except that its bottom margin (today `margin-bottom-base`) moves to the new container, so the two lines sit together and the gap to the table stays the same. The new container has `role="status"` / `aria-live="polite"` so a screen reader hears the number change when the period changes (set through the container's Extended Properties, no CSS).

## Classes
| Class | Used on | Status |
|---|---|---|
| `font-size-s`, `text-neutral-7` | ExportNote and AnalysesInPeriod containers (same type scale and colour as the note) | Existing, OutSystems UI |
| `margin-bottom-base` | AnalysesInPeriod container (moved from ExportNote) | Existing |
| `font-bold` | the Expression with N | Existing |
| all other classes in the preview (`display-flex`, `gap-base`, `period-field`, `filter-switch`, ...) | unchanged parts of the screen | Existing / from SBX-001 |
| **New classes** | none | The change needs no new CSS and no inline style. |

Preview-only helper classes (`xl`, `excel-wrap`, `newcol`, `caption`, `note-small`) draw the Excel image (g5); they are not part of the module.

## States (preview hash)
| Hash | PNG | Shows |
|---|---|---|
| #g1 | g1-default.png | 1280, no period, "Analyses in period: 1,234" |
| #g2 | g2-period.png | 1280, 01/09/2025 to 30/09/2025, "Analyses in period: 56" |
| #g3 | g3-empty.png | 1280, empty period, "Analyses in period: 0" + "No results for the selected period." |
| #g4 | g4-period-375.png | 375, same as g2 (note wraps to two lines, the new line follows) |
| #g5 | g5-excel.png | Excel header and 3 rows, new last column `AnalysesInPeriod` |

## Doubts
1. Placement: the line is **below** the export note (both grey, same size), not beside it, because next to it would wrap badly at 375 px. Say if you prefer it above the note.
2. Number format on screen is `1,234` (thousands separator); in the Excel it is a plain number `1234`. Confirm.
3. In g3 the value 0 is shown together with the existing message, as the spec asks (no extra text).
4. Invalid period: the line keeps the previous N (spec); no separate image since the line looks the same as g2.
5. The real screen has sort icons in the table header and a feedback button; the preview omits them (not part of this change). The font is approximated (Open Sans), as in the SBX-001 preview.
