# Spike T0: how the built-in Excel-to-record-list node reads the file

- **Status:** Executed in Dev. Cases C1 to C7 all run; open points are listed in "What the build cannot answer".
- **Author:** os-qa-tester. **Date:** 2026-12-09 (run finished 2026-12-10 after a network interruption).
- **Environment:** Dev only (`gcsi-dev.outsystemsenterprise.com`), `CVP_ValueDiscovery` v528 / `CVP_ValueDiscovery_CS` v195 (published, unchanged). Study 42 "ZZ-QA-UAT04-import (delete me)" (it has a default template). Study 43 not touched.
- **Method:** one `.xlsx` per case (Python openpyxl, `python -I`), imported through Study > Survey Takers > Import Survey Takers with Playwright (`imp2.js`); toast read from the page; stored rows read with SELECT-only queries in the SQL Sandbox (module `CVP_ValueDiscovery_CS`, ModuleId 424). The current import stores only `Name`, `Email`, `Title`, so every observation goes through those three fields, plus "was a row created" for the other attributes.
- **Files and scripts:** `C:/Users/presende/AppData/Local/Temp/claude/s/307686142119/scratchpad/qa-import/files-sp/` (`S-C*.xlsx`), `mkspike.py`, `imp2.js`, `runall2.sh`, logs `spike-run.out`, `spike-run2.out`, `spike-run3.out`, SQL `spq1.sql`, `spq2.sql`.
- **Evidence (git-ignored):** `projects/ibd/evidence/private/spike-t0/`: `S-C1a-upper-toast.png`, `S-C4f-unrelated-header-only-col-toast.png`, `S-C7a-title-line-above-toast.png`, `S-C7c-empty-line-above-toast.png`, `sql-progress1`, `sql-progress2`, `sql-final` (`.csv/.json/.png`; the latter holds rows Id 61 to 78). Rows 51 to 60 are in `sql-progress2.csv`. No screenshot exists for imports without a toast (the success path shows nothing, see UAT-04 H1).
- **Safety:** only `example.invalid` addresses, "Send survey" never clicked, no e-mail, no module changed or published, Pre-prod/Prod not touched, SQL SELECT only.
- **Run notes (honest):** the first run stopped on an expired session and the second when the developer's connection dropped; I refreshed the session and re-ran only the remaining files. Ids 51 to 78 are contiguous and every file maps to exactly one expected import, so no file was imported twice and none was skipped. C1a was run before these (toast, no rows).

## Result table

"Toast" = red toast `None of the column headers match with the record attributes.` (no rows created). "no toast" = silent, as in UAT-04 H1.

