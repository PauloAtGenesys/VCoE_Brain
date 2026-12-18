# Flare theme tools

Build scripts for FLR-001 (design section 5, ADR 02). Node only, no network.

| Script | What it does |
|---|---|
| `extract-colours.js <pages> tokens` | Reads the crawled Spark colour pages (raw HTML) and writes `tokens/colour.json`, `tokens/core.json` and an extraction report. The crawl itself is not stored in the repo. |
| `tokens/scales.json` | Typography, spacing, size, radius, border, elevation, grid values, copied from `docs/spark-study/B-foundations.md`. |
| `build-css.js` | Generates `build/flare-theme.css` (10 sections) and `build/derived-values-report.md`. Options: `--prefix`, `--class-prefix`, `--mode-attribute`, `--out`. |
| `check-css.js` | Checks the generated CSS: no literal colour outside the token sections, no unknown token, no inline style, every data value present and exact. Exit 1 on problems. |
| `make-showcase-v5.js` | Writes `spec-showcase-v5-delete.json` and `spec-showcase-v5.json` (layout block LayoutShowcase and the 10 showcase screens, FLR-001 spec v0.5). Reads the specs of the other `make-showcase-*.js` generators for the screen content, so run those first. |

Hand-written CSS goes in `src/` (`bridge.css`, `base.css`, `layout.css`, `components/*.css`, `derived.css`). Mark every unpublished value with `/* derived: reason */`.

Known limits of the colour data: 14 tokens appear on the Spark pages without a group label (feedback pairs, reduced status colours); they are kept as `...Variant2/3` and flagged `ambiguousName`. Palette step `1000` maps to several hex values and is not emitted as a core variable.
