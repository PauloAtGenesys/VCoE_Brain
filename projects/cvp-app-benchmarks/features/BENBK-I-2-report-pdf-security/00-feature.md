# BENBK-I-2 — Secure and fix the benchmark report PDF download

| Field | Value |
|---|---|
| Project | CVP App Benchmarks [ASSUMPTION — confirm Aha! project name] |
| Aha! card | BENBK-I-2 (idea; link to add) |
| Developer (owner) | Paulo Resende |
| Product Owner | Marco |
| Status | Done (Dev) 2026-12-22: CVP_Benchmarks v242 published, QA PASS, os-reviewer APPROVED WITH COMMENTS; PO OK to spec v0.4 (R1 message, Q4 fallback, owner-only BR2) given 2026-12-22; PR open |
| Path | Lite (proposed: 1 slice, no new module or integration) |

## Card (draft, 2026-12-22)
Source: review findings F1, F3 and F5 in [../AHA-TBD-benchmarks-review/07-review.md](../AHA-TBD-benchmarks-review/07-review.md).

### 1. Context
Users of CVP App Benchmarks build named benchmark reports on the Dashboard and download them as PDF. A code review on 2026-12-22 (CVP_Benchmarks v240) found:
- The PDF page (`ReportAsset`) can be opened without login and shows any report whose id is put in the URL (Review F1, BLOCKER).
- The Download button builds the link without the "=" before the report id, so the PDF page receives no id and the downloaded PDF is empty (Review F3, MAJOR; empty PDF confirmed by the developer in Dev, evidence to attach).
- The "public" switch on a report is saved but never used (Review F5), so users may think they shared a report when nothing changed.

Why now: benchmark values are readable by anyone on the internet who has the URL.

### 2. Goal and business value
- Only logged-in users can see a benchmark report.
- The Download button produces the PDF of the selected report.
- No misleading "public" switch.

Measured by: (a) 0 reports readable without login; (b) the downloaded PDF shows the selected report name and all its benchmarks.

### 3. Users and roles
- Registered user (logged in): can download any report.
- Anonymous visitor: cannot see any report content.

### 4. Scope
In scope: login required on the PDF page and its data, enforced on the server (F1); correct report id in the Download link (F3); message for an unknown report; remove the `IsPublic` switch from the screen (F5).

Out of scope: application roles for editing benchmarks and salaries (F2); ownership check when adding or removing benchmarks of a report (F4); deleting the `IsPublic` attribute or its data; inline-style clean-up (F8) except widgets touched by this change.

### 5. Requirements
**BENBK-I-2-R1 — Only logged-in users can read a report PDF**
- Given I am logged in, when I download any report, then the PDF shows the report name and all its benchmarks with the three levels.
- Given I am not logged in, when I open the PDF page with any report id, then no report content is shown (I am sent to the login) and no data is returned by the server.
- Given I am logged in and the id does not exist, when I open the PDF page, then I see "This report is not available. It may have been removed, or the link is not valid. Go back to the Dashboard and select a report." [message to confirm with PO]
- Given the PDF is generated for my download, when it is produced, then it is rendered under my session (no anonymous access to `ReportAsset` remains).

**BENBK-I-2-R2 — Download produces the selected report**
- Given I selected report A with 3 benchmarks, when I click Download, then BenchmarkImpactReport.PDF is downloaded with report A's name and the 3 benchmarks.
- Given I have reports A and B and B is selected, when I click Download, then the PDF shows report B only (never A, never empty).
- Given no report is selected, when I look at the Download button, then the current behaviour is kept [ASSUMPTION — confirm].

**BENBK-I-2-R3 — Remove the "public" switch**
- Given I create or edit a report, when I look at the report form, then there is no "public" switch.
- Given existing reports, when the switch is removed, then no report data is lost or changed (`IsPublic` attribute kept in the entity).

### 6. Business rules
- BR1 — Report content is returned only after the server confirms the user is logged in. An id from the URL is never enough on its own.
- BR2 — Any logged-in user may read any report (PO decision). Accepted risk: a logged-in user who knows or guesses an id can read that report.
- BR3 — An unknown id gives the message in R1, never an empty or partial PDF.
- BR4 — No access without login.

