# AHA-TBD CVP_Benchmarks — Quality and Security Review

Review 1, 2026-12-22, full review of an existing module (not a publish gate). Reviewer: os-reviewer.
Scope: `CVP_Benchmarks` (Dev, published v240, read with `oml studio pull --version published`), plus the Core wrappers it writes through in `CVP_Benchmark_CS` (v144). `CVP_CustomerIntent_CS` (v21) was pulled but its wrappers were **not** inspected: statements about it are *unverified*. Baseline: `os-standards`, team conventions, the environment KB entry (2026-12-07), `oml check` (19 findings: 4 high, 15 low).

**Verdict:** CHANGES REQUESTED

## Summary
The structure follows the team conventions (block flows, detail popups, list filters, global exception handler). The problems are in security and correctness, and they repeat from screen to screen: the client decides who the user is and which record is touched, and the server never checks. Two BLOCKERs (anonymous PDF screen, no application roles), five MAJORs (broken PDF download, report IDOR, dead `IsPublic`, duplicated rows in the report aggregate, client-side audit), and a set of MINORs. One finding (F6) is new compared with the KB.

## Findings
| # | Severity | Area | Element | Finding (evidence) | Recommended fix |
|---|---|---|---|---|---|
| F1 | BLOCKER | Security (IDOR, anonymous) | `Assets/ReportAsset` | Screen roles `Anonymous, Registered`; aggregate `GetBenchmarkTemplateById` reads `BenchmarkTemplate.Id = BenchmarkTemplateId` (input from the URL, max 50) with no owner or `IsPublic` check. Anyone without login can enumerate ids and read any template, private ones included, with the calculator descriptions and the Conservative / Likely / Optimistic values. `oml check`: `anonymous-screen-server`, high. | Render the PDF under the user's session, or pass a one-time signed token instead of the id and check owner or `IsPublic` on the server. Remove Anonymous once the PDF service does not need it. |
| F2 | BLOCKER | Security (authorisation) | All screens; `CVP_Benchmark_CS` wrappers | Every screen has role `Registered` only; the module has no application role. The wrappers `TransformationBenchmarkCreateOrUpdate`, `BenchmarkTemplate_CreateOrUpdate`, `BenchmarkTemplateTrBenchmark_CreateOrUpdate`, `BenchmarkTemplateTransformationBenchmark_Delete` and `WorkforceSalary_CreateOrUpdate` contain no role or ownership check (read in `CVP_Benchmark_CS`). Any authenticated user can change the benchmark numbers and salaries used by every business case. `CVP_CustomerIntent_CS` wrappers: *unverified*. | Add a role (for example `BenchmarkEditor`), apply it to Backoffice and BusinessImpact and check it in the `_CS` wrappers. Define who may edit (open question 1). |
| F3 | MAJOR | Correctness | `BenchmarkReportBlock/DownloadReport` | URL is `GetOwnerURLPath() + "ReportAsset?BenchmarkTemplateId" + ActiveReportId`: the `=` is missing, so the PDF page receives no template id. Read directly in the model. The empty-PDF effect is inferred, not run in Dev. | `"ReportAsset?BenchmarkTemplateId=" + ActiveReportId` (better: build the URL with `EncodeUrl`). Confirm in Dev that the downloaded PDF is empty before the fix. |
| F4 | MAJOR | Security (IDOR) | `BenchmarkReportBlock/ToggleBenchmarkToReport` | The action calls `BenchmarkTemplateTransformationBenchmark_Delete(<id from the client>)` and `BenchmarkTemplateTrBenchmark_CreateOrUpdate(BenchmarkTemplateId = ActiveReportId)`. Both wrappers accept the ids as given: a user can add or remove rows of another user's report. | One server action in the Core layer that checks `BenchmarkTemplate.CreatedBy = GetUserId()` before changing the links. |
| F5 | MAJOR | Correctness | `BenchmarkReportBlock` (`IsPublic`, `GetBenchmarkTemplates`) | `IsPublic` is saved (Switch → `SaveReport` → wrapper) but never read anywhere in the module. The report list is filtered by `CreatedBy = GetUserId()` only, so "public" has no effect. | Decide the rule (should public reports be listed or shared?) and implement it, or remove the switch. |
| F6 | MAJOR | Correctness (new vs KB) | `BenchmarkReportBlock/GetDataBenchmarks` | The aggregate joins Calculator and Transformation to several 1-N tables with "with or without" (CalculatorPerformanceMetric, CapabilityCalculator, EngagementChannel, BenchmarkTemplateTransformationBenchmark) and does not group. A calculator with several capabilities or metrics should appear in several rows, which breaks `MaxRecords`/`StartIndex` paging and the displayed count. *Inferred from the query shape, not yet seen with Dev data.* | Check with Dev data. If confirmed, split into an aggregate per grain or move to Advanced SQL with `DISTINCT`/grouping (test in the SQL Sandbox). |
| F7 | MAJOR | Maintainability / audit | `BusinessImpactBlock/SaveActionBenchmark`, `BenchmarkReportBlock/SaveReport` | Audit fields are set on the client (`UpdatedBy`, `UpdatedOn = CurrDate()`, `CreatedBy`, `CreatedOn`). `CurrDate()` stores only the date, and the client value can be forged. `TransformationBenchmarkCreateOrUpdate` and `BenchmarkTemplate_CreateOrUpdate` do not stamp. The wrapper `WorkforceSalary_CreateOrUpdate` already stamps on the server with `CurrDateTime()`: that is the pattern to copy (TC-ACT-04). | Stamp in the Core wrappers with `CurrDateTime()` and `GetUserId()`. |
| F8 | MAJOR | Maintainability (team rule) | `BenchmarkReportBlock` (23), `WorkforceSalaryDetail` (16), `CustomerIntentDetail` (12), `BusinessImpactBlock` (10), `WorkforceSalaries` (9), `CustomerIntents` (8), `ReportAsset` (3) | At least 81 `inlineStyle` properties in these 7 elements (counted in `oml describe`; screens `Backoffice` and `BusinessImpact` have none, `Dashboard` and the stubs were not counted). Team rule 2026-12-09: no inline styles; `os-reviewer` raises them as MAJOR whenever the widget is touched. | Move the declarations into block style-sheet classes (design tokens where an exact one exists) when each block is next changed. |
| F9 | MINOR | Performance | `CustomerIntentDetail`, `CustomerIntentStrategyDetail`, `WorkforceSalaryDetail` / `OnInitialize` | Each refreshes a server aggregate (`GetIntentById`, `GetIntentIntelById`, `GetWorkforceSalaryById`) in a lifecycle event; the render waits for it. `oml check`: `server-call-in-client-event`, high. | Fetch with block aggregates or data actions keyed on the input parameter. |
| F10 | MINOR | Maintainability | `GetDataBenchmarks` | Filter `CalculatorStatus.Label = "Production"` compares a label (text, can be edited or translated). | Compare `Calculator.CalculatorStatusId` with the static entity record. |
| F11 | MINOR | Functionality | Screens `CustomerIntent`, `RealizedValue`, `TotalCost`; Backoffice items Realized Value and Total Cost | Empty stubs and "Coming soon!" items. `CustomerIntent` is titled "Business Impact Benchmarks". The Backoffice screen has no link from the menu *(inferred from the KB; not re-checked)*. | Remove or hide until built; add a menu entry guarded by the new role. |
| F12 | MINOR | Maintainability | `CreateBenchmarkReport` | Server action never used (`oml check`: `unused-action`). | Delete or wire up. |
| F13 | MINOR | Reliability | `SaveActionBenchmark`, `ToggleBenchmarkToReport`, save actions of the detail blocks | No error handling: if the Core call fails the user sees no message and the checkbox/row state may stay out of sync with the database. | Check the result, show a message and refresh the aggregate. |
| F14 | MINOR | Maintainability | Public elements | 14 public elements and parameters without description (`oml check`: `missing-description`, including the module itself). The KB also lists typos from copy-paste (`IntentStrategyd`, `JourneyStagetId`, `GetIntentByIdOnAfterFetch` in `WorkforceSalaryDetail`), not re-checked here. | Add descriptions and rename when the block is next changed. |

