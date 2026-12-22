# BENBK-I-2 — Secure and fix the benchmark report PDF download — Spec

Status: Approved v0.4 (developer Paulo Resende; PO Marco, OK relayed by Paulo 2026-12-22 after QA)
Version: 0.4
Approved by: v0.3 approved by Paulo Resende (developer) and Marco (PO, relayed by Paulo) on 2026-12-22 (design notes and 1000 cap approved by Paulo). v0.4 (K1 fallback) approved by Paulo Resende (developer) on 2026-12-22; Q4–Q6 answered by Paulo as relayed from the PO, Marco's own approval to be confirmed
Source card: 00-feature.md (card draft 2026-12-22). Path: Lite, one slice (spec and design notes in this file, no UX deliverable).

## Change history
| Version | Date | Change | Approved by |
|---|---|---|---|
| 0.1 | 2026-12-22 | First draft from the card and the model (CVP_Benchmarks v240 published, read with `oml describe`) | |
| 0.2 | 2026-12-22 | Q1 confirmed (A1–A4), Q2 = yes (reports can exceed 50 benchmarks): K2 moved into scope (scenario in R1, touch list, test hints). Q3 answered: `PDFGenerationService` is an OutSystems Forge component | |
| 0.2 | 2026-12-22 | Approved | Paulo Resende + Marco (PO, via Paulo) |
| 0.3 | 2026-12-22 | BR2 reversed by the developer: a user may read only their own reports (owner check on the server). Another user's id behaves like an unknown id (BR3). Roles table, R1 scenarios, BR1/BR2/BR3, touch list, test hints, security note updated | |
| 0.3 | 2026-12-22 | Approved (spec v0.3 and lite design) | Paulo Resende + Marco (PO, via Paulo) |
| 0.3 | 2026-12-22 | os-architect: section 9 design notes validated against the model (v240): owner filter also on the block aggregate, If (not redirect) for the message, max 1000 cap, EncodeUrl, dead `IsPublic` local removed, K1 spike steps and pass/fail. No requirement change | |
| 0.4 | 2026-12-22 | K1 spike FAILED in Dev (v241: `PDFDownload` renders the login page). Developer decision: spec §9 fallback, the PDF is rendered by UltimatePDF `ScreenToPDF` in the user's browser session; `PDFDownload` removed. R1/R2 scenarios, BR4, §7, K1 (now K1b), K3, A4 (unknown id: message, not a PDF), new K4 (pop-up blocker / user stays on Dashboard), K5 (`PDFDownload` removal), touch list and test hints updated. Q4–Q6 opened | |
| 0.4 | 2026-12-22 | Approved. Q4: message on screen, no file. Q5: user stays on the Dashboard. Q6: keep the 'being produced' message. K4: open `ReportAsset` in the SAME tab (must return to the Dashboard after the download starts; verify in K1b/implementation, if not feasible come back to the developer) | Paulo Resende (+ PO answers relayed) |
| 0.4 | 2026-12-22 | Implementation note (no requirement change): Q4 "message on screen, no file" is not feasible (UltimatePDF trigger runs before data loads); accepted §9 fallback applies: unknown or not-mine id gives a PDF holding only the message. Q5 met by a hidden same-origin iframe (not same tab). PO acknowledgement of the Q4 fallback pending (Paulo to ask Marco) | Paulo Resende (review finding 3, 2026-12-22) |