### 7. Data and integrations
- Data: `BenchmarkTemplate` and its linked `TransformationBenchmark` rows in `CVP_Benchmark_CS`.
- Integration: `PDFGenerationService.PDFDownload(URL)` renders `ReportAsset`. The developer confirms it does not need Anonymous: it renders under the user's session.
- Modules: `CVP_Benchmarks` (`ReportAsset`, `BenchmarkReportBlock`). Core changes not expected.

### 8. UI / UX
No new screen. Affected: Dashboard > `BenchmarkReportBlock` (Download button, report form) and the `ReportAsset` PDF page. New: message for an unknown report. The Dashboard list keeps showing the user's own reports [ASSUMPTION — confirm with PO].

### 9. Non-functional
- Security: closes an anonymous IDOR (`oml check` anonymous-screen-server, high). Tests: anonymous, unknown id, another user's id (allowed by BR2).
- Audit: none required (PO decision).
- Personal data: only `CreatedBy` (user id).
- Release: no external links to `ReportAsset` exist (only used from the screen, per the developer).

### 10. Open questions
None blocking. To confirm with Marco: the unknown-report message, the Dashboard list assumption, and the Download behaviour with no report selected.

### 11. Attachments and links
- Review: [07-review.md](../AHA-TBD-benchmarks-review/07-review.md) (F1, F3, F5)
- KB: [cvp-app-benchmarks.md](../../../../knowledge-base/02-apps/cvp-app-benchmarks.md)
- Evidence of the current empty PDF (to add)

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| _To be defined in the design_ | | |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-22 | Spec | 0.2 | Paulo Resende (developer) + Marco (PO, relayed by Paulo) | conversation (superseded by 0.3) |
| 2026-12-22 | Spec | 0.3 | Paulo Resende (developer) + Marco (PO, relayed by Paulo) | conversation |
| 2026-12-22 | Spec | 0.4 | Paulo Resende (developer); Q4–Q6 answered by Paulo for the PO (Marco's own OK to confirm) | conversation (K1 failed; ScreenToPDF fallback, same tab) |
| 2026-12-22 | Spec | 0.4 | Marco (PO), relayed by Paulo Resende | conversation (after QA: R1 message, Q4 fallback, owner-only BR2) |
| 2026-12-22 | Design (lite, spec section 9 + 04-tasks.md; cap 1000 accepted) | 0.3 | Paulo Resende | conversation |

## Overlap check
2026-12-22: no other feature `In development` touches CVP_Benchmarks.

## Prod / Pre-prod reads
none

## Definition of Done (checked 2026-12-22)
Spec and design
- [x] Spec v0.4 approved by developer and PO (Marco's OK relayed by Paulo, 2026-12-22, after QA).
- [x] Design approved by the developer: lite path, design is spec section 9 + `04-tasks.md` (approved 2026-12-22, no `02-design.md`; touch list in the spec).
- [x] ADRs: no architecture decision beyond the spec (none created).

Implementation
- [x] Every task in `04-tasks.md` done (1.1 to 1.8).
- [x] TrueChange: `oml validate` 0 errors; 6 warnings, all present at v241 (06-implementation.md).
- [x] os-standards and conventions followed; deviations justified (06-implementation.md). Observed conventions: `rpt-*` classes (weak, one screen), not merged into `team-conventions.md` in this task.
- [x] Advanced SQL: none changed (SQL Sandbox used only for data checks).

Quality
- [x] os-reviewer APPROVED WITH COMMENTS; no BLOCKER or MAJOR. Accepted findings: #2/DEF-01 repeated clicks, #3 message inside a PDF (Q4 fallback), #1 and #6 inline styles to F8: accepted by Paulo 2026-12-22.
- [x] Every acceptance criterion has a passing test with evidence (05-test-plan.md §5). Not run: TC-14 (static `oml check`, needs Studio); manual: headed Chrome/Edge download, cover margin.
- [x] Regression scenarios re-run and indexed in `projects/cvp-app-benchmarks/regression.md`.
- [x] Before/after evidence in `visual/` and `evidence/` (no personal data in them; `evidence/private/` is git-ignored).
- [x] Manual test script: 05-test-plan.md §4b-S1 (handed over in the conversation).

Delivery
- [x] Staged apply, reviewed, installed, merged and published by the developer (v242).
- [x] `aha-card.md` written, ready for deploy.
- [x] Follow-ups and risks recorded (`aha-card.md`, `followup-card.md`, KB Q39, Q40).
- [ ] Feature folder committed and PR merged: not done (only when the developer asks).

