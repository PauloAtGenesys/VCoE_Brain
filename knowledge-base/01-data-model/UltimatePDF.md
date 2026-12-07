# UltimatePDF — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: CVP Service PDF ([../02-apps/cvp-service-pdf.md](../02-apps/cvp-service-pdf.md)). Forge component (Ultimate PDF, version 11.55 export, last modified 2026-08-31). **Only static entities; no server entities.**

| Static entity (public) | Attributes | Records |
|---|---|---|
| BrowserProduct | Id (Text 50: "chrome" / "firefox"), Label (Text 50), Order, Is_Active | Chromium, Firefox (experimental) |
| PaperSize | Size (Text 15 id, e.g. "21.00x29.70"), Label (25), Order, Width/Height (Decimal 37, cm), IsInternational, IsLandscape | A4 and the other standard sizes (A5 seen) |
| MarginSize | Size (Text 30, "top x right x bottom x left"), Label (20), Order, MarginTop/Right/Bottom/Left (Decimal 37, cm), IsInternational | NoMargin, 1.5 cm, ... (at least 7) |
