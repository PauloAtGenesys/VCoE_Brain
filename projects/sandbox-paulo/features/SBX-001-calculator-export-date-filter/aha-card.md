FEATURE: SBX-001 — Date range filter on CalculatorExport (sandbox, no Aha! card)
STATUS: Done in Dev — ready for deploy: n/a (personal sandbox, not promoted)

SUMMARY
The CalculatorExport screen (Sandbox Paulo) now lets the developer choose a period (From / To) and applies it to the calculator usage table and to the Excel export. Published in Dev as CalculatorExport v23, with a fix slice in v24.

BUSINESS VALUE
Calculator usage can be analysed for a chosen time window instead of all history only.

WHAT CHANGED
- CalculatorExport (screen) — From/To date inputs, Clear button, validation of the range, "No results for the selected period." message, updated export note, new Period row and small style sheet (no inline styles).
- CalculatorExport (SQL) — table SQL and export SQL count only benefit analyses whose reference date (UpdatedOn, else CreatedOn) falls in the period; end date inclusive for the whole day; no limit when no date is given.
- CalculatorExport (GetCalculatorData) — inputs From/To and output IsEmpty; with a period and no rows the screen shows an Info message and no file is generated; with no period it still returns the Excel as before.

BEFORE / AFTER
- Before: one row per calculator with Times Used over all history; export of all Salesforce-linked usage.
- After: same, optionally limited to a period; screenshots in evidence/qa-run2 and the approved preview-v2.

TEST RESULTS
- SBX-001-R1 (all scenarios): PASS on v23 and v24 (57+ automated checks, 10 periods against an independent SQL control; no-period baseline 54/2156 export, 65/20899 table).
- DEF-01 (To = 9999-12-31 overflow): fixed in v24, PASS. DEF-02 (layout of the date row): fixed in v24, PASS.
- DEF-03 (21 px shift of the table when the validation message appears): accepted by Paulo Resende, 2026-12-11.
- Regression: v23 suite re-run on v24, same numbers.

REVIEW
os-reviewer: APPROVED WITH COMMENTS (2026-12-11, twice); accepted findings: DEF-03 and the fixed 28 px offset of the Clear button (Paulo Resende).

DEPLOYMENT NOTES
Sandbox only: not for LifeTime. No site properties, roles or data migration.

RISKS & FOLLOW-UPS
- Not verified: a real analysis with empty UpdatedOn (Dev has none; covered by synthetic SQL tests), headers-only export with no data, other browsers and time zones.
- Optional CSS-only follow-up for the 21 px shift (needs a design note first).
- Known, pre-existing and out of scope: no server-side role check on the data action; unused structure CalculatorDataStructure; double click on Export gives two downloads.
- If promoted to the Backoffice (KB open question 26), design the role and Core move first.
