# ADR-01: Read the survey taker Excel with the built-in node and a Text-only structure (no extension, no client-side parsing)
Status: **Superseded by ADR-03** (`03-excel-read-into-survey-taker-entity.md`, 2026-12-10): with the Text-only structure as record definition the node rejected every file (DEF-01). The option analysis below (A vs extension vs client parsing) still stands; only the record definition changed. Previously: Accepted — pending team review
Date: 2026-12-10 (updated after spike T0; first written 2026-12-09)   Decided by: proposed by os-architect, confirmed by the developer (Paulo Resende) on 2026-12-10   Feature: AHA-TBD ibd-import-survey-takers

## Context
The import must read an uploaded `.xlsx` (Binary Data) in a server action and read the template headers `Name`, `Email`, `Title` (BR2: the user always downloads the template, so every file has the same format). The current `ExcelToRecordList` reads into the `SurveyTaker` entity: the Dev test run (UAT-04, H2/H7) showed that it rejects the whole file when no header matches (`None of the column headers match...`), fails on a column with a wrong type (`Business Unit` text vs Int64) and gives no row number or header list. No Excel reader (Forge or extension) is installed in Dev: `oml studio search` for Excel, xlsx, Spreadsheet, OpenXml, ClosedXML, EPPlus, NPOI returned nothing relevant, and no module name contains Excel/Xls/Sheet.

## Options considered
| Option | Reads headers and true row numbers | Header tolerance | Cost / risk |
|---|---|---|---|
| A. Built-in `ExcelToRecordList` into a new Text-only structure with three attributes `Name`, `Email`, `Title` | No (data row number = position among non-empty rows) | Case-sensitive; spaces and hyphens ignored (incidental, not promised) | None: no new module, no library |
| B. New `_Ext` C# extension (OpenXML) returning header row and rows as text | Yes | Full (case, accents, spaces) | New Foundation module, C# code and third-party DLL to review, Integration Studio work outside the oml flow, 2-3 extra days |
| C. Parse in the browser (JavaScript spreadsheet library) | Yes | Full | Third-party front-end library, parsing on the client (server must re-validate), CSP/licence review; not "on the uploaded Binary Data in a server action" |
| D. Unzip the .xlsx and parse the XML by hand | Yes | Full | No XML parser available; fragile, rejected |

## Spike evidence (spike-t0-excel-node.md, Dev, 2026-12-09/10, 28 observations)
- Header matching is **case sensitive**: `NAME/EMAIL/TITLE` throws `None of the column headers match with the record attributes.`; a single lower-case column (`email`) is silently dropped.
- Spaces, hyphens and leading/trailing spaces in a header are ignored (`E mail`, `E-mail`, ` Name`); underscores are not.
- Unmatched columns are dropped silently; the exception is thrown only when **no** header matches (wrong headers, headers not in row 1, empty first row). A file with one matching column creates rows with empty values; a header-only file creates nothing, silently.
- Fully empty rows are skipped by the node; space-only rows are not and arrive untrimmed. Cells are not trimmed. Numbers and dates arrive as text (`12345`, `3.5`, `2026-12-09 00:00:00`).

## Decision
Option A, with the three-attribute structure. The logic trims every cell, ignores rows empty after trimming, rejects a file whose Email values are all empty with one persistent message naming the expected headers and the first row, and validates (BR3) before any save.

**Case tolerance is not available with the built-in node** (no way to read the header row or to declare case-insensitive matching; two attributes differing only by case cannot coexist). **This is acceptable** because the analyst always downloads the template before filling it (developer, 2026-12-10), so the headers are always `Name`, `Email`, `Title` as generated; a file with other headers gets a clear message. The extension (B) stays the escalation path if the PO later needs free-form files; only the reader action would change.

## Consequences
- Positive: no new module or dependency; Text attributes remove the type errors seen in UAT-04 H7; extra columns are ignored; no header-variant logic to maintain.
- Negative: no real header diagnostics (one message for "not an xlsx" and "headers not recognised"); a lower-case single header looks like a missing column; the Excel row number is not available, so the result shows the data row number plus e-mail and name.
- Follow-up: S1 verifies `CurrentRowNumber` behaviour; remaining untested points (accents, duplicate headers, `.xls`, protected files, large files) do not affect the template-only promise.
