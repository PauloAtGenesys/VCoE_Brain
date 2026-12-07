# CVP Core Automation

Source: **summary of** `projects/cvp-core-automation/docs/00-recon.md` (os-architect, Dev read-only recon 2026-12-04, Parts 1 and 2; not redone) plus the data model read from the local `.oml` exports with `oml` 2.6.0 on 2026-12-07 (os-architect, Wave 2b). 12 modules, all Service, no UI. Statements from the recon are not re-verified here; *(unverified)* marks what the recon itself did not open. Data models: [CVP_Automation_CS](../01-data-model/CVP_Automation_CS.md), [CVP_Automation_Analysis_CS](../01-data-model/CVP_Automation_Analysis_CS.md), [CVP_Automation_EOP_CS](../01-data-model/CVP_Automation_EOP_CS.md), [CVP_Automation_RV_CS](../01-data-model/CVP_Automation_RV_CS.md). Pattern conventions: TC-ACT-05, TC-ACT-06, TC-ACT-07, TC-ENT-06, TC-OTHER-04.

**Function (landscape row):** Batch pipelines that turn Snowflake customer telemetry into Genesys value estimates per account: EOP (prospective value uplift, tokens, services, success stories) and RV (Realized Value), with benefit/token/insight analyses, results mirrored back to Snowflake for LLM consumption, exposed as REST triggers called by the Timer Controller.

## 1. Purpose
For each customer account (GARN / Salesforce 18-digit id), the pipelines (1) pull **telemetry** and a control list from Snowflake through stored procedures, (2) check data quality and derive voice/digital volumes and ratios, (3) select capabilities, calculators, inputs, customer stories and services, (4) run three analyses (Benefits, Tokens, Insights) by creating Value Proposition and Customer Insights Vault sessions server-side, (5) write results to local `CVP_EOP_*` / `CVP_*REALIZED*` tables and **push them to Snowflake** (`PROD_USERDEFINED.CVP`), where the LLM/AI team *presumably* reads them (unconfirmed), and (6) re-run when a user edits the session or the data is stale.
- **EOP**: prospective; uplift to XO level 4 (`XOL_Target`), three analyses (Benefits, Tokens, Insights) per account. Meaning of the acronym unconfirmed.
- **RV = Realized Value**: value already realised; Benefits only plus a **Translate** step (FTE = efficiency value / regional salary; Hours = FTE x 1872; WorkforceReductionRate = FTE / users); has a processing lock EOP lacks.
- **CIV** = Customer Insights Vault (inferred).

