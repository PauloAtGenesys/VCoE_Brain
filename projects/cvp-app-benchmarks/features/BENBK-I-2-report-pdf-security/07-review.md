# BENBK-I-2 — Code Review

## K1 spike staged (2026-12-22)
**Scope:** narrow pre-install review of `CVP_Benchmarks.S1-1.staged.oml` against v240 (`oml` 2.10.0). Owner filter (tasks 1.2-1.3) deliberately not included.
**Verdict:** APPROVED

| # | Severity | Area | Element | Finding | Fix |
|---|---|---|---|---|---|
| 1 | INFO | Security | `Assets/ReportAsset` | Roles `Anonymous, Registered` -> `Registered`. `oml check --diff`: `anonymous-screen-server` fixed 1, introduced 0. | none |
| 2 | INFO | Correctness | `BenchmarkReportBlock/DownloadReport` | `PDFDownload` URL now `GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId=" + EncodeUrl(ActiveReportId)`: `=` restored, value encoded, all Text expressions; `oml validate` 0 errors. | none |
| 3 | INFO | Security (known, by design) | `ReportAsset` | Until tasks 1.2-1.3 land, any logged-in user can open another user's report id (IDOR). Staged is a spike for Dev only: do not take this to a shared environment as the final slice. | Finish the owner filter before the slice is considered done. |

`oml review`: exactly 2 changes (1 block step argument, 1 screen roles), 0 new findings, 1 risk (rule 7: Anonymous removed, intended). No other screen, role, entity or security change; nothing weakened. K1 outcome (does `PDFGenerationService` render under the session?) is only provable after publish, per spec §9.

## Observed conventions
none new

---

## Review 2 — S1 staged `CVP_Benchmarks.S1-3.staged.oml` (2026-12-22, Opus, security slice)
**Scope:** whole slice S1 (tasks 1.2, 1.3, 1.3b, 1.4, 1.6 + K5 delete) against spec v0.4, 04-tasks, 06-implementation. Before = own pull of v241 published (`rev-v241.oml`, sha256 e22f2ed5…). oml 2.10.0.
**Verdict:** APPROVED WITH COMMENTS

### Summary
Both aggregates carry the owner filter with `GetUserId()` on the server, so anonymous and non-owner callers get no rows from either endpoint (K3 closed by the filter, not by the screen role). Download uses a same-origin hidden iframe with an encoded numeric id: no XSS path. The switch is gone, `IsPublic = False` via `NewReport`, and the K5 removals lose nothing that is used. No BLOCKER or MAJOR. Three MINOR findings, none blocking `oml install`.

Checks: `oml validate` 0 errors, 6 warnings (v241: 7, `unused-action` gone). `oml check --diff` introduced 0, fixed 0 (18 unchanged; `anonymous-screen-server` already fixed in v241). `oml review`: 3 removed, 4 changed, 1 risk (rule 3, approved delete of `DownloadReport`), 0 new findings. `oml find` in staged: `PDFDownload`, `PDFGenerationService`, `DownloadReport`, `Switch1`, local `IsPublic` all absent.

### Acceptance criteria
| AC | Status in the model |
|---|---|
| R1 anonymous refused | `ReportAsset` roles `Registered`; both aggregates filter `CreatedBy = GetUserId()` (null without session → 0 rows) |
| R1 unknown / another user's id | Same path for both (owner filter, max 1) → `ReportNotAvailable` text, exact R1 wording; per Q4 fallback it lands in a PDF (see #3) |
| R1 own report, >50 benchmarks | Block max 50 → 1000, `OnParametersChanged` refresh also 1000 |
| R1 PDF under my session (K1b) | No `PDFDownload` left; page opened in the browser. Runtime only (risks) |
| R2 selected / right report / 0 benchmarks | URL uses `ActiveReportId`; 0 benchmarks: template row exists → cover shown, not the message |
| R2 no report selected | `Download2` and View still `enabled = ActiveReportId <> NullIdentifier()` |
| R3 no switch / IsPublic False / data untouched | Container removed; `NewReport.IsPublic = False`; no entity change (attribute in `CVP_Benchmark_CS`) |

