# CVP Service PDF

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 2 modules found (`PDFGenerationService`, `UltimatePDF`); the Espace **`UltimatePDF_Service` is missing from the folder** (see section 8). Data model: [../01-data-model/UltimatePDF.md](../01-data-model/UltimatePDF.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Shared PDF engine of the CVP family: one Service Action `PDFDownload(URL)` renders any URL (normally an "Asset" screen of the calling app) into a PDF with the Forge component Ultimate PDF; 17 apps use it for their reports.

## 1. Purpose
All CVP calculators produce a PDF report by loading a print-styled "Asset" screen in a headless browser and capturing it. This app is the shared wrapper: `PDFGenerationService` (company code) hides the Forge `UltimatePDF` behind one Service Action, and `UltimatePDF` supplies the print layout blocks (`PrintLayout`, `PageBreak`, headers, page numbers) that every Asset screen uses.

## 2. Modules
| Module | Type | Layer | Owns |
|---|---|---|---|
| PDFGenerationService | Service | Foundation | 1 public Service Action `PDFDownload` |
| UltimatePDF | Reactive/CrossDevice (Forge: Ultimate PDF) | Foundation | 23 server actions (7 public), 14 client actions, 11 blocks, 3 static entities, 6 exceptions, REST `/rest/pdf`, 9 site properties |
| UltimatePDF_Service | Service (Forge, **not in the folder**) | Foundation | `PrintPDF_Service`, `ScreenshotPNG_Service`, `SetupLocalBrowser_Service` (headless browser runtime); known only through the references of `UltimatePDF` |

## 3. Business concepts
None (technical). Print vocabulary: paper size, margin size, print layout, page break, section break.

## 4. Roles and authorisation
No roles in either module. The REST service `/rest/pdf/{Module}/{Screen}` of `UltimatePDF` is the endpoint the headless browser calls (Forge design). `PDFDownload` has no caller check.

## 5. How it works
- `PDFDownload(URL: Text) -> PDF: Binary Data`: calls `UltimatePDF.PrintToPDF(URL)` and returns the binary. Nothing else (no logging, no timeout setting, no size limit, no validation of URL).
- `UltimatePDF` public API: `PrintToPDF`, `PrintToPDF_Advanced(URL, PaperSize, MarginSize, ...)`, `ScreenshotToPNG`, `UseBrowser(BrowserId, Revision)`, `GetManagementSettings` / `SetManagementSettings`, `CustomPaperSize`, `CustomMarginSize`; client side `OnApplicationReady_UltimatePDF`, `ScreenToPDF_OnInitialize`, `ScreenToPDF_GetURL`, `IsReadyForCapture`, `WaitUntilReadyBeforeCapturing`; blocks `PrintLayout`, `ScreenToPDF`, `PageBreak`, `SectionBreak`, `PageNumber`, `PageCount`, `AvoidPageBreak`, `RepeatHeading`, `HideOnPrint`, `ShowOnPrint`, `CoverPageLayout`.
- Typical flow in a consumer (seen in the Fair Use apps): screen `AssetProducer(Key)` -> `PDFGenerationService.PDFDownload(GetOwnerURLPath() + "<Asset screen>?Key=" + Key)` -> the Asset screen (roles Anonymous + Registered) loads the session by Key and renders with `UltimatePDF.PrintLayout` -> PDF downloaded. See [fair-use-bill-projection.md](fair-use-bill-projection.md).

### Site Properties of UltimatePDF (no secrets)
| Name | Type | Default | Purpose |
|---|---|---|---|
| DefaultBrowserProduct | Text | "chrome" | Browser used for printing |
| DefaultChromiumRevision / DefaultFirefoxRevision | Text | empty | Pinned browser revision |
| LocalServerHostnames | Text | empty | Hostnames to recognise the local server (session reuse) |
| LocalServerUsesHttp | Boolean | | Use http instead of https toward the local server |
| PreventAutomaticDownloads | Boolean | | Block auto-download of browser binaries |
| TemporaryFolder | Text | empty (system temp) | Browser binaries / temp files |

### Dependency table (producer / consumer)
| Direction | Module | What |
|---|---|---|
| Consumes | UltimatePDF_Service (missing), UltimatePDF_Utils (Forge), Text | headless browser service actions, helpers |
| PDFGenerationService consumes | UltimatePDF | `PrintToPDF` |
| PDFGenerationService consumed by (17 modules) | AIResourceAssessment, EmissionsEvaluator ([cloud-evolution-emissions.md](cloud-evolution-emissions.md)), ConnectedInsights, CVP_Benchmarks, CXEvolutionTCO, FairUseAllocations, FairUseBillProjection ([fair-use-allocations.md](fair-use-allocations.md)), ApplicationTemplate, BeyondCX, WebLeadGenerationCapabilityUseCase, CloudCXTCO, ai_value_calculator, PureBridgeTCO, TCOBenchmarkCostComparison, TCOBenchmarkCostProjection, ValueOfBeyondCX, UseCaseValueProposition | `PDFDownload` |
| UltimatePDF consumed by (22 modules) | the same apps plus CVP_Backoffice, CVP_Backoffice_ValueFramework_CW, OpportunityWire | print blocks, `OnApplicationReady_UltimatePDF`, `ScreenToPDF*` |

## 6. Data owned
Static entities `BrowserProduct`, `PaperSize`, `MarginSize` (Forge). No server entities.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| MAJOR (security, §6) | PDFDownload | URL is passed to a server-side headless browser with no allow-list: any consuming module (or a bug passing user input) can make the server open arbitrary internal/external URLs (SSRF surface). The Forge component reuses the user session only for local-server URLs, which limits but does not remove the risk. | In `PDFDownload` accept only URLs whose host equals `GetOwnerURLPath()` of the caller or a configured whitelist; log caller and URL. |
| MAJOR | Asset screens (callers) | The Asset screens that the browser opens are `Anonymous`-reachable and keyed only by a session `Key` (bearer secret). | Keep keys random and long; see per-app notes. |
| MINOR | PDFDownload | No error handling, no timeout configuration and no size limit; long pages hold a web server thread (Forge default timeouts). | Wrap with exception handling; set `OverrideServiceActionTimeout`. |
| MINOR | UltimatePDF | Forge component copied into the factory and referenced by 22 modules; version `11.55.84` (Aug 2026). The related `UltimatePDF_Service` module is not in this folder, so updates cannot be verified. | Track Forge version; confirm service module is deployed. |
| INFO | naming | `PDFGenerationService` lacks the `CVP_` prefix and uses a `Service` suffix not in the baseline (TC-MOD-01). | Document. |

## 8. Open questions
1. `UltimatePDF_Service` (the headless-browser Service module) is **not present** in `oml-data/dev-modules`: is it only in Dev Service Center, or provided by the platform/Forge install? Needed to review its timeouts and browser pinning.
2. Which Chromium revision is pinned in each environment (the site property is empty here)?
3. Is automatic browser download allowed in PROD (`PreventAutomaticDownloads`)?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| PDF | Report = `AssetProducer(Key)` screen that calls `PDFDownload` on the `<X>Asset` screen with `?Key=`, and the Asset screen calls `ScreenToPDF_OnInitialize` + `OnApplicationReady_UltimatePDF` | FairUseAllocations, FairUseBillProjection, EmissionsEvaluator | 3/3 by screen names; call chain read in 2 (FairUseAllocations, FairUseBillProjection) | New (extends TC-UI-03) |
| Foundation wrapper | Forge dependency hidden behind one Service Action of a company module | PDFGenerationService -> UltimatePDF | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Asset screen | Print-styled screen rendered by the headless browser to make a PDF | FairUseAllocations.AllocationAsset |
| AssetProducer | Screen that triggers `PDFDownload` for the matching Asset screen | FairUseAllocations.AssetProducer |
| Ultimate PDF | Forge component that prints a URL to PDF/PNG with a headless Chromium/Firefox | UltimatePDF |
