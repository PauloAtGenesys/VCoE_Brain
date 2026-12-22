# BENBK-I-2 — Secure and fix the benchmark report PDF download — Test Plan & Cases

Status: S1 executed in Dev on v242 (2026-12-22), see §5 S1 results; the K1/K1b sections above are history. Spec: 01-spec.md v0.3 (Approved). Path: Lite, one slice S1, `core` cases only (no `extra` cases planned).

## 1. Scope & Strategy
- **Levels/types:** functional, negative, boundary, role/security, regression. Environment: Dev only (https://gcsi-dev.outsystemsenterprise.com). Pre-prod/Prod not touched.
- **Tools:** Playwright via `os-visual-check` (one login per run, session in `.auth/`, batch cases); PDF text check by downloading the file and extracting text (`download.js` + a PDF text extractor); `oml check` on the pulled published module; SQL Sandbox (`sqlrun.js`, read only) for `IsPublic` values.
- **Execution order:** TC-00 first. If TC-00 fails (K1), stop and send back to the spec (fallback: UltimatePDF `ScreenToPDF` in the browser); the PDF cases then need rewriting.
- **Users:** none defined (the app has no roles). Needed: the developer's own Dev user for every test (decided 2026-12-22). TC-05 (another user's report) must now be REFUSED (spec v0.3, BR2): the reader is the developer and the report is an existing one created by a different user (find one with the SQL Sandbox: `BenchmarkTemplate.CreatedBy` <> developer's user id; if none exists, ask Marco to create one). Anonymous = a browser context with no session.
- **Test data (to create in Dev, prefix `QA-BENBK-I-2-`, listed for one-step cleanup):**
  | Id | Report | Benchmarks | Owner |
  |---|---|---|---|
  | A | QA-BENBK-I-2-A | 3 | U1 |
  | B | QA-BENBK-I-2-B | 2 (different values from A) | U1 |
  | C | QA-BENBK-I-2-C | 0 | U1 |
  | E | QA-BENBK-I-2-E | 60 | U1 |
  | D | created during TC-07 (name `QA-BENBK-I-2-D`) | 0 | U1 |
  | unknown | id 999999 (confirm it does not exist) | – | – |
- **Entry:** spec approved, slice published in Dev, developer said "published". **Exit:** every core case PASS, no open BLOCKER/MAJOR defect, `oml check` has no `anonymous-screen-server` on `ReportAsset`.
- **Baseline before publish (BL):** BL-1 screenshot + downloaded PDF of today's empty/broken PDF for report A (and its text); BL-2 screenshot of the New Report popup with the "Publlic Report" switch; BL-3 screenshot of `ReportAsset?BenchmarkTemplateId=<A>` as anonymous (today it opens); BL-4 `oml check` output showing `anonymous-screen-server`; BL-5 SQL sample of `IsPublic` counts per value in `BenchmarkTemplate` (for TC-08); BL-6 row count of the 60-benchmark report E read in the Dashboard/aggregate vs the 50 cut.

## 1b. Baseline captured 2026-12-22 (Dev, before any publish; nothing modified, no Studio tab opened)
Scripts in `qa/` (one login, session reused), SQL in `qa/sql/`, evidence in `evidence/` and `visual/before-*`. Rows with user names are in `evidence/private/` (git-ignored).
**Test data created in Dev (own user U1 = id 30, via the Dashboard UI; SQL Sandbox is read only):**
| Id | Report | BenchmarkTemplate.Id | Links | Note |
|---|---|---|---|---|
| A | QA-BENBK-I-2-A | 9 | 3 (3 distinct) | values 70/80/90, 30/35/40, 4/9/12.5 |
| B | QA-BENBK-I-2-B | 10 | 2 (2 distinct) | values 2/4/12 and 1/2/3 (different from A) |
| C | QA-BENBK-I-2-C | 11 | 0 | |
| E | QA-BENBK-I-2-E | 12 | 63 links (27 distinct benchmarks) | the Dashboard lists only 42 production benchmarks, so 60+ distinct is impossible through the UI; the list repeats rows (join without grouping, see KB) and ticking a repeated row adds a second link, so E has 63 link rows (more than the 50 cut). PDF/popup read link rows, so E is valid for K2. TC-06 should count link rows (63), not distinct names |
| D | created in TC-07/TC-12 | – | – | not yet created |
| unknown | 999999 | – | – | confirmed absent (max id today is 12) |
Cleanup: delete BenchmarkTemplate ids 9–12 (and D) and their links; no delete action is exposed in the app (`BenchmarkTemplate_Delete` is public but unused), so cleanup needs the developer.
**TC-05 other-user report:** ids 1–8 were created by user id 16 (not U1). Use id 3 (private, IsPublic False, 3 links) and id 1 (IsPublic True, 8 links; BR2 must refuse it too).
| BL | Result | Evidence |
|---|---|---|
| BL-1 | Today's Download gives a PDF (`BenchmarkImpactReport.PDF`, 3.7 s) with **no report name and no benchmark rows**, only the headings (confirms the missing `=` in the URL). One earlier attempt timed out in `PDFDownload` (connection timed out, no file): the PDF service is flaky, keep the timeout at 75 s or more in TC-00 | `evidence/before-BL-1-download-A.pdf`, `BL-1-download-A.txt`, `BL-1-download-attempt.log`, `visual/before-BL-1-download-A.png`, `visual/before-BL-1-view-report-A.png` (View Report popup shows the 3 benchmarks) |
| BL-2 | New Report popup has name field, Save, Cancel, and the `Publlic Report` switch (`#b4-Switch1`, count 1) with the helper text | `visual/before-BL-2-new-report-popup.png` |
| BL-3 | **Anonymous gets the full PDF of report A** (name, 3 benchmarks, values) from `ReportAsset?BenchmarkTemplateId=9`: the page is blank because `ScreenToPDF` immediately downloads `/UltimatePDF/rest/pdf/...` (200, application/pdf, 198 KB). IDOR confirmed. TC-02 must therefore capture the download/redirect, not only the page text | `evidence/before-BL-3-anonymous-A.pdf`, `BL-3-anonymous-A.txt`, `visual/before-BL-3-anonymous-ReportAsset-A.png` (blank) |
| BL-4 | Published CVP_Benchmarks v240: `oml check` 19 findings, `anonymous-screen-server` (high) on `Assets/ReportAsset` (GetBenchmarkTemplateById); 3 other high findings are `server-call-in-client-event` (not in scope) | `evidence/BL-4-oml-check.json` |
| BL-5 | `BenchmarkTemplate.IsPublic`: excluding the QA reports (ids 1–8) False = 6, True = 2 (ids 1, 2); with QA data now False = 10, True = 2. TC-13 compares ids 1–8 only. `TransformationBenchmark` has 201 rows, below the planned 1000 cap | `evidence/BL-5-ispublic-counts.csv`, `BL-5-transformationbenchmark-count.csv`, `evidence/private/bl5-templates*.csv` (SQL Sandbox module CVP_Benchmark_CS = ModuleId 170) |
| BL-6 | View Report popup of E (63 links) shows **50 rows** (150 percentage values): the cut at 50 is confirmed today | `evidence/BL-6-view-report-E.txt`, `visual/before-BL-6-view-report-E.png` |

## 2. Traceability Matrix
| Spec item | Scenario | TC |
|---|---|---|
| R1 | Logged-in user gets the report | TC-01 |
| R1 / BR1, BR4 | Anonymous refused (page) | TC-02 |
| R1 / BR1, BR4 (K3) | Anonymous refused (data of screen and block) | TC-03 |
| R1 / BR3 | Unknown id | TC-04 |
| R1 / BR2 | Another user's report | TC-05 |
| R1 | More than 50 benchmarks (K2) | TC-06 |
| R1 / BR4 (K1) | PDF rendered under my session | TC-00 |
| R2 | Selected report downloaded | TC-07 |
| R2 | Right report among several | TC-08 |
| R2 / BR3 | Report with no benchmarks | TC-09 |
| R2 | No report selected | TC-10 |
| R3 | No switch on popup | TC-11 |
| R3 | New report still saves | TC-12 |
| R3 | Existing data untouched | TC-13 |
| Spec §8 | `anonymous-screen-server` gone | TC-14 |
| A4 | Unknown id through Download (report deleted meanwhile) | TC-15 |

## 3. Test Cases
All `core`. Priority H/M.
| TC-ID | Title | Type | Pri | Preconditions / data | Steps | Expected | Tool |
|---|---|---|---|---|---|---|---|
| TC-00 | K1 spike: PDF renders under the user session | functional/security | H | Report A, U1 logged in, slice published | Select A, click Download Report, save the file, extract its text | File `BenchmarkImpactReport.PDF` contains A's name and its 3 benchmarks; not a login page, not an error. If it fails: STOP, report K1 | Playwright + PDF text |
| TC-01 | Logged-in user opens ReportAsset | functional | H | A, U1 | Open `ReportAsset?BenchmarkTemplateId=<A>` | A's name on cover; 3 benchmarks with Conservative, Likely, Optimistic | Playwright |
| TC-02 | Anonymous direct URL, existing and unknown id | negative/security | H | Fresh context, no session; ids A and 999999 | Open the URL for each id | Redirect to the login page; no report name or values in the response/page text | Playwright |
| TC-03 | Anonymous call to screen and block data | security | H | No session; ids A | Replay the screen/block data requests (screen data action endpoints for `GetBenchmarkTemplateById` and `AnalysisTransformationsPDF`, captured from a logged-in run in the network log) without cookies | 401/403/redirect to login; no benchmark data in any response | Playwright (network capture) |
| TC-04 | Unknown id, logged in | negative | H | U1, id 999999 | Open `ReportAsset?BenchmarkTemplateId=999999` | Message "This report is not available. It may have been removed, or the link is not valid. Go back to the Dashboard and select a report." (text to be confirmed by Marco); no empty cover, no table | Playwright |
| TC-05 | Another user's report | role | H | A report created by another user (see Users); developer logged in | Open `ReportAsset?BenchmarkTemplateId=<that id>` | Same message as an unknown id; no name or benchmark of that report in the page or the response (NEGATIVE, v0.3) | Playwright |
| TC-06 | Report with 60 benchmarks | boundary | H | E (60), U1 | Download E; extract text | PDF has all 60 benchmark rows (count 60, not 50), page breaks do not drop or overlap rows | Playwright + PDF text; manual look (see 4b) |
| TC-07 | Download selected report | functional | H | A, U1 | Select A, Download Report | PDF with A's name and its 3 benchmarks | Playwright + PDF text |
| TC-08 | Right report among several | negative | H | A and B, B selected | Select B, Download; then select A, Download | First PDF has B only (2 benchmarks, B name); second has A only; never empty | Playwright + PDF text |
| TC-09 | Report with 0 benchmarks | boundary/regression | H | C | Select C, Download | PDF shows C's name on the cover, no benchmark rows, no unknown-report message | Playwright + PDF text |
| TC-10 | No report selected | negative | M | U1, nothing selected | Open Dashboard | View Report and Download Report disabled | Playwright |
| TC-11 | No switch on popup | functional | H | U1 | Open Create Report | Name field, Save, Cancel visible; no "Publlic Report" switch, no "Other users will be able to view this report" text | Playwright (`count` = 0 + screenshot) |
| TC-12 | New report saves, IsPublic = False | functional/negative | H | U1 | Create `QA-BENBK-I-2-D`, Save | "Report created"; D selected; SQL Sandbox: `IsPublic = 0` for D | Playwright + SQL Sandbox |
| TC-13 | Existing data untouched | regression | M | BL-5 sample | After publish, rerun the BL-5 query | Same counts per `IsPublic` value; attribute still exists | SQL Sandbox |
| TC-14 | Static security check | security | H | Published module pulled | `oml studio pull CVP_Benchmarks --version published`, then `oml check` | No `anonymous-screen-server` on `ReportAsset`; `ReportAsset` roles = Registered only; no new errors | oml check |
| TC-15 | Unknown id through Download | negative | M | Report deleted/renamed id after selection (simulate by opening the Download URL with a bad id) | Call the same URL the Download builds with a bad id | PDF/page shows the R1 message, not an empty PDF (A4) | Playwright |

Regression of the touched module (CVP_Benchmarks): no earlier scenarios exist in `regression.md` for this project (to confirm); after the run, add TC-01, 02, 07, 09, 11 to the index.

## 4. Automation
- `visual-scenario.json` in the feature folder, one login, batched: (1) TC-00, 07, 08, 09, 06 (Dashboard downloads, U1); (2) TC-01, 04, 11, 12, 10 (U1); (3) TC-05 (same login); (4) TC-02, 03, 15 (anonymous context). Parallel only between runs 1 and 4 if they use different reports (A/B/C/E are read-only, D is created only in run 2).
- PDF checks: download with `download.js`, extract text and assert name and row count.
- SQL Sandbox queries (read only): `IsPublic` counts (BL-5/TC-13), `IsPublic` of D (TC-12), number of benchmarks per test report (data setup check).
- Console errors: new ones count as defects.
- BDD `_Tests` modules: not applicable.

## 4b. Manual test script (developer)
1. Open the PDF downloaded for the 60-benchmark report E: all rows readable, page breaks clean, header/cover correct, no row cut at page edges, logo and fonts present.
2. Open the PDF of A next to the on-screen report: same values and order, same look as before the change.
3. Read the unknown-report message: wording OK for users (Marco to confirm text).
4. Open the Dashboard and the New Report popup: layout after the switch removal has no gap or misaligned buttons (desktop, tablet, phone widths).
5. Log out, paste a report URL into the browser: you reach the login page, and after login you are not stuck in a loop.
6. Download time with 60 benchmarks is acceptable (no timeout).

## 4c. Regression
| Module (touch list) | Scenarios re-run | Result |
|---|---|---|
| CVP_Benchmarks (ReportAsset, BenchmarkReportBlock, AnalysisTransformationsPDF) | TC-01, 07, 09, 11 plus the Dashboard report list (own reports only, A2) | to run |

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
none new

## 5. Verification Results (K1 spike, CVP_Benchmarks v241 published in Dev 2026-12-22; only role change + URL fix)
| Check | Status | Evidence |
|---|---|---|
| TC-00 / K1, report A (id 9), owner logged in | **FAIL** | Download returns a PDF (140 KB, 6 s, no timeout, no console error) whose text is the **login page** ("Customer Value Platform / Username / Password"), not the report. `evidence/after-TC00-download-A.pdf`, `.txt`, `visual/after-TC00-download-A.png` |
| TC-00 / K1, report B (id 10) | **FAIL** | Same: login page. `evidence/after-TC00-download-B.pdf`, `.txt`, `visual/after-TC00-download-B.png` |
| TC-02 (partial), anonymous `ReportAsset?BenchmarkTemplateId=9` | PASS | Redirected to `/CVP/Login`, 0 downloads, no report text. `evidence/after-TC02-anonymous-A.txt`, `visual/after-TC02-anonymous-ReportAsset-A.png` |
Cause (K1): `PDFDownload` renders server-side without the user's session; with Anonymous removed it gets the login page. Per spec §9: stop, revert the role change, re-spec with the UltimatePDF browser-side fallback. Scripts: `qa/dl.js`, `qa/anon-after.js`.

### K1b check (task 1.1b), Dev, CVP_Benchmarks v241 as published, owner (U1) logged in, 2026-12-22 (script `qa/k1b.js`, one session, same tab)
| Check | Status | Evidence |
|---|---|---|
| K1b-1 `ReportAsset?BenchmarkTemplateId=9` (A) | **PASS** | Auto-download `BenchmarkImpactReport.PDF` (198 KB, 5.8 s). Text has `QA-BENBK-I-2-A` and its 3 rows (70/80/90, 30/35/40, 4/9/12.5). Not the login page. `evidence/after-K1b-A.pdf`, `.txt` |
| K1b-2 id 10 (B) | **PASS** | `BenchmarkImpactReport.PDF` (135 KB), `QA-BENBK-I-2-B` and its 2 rows (2/4/12, 1/2/3). `evidence/after-K1b-B.pdf`, `.txt` |
| K1b-2 id 11 (C, 0 links) | **PASS** | `BenchmarkImpactReport.PDF` (80 KB), `QA-BENBK-I-2-C`, headings only, no rows. `evidence/after-K1b-C.pdf`, `.txt` |
| K1b-3 where the browser ends up | Observed | The tab stays on `.../CVP_Benchmarks/ReportAsset?BenchmarkTemplateId=<id>`, blank page, empty title, no console errors (`visual/after-K1b-*-page.png`). The download does not replace the document. `page.goBack()` returned to `/CVP_Benchmarks/Dashboard`. So the page can be left, but the Dashboard is not restored by itself: the mechanism must navigate back (for example `ReportAsset` redirecting/closing, or `history.back`) |
| K1b-4 network | Observed | `ScreenToPDF` makes one browser request `GET /UltimatePDF/rest/pdf/CVP_Benchmarks/ReportAsset?$inline=false&$filename=BenchmarkImpactReport.PDF&BenchmarkTemplateId=<id>` -> 200 `application/pdf`. It carries the session cookies (`Users`, `Users.sid`, `nr1Users`, `nr2Users`, `ASP.NET_SessionId`...). A second logged line for the same URL showed no Cookie header (probably the download-navigation event, not a separate request; not verified). The PDF content proves the renderer ran under the owner's identity (report data present, no login page). `evidence/after-K1b-{A,B,C}-network.txt`, `evidence/after-K1b-summary.txt` |
Not covered by this check: the owner-filter variant (spec K1b second part: owner still gets the report after the owner filter), which needs the model change; run it after the slice is published.


## 5. S1 results — CVP_Benchmarks v242 (2026-12-22, Dev, owner U1; one login/session per script, core cases)
Scripts `qa/s1-main.js`, `s1-sec.js`, `s1-anon.js`, `s1-replay.js`, `s1-e.js`, `s1-d.js`, `s1-frame5.js`. Logs/PDFs in `evidence/after-S1-*`, screenshots `visual/after-S1-*`, `after-TC10/11/12-*`. PDF text read with `pdftotext -layout`. Browser: Playwright Chromium headless (see Limits).
| AC / TC | Status | Evidence |
|---|---|---|
| TC-00 / task 1.5 owner downloads A (id 9) via Dashboard Download | **PASS** | `BenchmarkImpactReport.PDF` 198 KB in 6 s: name `QA-BENBK-I-2-A`, 3 rows (70/80/90, 30/35/40, 4/9/12.5), not login page, not the message. `after-S1-download-A.pdf/.txt`, `after-S1-main-log.txt` |
| TC-00 / TC-07 / TC-08 B (id 10), then A again | **PASS** | B: 135 KB, name B, its 2 rows only (2/4/12, 1/2/3). A again: identical to the first A (198139 B). `after-S1-download-B.*`, `after-S1-download-A.*` |
| R2 user stays on Dashboard, selection kept, no pop-up | **PASS** | URL still `/CVP_Benchmarks/Dashboard`, dropdown still the report, 0 extra windows, 0 console errors. `visual/after-S1-download-{A,B,C}-dashboard.png` |
| K1b second check (owner filter): owner gets report, not the message | **PASS** | Direct `ReportAsset?BenchmarkTemplateId=9` as owner: full A PDF, no message. `after-S1-own-A.pdf/.txt`, `after-S1-sec-log.txt` |
| TC-05 not-mine ids (3 private, 1 public by user 16) | **PASS** | PDF 11 KB with only the R1 text ("This report is not available..."), no name/values. `after-S1-notmine-3.*`, `after-S1-notmine-public-1.*` |
| TC-04 / TC-15 unknown id 999999 | **PASS** | Same R1-only PDF (Q4 fallback: message lives in a PDF, not on screen). `after-S1-unknown.*` |
| TC-02 anonymous direct URL | **PASS** | Redirect to `/CVP/Login`, 0 downloads, no report text. `after-S1-anon-log.txt`, `visual/after-S1-anonymous-ReportAsset.png` |
| TC-03 anonymous replay `/UltimatePDF/rest/pdf/...BenchmarkTemplateId=9` and `=3` | **PASS** | 200 but 140 KB = login-page PDF (`Username/Password`), no data. `after-S1-anon-pdfreplay-{9,3}.bin`, log |
| TC-03 anonymous replay of block data endpoints (Dashboard `BenchmarkReportBlock/ScreenDataSet*`, same body/headers, no cookies) | **PASS (partial)** | GetBenchmarkTemplates, GetCapabilities, GetDataBenchmarks, GetEngagementChannels -> 403 Invalid Login; GetPerformanceMetrics -> 200 with empty data + exception. Owner with cookies gets data (control). `after-S1-anon-replay-log.txt`. The ReportAsset screen aggregate and the `AnalysisTransformationsPDF` block endpoint were NOT replayed with a valid body: only the server-side renderer calls them (the browser never does), so no valid request could be captured; a synthetic body gave 200 and no data (inconclusive). Covered by role Registered plus owner filter |
| TC-09 report C (0 benchmarks) | **PASS** | PDF 80 KB, name C, headings only, no rows, no R1 message. `after-S1-download-C.txt` |
| TC-06 report E (63 link rows, > 50) | **PASS** | 1.7 MB PDF in 12 s, 10 pages, 63 benchmark rows (188 percent tokens + one `100.00%` wrapped over a line end = 189 = 63 x 3), name present. The View Report popup now also shows 63 rows (was 50, BL-6). `after-S1-download-E.pdf/.txt` |
| Cap 1000 vs data | **PASS** | `TransformationBenchmark` = 201 rows (SQL Sandbox), largest report 63 links: both far below 1000. `evidence/BL-5-transformationbenchmark-count.csv` (201 before and after) |
| TC-11 popup without switch | **PASS** | `#b4-Switch1` 0, "Publlic" 0, helper text 0; name field, Save, Cancel present. `visual/after-TC11-new-report-popup.png` vs `before-BL-2-new-report-popup.png` |
| TC-12 new report | **PASS** | "Report created", D selected; SQL Sandbox: D (id 13) `IsPublic = False`. `visual/after-TC12-report-created.png`, `evidence/S1-templates-after.csv` |
| TC-13 existing data | **PASS** | ids 1-8 unchanged vs BL-5: True = 1, 2; False = 6 others; same link counts. `evidence/S1-templates-after.csv` |
| TC-10 no report selected | **PASS** | Selection `-1`, View Report disabled (so Download, inside the popup, unreachable). `visual/after-TC10-no-selection.png` |
| Cover vs baseline BL-3 and PDF not blank | **PASS (text/page layout); margin look = manual** | Same text, same leading indent of the title, same page count (2 form feeds) for A as the v240 anonymous PDF; no blank PDF in any of 14 downloads. No PDF-to-image tool on the machine: the `marginLeft=Adaptive` pixel check (review finding 4) is left to the manual script |
| Repeated Download clicks (3 in 1 s) | **PASS with note (DEF-01 MINOR)** | 3 clicks -> 3 independent downloads, 3 more hidden iframes, Dashboard unchanged, no error. Each click is one more render: no guard. `after-S1-main-log.txt` |
| Hidden iframe removed after 5 min | **PASS** | 1 iframe right after the download, 0 after 320 s. `evidence/after-S1-iframe-cleanup.txt` |
| TC-14 static `oml check` | **PASS** (run 2026-12-22 on published v242 pulled with `oml studio pull --version published`, oml 2.10.0) | 18 findings (v240: 19): Security 0, no `anonymous-screen-server`; 3 high are `server-call-in-client-event` (pre-existing, KB §7), 14 `missing-description`, 1 `unused-action` (pre-existing `CreateBenchmarkReport`, KB §7). `evidence/after-TC14-oml-check-v242.json` |
Console errors: none new in any run.

## 6. Defects
| ID | Sev | Element | Description |
|---|---|---|---|
| DEF-01 | MINOR | `BenchmarkReportBlock/OpenReportDownload` | No guard against repeated clicks: each click adds an iframe and starts a render (same as review finding 2). Accepted risk or small guard. |
| DEF-02 | INFO | `ScreenDataSetGetPerformanceMetrics` (pre-existing, outside S1) | Without cookies it answers 200 with an exception body instead of 403 and no data; no data leaked. |
No BLOCKER or MAJOR.

## 7. Exit assessment (S1)
Ready for the developer's manual checks: every core AC (R1, R2, R3) passes in Dev v242 with evidence. Open: TC-14 (static, needs Studio), browser-default download prompt (Chrome/Edge headed, manual), margin look. Spec 01 still needs the Q4 PO acknowledgement (message arrives inside a PDF).
Test data left in Dev (no delete UI; the developer removes it): BenchmarkTemplate ids 9, 10, 11, 12, 13 (`QA-BENBK-I-2-A/B/C/E/D`) and their links (3+2+0+63+0), all owner U1 (id 30).

## 4b-S1. Manual test script (developer, S1)
1. Chrome and Edge with default settings, Dashboard: select report A, View Report, Download Report. The file `BenchmarkImpactReport.PDF` must arrive with no prompt or blocked-download bar; you stay on the Dashboard with A selected. (Automation used headless Chromium, which auto-accepts downloads.)
2. Open the PDF for E (63 rows): rows readable, page breaks clean, logo/fonts present, cover margin and title position same as an old PDF (review finding 4).
3. Click Download twice quickly: two files, nothing breaks (DEF-01).
4. Open a not-mine report URL (id 3): the PDF holds only the "not available" text; wording OK for users (Marco).
5. Log out, paste `.../CVP_Benchmarks/ReportAsset?BenchmarkTemplateId=9`: you reach the login page, no loop after login.
6. New Report popup at desktop, tablet and phone widths: no gap or misaligned buttons after the switch removal.
