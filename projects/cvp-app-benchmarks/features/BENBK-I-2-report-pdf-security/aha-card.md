FEATURE: BENBK-I-2 — Secure and fix the benchmark report PDF download
STATUS: Done in Dev — ready for deploy (CVP_Benchmarks v242).

SUMMARY
The benchmark report PDF can no longer be read without login or by another user, the Download button now produces the PDF of the selected report, and the unused "public" switch is gone from the report form.

BUSINESS VALUE
- Benchmark values are no longer readable by anyone on the internet who has a report URL (0 reports readable without login; a user reads only their own reports).
- Users get the report they selected, with its name and all its benchmarks (before: an empty or wrong PDF).
- Users are no longer led to believe a report is shared when nothing changes.

WHAT CHANGED
- CVP_Benchmarks / ReportAsset — role Anonymous removed (Registered only); both data aggregates filter on the report owner on the server; an unknown or other user's id shows "This report is not available. It may have been removed, or the link is not valid. Go back to the Dashboard and select a report." (the same result for both, so ids cannot be probed).
- CVP_Benchmarks / BenchmarkReportBlock — Download opens the report page in a hidden frame so the PDF is rendered under the user's own session; the user stays on the Dashboard with the report still selected. The URL now has the missing "=" and an encoded id. Old `DownloadReport` action and the `PDFGenerationService` reference removed.
- CVP_Benchmarks / AnalysisTransformationsPDF — owner filter; the 50-benchmark limit is raised to 1000 (the largest report has 63 benchmarks; before, anything past 50 was silently cut).
- CVP_Benchmarks / ReportPopup, SaveReport — "public" switch removed; new reports are saved with `IsPublic = False`. The attribute and existing data are untouched.
- Clean-up: new CSS classes replace inline styles on the touched widgets. Also removed (developer decision): unused references `CVP_Salesforce_CS`, `CVP_ValueProposition_CS` and six unused `CVP_System_CS` elements.

BEFORE / AFTER
- Before (v240): opening `ReportAsset?BenchmarkTemplateId=<id>` without login showed the report (evidence/before-BL-3-anonymous-A.pdf); Download gave an empty PDF (evidence/before-BL-1-download-A.pdf); report popup had the switch (visual/before-BL-2-new-report-popup.png); a 63-benchmark report showed 50 rows (evidence/BL-6-view-report-E.txt).
- After (v242): anonymous goes to the login page and gets no data (evidence/after-S1-anon-log.txt); Download gives the selected report (evidence/after-S1-download-A.pdf, B, C, E); no switch (visual/after-TC11-new-report-popup.png); 63 rows printed (evidence/after-S1-download-E.txt).

TEST RESULTS
- BENBK-I-2-R1 (only logged-in owners read a report): PASS — anonymous URL, anonymous replay of the PDF and block endpoints, not-mine ids, unknown id, report with more than 50 benchmarks (K1b and TC-02 to TC-06, TC-15).
- BENBK-I-2-R2 (Download produces the selected report): PASS — reports A, B, C (0 benchmarks), E (63); user stays on the Dashboard, selection kept, no pop-up; no selection keeps the current behaviour (TC-00, TC-07 to TC-10).
- BENBK-I-2-R3 (switch removed): PASS — popup without switch, new report saved `IsPublic = False`, existing 8 reports unchanged (TC-11 to TC-13).
- Not run: TC-14 static `oml check` of the published v242 (needs a Service Studio pull). Behaviour confirms the finding is closed.
- Regression: the module's earlier scenarios were re-run as part of S1; new scenarios are indexed in `projects/cvp-app-benchmarks/regression.md`.
- Defects: DEF-01 MINOR (repeated Download clicks start one render each; accepted), DEF-02 INFO (pre-existing endpoint answers 200 with an exception and no data when called without cookies). No BLOCKER or MAJOR.

REVIEW
os-reviewer: APPROVED WITH COMMENTS (2026-12-22, Opus, security slice); accepted findings: #2 repeated clicks (= DEF-01), #3 message arrives inside a PDF for unknown ids (accepted fallback, PO acknowledgement pending); #1 inline style on the touched Download button and #6 other inline styles left for the F8 clean-up.

DEPLOYMENT NOTES
- Deploy CVP_Benchmarks (v242) only. No entity change, no data migration, no site property, no new role.
- Removed references (`PDFGenerationService`, `CVP_Salesforce_CS`, `CVP_ValueProposition_CS`): check LifeTime shows no consumer of them from this module before the deploy (`oml map impact` found none).
- After deploy, run the manual script (05-test-plan.md §4b-S1) in the target environment with Chrome and Edge defaults.

RISKS & FOLLOW-UPS
- PO (Marco) approved on 2026-12-22 (relayed by Paulo): the R1 message wording, the PDF-only-with-message fallback for unknown or not-mine ids, and the owner-only rule BR2.
- Manual checks pending (automation uses headless Chromium): the download without a prompt in headed Chrome and Edge, the cover margin against an old PDF.
- Follow-up card (proposed, followup-card.md): write IDOR in `ToggleBenchmarkToReport` (a user could add or remove benchmarks on another user's report). Also still open from the review: F2 (no application roles for editing benchmark and salary data), F8 (inline styles), `GetPerformanceMetrics` answering 200 without a session (DEF-02).
- Test data: BenchmarkTemplate ids 9-13 (`QA-BENBK-I-2-*`) and their 68 links were deleted in Dev on 2026-12-22 by Paulo's order (SQL Sandbox on `CVP_Benchmark_CS`, links first, committed; ids 1-8 untouched, evidence/S1-templates-after-cleanup.csv).