## Patterns to coach (for the team)
1. **Never trust ids or filters from the client.** Every server action that receives an id must check that the current user may use it (F1, F4). A client aggregate filter such as `CreatedBy = GetUserId()` protects only the list, not the write.
2. **Authorisation lives on the server, in roles.** `Registered` is not a role (F2). Put the check in the Core wrapper, not only on the screen.
3. **Audit fields are set on the server** with `CurrDateTime()` (F7). The model already has the right example in `WorkforceSalary_CreateOrUpdate`.
4. **Copy-paste of a block copies its defects.** Defects F9, F13 and F8 repeat in several blocks; fix the pattern once and reuse it.
5. **Do not ship dead UI** (stubs, unused switch, unused action): it hides real gaps (F5, F11, F12).

## Suggested order of fixes
1. F3 and F1 together (small, the PDF flow), then F2 and F4 (role plus ownership check in the Core).
2. F5 (decide the rule) and F6 (confirm with Dev data).
3. F7, F9, F10, F13 in the same slice as F2/F4 where the same blocks are touched; F8 and the cosmetic items with the block rewrite.

Each slice needs a card that meets the Definition of Ready and an approved spec before development.

## Not covered
- `CVP_CustomerIntent_CS` wrappers and entities (not inspected).
- Runtime behaviour: nothing was run in Dev (F3 and F6 are inferred from the model).
- Dependencies and consumers beyond `oml map impact` in the KB (none consume this module).
- Pre-prod and Prod: not read.

## Method and evidence
`oml studio pull CVP_Benchmarks / CVP_Benchmark_CS / CVP_CustomerIntent_CS --version published`, then `oml inspect --only roles,screens`, `oml check` (19 findings), `oml describe` of `DownloadReport`, `SaveReport`, `SaveActionBenchmark`, `ReportAsset`, `BenchmarkReportBlock`, the Core wrappers, and `oml find --text IsPublic`. Service Studio was started with `oml studio start` and closed afterwards; no module was opened and nothing was changed or published.