## 2. Modules
| Module | Last changed (Dev) | Purpose and key elements |
|---|---|---|
| CVP_Automation_SVC | 2026-11-16 | Orchestrator; exposes REST `/CVP_Automation_SVC/rest/...`: EOP (AccountsNew, AccountsRefresh, DataPreparation, RunAnalyses, Refresh, OnDemandRefresh), RV (same + TranslateImpact), `Pipeline/IngestClosedOpportunities`, `ExerciseSession/ExerciseSession_Update`, `Snowflake/Snowflake_SessionSync` (empty stub). Each REST method -> `<X>_Triggers_StepNN_*` -> numbered `EOP_Process_00..12` / `RV_Process_00..08` |
| CVP_Automation_CS | 2026-03-11 | `AutomationActivity` log; wrappers |
| CVP_Automation_BL | 2026-07-13 | `Automation_LogActivityEntry` (same transaction as caller), `Automation_TruncateActivityLog` |
| CVP_Automation_Analysis_CS | 2026-09-22 | EOP/RV volume-input config (Measure + Formula), salary input config, analysis structures |
| CVP_Automation_EOP_CS | 2026-12-07 | 24 entities: control, telemetry, intermediate, config, Snowflake-mirrored outputs; ~50 wrappers incl. Snowflake dual write |
| CVP_Automation_EOP_BL | 2026-12-07 | ~49 actions in step folders (`EOP_03b_Benefits`, `_03c_Tokens`, `_03d_Insights`, Admin): `EOP_Control_*`, `EOP_Data_Identify*`, `EOP_XOUpLevel_*`, `EOP_BenefitAnalysis_Run`, `EOP_TokenAnalysis_Run`, `EOP_InsightsAnalysis_Run`; 35 references |
| CVP_Automation_RV_CS | 2026-08-13 | RV control, telemetry, outputs; `TryAcquireRVProcessingLock`/`Release...` |
| CVP_Automation_RV_BL | 2026-10-14 | Mirrors EOP_BL; `RV_Results_Translate` |
| CVP_Automation_PIPELINE_BL | 2026-10-14 | `IngestClosedPipeline(StartDate, EndDate)`, `IngestSalesforceDetails` (max 50 records, 5-6 Salesforce calls per row) |
| CVP_Automation_AnalysisBenefits_BL | 2026-11-16 | Service Actions `BenefitAnalysis_*`: creates/executes a Value Proposition ExerciseSession server-side (`CVP_CalculatorRunner_BL.RecalculateAll`, NPV, delayed NPV), returns values and report URLs |
| CVP_Automation_AnalysisInsights_BL | 2026-11-16 | Service Actions `CIVAnalysis_*` (Create, PackageAssets with up to 3 stories, Save, GetURL*) |
| CVP_Automation_AnalysisTokens_BL | 2026-12-07 | Service Actions `TokenAnalysis_*`; uses `CVP_TokenAnalysis_BL` (23 calls) and `CVP_FairUse_CS` |

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Control record (`EOP_Control`, `CVP_SYNC_CONTROL_RV`) | One per account: GARN, Account18Digit, dates of pull, volumes and voice/digital ratios, status, priority, evolution strategy, session keys, CSM |
| Status machine | `Loaded_01` -> `TelemetryReady_02a`/`Failed_02b` -> `QualityChecked_03a`/`Failed_03b` -> `DataPreparationOK_04a`/`Failed_04b` -> `AnalysisReady_05a`/`Failed_05b` -> (RV: `AnalysisTranslated_06a`) -> `NeedRefresh_06`/`90` -> `EditedByUser_07`/`99` |
| Evolution strategy | VoiceOnly, DigitalOnly, BalancedEssential; ratio threshold 0.65 voice/digital (literal) |
| Priority | High, Medium, Low, Advocacy |
| Capability logic | Telemetry field -> Capability, drives voice and/or digital (`*_ConfigCapabilityLogic`) |
| Output tables | `CVP_EOP_XO_UPLEVEL` (one row per account with totals and links), `_CAPABILITY_VALUE`, `_DRIVER_VALUE`, `_TOKENS`, `_SERVICES`, `_SUCCESS_STORY`, `_ASSUMPTION`; RV counterparts |
| Activity log | `AutomationActivity` rows (Tag e.g. EOP_RETRIEVE, EOP_RUN, VP_USERUPDATE) |

## 4. Business rules found (from the recon)
- Triggers run only if `CVP_TimerController_BL.Command_IsActive(CommandTag)`; parameters `BATCH_SIZE`, `PRIORITIZE` come from `TimerCommandParameter`; batching by Max Records, no commit per record, no timeout re-wake.
- Idempotency: delete-all + recreate per control (`EOP_Analysis_CleanUp`) and the status machine; user edits (`ExerciseSession_Update`) re-run Value/Token analyses and set `EditedByUser_07`.
- Benefit analysis defaults hard-coded: BenefitLevel Likely, HurdleRate 10, Duration 5; token volumes = users x ratio x 1150 with ~60 hard-coded percentages/volumes; next pull +1 month; CSM_Name = "Digital CS".
- RV lock `TryAcquireRVProcessingLock` with `IsProcessing`/`ProcessingStartTime`; no stale-lock expiry.
- `RunAnalysis` catches all errors, sets `AnalysisFailed_05b` and logs but keeps `WasSuccess = True`; several Snowflake calls ignore `.Success`.

