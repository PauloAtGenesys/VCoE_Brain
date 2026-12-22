# CVP App Benchmarks

Source: Dev (gcsi-dev) `.oml` read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). 1 module (`CVP_Benchmarks`, Reactive, version 11.55.91, last modified 2026-10-12). Data model: [../01-data-model/CVP_Benchmarks.md](../01-data-model/CVP_Benchmarks.md). Core data: [cvp-core-benchmark.md](cvp-core-benchmark.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Re-verified 2026-12-22** against the published model (`CVP_Benchmarks` v240, `CVP_Benchmark_CS` v144, read with `oml studio pull --version published`, `oml check`, `oml describe`). Full review: [../../projects/cvp-app-benchmarks/features/AHA-TBD-benchmarks-review/07-review.md](../../projects/cvp-app-benchmarks/features/AHA-TBD-benchmarks-review/07-review.md). Everything in §7 below was confirmed except where marked; nothing was run in Dev. `CVP_CustomerIntent_CS` wrappers were not re-read.

**Updated 2026-12-22 by BENBK-I-2** (`CVP_Benchmarks` v242 published in Dev, QA passed): `ReportAsset` is now `Registered` only with an owner filter, Download no longer uses `PDFGenerationService`, the public switch is gone. Findings F1, F3, F5 below are marked fixed; the rest of the file is as of 2026-12-22 v240. Feature: [../../projects/cvp-app-benchmarks/features/BENBK-I-2-report-pdf-security/](../../projects/cvp-app-benchmarks/features/BENBK-I-2-report-pdf-security/00-feature.md). *Dev only; PROD not deployed.*

**Function (landscape row):** Authoring UI for benchmark reference data (business-impact levels per calculator transformation, workforce salaries, customer intents and containment strategies) plus personal "benchmark reports" exported to PDF; writes through `CVP_Benchmark_CS` and `CVP_CustomerIntent_CS`.

## 1. Purpose
Lets Value Engineering staff maintain the numbers that the calculators and TCO apps consume: Conservative / Likely / Optimistic impact of each Calculator x Transformation pair, salary/overhead per country and workforce role, and the customer-intent catalogue with its containment strategies per channel. Users can also build a named **benchmark report** (a `BenchmarkTemplate`; the "public" switch was removed in v242, new reports are saved with `IsPublic = False`) by ticking production benchmarks, and download it as PDF. No timers, no REST/SOAP, no Advanced SQL, no own business entities, no site properties besides platform `TenantId`/`TenantName`.

## 2. Module
| Module | Type | Theme | Holds |
|---|---|---|---|
| CVP_Benchmarks | Reactive (End-User) | `GenesysSpark_TH` (menu item `MainMenu.Benchmarks`) | 7 screens, 13 blocks, 2 server actions, 1 static entity (`BenchmarkBackofficeNavigatorItem`), 1 structure (`BenchmarkStructure`), UI flows `Benchmarks`, `Assets`, `BenchmarksBlocksCore/Detail/Extended/Navigators`, `BenchmarksCommon` (global `OnException`) |

## 3. Screens and what the user does
| Screen (flow) | Roles | What the user does | Main blocks / data |
|---|---|---|---|
| Dashboard (Benchmarks, default) | Registered | Builds a **benchmark report**: filters production benchmarks (keyword, capability, channel, metric), sorts/paginates, creates a report (name), ticks rows to add/remove them, views own reports, downloads PDF | `BenchmarkReportBlock`: aggregates on `TransformationBenchmark` x `Calculator` x `CalculatorTransformation` x `Transformation` x `Capability` x `EngagementChannel` x `PerformanceMetric` (only Calculator status `Production`, all three levels <> 0); own templates `BenchmarkTemplate.CreatedBy = GetUserId()` |
| Backoffice (Benchmarks) | Registered | Left navigator with 5 items; edits data in place | `BenchmarkBackofficeNavigator` + one `If` per item: Customer Intent → `CustomerIntents`; Business Impact → `BusinessImpactBlock`; Realized Value / Total Cost → text "Coming soon!"; Workforce Salary → `WorkforceSalaries`. No link to this screen was found in the module *(URL only, inferred)* |
| BusinessImpact (Benchmarks) | Registered | Same `BusinessImpactBlock` as a standalone page: inline edit of the 3 levels per Calculator x Transformation (Draft and Production calculators), filters by status, capability, channel, metric | writes `TransformationBenchmarkCreateOrUpdate` |
| CustomerIntent (Benchmarks) | Registered | **Empty stub** (title says "Business Impact Benchmarks", no content) | none |
| RealizedValue (Benchmarks) | Registered | Empty stub | none |
| TotalCost (Benchmarks) | Registered | Empty stub | none |
| ReportAsset (Assets) | Registered (Anonymous removed in v241) | PDF print page, opened by the Dashboard Download in a hidden same-origin iframe so UltimatePDF renders it under the user's session (input `BenchmarkTemplateId`; owner filter: only the report's creator gets data, anyone else and unknown ids get the "This report is not available" text, inside a PDF, see 05-open-questions #39): cover with template name, then `AnalysisTransformationsPDF` (calculator description + 3 levels for every benchmark in the template) | UltimatePDF `ScreenToPDF` / `PrintLayout`, filename `BenchmarkImpactReport.PDF` |

Blocks inside Backoffice:
- `CustomerIntents` (list, public): filters keyword, active, industry → vertical → business line, journey → stage (cascading); popup `CustomerIntentDetail` (name, description, complexity 1-10, industry/vertical/journey/stage) → `Intent_CreateOrUpdate`; inside it `CustomerIntentStrategyList` (toggle active → `IntentStrategy_ToggleActive`) and `CustomerIntentStrategyDetail` (channel + strategy, duplicate check through local server action `CheckStrategyForIntent`) → `IntentStrategy_CreateOrUpdate`.
- `WorkforceSalaries` (list, public): filters keyword (country / role), active, workforce type; popup `WorkforceSalaryDetail` (country, type, salary, overhead %, ratio to US; all > 0 required) → `WorkforceSalary_CreateOrUpdate`.
- `BusinessImpactBlock` + `BenchmarkActions` / `BenchmarkValue` (row edit / save / cancel with `SelectedRowNumber`).

```mermaid
flowchart LR
  M[Main menu: Benchmarks] --> D[Dashboard: benchmark report builder]
  D -->|create report / tick rows| BT[(BenchmarkTemplate + TemplateTransformationBenchmark)]
  D -->|Download: hidden iframe, user session| RA[ReportAsset - Registered PDF page, owner filter]
  D -. breadcrumb .-> D
  URL[direct URL] --> BO[Backoffice]
  BO --> CI[Customer Intent list + detail + strategies]
  BO --> BI[Business Impact inline edit]
  BO --> WS[Workforce Salary list + detail]
  BO --> CS[Realized Value / Total Cost: Coming soon]
  BIs[BusinessImpact screen] --> BI
  CI -->|Intent_CreateOrUpdate, IntentStrategy_*| CICS[(CVP_CustomerIntent_CS)]
  BI -->|TransformationBenchmarkCreateOrUpdate| BCS[(CVP_Benchmark_CS)]
  WS -->|WorkforceSalary_CreateOrUpdate| BCS
```

## 4. Roles and authorisation
- Only system roles. Every screen requires `Registered`; `ReportAsset` was Anonymous until v240. Since v242 it is `Registered` only: the PDF is rendered by UltimatePDF from the user's browser (`ScreenToPDF`), not by the server-side `PDFDownload`, which fetched the login page once Anonymous was removed (K1 FAIL on v241, 2026-12-22).
- No `Check<Role>` anywhere; the called Core wrappers have no role or ownership check either (confirmed 2026-12-22 for `TransformationBenchmarkCreateOrUpdate`, `BenchmarkTemplate_CreateOrUpdate`, `BenchmarkTemplateTrBenchmark_CreateOrUpdate`, `BenchmarkTemplateTransformationBenchmark_Delete`, `WorkforceSalary_CreateOrUpdate`; the CustomerIntent wrappers are *unverified*; see [cvp-core-benchmark.md](cvp-core-benchmark.md) §5). Any authenticated user can change the benchmark numbers used by every business case.
- `IsPublic` is no longer set from the UI (switch removed in v242; `SaveReport` writes `False`). The attribute stays in `BenchmarkTemplate` (ids 1 and 2 are `True`, 6 others `False`, unchanged) and is still never read: no report is shared.
- Reading a report: since v242 `ReportAsset/GetBenchmarkTemplateById` and `AnalysisTransformationsPDF/GetBenchmarkTemplates` filter `BenchmarkTemplate.CreatedBy = GetUserId()` on the server (anonymous and non-owner callers get 0 rows; spec v0.3+ BR2 reversed the earlier "any logged-in user may read any report": owner only, a developer decision, PO to confirm). The Dashboard list still filters on the client. Writing: the add/remove actions (`ToggleBenchmarkToReport`) still take `ActiveReportId` / link ids from the client with no server-side ownership check.

## 5. Core actions consumed and data created
| Producer (app) | Read (aggregates) | Written (server actions called from client actions) |
|---|---|---|
| CVP_Benchmark_CS ([Benchmark](cvp-core-benchmark.md)) | TransformationBenchmark, BenchmarkTemplate, BenchmarkTemplateTransformationBenchmark, WorkforceSalary, TypeOfWorkforce | `TransformationBenchmarkCreateOrUpdate` (audit set **on the client**, `UpdatedOn = CurrDate()`), `BenchmarkTemplate_CreateOrUpdate` (CreatedBy/On set on the client), `BenchmarkTemplateTrBenchmark_CreateOrUpdate`, `BenchmarkTemplateTransformationBenchmark_Delete`, `WorkforceSalary_CreateOrUpdate` |
| CVP_CustomerIntent_CS ([Benchmark](cvp-core-benchmark.md)) | Intent, IntentStrategy, IntentComplexity, ContainmentChannel, ContainmentStrategy | `Intent_CreateOrUpdate`, `IntentStrategy_CreateOrUpdate`, `IntentStrategy_ToggleActive` |
| CVP_VF_* ([Value Framework](cvp-core-value-framework.md)) | Calculator, CalculatorStatus, CalculatorTransformation, CalculatorPerformanceMetric, CapabilityCalculator, Transformation, Capability, EngagementChannel, PerformanceMetric (+Category/Level), ValueDimension, Measure, IndustrySector/Vertical, VerticalBusinessLine, Journey, JourneyStage | none |
| CVP_System_CS ([System](cvp-core-system.md)) | Country, Region, ActiveFilterOptions, NumberFormat/Precision | none |
| CVP_BenefitsAnalysis_CW | `FormatNumberDetails` (client) | none |
| Forge / theme | OutSystemsUI 2.6.8, UltimatePDF, InputMaskReact 1.0.8 (MaskCurrency, MaskPercentage), GenesysSpark_TH/_LIB, GenesysGlobalWeb_LIB, Users (`User_GetUnifiedLoginUrl`) | none |

Service Actions consumed: none (the `PDFGenerationService` reference was removed in v242, together with the unused references `CVP_Salesforce_CS`, `CVP_ValueProposition_CS` and six unused `CVP_System_CS` elements: OperationSize, SalesforceIndustry, SalesforceVertical and their Get actions). The Dashboard Download opens `ReportAsset` in a hidden iframe (action `OpenReportDownload`); UltimatePDF `ScreenToPDF` renders it in the browser. REST consumed/exposed: none. External systems: none directly. Consumers of this module: none (`oml map impact`).

## 6. Business rules found in the UI
- Report builder shows only benchmarks of **Production**, active calculators with all three levels non-zero; the Business Impact editor shows Draft and Production calculators.
- An intent strategy is unique per (Intent, Channel, Strategy): `CheckStrategyForIntent` (server, max 1) clears the choice and invalidates the form on duplicates. Default channel for a new strategy: Omnichannel. New intent defaults: complexity One, active.
- Workforce salary: country and type mandatory; salary, overhead rate and ratio to US must be > 0.

## 7. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| ~~BLOCKER~~ **FIXED v242 (BENBK-I-2, F1)** | `ReportAsset` (was Anonymous) | Anonymous screen with server aggregates by a client `BenchmarkTemplateId`: anyone without login can enumerate ids and read any template (private ones included) with its calculator descriptions and impact levels (§6 IDOR, `oml check` anonymous-screen-server). | Render the PDF under the user's session (UltimatePDF client-side), or pass a one-time signed token instead of the id and check `IsPublic`/owner on the server. |
| BLOCKER | Whole app | No application roles; any `Registered` user edits benchmark, salary and intent master data; Core wrappers have no checks (§6). | Role e.g. `BenchmarkEditor` on Backoffice/BusinessImpact and checked in the `_CS` wrappers. |
| ~~MAJOR~~ **FIXED v242 (BENBK-I-2, F3)** | `BenchmarkReportBlock/DownloadReport` (action deleted, replaced by `OpenReportDownload`) | URL built as `GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId" + ActiveReportId` (missing `=`, confirmed in the model 2026-12-22): the PDF page gets no template id, so the report is empty *(effect inferred, not run in Dev)*. | Use `"ReportAsset?BenchmarkTemplateId=" + ActiveReportId` (better: `GetBookmarkableURL`-style builder with `EncodeUrl`). |
| MAJOR (**still open**; follow-up card proposed, owner check unverified in Core) | Report link writes | `BenchmarkTemplateTransformationBenchmark_Delete(Id)` and `..._CreateOrUpdate(BenchmarkTemplateId = ActiveReportId)` trust client ids: a user can change another user's report (§6 IDOR). | Server action in `_CS`/`_BL` that checks `BenchmarkTemplate.CreatedBy = GetUserId()`. |
| MAJOR | `SaveActionBenchmark`, `SaveReport` | Audit fields set on the client (`SaveActionBenchmark`: `UpdatedBy`, `UpdatedOn = CurrDate()` i.e. date only, `CreatedBy`/`CreatedOn`; `SaveReport`: `CreatedBy`, `CreatedOn = CurrDateTime()`); the wrappers `TransformationBenchmarkCreateOrUpdate` and `BenchmarkTemplate_CreateOrUpdate` do not stamp them (TC-ACT-04, §3). `WorkforceSalary_CreateOrUpdate` already stamps on the server with `CurrDateTime()`: copy that pattern. | Stamp in the `_CS` wrapper with `CurrDateTime()`. |
| MINOR | CustomerIntent, RealizedValue, TotalCost screens; Backoffice items Realized Value / Total Cost | Empty stubs ("Coming soon!"); CustomerIntent screen titled "Business Impact Benchmarks"; Backoffice reachable only by URL *(inferred)*. | Remove or hide until built; add a menu/link with a role. |
| MINOR | `CreateBenchmarkReport` | Unused server action (Excel export of `BenchmarkStructure`). | Delete or wire up. |
| MINOR | Save actions | No error handling in `SaveActionBenchmark`, `ToggleBenchmarkToReport` and the detail-block saves: a failed Core call shows no message. | Check the result, message and refresh. |
| MINOR | 3 detail blocks | `OnInitialize` refreshes an aggregate (server call blocks render; `oml check` high). | Fetch on parameters/at start. |
| MAJOR | `BenchmarkReportBlock/GetDataBenchmarks` | New 2026-12-22. Joins Calculator x Transformation to several 1-N tables with "with or without" (CalculatorPerformanceMetric, CapabilityCalculator, EngagementChannel, BenchmarkTemplateTransformationBenchmark) without grouping: a calculator with several capabilities or metrics should appear in several rows, breaking `MaxRecords`/`StartIndex` paging and the count *(inferred from the query, not seen with Dev data)*. | Check with Dev data; split the aggregate or use Advanced SQL with `DISTINCT`/grouping (test in the SQL Sandbox). |
| ~~MAJOR~~ **FIXED v242 (BENBK-I-2, F5, switch removed)** | Report block `IsPublic` | The switch is saved but never read, so public reports do not exist in practice. | Decide the rule and implement it, or remove the switch. |
| MINOR | Report aggregate | Filter `CalculatorStatus.Label = "Production"` (literal on a translatable label). | `Calculator.CalculatorStatusId = Entities.CalculatorStatus.Production`. |
| ~~MINOR~~ **FIXED v242 (side effect of BENBK-I-2 K5)** | References | Salesforce_CS and ValueProposition_CS entities, `(System)` Activity/Espace/Process/Sent_Email referenced but not used. | Remove unused references. |
| MINOR | Naming / style | Typos `IntentStrategyd`, `JourneyStagetId`, `GetIntentByIdOnAfterFetch` in WorkforceSalaryDetail (copy-paste); inline styles (at least 81 `inlineStyle` in 7 elements: BenchmarkReportBlock 23, WorkforceSalaryDetail 16, CustomerIntentDetail 12, BusinessImpactBlock 10, WorkforceSalaries 9, CustomerIntents 8, ReportAsset 3; counted 2026-12-22); 14 public elements without description (`oml check`: 19 findings, 4 high, 15 low). | Rename, move styles to theme, add descriptions. |

## 8. Open questions
1. Who should edit benchmarks (VCoE only?) and should the Backoffice be in a menu?
2. ~~Is `PDFGenerationService` a CVP or a shared platform app, and does it need the page to be anonymous?~~ Answered by BENBK-I-2 (2026-12-22): server-side `PDFDownload` cannot render a non-anonymous page (it got the login page, K1 FAIL on v241); UltimatePDF `ScreenToPDF` from the browser works with the user's session. Other apps still using `PDFDownload` on Anonymous screens: see Q22.
3. ~~Does the PDF download work in Dev today?~~ Answered 2026-12-22: v240 gave an empty/login PDF (baseline BL-1). Fixed in v242, QA pass.
4. Are Realized Value / Total Cost benchmarks planned (Core has `PlatformCostBenchmark`, `BenchmarkCostPerAgent` but no UI)?

## Observed conventions
| Area | Convention | Examples | Evidence n/total | New / Matches / Contradicts |
|---|---|---|---|---|
| UI navigation | Backoffice shell screen + `<App>BackofficeNavigatorItem` static + one `If` per item, `NavigateToHandler(ToItem)` | Backoffice | 1/1 | Matches TC-UI-02 |
| Block flows | `<App>BlocksCore / Detail / Extended / Navigators` + `<App>Common` | BenchmarksBlocksCore, BenchmarksBlocksDetail | 4/4 block flows | Matches TC-UI-01 |
| List blocks | Locals `FilterKeyword`, `FilterActive` (ActiveFilterOptions), `StartIndex`, `MaxRecords`, `TableSort`; actions `OnFilter`, `OnClearFilters`, `OnSort`, `OnPaginationNavigate` | CustomerIntents, WorkforceSalaries, BusinessImpactBlock, BenchmarkReportBlock | 4/4 | New (see CI/CA apps) |
| Detail popups | List holds `ToggleDetailPopup` + `PassThrough<Entity>Id`; detail block input `<Entity>Id`, events `Done`/`RefreshSource`, locals `isFormValid`/`IsSaved`, `ValidateForm` | CustomerIntentDetail, WorkforceSalaryDetail, CustomerIntentStrategyDetail | 3/3 | New |
| Exceptions | `BenchmarksCommon/OnException` with `User_GetUnifiedLoginUrl` | OnException | 1/1 | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Benchmark report | User-named set of production transformation benchmarks (`BenchmarkTemplate`), optionally public, printable to PDF | BenchmarkReportBlock, ReportAsset |
| Business Impact benchmark | Conservative / Likely / Optimistic impact of a Calculator x Transformation | BusinessImpactBlock |
| Customer intent | Reason for contact at a journey stage, complexity 1-10 | CustomerIntentDetail |
| Containment strategy | Deflection / Fulfilment / Proactive per channel for an intent | CustomerIntentStrategyDetail |