| Case | File content (header row, one data row unless said) | Expected (design assumption) | Actual | Conclusion |
|---|---|---|---|---|
| C1a | `NAME`, `EMAIL`, `TITLE` | upper case may match | Toast, no row | Header matching is **case sensitive**. |
| C1b | `name`, `Email`, `Title` | partial match | no toast; row 51: Name **empty**, Email and Title stored | Lower-case `name` did not match; the other two did. Unmatched column is dropped silently. |
| C1c | `Name`, `email`, `Title` | | no toast; row 52: Email **empty**, Name and Title stored | `email` did not match. |
| C1d | `Name`, `Email`, `title` | | no toast; row 53: Title **empty**, others stored | `title` did not match. (All three lower case was already a toast in UAT-04 F2a.) |
| C2a | `Name`, `E mail`, `Title` | | row 54: all three stored | `E mail` **matches** `Email` (space ignored). |
| C2b | `Name`, `E_mail`, `Title` | | row 55: Email **empty** | Underscore is **not** ignored: no match. |
| C2c | `Name`, `Email ` (trailing space), `Title` | | row 56: all stored | Trailing space ignored. |
| C2d | ` Name` (leading space), `Email`, `Title` | | row 57: all stored | Leading space ignored. |
| C2e | `Name`, `Email`, `Title ` | | row 58: all stored | Trailing space ignored (same as C2c). |
| (UAT-04 F2c) | `Name`, `E-mail`, `Title` | | all stored | Hyphen ignored too. |
| C3a | `Full Name`, `Email`, `Job Title` | | row 59: Name **empty**, Title **empty**, Email stored | Variants are **not** mapped to `Name`/`Title`; both columns dropped, no warning. |
| C3b | `Full Name`, `Email`, `Title` | | row 60: Name empty, Email, Title stored | Same, one column at a time. |
| C3c | `Name`, `Email`, `Job Title` | | row 61: Name, Email stored, Title empty | Same. |
| C4a | only `Access Expiration Date` (date cell) | toast = no match | **row created** (62: all values empty, no toast) | `Access Expiration Date` **matches** attribute `AccessExpirationDate`: spaces are ignored. The value is dropped (the current logic does not store it). |
| C4b | only `AccessExpirationDate` (control) | row created | row created (63) | Control: the same, as expected. |
| C4c | only `Business Unit Id` (number 16) | | row created (64) | Matches `BusinessUnitId` (spaces ignored). |
| C4d | only `BusinessUnitId` (control) | | row created (65) | Control OK. |
| C4e | only `Business Unit` (number 16) | | row created (66) | Matches `BusinessUnitId` too: **the `Id` suffix is not needed** (confirms UAT-04 H7, where `Business Unit` expected an Int64). Mechanism not known (label of the attribute or suffix-stripping); see open points. |
| C4f | only `Foo Bar` (control, unrelated) | toast | Toast, no row | Control OK: a toast means no header matched; a created row means at least one matched. |
| C5 | rows: header; r1; r2; **empty row**; r3; **row with 3 cells of spaces**; r4; **2 trailing rows** (styled, no value) | | 5 rows created: r1, r2, r3 (67 to 69), a **row with the spaces `'   '` in Name, Email and Title (70)**, r4 (71) | Fully empty rows (middle and trailing, also styled ones) are **skipped by the node**. A row that holds only spaces is **not skipped** and arrives untrimmed. |
| C6a | Title = number cell 12345 | | row 72: Title `12345` | Number converted to text without decimals. |
| C6b | Title = text cell "12345" | | row 73: Title `12345` | Same as C6a: indistinguishable. |
| C6c | Name = number cell 777 | | row 74: Name `777` | Accepted, converted to text. |
| C6d | Email = `"  spike-c6d@example.invalid  "` | | row 75: Email stored **with** the leading and trailing spaces | The node does **not** trim cell values. |
| C6e | Title = date cell (2026-12-09) | | row 76: Title `2026-12-09 00:00:00` | Date converted to text as `yyyy-MM-dd HH:mm:ss`. No error. |
| C6f | Title = decimal cell 3.5 | | row 77: Title `3.5` | Decimal point, invariant format (not a locale comma). |
| C6g | Email = number cell 4242 | | row 78: Email `4242` | Accepted; no type error for numbers into a Text attribute. |
| C7a | A title line `Survey takers for Spike C7` in row 1, headers in row 2, one data row | | Toast, no row | The header **must be in row 1** (first row); nothing below is read. |
| C7b | Header row only | | no toast, **no row** | Silent: a header-only file looks like a success with 0 rows. |
| C7c | Empty row 1, headers in row 2, one data row | | Toast, no row | Same as C7a: an empty first row counts as the header row. |

## What the matching rule seems to be (inferred from the results, not from documentation)
A header matches an attribute when, after removing spaces and hyphens, the two are **equal, case-sensitively**. Underscore is kept (`E_mail` fails). Cells are read as text without trimming; numbers and dates are converted to text. This is consistent with all 28 observations; it was not tested with accents, other punctuation (`.`, `/`, `(`), duplicate headers, or a header equal to two attributes.

