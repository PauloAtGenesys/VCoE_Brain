# AHA-TBD — Manual test script (what automation does not cover)

Where: https://gcsi-dev.outsystemsenterprise.com/CVP_CompetitiveIntel/Backoffice → Closed Pipeline. About 10 minutes.

| # | Do | Expect |
|---|---|---|
| 1 | Look at the Filters card | "Opportunity Type" sits between "Wins or Losses" and Keyword and looks like the other fields (same height, border, corners, font, grey arrow, same spacing) |
| 2 | Open it, tick "New Logo", click anywhere on the grid | The panel closes, the field says "1 selected", the grid is **not** filtered yet |
| 3 | Click Filter | Only "New Logo" rows, page 1 |
| 4 | Open it, tick one more type, click Filter | Rows of both types (the click on Filter while the panel is open only closes it: click Filter again) |
| 5 | Add Minimum ACV and a Won/Lost value, Filter | Rows satisfy all filters together |
| 6 | Type a keyword that matches one type, Filter | Both the keyword and the type apply |
| 7 | Go to page 2 of a multi-page result | Same filter, total count is right |
| 8 | Clear | All unticked, "All types", grid as at the start |
| 9 | Open the panel, press Escape or Tab away | **Known limit:** the panel stays open; close it with a click outside |
| 10 | Open the panel and click "Import Single" | The popup is above the filters |
| 11 | Narrow the window (tablet / phone width) and open the panel | Panel stays inside the Filters card and closes on an outside click |
| 12 | Press Tab to the field and Enter | Opens; focus outline visible |