### Findings
| # | Severity | Area | Module / Element | Finding | Recommended fix |
|---|---|---|---|---|---|
| 1 | MINOR | UI (team rule) | `BenchmarkReportBlock/ViewReportPopup/Download2` | Touched (OnClick → `OpenReportDownload`) but keeps `inlineStyle="text-align: left;"`. Team rule: a touched widget's inline style moves into a class. Not a new inline style. | Move it to a class in the block sheet (e.g. `report-download-button`) in this slice or the F8 follow-up. |
| 2 | MINOR | Correctness / UX | `BenchmarkReportBlock/OpenReportDownload` | No guard against repeated clicks: each click appends a new iframe and starts another render/download (baseline §4, double submit). | Accept for now or ignore clicks while a frame exists (e.g. reuse one frame by id). |
| 3 | MINOR | Spec conformance | `ReportAsset` (unknown / not-mine id) | Q4 was closed "message on screen, no file", but the result is a PDF holding only the message (the §9 accepted fallback; 06-implementation shows `ScreenToPDF_OnInitialize` cannot wait for data). Allowed by the spec text, but the Q4 row and R1 Gherkin still read as the preferred outcome. | Add one changelog line to 01-spec.md (fallback applied, reason) and get the PO acknowledgement before DoD. |
| 4 | INFO | UI | `ReportAsset` `page9`, cover Expressions | Recreated inside `IsReportFound`, they lost `marginLeft=Adaptive`. Probably no visible effect. | QA: compare the cover against baseline BL-3. |
| 5 | INFO | Security (pre-existing, out of scope) | `BenchmarkReportBlock/ToggleBenchmarkToReport` | Writes links with the client-held `ActiveReportId` through `CVP_Benchmark_CS` wrappers. I did not check whether the Core wrappers verify ownership (*unverified*). If they do not, there is a write IDOR. | Follow-up card: owner check in `BenchmarkTemplateTrBenchmark_CreateOrUpdate` / `_Delete`. |
| 6 | INFO | Maintainability | `BenchmarkReportBlock`, `AnalysisTransformationsPDF` | Many inline styles left on untouched widgets (F8 partial, per spec §8). | F8 follow-up. |

Verified OK: the iframe JS sets `frame.src` from `GetOwnerURLPath()` + `EncodeUrl(ActiveReportId)` (an Identifier, numeric). It builds no HTML and uses no user text. The frame is same-origin, hidden, `aria-hidden`, has a title and is removed after 5 min. CSS: the new `rpt-*` classes come after `.app-section-title` in the same sheet, so the 44px title wins, and the brand colour uses a token. Accepted removals (developer decision, option 1, 2026-12-22): `PDFGenerationService`, `CVP_Salesforce_CS`, `CVP_ValueProposition_CS`, 6 `CVP_System_CS` elements. They were unused, as 0 validation errors confirm, so this is not scope creep.

### Risks for QA after publish (not verifiable offline)
- The download starts from the hidden iframe in Chrome and Edge with default settings, with no prompt, and the Dashboard selection is kept.
- The UltimatePDF renderer sees the user's session when the page is requested from the frame (K1b passed top-level only). Task 1.5: the owner gets the report, not the message.
- Blank PDF: the cover and block now render only after `GetBenchmarkTemplateById` has data (the If). If the renderer captures before the fetch ends, the PDF is empty (renderer readiness is UltimatePDF-internal, *unverified*).
- Max 1000: the `TransformationBenchmark` count has not been checked in SQL Sandbox yet.
- Replay the block data endpoint and the `/rest/pdf` request without cookies → 0 rows / login.

### Questions for the author
1. Fix #1 now (small) or leave it for F8?
2. PO acknowledgement of the Q4 fallback: who records it, and where?

## Observed conventions
| Area | Convention | Examples (module → element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI | Popup booleans `Is<X>Popup` + `Toggle<X>Popup` | BenchmarkReportBlock → IsReportPopup/ToggleReportPopup, IsViewReportPopup/ToggleViewReportPopup | 2 | Matches TC-UI-03/TC-UI-05 (already reported) |

none new