## Consequences for the design
1. **D1 / SCR-1: the Text-only structure works as designed for the space/hyphen variants.** Attributes `SurveyTakerName`, `EmailAddress`, `JobTitle`, `FullName` will match the headers `Survey Taker Name`, `Email Address`, `Job Title`, `Full Name` (and `E-mail` matches `Email`). Variants are not matched by meaning (C3): they only work because the structure has an attribute for each. The others (`Full Name` today) are silently dropped, which is exactly why the structure needs one attribute per accepted variant.
2. **Case is not tolerated** (C1): `name`, `EMAIL` fail. Two attributes differing only by case cannot exist in the same structure (OutSystems attribute names are unique case-insensitively; *inferred*, not checked). So BR2 cannot promise lower case with the built-in node; keep SCR-1 as written (case as listed) or take extension option B (ADR-01). The user message must say "headers are case sensitive: Name, Email, Title". Note that an all-lower-case file is rejected entirely (toast), while a single lower-case column is **silently dropped**: the "no Email column recognised" check in the design (step 6) is therefore required, and the same silent drop applies to Name and Title (design should warn per row or per file when every Name is empty).
3. **Underscore variants (`E_mail`, `Survey_Taker_Name`) do not match**; document it, or add `E_mail`-style attributes if the PO wants them.
4. **The built-in node throws for "no header matched" with the text `None of the column headers match with the record attributes.`** This covers: wrong headers, header not in row 1 (title line or empty first row, C7a/C7c). The design's All-Exceptions handler and its single message are right; the message must also say "headers in the first row".
5. **Header-only file and all-blank-data file give no error and no rows** (C7b). The result must say "No data rows found in the file" instead of an empty success.
6. **Row filtering is partly done by the node:** completely empty rows are skipped, space-only rows are not (C5). The logic must trim every cell and skip rows where all mapped fields are empty after trimming; otherwise a space-only row becomes a survey taker with `'   '`. Trim Email before validating (C6d).
7. **A file with only one matching column creates rows with empty values** (C4): BR3 (required Name and Email) in the logic is the only protection, and it must run before saving.
8. **Types are not a problem with Text attributes** (C6): numbers, decimals and dates become text (dates as `yyyy-MM-dd HH:mm:ss`). If `AccessExpirationDate`/business unit are ever imported, they will have to be parsed from that text. Text numbers lose formatting such as leading zeros only if the cell is numeric (a text cell "00123" was not tested).
9. **Row numbers (R2) are at risk:** the node skips empty rows, so a list index plus 2 may be lower than the Excel row for files with blank rows. Whether `CurrentRowNumber` counts the skipped rows cannot be seen from outside (see below). Until S1 proves it, the result footer should say "blank rows are not counted" (design R2 fallback) or the row number should be dropped from messages.

## What the build cannot answer from outside (stays for slice S1)
- The value of `CurrentRowNumber` in a `ForEach` over the node's output, with and without blank rows: only observable inside the new import (the current import has no visible row number). **Decides R2 and the "row = CurrentRowNumber + 2" formula.**
- Whether `Survey Taker Name` -> `SurveyTakerName`, `Email Address` -> `EmailAddress`, `Job Title` -> `JobTitle` really map in the **new** structure (the current entity has none of those attributes; the rule is inferred from `Access Expiration Date` and `E-mail`).
- Why `Business Unit` matches `BusinessUnitId` (attribute label, `Id` stripping, or both). Matters if the new structure uses attributes whose names differ from the headers.
- Behaviour on a header matched by two attributes (e.g. `Name` vs `FullName` columns present together), duplicate header columns, accents (`Título`), other punctuation, more than one sheet, `.xls`/`.csv`, a protected or corrupt file, and the exception texts for those (design D1 says the handler cannot rely on exception text).
- Text length limit of the new structure's attributes (design: 2000): UAT-04 H4 showed the DB-length error comes from the entity, not from the node; what the node does with a cell longer than the structure attribute is not tested.
- Volume and time (a file with `SurveyTakerImportMaxRows` + 1 rows, behaviour of the node on very large files).
- Locale effects on dates and decimals (the test machine's locale only; the server locale decides, a comma decimal could appear).
- Whether blank-row skipping depends on the cell having no value only (tested: empty and styled-empty rows) or also on formulas returning `""` (not tested).

## Data created in Dev (nothing deleted; to clean up with approval)
- Study 42 "ZZ-QA-UAT04-import (delete me)": **28 new survey takers, Ids 51 to 78**, all `example.invalid` or empty. Since the study has a default template, each was probably given the template link and `QuestionsTotal` (as in UAT-04 H5; not queried). Overview:
  - Ids 51 to 61: C1b to C3c (names `Spike C*`, some with empty Name/Email/Title).
  - Ids 62 to 66: five **empty** survey takers (all fields empty) from C4a to C4e. They have no e-mail.
  - Ids 67 to 71: C5 (`Spike C5 r1` to `r4` and one row of spaces, Id 70).
  - Ids 72 to 78: C6a to C6g.
- No survey taker was created by C1a, C4f, C7a, C7b, C7c (toast or empty file).
- Side effects of `SurveyTakerSetup` (a `CVPUser`/`CVPUserResource` per new e-mail) are unverified; the empty-e-mail rows may behave differently. No e-mail was sent.
- Study 43 not touched. The earlier UAT-04 rows (Ids 23 to 50) are unchanged.

## Observed conventions
| Area | Convention | Examples (module > element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| none new | none new | none new | n/a | none new |