## 5. Integrations, timers, site properties, roles
- **Exposed REST** (SVC): unauthenticated, GET changes state (see deviations). Caller is almost certainly `CVP_TimerController_SVC.MasterTimer` (cron every 15 min, priority Top, timeout 20 min) doing `HTTPGet(Trigger)` per active `TimerCommand` (loopback, sequential).
- **Consumed**: `CVP_Snowflake_BL.RunSnowflakeSQL` (connection tag "VCOE" hardcoded; user/password in `SnowflakeConnection`, aggregate cached 60 min; SQL by concatenation, full SQL and result JSON logged without purge); Salesforce (`CVP_Salesforce_*`); Value Proposition, Calculator Runner, Connected Insights, Token Analysis, Fair Use.
- Site properties: none in the five modules inspected in the recon; the `.oml` of the four `_CS` modules show only `TenantId`, `TenantName`. `PROD_USERDEFINED.CVP` schema and "VCOE" tag are literals, `AppServerURL` is stored in `EOP_ConfigApps`/`RV_ConfigApps`.
- Roles: none defined; no role checks in the 5 inspected modules.

## 6. Producers and consumers
| Direction | Module | Detail |
|---|---|---|
| Consumes | CVP_Snowflake_BL / _CS (Connector Snowflake) | Snowflake stored procedures and SQL |
| Consumes | CVP_TimerController_BL / _CS | `Command_IsActive`, parameters, scheduler |
| Consumes | CVP_Salesforce_BL / _CS | opportunities, accounts |
| Consumes | CVP_VF_* (Value Framework) | Capability, Calculator, Measure, ValueDriver, ServiceOffer, FunctionalUseCase; `CVP_VF_EOP_CS` expressions |
| Consumes | CVP_ValueProposition_BL / CVP_CalculatorRunner_BL / CVP_ConnectedInsights_BL | create and execute sessions |
| Consumes | CVP_TokenAnalysis_BL, CVP_FairUse_CS | token calculation (23 calls) |
| Consumes | CVP_CustomerStory_* (Customer Advocacy) | stories for outputs |
| Consumed by | CVP_Backoffice_Automation_CW (Backoffice) | operation UI (see cvp-app-backoffice.md) |
| Consumed by | Snowflake / LLM team | via mirrored tables (unconfirmed) |

## 7. Deviations from os-standards (from the recon; severities as there)
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | SVC REST EOP/RV/Pipeline/ExerciseSession | No authentication; GET changes state | `_API` module, OnAuthentication, POST, `/v1/` |
| BLOCKER | EOP_CS `CVP_EOP_*_CreateOrUpdate`, `*_DeleteAll`, `EOP_Control_CreateOrUpdate`; SVC `EOP_Process_02`; SynchronizationSnowflake_BL `SP_*` | SQL built by concatenation, no escaping (injection) | Bind parameters or an escaping helper in CVP_Snowflake_BL |
| BLOCKER | Snowflake_CS `SnowflakeConnection` (other app) | Password in plain text in a Public entity; no role check on writing credentials | Encrypted site property/vault |
| BLOCKER | EOP_BL `EOP_BenefitAnalysis_Run` | Hardcoded production URL for the on-demand refresh link, unauthenticated GET refresh in LLM-facing data | Site property; authenticated endpoint |
| MAJOR | EOP_CS / RV_CS wrappers | Hardcoded `PROD_USERDEFINED.CVP`/"VCOE": Dev may write to the PROD schema | Site Properties per environment |
| MAJOR | Dual write (local then Snowflake) | Not atomic; `.Success` ignored | Outbox/sync flag + retry |
| MAJOR | Trigger loops and TimerController_SVC | No commit per record, no timeout handling, burst catch-up | Commit per account, chunk, `RunNext` from now |
| MAJOR | Analysis*_BL | Server-side copy of the Value Proposition calculation, ~15 REST calls per account | One coarse action owned by Value Proposition |
| MAJOR | EOP_BL, RV_BL | Business assumptions as literals (1150, 1872, ~60 %, HurdleRate 10, XOL_Target 4) | Config entity (`EOP_AssumptionType` exists) |
| MAJOR | Analysis_CS / EOP_CS | ~25 unused references; Core depends on another app's BL; outdated contracts (`NumberAIGuides`, 6 Integer-instead-of-Identifier) | Clean references; move Snowflake writes to BL |
| MAJOR | `.oml` read 2026-12-07: the `_CS` modules hold ~50+ Public wrappers per module with no role check and no Expose Read Only verification (not reported by `oml`) | os-standards §3, §6 | Role check; verify exposure |
| MINOR | `EOP_Control`, `EOP_Telemetry`, `Analysis_CS` entities | No audit attributes (EOP_Control, EOP_Telemetry, RV control and telemetry, 3 Analysis_CS entities); `isActive` without underscore; MeasureId Delete Rule Ignore (recon) | TC-ENT-02; Protect |
| MINOR | RV_CS `TryAcquireRVProcessingLock` | `SELECT ROWCOUNT` likely wrong (`@@ROWCOUNT`), no stale-lock expiry | Test in SQL Sandbox |
| MINOR | Misc | No descriptions; unused `Inputs_*` structures; typos `SnowflakeQueryUnsuscessful`, `DataPerationFailed_04b`; `ValueInputs` Text 2049 vs 2048; inverted "Not found?" label; pseudo-JSON `"{[bool,'text']}"` return | Clean up |
| INFO | RV results may not reach Snowflake | Snowflake node disabled in the 2 RV wrappers opened; `CVP_REALIZED_VALUE_CreateOrUpdate` calls the EOP procedure | Confirm |

