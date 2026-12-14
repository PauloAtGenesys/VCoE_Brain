# Sandbox Paulo

> **2026-12-14: the application no longer exists.** `CalculatorExport` moved to the application Backend Tools (Dev v25), see [backend-tools.md](backend-tools.md); the other modules are outside the scope of the team's work. Text below is the state of 2026-12-07 / 2026-12-11 and is kept as history.

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). 7 modules, last modified between 2024-04 and 2026-12-07 (`SandboxMP1` v11.55.100 modified today, i.e. actively edited). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Personal experiment space of the developer; **not part of the production landscape**.

**Function (landscape row):** Personal sandbox application of one developer with proofs of concept: calculator usage export to Excel, an e-mail sending API, client-side PowerPoint generation, a questionnaire builder, ad hoc queries over the Value Framework / Benchmark data and chart tests.

## 1. Modules
| Module | Type | Purpose | Notes |
|---|---|---|---|
| SandboxPaulo | Reactive web | Test screen; Highcharts test; `ExtractData -> ExcelFile`; REST consumer `SendEmailAPI` (-> EmailsAPI) | Also acts as the layout/theme base referenced by 3 other modules of the app; theme GenesysSpark_TH is used by 2 modules |
| SandboxMP1 | Reactive web | 8 screens: Customers (Anonymous + Registered), CustomerForm, CustomerSearch, Benchmarks, BenchmarkData, CalculatorsData, GroupBy, Testing; entity `Customer` (Name, Email, Phone, Comment, Country, P3Stale); actions `Customer_Save`, `Customer_CreateAndUpdate`, `Groupby`, `CreateorUpdateCalcName`; one test Site Property `test` | `Groupby` is an Advanced SQL over Core tables `{Capability}`, `{CapabilityCalculator}`, `{Calculator}` (count of calculators per capability) |
| CalculatorExport | Reactive web | 1 screen `CalculatorExport` (Registered, Dev published v22 on 2026-12-02): table with **one row per calculator** (`CalculatorUsageRow`: Id, Name, Times Used = distinct benefit analyses that use the calculator, plus `TotalCount` for paging), loaded by the data action `GetCalculatorUsage` (Advanced SQL `GetCalculatorUsageList`, sorting by whitelist, `OFFSET/FETCH`, `OPTION (RECOMPILE)`); two switches `OnlySalesforceLinked` and `OnlyActive`; button Export calls the server action `GetCalculatorData -> ExcelFile` (own Advanced SQL `SQL1` into `CalculatorDataStructure2`, **always Salesforce-linked only, ignores the switches**, then `RecordListToExcel`). `CalculatorDataStructure` is unused. UI flow `AppCommon` holds the global `OnException` (TC-SEC-01). **SBX-001 (staged, not published yet, 2026-12-11):** optional From / To date filter (plain Input Date, Clear button) applied inside both SQLs on the benefit analyses (reference date = `UpdatedOn`, else `CreatedOn`; end date inclusive) and an empty-period message instead of a file. | Reads `BenefitAnalysis`, `BenefitAnalysisCalculator`, `ExerciseData`, `ProfileSalesforce`, `Calculator`, `CalculatorStatus`, `EngagementChannel` with Advanced SQL (Core tables from an End-User module, see section 5); last published 2026-12-02 (v22) |
| EmailsAPI | Reactive web | REST `SendEmailAPI` -> `GET /SendEmail?SelectedEmail&To&Name`; `SendEmail` sends one of 3 e-mail templates (`Welcome`, `Welcome2`, `Welcome3`) with CompanyName = "Genesys" | No authentication seen *(unverified)* |
| PowerpointGenerate | Reactive web | 11 client actions (AddSlide, AddTextToSlide, AddImageToSlide, AddTableToSlide, AddLineShapeToSlide, AddRectangularShapeToSlide, DefineMasterSlide, Generate, SavePresentation, ...) | Forge PowerPoint generator (JavaScript library wrapped in client actions); blocks `Initiator`, `License` |
| PptxGenerator_BL | Reactive web | Same 11 client actions, block `Initiator`; references PowerpointGenerate, OutSystemsCharts, SandboxPaulo | Copy of the Forge component |
| Questionnaire_App_POC | Reactive web | Questionnaire builder: 12 entities (Questionnaire, QuestionnaireField, Field, FieldAnswer, Answer, AnswerSet, PreSetAnswer, Category, SubCategory, Area, Role, static AnswerType: Checkbox, MultipleChoice, Number, Prioritization, Text); actions AddFields, DeleteQuestionaire, FieldCreateOrUpdate, RemoveField; 4 screens (builders and lists) | Theme `GenesysSpark_TH`; modified 2024-04 |

