# BENBK-I-2 — Implementation Log (S1, task 1.1 K1 spike)

## Done
| Element | Module | Type | Change |
|---|---|---|---|
| `ReportAsset` | CVP_Benchmarks | Screen | Roles `Anonymous, Registered` -> `Registered` |
| `BenchmarkReportBlock/DownloadReport` call `PDFDownload` | CVP_Benchmarks | Screen action | URL -> `GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId=" + EncodeUrl(ActiveReportId)` (was missing `=` and `EncodeUrl`) |

Staged (not installed, not published): `C:\Users\presende\AppData\Local\Temp\claude\s\822210299588\scratchpad\CVP_Benchmarks.S1-1.staged.oml`
Source: CVP_Benchmarks published v240 (re-checked with `--refresh`). Spec: `...\scratchpad\spec.json`.

Tooling: oml 2.10.0 (`C:\Users\presende\tools\oml-2.10.0\app\bin\oml.exe`, called by full path) was used because oml 2.6.0 failed its self-test on Service Studio 11.55.102.15 and refused `apply`. The pin is unchanged (separate PR).
Commands: `oml studio pull`, `oml spec check` (ok), `oml apply`, `oml review`, `oml check --diff`.

## Deviations from design
None.

## TrueChange status
`apply`: saved true, newErrors 0, newWarnings 0, problems 0. `oml review`: 2 changes, 0 new findings, 1 risk (rule 7, `ReportAsset` lost Anonymous: intended). `oml check --diff`: `anonymous-screen-server` fixed 1, introduced 0.

## Manual steps remaining
`os-reviewer`, then `oml install`, merge and publish by the developer, then the K1 test (owner downloads own report; Pass = cover name + benchmark rows in the PDF; Fail = login page/blank/error: stop and re-spec).

## Deployment notes
Dev only; CVP_Benchmarks only.

## Notes for QA
K1 pass/fail per spec §9. Baseline PDF of an own report with >=3 benchmarks must be captured before publish. Check Service Center General/Error logs on failure.

## Observed conventions
none new

---

# BENBK-I-2 — Implementation Log (S1, tasks 1.2, 1.3, 1.3b, 1.4, 1.6, staged apply 2)

## Done
| Element | Module | Type | Change |
|---|---|---|---|
| `ReportAsset/GetBenchmarkTemplateById` | CVP_Benchmarks | Screen aggregate | Filter `CreatedBy = GetUserId()` added; max 50 -> 1 (task 1.2) |
| `AnalysisTransformationsPDF/GetBenchmarkTemplates` | CVP_Benchmarks | Block aggregate | Inner join `BenchmarkTemplate` + filter `BenchmarkTemplate.CreatedBy = GetUserId()`; max 50 -> 1000 (task 1.3, K2, K3) |
| `BenchmarkReportBlock/OpenReportDownload` | CVP_Benchmarks | Screen action (new) | Message (kept, Q6), then JavaScript node `OpenReportInFrame`: hidden iframe on `GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId=" + EncodeUrl(ActiveReportId)`, removed after 5 min (task 1.3b) |
| `BenchmarkReportBlock/Download2` | CVP_Benchmarks | Button | OnClick `DownloadReport` -> `OpenReportDownload` |
| `ReportAsset` MainContent | CVP_Benchmarks | Screen | If `IsReportFound` (`not GetBenchmarkTemplateById.List.Empty`): `page9` + cover, PageBreak, block; else (only when `IsDataFetched`) container `ReportNotAvailable` with the R1 text (task 1.4). Inline styles (44px title, 30px subtitle, 600px cover) -> classes `rpt-cover`, `rpt-cover-title`, `rpt-cover-subtitle`, `rpt-not-available` in the screen style sheet |
| `BenchmarkReportBlock/ReportPopup` | CVP_Benchmarks | Popup | "Publlic Report" container (label, `Switch1`, helper text) deleted; remaining field container: inline `margin-bottom: 10px` -> class `report-popup-field` (task 1.6) |
| `BenchmarkReportBlock/SaveReport` | CVP_Benchmarks | Screen action | New local `NewReport` + assign `PrepareReport` (Id, Name, CreatedBy, CreatedOn, `IsPublic = False`); call takes `NewReport` (oml refuses record literals in `setArgs`/`rewrite`) |
| `BenchmarkReportBlock` local `IsPublic` | CVP_Benchmarks | Local | Deleted (no other use) |