## 1. Context & Goal
See card sections 1–2. Facts confirmed in the model (v240):
- `ReportAsset` roles `Anonymous, Registered`. Screen aggregate `GetBenchmarkTemplateById` (`BenchmarkTemplate.Id = BenchmarkTemplateId`, max 50) and block `AnalysisTransformationsPDF(BenchmarkTemplateId)` with aggregate `GetBenchmarkTemplates` on `BenchmarkTemplateTransformationBenchmark` (max 50). Neither checks owner or `IsPublic`.
- `ReportAsset/OnInitialize` calls `UltimatePDF.ScreenToPDF_OnInitialize(Filename = "BenchmarkImpactReport.PDF")`: the page is itself an UltimatePDF print page.
- `BenchmarkReportBlock/DownloadReport` (client action): message, then `PDFGenerationService.PDFDownload(URL = GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId" + ActiveReportId)` (no `=`), then a Download node.
- `Download2` and `ViewReport` buttons are enabled only when `ActiveReportId <> NullIdentifier()`.
- `ReportPopup` (New Report) holds `Switch1` bound to local `IsPublic`, label "Publlic Report" and text "Other users will be able to view this report". `SaveReport` always creates (`Id: NullIdentifier()`); there is no edit-report form.
- Dashboard report list `GetBenchmarkTemplates` filters `CreatedBy = GetUserId()` (unchanged by this feature).
- Dev state after the K1 spike (v241, 2026-12-22, `oml describe`): `ReportAsset` roles `Registered` only; `DownloadReport` URL has `=` and `EncodeUrl`. `PDFDownload` with that URL returns a PDF of the **login page** (test plan §5): the server-side service has no user session. `PDFDownload` is called only in `DownloadReport` (`oml find`, the module's only use of `PDFGenerationService`). Until S1 is published, Download in Dev gives the login-page PDF.
- Baseline BL-3: opening `ReportAsset?BenchmarkTemplateId=<id>` makes the browser download the PDF straight away from `/UltimatePDF/rest/pdf/...` (the page itself stays blank): `ScreenToPDF_OnInitialize(Filename, OpenInBrowser, Preview)` triggers on load. How UltimatePDF builds the PDF behind that call (whether the user's session reaches its renderer) is *unverified*: see K1b.

## 2. Scope (in / out)
As card section 4. Clarified: R3 applies to the New Report popup only (no edit form exists).

## 3. Roles & Permissions
| Actor | ReportAsset page and its data | Download on Dashboard |
|---|---|---|
| Anonymous | Denied, server-side (BR1, BR4) | n/a (Dashboard is `Registered`) |
| Registered | Own reports only (BR2); another user's id = unknown id (BR3) | Own reports listed (current behaviour) |
No application role is added (F2 is out of scope).

## 4. Requirements and acceptance criteria
### BENBK-I-2-R1 — Only logged-in users can read a report PDF
As a registered user, I want report content to be readable only after login, so that benchmark values are not exposed on the internet.
```gherkin
Scenario: Logged-in user gets the report
  Given I am logged in and report "A" has 3 benchmarks
  When I open ReportAsset with A's id in my browser
  Then BenchmarkImpactReport.PDF is produced with A's name on the cover and the 3 benchmarks with Conservative, Likely and Optimistic

Scenario: Anonymous visitor is refused (negative, authorisation)
  Given I am not logged in
  When I open ReportAsset with any id, existing or not
  Then I am sent to the login page (TC-SEC-01 handler) and no PDF is produced
  And no aggregate of ReportAsset or AnalysisTransformationsPDF, and no UltimatePDF PDF request, returns report data to an anonymous request

Scenario: Unknown id (negative)
  Given I am logged in and id 999999 does not exist
  When I open ReportAsset with that id
  Then I see on screen "This report is not available. It may have been removed, or the link is not valid. Go back to the Dashboard and select a report."
  And no PDF file is downloaded, and no empty cover or benchmark table is shown [ASSUMPTION — confirm with Marco, Q4: fallback is a PDF that holds only this message]

Scenario: Another user's report is refused (negative, authorisation, BR2)
  Given I am logged in and report "A" was created by another user
  When I open ReportAsset with A's id
  Then I get exactly the same result as for an unknown id (same message, same file or no file)
  And no name, benchmark or other data of A is shown, put in a PDF or returned by the server

Scenario: My own report (positive)
  Given I am logged in and I created report "A"
  When I open ReportAsset with A's id
  Then BenchmarkImpactReport.PDF of report A is produced

Scenario: Report with more than 50 benchmarks (edge)
  Given report E has 60 benchmarks
  When I download E
  Then the PDF shows all 60 benchmarks (no 50-row cut)

Scenario: PDF rendered under my session (K1b)
  Given ReportAsset allows Registered only
  When I click Download for a selected report of mine
  Then the PDF is produced from my browser session and contains the report, not a login page, the not-available message or an error
  And the Dashboard no longer calls PDFGenerationService.PDFDownload
```
Business rules: BR1, BR2, BR3, BR4

### BENBK-I-2-R2 — Download produces the selected report
As a registered user, I want Download to produce the report I selected, so that I can share the right benchmarks.
```gherkin
Scenario: Selected report is downloaded
  Given report A with 3 benchmarks is selected
  When I click Download Report
  Then BenchmarkImpactReport.PDF is downloaded with A's name and its 3 benchmarks
  And afterwards I am on the Dashboard with A still selected, or can return to it in one step [ASSUMPTION — confirm with Marco, Q5]

Scenario: Pop-up blocking on (edge)
  Given Chrome or Edge with default settings (pop-up blocking on) and report A selected
  When I click Download Report
  Then the PDF is downloaded without my having to allow a pop-up, and no error is shown

Scenario: The right report among several (negative)
  Given I have reports A and B and B is selected
  When I click Download Report
  Then the PDF shows report B only (never A, never empty)

Scenario: Report with no benchmarks (edge, regression)
  Given report C has 0 benchmarks and is selected
  When I click Download Report
  Then the PDF shows C's name on the cover and no benchmark rows (not the unknown-report message)

Scenario: No report selected (edge, current behaviour kept)
  Given no report is selected
  Then View Report and Download Report are disabled
```
Business rules: BR3

### BENBK-I-2-R3 — Remove the "public" switch
As a registered user, I want no "public" option, so that I do not believe a report is shared when it is not.
```gherkin
Scenario: No switch on the New Report popup
  Given I open Create Report
  Then I see the name field, Save and Cancel, and no "Publlic Report" switch or its helper text

Scenario: New report still saves (negative)
  Given I create report "D" without the switch
  When I click Save
  Then "Report created" is shown, D is selected and D is stored with IsPublic = False

Scenario: Existing data untouched
  Given reports exist with IsPublic True or False
  When the change is published
  Then their IsPublic values and the attribute are unchanged
```
Business rules: none new

## 5. Business Rules
- BR1 — Report content is returned only after the server confirms a logged-in session; the URL id alone is never enough. Checked server-side (screen role on `ReportAsset`, and its block data), not by hiding UI.
- BR2 — A logged-in user may read only the reports they created (`BenchmarkTemplate.CreatedBy = GetUserId()`), checked on the server. Reverses the earlier PO decision (v0.2, any logged-in user), changed by the developer on 2026-12-22; PO to confirm. Closes the IDOR for logged-in users too (F1 fully).
- BR3 — An unknown id, or an id of a report owned by someone else, shows the R1 message (same text and same behaviour, so existence is not revealed), never an empty or partial page/PDF and never the other user's data. A report that exists with 0 benchmarks is not "unknown".
- BR4 — No access without login, including through the PDF rendering (UltimatePDF requests made from `ReportAsset`). The PDF is produced under the requesting user's own session; no anonymous page and no server-side fetch without a session (v0.4).

## 6. Data Impact
No entity change. `BenchmarkTemplate.IsPublic` kept; new reports get `False`. No data migration. Personal data: `CreatedBy` only (not shown in the PDF).

## 7. Integrations
`PDFGenerationService.PDFDownload(URL: Text) -> PDF: Binary Data` (Forge component, not ours to change). It fetches `ReportAsset` by URL without the user's session (K1 FAILED, v241). **v0.4: no longer used** by this feature; its only call is removed (K5). PDF production moves to UltimatePDF `ScreenToPDF` on `ReportAsset` (Forge, already referenced), in the user's browser (K1b).

## 8. Non-functional
- Security: closes `anonymous-screen-server` (high) on `ReportAsset`. After publish, `oml check` must not report it.
- Audit: none (PO decision). GDPR: no new personal data.
- Team rule: widgets touched in `ReportAsset` or the popup lose their inline styles (F8, partial).

## 9. Slices (vertical, 1–2 days each)
| Slice | Requirements / AC | Delivers (testable end to end) | Modules (expected) | Depends on | Size |
|---|---|---|---|---|---|
| S1 | R1, R2, R3 (all scenarios) | Anonymous blocked; Download gives the selected report; unknown-id message; no public switch | CVP_Benchmarks only | K1b check first | M (1 day) |

Order inside S1: (1) K1b check in Dev on v241 as it is (no model change); (2) owner filters and 1000 cap; (3) Download opens `ReportAsset` instead of `PDFDownload`; (4) unknown-id message; (5) switch removal. Lite path kept: one module, no new module or integration (one is removed). If K1b fails, the lite path ends: re-spec with the signed one-time token (F1 option 2).

**Lite design notes (touch list, for os-developer/os-reviewer; the developer decides):**
| Module | Element | Change |
|---|---|---|
| CVP_Benchmarks | `ReportAsset` (screen) | Role Anonymous already removed (v241, keep Registered); `GetBenchmarkTemplateById`: add filter `BenchmarkTemplate.CreatedBy = GetUserId()`, max 50 → 1; in `PrintLayout` MainContent wrap cover + PageBreak + block in an If `not GetBenchmarkTemplateById.List.Empty`, else (only when `GetBenchmarkTemplateById.IsDataFetched`) a Container with the R1 text and a CSS class. **v0.4 constraint (A4/Q4):** when the owner row is not found the preferred result is the message on screen with no PDF produced; today `ScreenToPDF_OnInitialize` fires in `OnInitialize`, before data. Whether the PDF trigger can wait for the data (and be skipped) is for the architect/developer to verify in UltimatePDF; if it cannot, the accepted fallback is a PDF that holds only the message (v0.3 behaviour). Touched widgets' inline styles (title 44px, subtitle, 600px container) to classes |
| CVP_Benchmarks | `AnalysisTransformationsPDF` / `GetBenchmarkTemplates` | Add join `only with BenchmarkTemplate on BenchmarkTemplateTransformationBenchmark.BenchmarkTemplateId = BenchmarkTemplate.Id` and filter `BenchmarkTemplate.CreatedBy = GetUserId()` (the block aggregate is its own server endpoint: the screen If does not protect it; anonymous gets no rows since `GetUserId()` is null, which also closes K3). Max 50 → 1000 (bounded by the benchmark catalogue; developer checks the `TransformationBenchmark` count in SQL Sandbox is below it), not unbounded. Also used by `ViewReportPopup` (own report): same behaviour, no extra change |
| CVP_Benchmarks | `BenchmarkReportBlock/DownloadReport` | **v0.4:** remove the `PDFDownload` call and the Download node; Download makes the user's browser open `ReportAsset` with `BenchmarkTemplateId = ActiveReportId` (built with the screen's input, not a hand-made URL, or keep `EncodeUrl`). Constraints, mechanism for the architect/developer to choose and state in 06-implementation.md (same tab, new tab or hidden frame): no pop-up approval needed (K4), user ends on or returns to the Dashboard with the selection (Q5), keep or drop the "being produced" message (Q6). Remove the module's reference to `PDFGenerationService` once unused (K5) |
| CVP_Benchmarks | `BenchmarkReportBlock` `ReportPopup`, `SaveReport`, local `IsPublic` | Remove the "Publlic Report" container (label, Switch1, helper text); `SaveReport` sets `IsPublic: False`; delete the local `IsPublic` (no other use in the module) |
| knowledge-base | `02-apps/cvp-app-benchmarks.md` | ReportAsset roles and owner check, F1/F3/F5 status, open questions 2–3 |
No Core change. No change to flow exception handling: `Assets` flow has no own handler and falls back to the module's global handler (`BenchmarksCommon/OnException`, Security Exception → login when not logged in, matches TC-SEC-01). No other screen role changes.

**K1 spike (v0.3): FAILED on v241, 2026-12-22** (test plan §5: login-page PDF for A and B). Role change kept in Dev (developer decision; Download is broken in Dev until S1 is published).

**K1b check (first task, v0.4, no model change needed):** on v241 as published, logged in as the owner, open `ReportAsset?BenchmarkTemplateId=9` (report A) directly in the browser. **Pass:** a file named `BenchmarkImpactReport.PDF` downloads with A's name and its 3 benchmark rows. **Fail:** login/InvalidPermissions page in the PDF, blank, no file, or an UltimatePDF error (browser console, Service Center logs). Repeat after the owner filter: if the owner then gets the R1 message, UltimatePDF's renderer has a session but not the user's identity: also Fail. On Fail: stop; the lite path ends (signed one-time token, F1 option 2, re-spec and full path).

**Test hints (os-qa-tester, core cases):** anonymous direct URL (existing and unknown id) → login and no `/UltimatePDF/rest/pdf` download, plus direct anonymous calls to the screen/block data endpoints and a replay of the UltimatePDF PDF request without cookies; logged-in unknown id → message (on screen, or PDF with only the message per Q4); another user's report id → identical result, no data; 0 benchmarks → cover only; 60+ link rows → all rows; A/B selection; pop-up blocking on; Dashboard state after Download; no `PDFGenerationService` reference left; popup without switch and new report `IsPublic = False`.

**Risks:**
- K1 — CLOSED (FAILED, v241): see below for the original text; the fallback is now the plan.
- K1b (high, test first) — UltimatePDF `ScreenToPDF` is triggered in the browser but the PDF is served by `/UltimatePDF/rest/pdf/...`; if UltimatePDF renders the page again on the server without the user's session, the same login-page PDF appears. Not known from the model (UltimatePDF internals *unverified*). Also check: file name `BenchmarkImpactReport.PDF` is kept, and the PDF looks as before (manual script 4b).
- K4 (medium) — Opening `ReportAsset` from a click can be stopped by pop-up blockers (new tab after an async step) or leave the user on a blank page (same tab). Constraint: R2 "Pop-up blocking on" and Q5; mechanism decided by the architect/developer.
- K5 (low) — Removing `PDFDownload`: it is the module's only use of `PDFGenerationService` (`oml find`, v241), so the reference becomes unused (MAJOR per os-standards §1 if left). Remove it, do not keep the call as dead code. Other apps' use of the Forge component is not affected.
- K1 (original, v0.3) — `PDFDownload` is server-side and fetches the URL itself. Service actions carry the user identity, but a page fetched by a server-side renderer may not carry the browser session. If, with Anonymous removed, the PDF shows the login page or fails: stop and re-spec. Fallback (constraint for the architect, not a design): render in the user's browser with the UltimatePDF `ScreenToPDF` already on `ReportAsset` (open the page under the user's session, no `PDFDownload`). The signed one-time token (F1 option 2) is bigger and likely needs Core/service changes: out of the lite path.
- K2 (medium) — `AnalysisTransformationsPDF` reads max 50 rows: a report with more than 50 benchmarks is cut, which breaks "all its benchmarks". IN SCOPE (Q2 = yes, 2026-12-22): remove the limit; test with a report of more than 50 benchmarks (long PDF, page breaks).
- K3 (low) — block data security: confirm that `AnalysisTransformationsPDF` data is also refused to anonymous requests once the screen is `Registered` only (test hint above). v0.4: the protection does not depend on how the PDF is rendered: the owner filter on both aggregates (`CreatedBy = GetUserId()`) is applied on the server to every caller (browser, UltimatePDF renderer or a replayed request), and `GetUserId()` is null without a session, so no rows. This filter is the real control; the screen role only adds the login redirect.