## 2. Core dependencies
`CalculatorExport` and `SandboxMP1` read CVP Core entities directly: `CVP_BenefitAnalysis_CS`, `CVP_ValueProposition_CS`, `CVP_Salesforce_CS`, `CVP_System_CS`, `CVP_Benchmark_CS` (TransformationBenchmark), `CVP_VF_Calculator_CS`, `Capability_CS`, `Channel_CS`, `BusinessPerformance_CS`, `IndustryTaxonomy_CS`, `Journey_CS`, `Transformation_CS`. The calculator-usage export is a candidate for a Backoffice report ([cvp-app-backoffice.md](cvp-app-backoffice.md)) or for the Snowflake sync ([cvp-connector-snowflake.md](cvp-connector-snowflake.md)).

## 3. Roles, settings, integrations
No custom roles (screens `Registered`, some `Anonymous`). No exposed API except `SendEmailAPI`. Consumed REST: `SendEmailAPI` with absolute URL `https://gcsi-dev.outsystemsenterprise.com/EmailsAPI/rest/SendEmailAPI/...` (environment-specific URL in the consumer definition). No timers.

## 4. Producers / consumers
| Producer | Consumers seen |
|---|---|
| SandboxPaulo | PptxGenerator_BL, Questionnaire_App_POC, CalculatorExport (layout / base reference) |
| PowerpointGenerate | PptxGenerator_BL |
| EmailsAPI | SandboxPaulo (REST) |
No CVP production module references any module of this app.

## 5. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `EmailsAPI.SendEmail` is a **GET** that sends e-mail to any `To` address, with no authentication seen | Open mail relay; abuse and spam risk if reachable from the internet | Delete the module in shared environments, or require token and a whitelist of recipients |
| MAJOR | Absolute Dev URL in the REST consumer | Not portable | Use effective URL / Site Property (acceptable in a sandbox, not if promoted) |
| MAJOR | Advanced SQL against Core tables (`{Capability}`, `{Calculator}`) from an End-User module | Bypasses the Core API; breaks on schema change | Use a Core aggregate or a `_BL` action |
| MAJOR | Table and Excel export read Salesforce link ids (`ProfileSalesforce`) and session data (`ExerciseData`) in an End-User module; no server-side role check on the data action (QA v24: an anonymous call gets 403, the screen role is `Registered`) | Usage data of sessions without a finer role check | Add a role and move to Core if kept (2026-12-11, SBX-001: rows are calculators and counts, no person data in the export any more) |
| MINOR | Duplicate PowerPoint generator modules (`PowerpointGenerate`, `PptxGenerator_BL`) | Same code twice | Keep one |
| INFO | Sandboxes are out of the production scope | Scope rule in the landscape | Do not promote without a design |

## 6. Open questions
1. Should `CalculatorExport` be promoted as a Backoffice report?
2. Is `EmailsAPI` reachable from outside the intranet?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Sandbox naming | Personal prototypes named after the developer or `<Topic>_POC` | SandboxPaulo, SandboxMP1, Questionnaire_App_POC | 3/7 | New |
| Typos | `Questionaire`, `Priviliges` | DeleteQuestionaire, QuestionaireStructure | 2 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Calculator usage | How many sessions used each calculator, with transformations and confidence | Structure `CalculatorUsageRow` in CalculatorExport |