Staged (not installed, not published): `C:\Users\presende\AppData\Local\Temp\claude\s\828584033018\scratchpad\CVP_Benchmarks.S1-2.staged.oml`
Source: CVP_Benchmarks published v241 (pulled this session, `oml studio versions`: v241 still the published one). Specs: `...\scratchpad\spec-S1-2-A.json` (this stage) and `...\scratchpad\specB.json` (A + delete of old `DownloadReport` + `removeUnusedDependencies`, needs `--user-approved`). Tooling: oml 2.10.0 by full path (as in the log above).
`ReportAsset` keeps role `Registered` only (Anonymous was removed in v241).

## Mechanism chosen for Download (task 1.3b; spec K4, Q5, Q6)
Hidden iframe on the Dashboard, built by a JavaScript node. Reason: UltimatePDF `ScreenToPDF_OnInitialize` (read in UltimatePDF v11) does `window.location = /CVP_Benchmarks/rest/pdf/...`; the response is an attachment, so the page that did the navigation stays. In a hidden same-origin iframe that is the iframe, so the Dashboard (and its `ActiveReportId` local, a block local lost by any reload) is untouched: no pop-up (K4), user stays on the Dashboard with the selection (Q5). The spec text "same tab" would need a reload or history.back and loses the selection. The "being produced" message is kept (Q6). Not chosen: new tab (pop-up blocking after an async step), same tab (blank `ReportAsset` tab, state lost). Same-origin, so X-Frame-Options SAMEORIGIN / `frame-ancestors 'self'` do not block it.
**Not verifiable offline:** that the download starts from inside the iframe in Chrome/Edge without a prompt, and that UltimatePDF's renderer sees the user's session when the page is requested from the frame (K1b passed for a top-level tab, same cookies). First QA check after publish; fallback if it fails: same tab plus `history.back` after the download (needs the selection kept, e.g. client variable: a design change, back to the developer).

## Q4 (skip the PDF trigger when there is no owner row)
Verified in UltimatePDF v11: in the browser `ScreenToPDF_OnInitialize` runs in `OnInitialize`, before any aggregate has data, and its non-renderer branch navigates to the PDF URL and never resolves; the screen is rendered only by the UltimatePDF renderer (user agent `UltimatePDF/`). The trigger cannot wait for the data (the block raises `OnInitializeMissing` if it is not called there, and a server call in `OnInitialize` is against os-standards). So the **accepted fallback applies**: for an unknown or not-mine id a downloaded PDF holds only the R1 message (no name, no data, no empty cover). Via the Dashboard Download this cannot happen unless the report was deleted meanwhile (no delete UI exists). Needs PO acknowledgement (spec A4 fallback, v0.3 behaviour).

## Deviations from design
None against the approved spec text. Open for the developer (not a spec divergence, a tooling limit):
1. **Old action `DownloadReport` and the `PDFGenerationService` reference (K5) are still in this staged file.** oml cannot delete the terminal Download node (no `next` connector) and the call, so the action stays, now unused (TrueChange warning `UnusedAction`). Removing it needs the developer's yes to delete an existing element: run `oml apply <src> specB.json <new.staged.oml> --user-approved`. That also runs `removeUnusedDependencies`, which cannot target one reference and also removes other unused references (modules `CVP_ValueProposition_CS`, `CVP_Salesforce_CS`; six elements of `CVP_System_CS`): out of the touch list, so decide: accept it, or in Service Studio delete `DownloadReport` and use Manage Dependencies to untick `PDFGenerationService` only. Gap for `docs/oml-command-matrix.md`: delete terminal Download node; remove one named reference.
2. Record literal workaround in `SaveReport` (local `NewReport`), see Done.

## TrueChange status
`oml apply`: saved true, newErrors 0, newWarnings 1 (`UnusedAction` `DownloadReport`, see Deviations 1), problems 0. `oml validate`: 0 errors, 7 warnings (same 7 as the v241 source). `oml review`: 3 changed, 0 risks, 1 new finding. `oml check --diff`: introduced 1 (`unused-action`, low), fixed 0; `anonymous-screen-server` not introduced (it was fixed in v241).

## Manual steps remaining
- Decision on Deviations 1 (approved delete via `specB.json`, or Studio).
- `os-reviewer`, then `oml install` (Delivery Lead), merge and publish by the developer.
- Task 1.5 (K1b second check) and the iframe check after publish. Tasks 1.7, 1.8 open.
- Max 1000 cap: developer confirms in SQL Sandbox that the `TransformationBenchmark` count is below 1000 (not checked).

## Deployment notes
Dev only, CVP_Benchmarks only. No data change, no entity change.