## 10. Assumptions
- A1 [ASSUMPTION — confirm with Marco] Unknown-report message text as in R1.
- A2 Dashboard list keeps the user's own reports: matches the model (`CreatedBy = GetUserId()`); Marco to confirm no change wanted.
- A3 No report selected: Download stays disabled (fact in the model); Marco to confirm.
- A4 (v0.4, reopened as Q4) [ASSUMPTION — confirm] An unknown or not-mine id (direct URL, or Download after the report was deleted) shows the R1 message on screen and downloads no file. If UltimatePDF cannot skip the PDF, a PDF holding only the message is acceptable (v0.3 behaviour). Either way never data, never an empty cover.
- A5 No external links to `ReportAsset` (developer statement; not verifiable in the model).

## 11. Open questions (non-blocking only)
| # | Question | Why it matters | Owner |
|---|---|---|---|
| Q1 | Confirm A1–A4 | Fixes the testable text and edge behaviour | CLOSED 2026-12-22 (yes, via Paulo) |
| Q2 | Can a report hold more than 50 benchmarks? | If yes, the PDF is incomplete (K2) | CLOSED 2026-12-22: yes, K2 in scope |
| Q3 | Who owns `PDFGenerationService`? | Needed if K1 fails and the service must change | CLOSED 2026-12-22: Forge component, not ours to change; if K1 fails use the fallback |
| Q4 | Unknown/not-mine id: message on screen with no file (preferred), or is a PDF with only the message acceptable if the first is not feasible? | Fixes TC-04, 05, 15 and how much UltimatePDF work S1 needs | CLOSED 2026-12-22: message on screen, no file |
| Q5 | After Download, must the user stay on the Dashboard with the report still selected (or is a new tab with the PDF acceptable)? | Drives the open-page mechanism (K4) and R2's second line | CLOSED 2026-12-22: stay on the Dashboard; mechanism: same tab |
| Q6 | Keep the "Your report is being produced and will be downloaded momentarily!" message? | Small UX text; default keep [ASSUMPTION — confirm] | CLOSED 2026-12-22: keep |

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | PDF print twin block `<Block>PDF` used by an `*Asset` print screen | CVP_Benchmarks → AnalysisTransformationsPDF in ReportAsset | 1 | Matches TC-UI-03 |
| UI | Popup booleans `Is<X>Popup` + `Toggle<X>Popup` | BenchmarkReportBlock → IsReportPopup/ToggleReportPopup, IsViewReportPopup/ToggleViewReportPopup | 2 | Matches TC-UI-03 (verb order `Toggle<X>` as TC-UI-05) |
none new
