FEATURE: SBX-003 — CalculatorExport shows the number of analyses in the chosen period (Backend Tools, no Aha! card)
STATUS: Done in Dev — ready for deploy

SUMMARY
The CalculatorExport screen now shows "Analyses in period: N" under the export note, and the Excel export has a new last column "Analyses In Period" with the same N on every row. N is the number of distinct benefit analyses (created or updated in the chosen period, created by users, using at least one calculator). Published in Dev as CalculatorExport v28.

BUSINESS VALUE
Shows how many analyses are behind the Times Used figures for the chosen period, so the numbers can be read in context (and are not confused with the sum of Times Used, which counts an analysis once per calculator).

WHAT CHANGED
- CalculatorExport — the two Advanced SQL statements (screen table and Excel) return the count as an extra column (no new scan of the data); new output AnalysesInPeriod on the screen data action; new last attribute on the Excel structure and on the Excel node (10 columns); new line on the screen (classes only, role=status, thousands separator).
- On screen N follows the table and its two switches; in the Excel N follows the Excel (Salesforce-linked only, switches ignored). With no period it counts all analyses. An invalid period leaves N unchanged.

BEFORE / AFTER (Dev data of 2026-12-15)
- Default load (Salesforce-linked on, Only active off): N = 236 (table 54 calculators, Times Used 1,629).
- Both switches off, no period: N = 1,862 (65 calculators, 11,399); Only active on: 1,251.
- September 2025, switches off: N = 131; Salesforce-linked on: 0 with the message "No results for the selected period."
- Excel with To = 2023-12-31: 43 rows, every row 37.

TEST RESULTS
- Smoke on v28: 9 of 9 steps PASS (screen numbers, empty period, invalid range, Excel, layout at 1280 and 375 px, no console errors). SQL: 24 of 24 period x switch combinations equal an independent count, table rows and Times Used unchanged (08-qa-report.md).
- Not run: Clear, From-only, sort and page 2, Excel with no period and cell type, one-day empty export, SBX-001/002 regression scripts, keyboard and screen-reader test, Service Center log check.

REVIEW
os-reviewer: APPROVED WITH COMMENTS (2026-12-15); no BLOCKER or MAJOR. F1 (design line for the margin change) recorded as design v0.2; INFO items accepted.

DEPLOYMENT NOTES
Backend Tools application, module CalculatorExport only. No new dependency, no data change. The Excel node was rebuilt by the tool: in the merge it shows as removed and added (checked: 10 attributes, flow intact).

RISKS & FOLLOW-UPS
- Dev data is live: the numbers above change with it.
- Manual check left for the developer: open the downloaded Excel once (column width, number format) and look at the line on a real phone.
- Tooling gap: oml apply cannot change an Excel node's attribute selection (worked around by rebuilding the node); to be added to docs/oml-command-matrix.md in a separate pull request to Paulo.
- Known, out of scope: no server-side role check on the data action; unused structure CalculatorDataStructure; no module description (1 warning, same as v27).