## 8. Open questions
1. What does EOP stand for (telemetry `EOP_LEVEL`, "XO UpLevel", `XOL_Target = 4`)? Ask the PO.
2. Does Dev write to `PROD_USERDEFINED`? Depends on the Dev `SnowflakeConnection` "VCOE" row (data).
3. Which Snowflake tables/views does the LLM team read, and who owns the procedures?
4. Are RV results pushed to Snowflake at all?
5. Not verified: `RunSnowflakeSQL` timeout and error outputs, procedure bodies, the other 9 RV Snowflake calls, callers of `SP_*`, `TimerCommand.Trigger` URLs and `Timer` schedules (data rows).

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Pipeline orchestration | REST -> `<Pipeline>_Triggers_StepNN_<Verb>` -> `<Pipeline>_Process_NN_<Step>` gated by `Command_IsActive` | SVC EOP/RV | 2/2 pipelines | Matches TC-ACT-05 |
| Snowflake mirror entities | `CVP_<PIPELINE>_<UPPER_SNAKE>` with UPPER_SNAKE attributes, folder `eOP_Results`; control/config `<PIPELINE>_<Name>` | CVP_EOP_XO_UPLEVEL, EOP_Control | 7/7 EOP outputs, 5/5 RV | Matches TC-ENT-06 |
| Dual write | `_CreateOrUpdate` writes local then calls `RunSnowflakeSQL("CALL ...")`; `_DeleteAll` | CVP_EOP_*_CreateOrUpdate | 12 recon + RV | Matches TC-ACT-06 (conflicts with baseline) |
| RV mirrors EOP | Same structure, `RV_` prefix, FK `CVP_SYNC_CONTROL_RVId` vs `EOP_ControlId` | RV_CS | 1/1 | New (inconsistent FK naming) |
| Status statics with numbered labels | `<NN><a/b>. <Label>` ids and labels | EOP_ControlStatus | 2/2 | New |
| Activity log | Tag Text 16, Description, WasSuccess, UserId | AutomationActivity | 1/1 | Matches TC-OTHER-04 |
| Audit gaps | Control/telemetry and config entities without audit; `isActive` | EOP_Control, EOP_Telemetry | 4 of ~50 entities | Contradicts TC-ENT-02, TC-ATTR-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| EOP | Prospective pipeline to XO level 4; acronym unconfirmed | EOP_Control, XOL_Target |
| RV | Realized Value | RV_CS |
| CIV | Customer Insights Vault | CIVAnalysis_* |
| GARN | Genesys account reference number (inferred) | GARN Text 15 on every control record |
| XO Level / XO UpLevel | Experience Orchestration maturity level and its uplift | CVP_EOP_XO_UPLEVEL |
| C360 telemetry | Customer-360 usage counters from Snowflake | Response_C360TELEMETRY_Record |
| CSM | Customer Success Manager | CSM_Name |
| Control status | Pipeline state per account | EOP_ControlStatus |
