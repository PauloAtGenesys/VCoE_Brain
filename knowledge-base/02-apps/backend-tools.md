# Backend Tools

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0 and the `kb` map, 2026-12-07, os-architect (Wave 3). 5 modules (all Reactive web), last modified 2026-03-07 to 2026-10-07. Data model of the only module with entities: [../01-data-model/RewiringModule.md](../01-data-model/RewiringModule.md). Automation internals: [cvp-core-automation.md](cvp-core-automation.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Operator toolbox of one-off and test screens for the CVP platform: Excel export of customer stories and Connected Insights packages, calculator-to-transformation "rewiring" with backup/rollback and benchmark reset, manual test harnesses for the Insights and Token automation analyses, and an empty BackendTools scaffold.

## 1. Purpose
Internal utilities that did not belong in the Backoffice: data clean-ups after model changes (rewiring), export for reporting (data export), and test screens to drive the automation façades without Snowflake (see [CVP Core Automation](cvp-core-automation.md)).

## 2. Modules
| Module | Layer | What it does | Screens | Roles on screens |
|---|---|---|---|---|
| BackendTools | End-User | Scaffold: `Screen1` shows measures of a benefit analysis (`GetMeasures`, one empty `Action1`); references 38 unused UI/chart elements | 1 | Registered |
| DataExportTool | End-User | `EntityExport`: lists customer stories and packages and exports them to Excel (`ExportCustomerStories`, `ExportPackages`, `RecordListToExcel`) | 1 | `EntityExport_Admin`, Registered |
| InsightsAutomationCheck | End-User (test) | `TestScreen`: choose exercise type "CIV", pick stories / quotes / use cases / enhanced wires / landmines, call `CIVAnalysis_Create`, `_PackageAssets`, `_Session_Execute`, `_GetStories`, `_GetURLAsset`, `_GetURLSession`, `_Save` | 1 | **Anonymous**, Registered |
| TokenAutomationCheck | End-User (test) | `TestScreen`: choose exercise type Id 25, platform, licence, agents, volumes and AI products, call `TokenAnalysis_Create`, `_SetInputParameters`, `_SetInputVolume`, `_SetCapabilities`, `_SetStatus`, `_Session_Execute`, `_GetTokenByCapability`, `_GetTokenOverall`, `_GetURL*`, `_Save` | 1 | **Anonymous**, Registered |
| RewiringModule | End-User (one-off) | Calculator-transformation matrix, backups and benchmark reset/rollback (see section 5) | 3 | **Anonymous**, Registered |
| CalculatorExport | End-User | Moved here from the former Sandbox Paulo app on 2026-12-14 (Dev v25). One screen `CalculatorExport`: table with **one row per calculator** (Id, Name, Times Used = distinct benefit analyses that use it), paging, sorting by whitelist, switches `OnlySalesforceLinked` and `OnlyActive`, and an optional **From / To period** (SBX-001; reference date = `UpdatedOn`, else `CreatedOn`; end date inclusive). Button Export (`GetCalculatorData -> ExcelFile`) follows the period but is **always Salesforce-linked only and ignores the switches**; with a period and no rows it shows an Info message and no file. The screen also shows **"Analyses in period: N"** under the export note (SBX-003, published in Dev as v28, 2026-12-15): N = distinct analyses behind the table rows (not the sum of Times Used), taken from the same SQL (`SUM(FirstUses) OVER ()`); the Excel gets a 10th, last column `AnalysesInPeriod` (same value on every row, Salesforce-linked rule). Since SBX-002 both outputs count user-created analyses only. Own Advanced SQL on Core tables (`BenefitAnalysis`, `BenefitAnalysisCalculator`, `ExerciseData`, `ProfileSalesforce`, `Calculator`, `CalculatorStatus`, `EngagementChannel`). Layout and theme from `GenesysGlobalWeb_TH` / `OutSystemsUI` (no longer `SandboxPaulo`) | 1 | Registered (no server-side role check on the data action; anonymous call gets 403) |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Rewiring | Re-linking calculators to transformations by name/tag (matrix of `CalculatorName` x `TransformationTag`) after the Value Framework was re-organised, keeping calculation-step dependencies |
| Benchmark reset | Delete all `TransformationBenchmark` rows and recreate empty relationships, with backup |
| Entity export | Excel dump of customer-story and package content for reporting |

## 4. Roles and authorisation
Only one role exists: **`EntityExport_Admin`** (DataExportTool). Its screen lists `EntityExport_Admin` **and** Registered, so the role does not restrict anything. `RewiringModule`, `InsightsAutomationCheck`, `TokenAutomationCheck`: screens allow **Anonymous**, no role check in the screen or action logic (no `Check*Role`, no `GetUserId`).

## 5. How it works
### RewiringModule (one-off migration tooling)
| Screen | Actions |
|---|---|
| LandingPage | Seven paged tables of calculators, transformations, calculator-transformation links, backups and the matrix; buttons **CreateBackups** (copies `CalculatorTransformation` rows and `CalculationStepDependency` rows that depend on transformations into `CalculatorTrBackup` / `CalculationStepDependencyBackup`, only if the backups are empty), **CreateRelationshipMatrix** (`CreateMatrix`: matrix of current links by names), **DeleteMatrix**, **Rewire** (`CreateCalculatorTransformationLink`: for each existing link, look up the calculator by name and the transformation by tag, create the new link through `CalculatorTransformation_CreateOrUpdate`, re-point `CalculationStepDependency_CreateOrUpdate`, then delete the old link with `CalculatorTransformation_Delete`; returns `Success=False` if a name/tag is not found) |
| TransformationBenchmark | Edit Conservative / Likely / Optimistic of a benchmark (`TransformationBenchmarkUpdateValues`) |
| CalculatorTransformationMatching | **BackupOnClick** (`CreateBenchmarksBackup`), **ResetBenchmarksOnClick** (backup then `TransformationBenchmarkDeleteAll`), **RollbackOnClick** (delete all then restore from `TransformationBenchmarkBackup`), **RecreateRelationshipsOnClick** (`TransformationBenchmarkCreateNewRecords` only when the list is empty), `SaveOnClick` |
Also public action `CalculationStepDependencyBackup_BreakLinksForStep(CalculationStepId)`: nulls the dependencies stored in the backup for a step.

### DataExportTool
`ExportCustomerStories` and `ExportPackages` run an aggregate over `CVP_CustomerStory_CS`, `CVP_ConnectedInsights_CS`, `CVP_Salesforce_CS`, `CVP_System_CS`, VF master data and put the result in an Excel (`CustomerStoryExcelStructure`, `PackageExcelStructure`): story id, account, title (512), description (2048), case study URL, capabilities, challenges, callouts, competitors, quotes, status; package id, name, description, **created by (user)**, content type, stories.

### Insights / Token check screens
Thin UIs over `CVP_Automation_AnalysisInsights_BL` and `CVP_Automation_AnalysisTokens_BL` that create a session, set parameters, execute the analysis and print the URLs of the generated asset and session. They exercise the same façades that the Timer Controller triggers from Snowflake data.

### Integration, settings, theme
- Producers: Core `_CS` of benefit analysis, value framework, benchmark, system, Salesforce, customer advocacy, competitive intel, connected insights, enhanced wire, value proposition, fair use, token analysis; `CVP_Automation_*_BL`; `CVP_AccessRights_LIB` (`UserType`, `UserLevel`, `UserAccessRightsParameters`, passed to the analyses); OutSystems Charts, OutSystems UI, `GenesysGlobalWeb_TH` (all except BackendTools), `Users`.
- Site Properties: platform only (no tool settings). External systems: none directly (Automation may reach Snowflake and an LLM, see Core Automation). Data created: Value Proposition sessions and analysis rows (check screens), Core benchmark and calculator-link rows (Rewiring), Excel files (export).

### Dependency table
| Direction | Module | What |
|---|---|---|
| Consumes | CVP_Benchmark_CS ([benchmark](cvp-core-benchmark.md)) | TransformationBenchmark wrappers `CreateNewRecords`, `CreateOrUpdate`, `DeleteAll`, `UpdateValues` |
| Consumes | CVP_VF_Calculator_CS, CVP_VF_Relationships_CS, CVP_VF_Transformation_CS, CVP_VF_Measure_CS, CVP_VF_Channel_CS ([value framework](cvp-core-value-framework.md)) | calculators, links, transformations |
| Consumes | CVP_VF_ExperienceJourney_CS (RewiringModule), CVP_VF_Vertical_CS (DataExportTool) | **not found** in the folder; current module is `CVP_VF_Journey_CS` |
| Consumes | CVP_Automation_AnalysisInsights_BL / _AnalysisTokens_BL / _Analysis_CS ([automation](cvp-core-automation.md)) | façade actions |
| Consumes | CVP_CustomerStory_CS etc. ([advocacy](cvp-core-customer-advocacy.md)), CVP_ConnectedInsights_CS ([connected insights](cvp-core-connected-insights.md)) | export source |
| Consumed by | none | |

## 6. Data owned
RewiringModule: four tables (backups and matrix), see data-model file. Others: none.

## 7. Deviations from os-standards
| Severity | Element | Finding | Fix |
|---|---|---|---|
| **BLOCKER** (§6) | RewiringModule screens (Anonymous) | Unauthenticated users can open screens that call `TransformationBenchmarkDeleteAll`, `CalculatorTransformation_Delete`, `CalculatorTransformation_CreateOrUpdate`, `ResetBenchmarks`, `RollbackBenchmarks` on **Core master data**, and read Core tables (calculators, steps, dependencies, transformations, creators). | Remove Anonymous from every screen, add a `BackendToolsAdmin` role checked server-side in each action, or retire the module (one-off). |
| **BLOCKER** (§6) | InsightsAutomationCheck, TokenAutomationCheck (Anonymous) | Anonymous users can create and execute automation analysis sessions and list Core data (accounts, stories, quotes, landmines, wires, use cases) from the client; no role check in the screen or in the called façade *(façade not re-read here)*. | Registered + role at least; better remove from PROD. |
| MAJOR | DataExportTool | Role `EntityExport_Admin` exists but the screen also allows Registered, so any registered user can download all customer stories and the package list including the creator's name (§6, personal data). | Remove Registered; check the role in `ExportCustomerStories` / `ExportPackages`. |
| MAJOR | RewiringModule backups | FK **Delete** rules to Core entities (CalculatorTrBackup -> Calculator, Transformation; StepDependencyBackup -> CalculationStep) remove the backup when the original is removed; backup is only taken `if empty`, so a second run is not protected; `Rewire` deletes and recreates links in one long web request (one transaction: if it times out, everything rolls back, but it holds locks on Core tables). | Ignore rule + `Is_Active`; run as a restartable batch. |
| MAJOR | Rewire / Backup | No timeout/chunking: loops over all links and dependencies in one web request (§8). | Run as timer in chunks if it must be repeated. |
| MAJOR | references | `CVP_VF_ExperienceJourney_CS` and `CVP_VF_Vertical_CS` are not in the Dev folder; the current journey producer in the folder is `CVP_VF_Journey_CS` *(unverified that it is a rename)*: stale references can fail on the next publish. | Refresh references. |
| MINOR | TokenAutomationCheck | Exercise type fixed as `ExerciseType.Id = 25` (literal) (§2). | Site property. |
| MINOR | BackendTools | Module is a scaffold with 38 unused references (OutSystems Charts, UI) and an empty action (§1 unused references). | Delete or give it a purpose. |
| MINOR | descriptions / theme | Screens have no descriptions; BackendTools lacks the Genesys theme. | |
| INFO | placement | Test/one-off tools live in PROD-listed apps: tests should sit in `_Tests` modules never promoted (§1). | Move to a non-PROD app. |

## 8. Open questions
1. Is `RewiringModule` finished (migration done)? If so, remove it and its tables.
2. Are the Check screens used by the automation team in PROD or only in Dev?
3. Who should have `EntityExport_Admin`?
4. Where do `CVP_VF_ExperienceJourney_CS` / `CVP_VF_Vertical_CS` live now?

## Observed conventions
| Area | Convention | Examples | Evidence | New / Matches / Contradicts |
|---|---|---|---|---|
| Tool modules | Named `<Purpose>Tool` / `<Purpose>Module` / `<Process>Check` without `CVP_` prefix | DataExportTool, RewiringModule, InsightsAutomationCheck, TokenAutomationCheck | 5/5 | Contradicts TC-MOD-01 (tool app, no suffix) |
| Backups | Backup entities named `<Entity>Backup` / `<Entity>Bk` mixed (`CalculatorTrBackup`, `TransformationBenchmarkBackup`) | RewiringModule | 3/4 `...Backup` | New (inconsistency: `Tr`) |
| Audit | Backup entities copy `CreatedBy/CreatedOn/UpdatedBy/UpdatedOn/Is_Active` | RewiringModule | 4/4 | Matches TC-ENT-02, TC-ATTR-01 |
| Role | `<Tool>_Admin` role name created by the default scaffold (`EntityExport_Admin`) | DataExportTool | 1/1 | New |
| Test screens | Test harness named `TestScreen` with Anonymous role | InsightsAutomationCheck, TokenAutomationCheck | 2/2 | New (security issue) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Rewiring | Re-link calculators to transformations by name/tag | RewiringModule |
| Matrix | Snapshot of calculator name x transformation tag links | CalculatorTransformationMatrix |
| CIV | Connected Insights (Vault) analysis exercise tag | InsightsAutomationCheck (`ExerciseType.Tags = "CIV"`) |
| EntityExport | Excel export of Core content | DataExportTool |