## Notes for QA
Deploy marker: string `OpenReportInFrame` (and `rpt-not-available`) in the new compiled `scripts/CVP_Benchmarks.Dashboard.BenchmarkReportBlock.mvc.js` / `CVP_Benchmarks.ReportAsset.mvc.js`. Test: Download for report A/B selected (file arrives, Dashboard unchanged, selection kept, no pop-up prompt, Chrome and Edge defaults); popup without switch and new report `IsPublic = False`; unknown id and another user's id (identical: message in a PDF, per Q4 fallback); anonymous direct URL; report with 60+ benchmarks; report with 0 benchmarks (cover, no message); load of the cover with data still fetching (render timing is unchanged from before, but check the PDF is not blank). Hidden frame: check no leftover iframe after 5 min.

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Print-screen CSS classes `rpt-*` in the screen style sheet | CVP_Benchmarks → ReportAsset: rpt-width, rpt-header, rpt-headpage-logo | 3 existing + 4 new | New (weak, one screen) |

## K5 decision and staged apply 3 (2026-12-22)
Decision: the developer (Paulo) chose Option 1 on 2026-12-22: delete the old `DownloadReport` with `oml apply ... specB.json --user-approved`, accepting that `removeUnusedDependencies` also removes other unused references outside the touch list.
New staged (not installed, not published), replaces S1-2: `C:\Users\presende\AppData\Local\Temp\claude\s\828584033018\scratchpad\CVP_Benchmarks.S1-3.staged.oml` (source v241, spec `specB.json`).
Removed, exactly (`oml apply` `removedDependencies`, confirmed by `oml review` "References"):
- action `BenchmarkReportBlock/DownloadReport` (approved delete)
- reference `PDFGenerationService` (its only use was `PDFDownload`; K5 closed: `oml find` finds neither it nor `DownloadReport`)
- reference `CVP_Salesforce_CS` (was unused: Partner, Opportunity, Account, Competitor, Person)
- reference `CVP_ValueProposition_CS` (was unused: ExerciseStatus, ExerciseType, ExerciseSession, ExerciseActivityStatus, ProfileSalesforce)
- from `CVP_System_CS`: `OperationSize`, `SalesforceIndustry`, `SalesforceVertical`, `GetOperationSize`, `GetSalesforceIndustry`, `GetSalesforceVertical` (unused)
Nothing else removed: `oml review` shows 3 removed, 4 changed (3 UI elements and the references above), no other element lost. Checks: apply saved true, newErrors 0, newWarnings 0, problems 0; `oml validate` 0 errors, 6 warnings (7 at v241: the unused-action one is gone); `oml check --diff` introduced 0, fixed 0; `oml review` risks 1 (rule 3, the approved delete). The "Deviations" item 1 above is resolved by this stage; Observed conventions: none new.
Reviewer: the unused references were removed by the developer's decision, not by the spec; `os-reviewer` should not flag them as scope creep.

---

# BENBK-I-2 — Implementation Log (S1, task 1.8 KB update, 2026-12-22)

## Done
| File | Change |
|---|---|
| `knowledge-base/02-apps/cvp-app-benchmarks.md` | `ReportAsset` roles (Anonymous removed), owner filter on both aggregates, Download mechanism (hidden iframe, `OpenReportDownload`), `PDFGenerationService` and unused references removed (K5), public switch removed, §7 findings F1/F3/F5 and the unused-references row marked FIXED v242, write IDOR (`ToggleBenchmarkToReport`) kept open, §8 questions 2 and 3 answered, mermaid flow updated |
| `knowledge-base/05-open-questions.md` | Q22 partly answered (ReportAsset of CVP_Benchmarks only); new Q39 (PO: R1 message wording and message-inside-a-PDF fallback), Q40 (write IDOR follow-up) |

Not changed: `01-data-model/CVP_Benchmarks.md` and `CVP_Benchmark_CS.md` (no entity change; `IsPublic` kept), `03-integrations.md` (it does not mention `PDFDownload` for this app), `00-landscape.md` (the CVP Service PDF row says 17 apps use `PDFDownload`: now 16 *(inferred, not recounted)*). `knowledge-base/02-apps/cvp-service-pdf.md` not re-read.

---

## Test data cleanup (2026-12-22)
On the developer's order, SQL Sandbox (`CVP_Benchmark_CS`): `DELETE` of 68 links of templates 9-13, then of the 5 templates (`CreatedBy = 30`, `Name LIKE 'QA-BENBK-I-2-%'`). Each run was confirmed in the Sandbox's own two-step commit only after its row count matched the expected one (68, then 5). Afterwards `BenchmarkTemplate` holds ids 1-8, unchanged (`evidence/S1-templates-after-cleanup.csv`). `tools/browser/sqlrun.js` is SELECT-only: a guarded scratchpad copy was used for these two statements.
