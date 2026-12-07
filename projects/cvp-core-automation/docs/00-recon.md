# CVP Core Automation — Reconnaissance (Dev, read only)

Status: **Parts 1 and 2 done** (all 12 modules + Snowflake connector, Synchronization and Timer Controller). Author: os-architect. Date: 2026-12-04.
Nothing was edited, merged, published or reset. No Pre-prod/Prod reads.

Blocker for completion: Service Studio showed the modal **"Incompatible or missing dependencies
found"** after opening `CVP_Automation_EOP_CS`. Dismiss it with Cancel/Close (not Refresh/Update),
then continue with the 7 modules not yet opened.

## 1. Architecture (inspected: CS, Analysis_CS, PIPELINE_BL, SVC, EOP_CS)
- 12 modules, all type Service; no UI modules; no Timers or Site Properties in the 5 inspected.
- **CVP_Automation_SVC** = orchestrator/entry layer, exposes REST (`/CVP_Automation_SVC/rest/...`):
  - `EOP`: AccountsNew, AccountsRefresh, DataPreparation, RunAnalyses, Refresh, OnDemandRefresh
  - `RV`: same set + TranslateImpact
  - `Pipeline/IngestClosedOpportunities`, `ExerciseSession/ExerciseSession_Update`
  - `Snowflake/Snowflake_SessionSync` (empty stub)
- Each REST method -> step action `<X>_Triggers_StepNN_*` -> numbered process actions:
  - EOP `EOP_Process_00..12`: LoadParameters, ControlRecords, GetTelemetry, QualityCheck,
    Capabilities, Calculators, PrepareInputs, CustomerStories, Services, Assumptions,
    ProduceAnalyses, CheckIfReady, Refresh Value/Token
  - RV `RV_Process_00..08` (08 = ProduceTranslation)
- Caller of the endpoints is not visible in OutSystems (no timers): presumably an external scheduler.
- Gating: runs only if `CVP_TimerController_BL.Command_IsActive(CommandTag)`; parameters
  (BATCH_SIZE, PRIORITIZE) from `CVP_TimerController_CS.TimerCommand/TimerCommandParameter`.
- SVC references: CVP_Automation_CS/BL, EOP_CS/BL, RV_*, CVP_Snowflake_BL (`RunSnowflakeSQL`),
  CVP_TimerController_*, CVP_Salesforce_*. Direction SVC -> BL -> CS looks right.
- EOP_CS (Core) depends on CVP_Snowflake_BL (another app's BL): coupling.
- PIPELINE_BL: `IngestClosedPipeline(StartDate, EndDate)`, `IngestSalesforceDetails` (max 50 records,
  5–6 Salesforce calls per row).
- CVP_Automation_CS: `AutomationActivity` (+ CreateOrUpdate/Delete/ToggleActive).
- Analysis_CS: `EOP_/RV_AnalysisVolumeInputConfig` (MeasureId + Formula), `ConfigurationAnalysisSalaryInput`.
- EOP and RV: two parallel pipelines (Control + Telemetry + Analysis + Results). Meaning of the
  acronyms NOT confirmed.

## 2. Data model (EOP_CS, 24 entities)
- Control/staging: `EOP_Control` (GARN, Account18Digit, status, priority, strategy, volumes, session
  keys, CSM_Name), `EOP_Telemetry` (C360 columns 1:1 UPPER_SNAKE).
- Statics: `EOP_ControlStatus` state machine (Loaded_01, TelemetryReady_02a/Failed_02b,
  DataPreparationOK_04a, AnalysisReady_05a/Failed_05b, NeedRefresh_06, EditedByUser_07),
  `EOP_ControlPriority`, `EOP_EvolutionStrategy`, `EOP_AssumptionType`.
- Intermediate: `EOP_AnalysisCalculator/Capability/InputsValue/Stories/Tokens`.
- Config: `EOP_ConfigApps`, `_ConfigCapabilityLogic`, `_ConfigInputsTemplate`, `_ConfigStoryDetail`,
  `_ConfigStorySelection`, `_ConfigTokenCapability`.
- **Output (likely LLM-facing mirror)**, folder `eOP_Results`: `CVP_EOP_CAPABILITY_VALUE`,
  `_DRIVER_VALUE`, `_SERVICES`, `_SUCCESS_STORY`, `_TOKENS`, `_XO_UPLEVEL` (per-account summary),
  `_ASSUMPTION`.

## 3–4. Collection, processing, Snowflake
- Inbound: `CVP_Snowflake_BL.RunSnowflakeSQL(SQL, ConnectionTag="VCOE", ...)` runs stored procedures
  (`CVP_SYNC_CONTROL_EOP_NEW_ACCOUNTS`, `CVP_EOP_C360_TELEMETRY_REFRESH`); JSON result deserialised
  and written via `_CS` wrappers.
- Outbound: **dual write** in the `_CS` wrappers: local entity first, then a Snowflake stored procedure
  (`CVP_SUCCESS_STORY_CREATE`, `CVP_TOKENS_DELETE_ALL`, `CVP_SYNC_CONTROL_EOP_UPDATE`...).
  Synchronous, one record at a time, **not atomic**.
- Idempotency: DeleteAll + recreate per control (`EOP_Analysis_CleanUp`) and the status machine.
- Batching via BATCH_SIZE (Max Records); no CommitTransaction, no timeout/re-wake.
- Errors: `RunAnalysis` catches all, sets `AnalysisFailed_05b` and logs, but `WasSuccess` stays True;
  several Snowflake calls ignore `.Success`.
- Analyses per account (`EOP_Process_10`): `EOP_BenefitAnalysis_Run`, `EOP_InsightsAnalysis_Run`,
  `EOP_TokenAnalysis_Run` (in EOP_BL, not opened).
- User edits: `ExerciseSession_Update` -> re-runs value/token analysis, status `EditedByUser_07`.

## 5. Exposure to the LLM
No REST API serves the data. The LLM most likely reads Snowflake tables in `PROD_USERDEFINED.CVP`
(written by stored procedures); OutSystems `CVP_EOP_*` tables mirror them. **Unconfirmed.**

## 6. Logging, security, configuration
- Logging: each trigger writes an `AutomationActivity` (Tag e.g. EOP_RETRIEVE, EOP_RUN,
  VP_USERUPDATE) via `Automation_LogActivityEntry`; Description (2048) appended, can overflow.
- Security: all SVC REST services `Authentication = None`, GET changes state; only a known active
  CommandTag protects them.
- Config: `PROD_USERDEFINED.CVP` and ConnectionTag "VCOE" hardcoded; thresholds are literals
  (0.65 voice/digital ratio, +1 month next pull, CSM_Name = "Digital CS").

## 7. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | SVC REST EOP/RV/Pipeline/ExerciseSession | No authentication; GET changes state | `_API` module, OnAuthentication, POST, `/v1/` |
| BLOCKER | EOP_CS `CVP_EOP_*_CreateOrUpdate`, `*_DeleteAll`, `EOP_Control_CreateOrUpdate`; SVC `EOP_Process_02` | Snowflake SQL built by text concatenation, no escaping (injection; apostrophe breaks call) | Bind parameters or one escaping helper in CVP_Snowflake_BL |
| MAJOR | Same actions | Hardcoded `PROD_USERDEFINED.CVP`/"VCOE": Dev may write to PROD schema | Site Properties per environment |
| MAJOR | Dual write | Not atomic; `.Success` ignored | Outbox/sync flag + retry, or check and raise |
| MAJOR | Trigger loops | No commit per record, no timeout handling | Commit per account, chunk, re-trigger |
| MAJOR | Analysis_CS / EOP_CS | ~25 unused references; Core depends on another app's BL | Clean references; move Snowflake writes to BL |
| MINOR | All 5 | No descriptions; AutomationActivity audit descriptions say "calculator" | Add descriptions |
| MINOR | Analysis_CS, EOP_Control, EOP_Telemetry | No audit attributes; MeasureId Delete Rule = Ignore | TC-ENT-02; Protect |
| MINOR | Structures/exceptions | Unused `Inputs_*`; typo `SnowflakeQueryUnsuscessful`; 3 "Integer instead of Identifier" | Clean up |
| MINOR | Triggers | `If` "Not found?" inverted; REST result is pseudo-JSON `"{[bool,'text']}"` | Fix label; return a structure |

## 8. Extension points
1. New numbered step `EOP_Process_NN_*`/`RV_Process_NN_*` in SVC + REST trigger gated by `Command_IsActive`.
2. New output table `CVP_EOP_<X>` in EOP_CS with `_CreateOrUpdate`/`_DeleteAll` + new Snowflake procedure.
3. Analysis logic in `_Analysis*_BL` / `EOP_BL`.
4. New pipeline copying the EOP/RV pattern (`_CS` + `_BL` + SVC folder).

Risks: reusing the pattern copies the BLOCKERs; Snowflake procedures live outside OutSystems;
Dev may write to the PROD schema.

## Open questions
1. Who/what calls the SVC endpoints, and on what schedule?
2. Does Dev really write to `PROD_USERDEFINED`?
3. What do EOP and RV stand for; which Snowflake tables/views does the LLM team read?
4. Who owns the Snowflake procedures?
5. Does the new feature add a pipeline, an analysis, or an output table?

## Not verified
Not opened: CVP_Automation_BL, EOP_BL, RV_CS, RV_BL, AnalysisBenefits_BL, AnalysisInsights_BL,
AnalysisTokens_BL, CVP_Snowflake_BL/_CS, CVP_SynchronizationSnowflake_BL, CVP_TimerController_*.
Also: `RunSnowflakeSQL` internals, external scheduler, Advanced SQL text (redacted by tool),
Snowflake side, full RV flow.

---

# Part 2 — remaining modules (Dev, read only, 2026-12-04)
Adds to Part 1. Also inspected `CVP_TimerController_SVC` (holds the scheduler). Nothing edited, saved or published.
The "Incompatible or missing dependencies" dialog did NOT appear in this pass.

## Modules
| Module (app) | Purpose and key elements |
|---|---|
| CVP_Snowflake_CS (Connector Snowflake) | `SnowflakeConnection` (Tag, Host, Account, Warehouse, Database, Scheme, Role, Port, Username, **Password Text(512) plain text**, CanRead, CanWrite, audit). `SnowflakeActivityLogEntry` (UserId, ModuleName, ConnectionTag, TimeStamp, SQLStatement Text4096, WasSuccessful, StatusMessage, DataReturned Binary). CRUD wrappers only. |
| CVP_Snowflake_BL | `RunSnowflakeSQL(ConnectionTag, ModuleName, UserId, SQLStatement) -> Success, ResultingJSON`, wraps extension `SnowflakeConnector.RunQuery`. Exception `SnowflakeConnectionNotFound`. |
| CVP_SynchronizationSnowflake_BL (Core Synchronization) | On-demand **push OutSystems -> Snowflake** of Value Framework master data: `SP_<Calculator/Capability/ValueDriver/ServiceOffer/FunctionalUseCase>_CreateOrUpdate/ToggleActive` + link tables `SP_<A>To<B>_*`. Calls `PROD_USERDEFINED.CVP.CVP_VF_*`; logs `SyncActivity`. No timers; callers are in other apps. |
| CVP_TimerController_CS/_BL/_SVC | CS: `Timer` (Tag, SyncTimerFrequencyId, RanLast, RunNext, Is_Active), static `TimerFrequency` (15–120 min), `TimerCommand` (Tag, **Trigger = URL**, Order, Is_Active), `TimerCommandParameter`, `TimerActivity`. BL: `Command_IsActive`, `Timer_Reset`, `LogTimerActivityEntry`. SVC: scheduler. |
| CVP_Automation_EOP_BL | ~49 actions in step folders (`EOP_03b_Benefits`, `_03c_Tokens`, `_03d_Insights`, Admin): `EOP_Control_*`, `EOP_Data_Identify*`, `EOP_XOUpLevel_*`, `Admin_*`. 35 references (~20 Core modules of other apps). |
| CVP_Automation_AnalysisBenefits_BL | Service Actions `BenefitAnalysis_*`: creates/executes a Value Proposition ExerciseSession server-side (`CVP_CalculatorRunner_BL.RecalculateAll`, NPV, delayed NPV); returns values by capability/driver/overall + report URLs. |
| CVP_Automation_AnalysisInsights_BL | Service Actions `CIVAnalysis_*` (Customer Insights Vault: Create, PackageAssets with up to 3 stories, Save, GetURL*). |
| CVP_Automation_AnalysisTokens_BL | Service Actions `TokenAnalysis_*` (SetInputVolume/Parameters, Execute, GetTokenByCapability/Overall). Uses `CVP_TokenAnalysis_*`, `CVP_FairUse_CS`. |
| CVP_Automation_RV_CS | **RV = Realized Value.** `CVP_SYNC_CONTROL_RV` (+IsProcessing, ProcessingStartTime), `CVP_TELEMETRY_RV`; outputs `CVP_REALIZED_VALUE`, `CVP_CAPABILITY_REALIZED_VALUE`, `CVP_DRIVER_REALIZED_VALUE`, `CVP_REALIZED_VALUE_ANALYSIS_DATA`, `CVP_REALIZED_VALUE_TRANSLATION`. Lock `TryAcquireRVProcessingLock`/`Release...`. |
| CVP_Automation_RV_BL | Mirrors EOP_BL. `RV_Results_Translate`: FTE = efficiency value / regional salary, Hours = FTE x 1872, WorkforceReductionRate = FTE / users. |
| CVP_Automation_BL | `Automation_LogActivityEntry` (pass-through to AutomationActivity_CreateOrUpdate, same transaction as the caller), `Automation_TruncateActivityLog`. |

**EOP vs RV:** EOP is prospective (uplift to XO level 4, `XOL_Target=4`, 3 analyses: Benefits, Tokens, Insights).
RV measures value already realised (Benefits only + Translate step; has a processing lock EOP lacks).
CIV = Customer Insights Vault (inferred).

## Snowflake integration (`RunSnowflakeSQL`)
- Auth: user/password from `SnowflakeConnection` by Tag; aggregate **cached 60 min** (rotation takes up to 1 h). `CanRead`/`CanWrite` never checked.
- Timeout: not set on the node (extension default, unverified). **No parameter binding** (root cause of the injection BLOCKER).
- Logging: every call stores full SQL + full result JSON (binary) in `SnowflakeActivityLogEntry`; no purge; in the caller's transaction (lost on rollback).
- Errors: connection not found -> log + raise; query failure -> `Success=False`, generic message, connector detail dropped.
- Connection tag in use: `"VCOE"` only, hardcoded in all callers. No site properties in the Snowflake/Sync modules.

## Scheduler (who calls the SVC endpoints)
- `CVP_TimerController_SVC.MasterTimer`: cron `0,15,30,45 * * * *`, priority Top, timeout 20 min.
- `RunAvailableTimers` reads active `Timer` with `RunNext <= now + 1 min` (no Max Records); `Timer_Reset` sets
  `RunNext = old RunNext + frequency`; `RunCommandsForTimer` calls `ardoHTTP.HTTPGet(Trigger)` per active
  `TimerCommand`, in Order, replacing `{CommandTag}`. Synchronous, sequential, no credentials.
- So the endpoints are almost certainly called by this timer via HTTP loopback; the endpoints then check `Command_IsActive`.
- Risks: one failing call aborts the loop and (no commit) rolls back RunNext/TimerActivity, so it repeats every 15 min;
  RunNext advances from the old value (burst catch-up after an outage); long pipelines can hit the 20 min timeout;
  master `TimerActivity.WasSuccess` is never set to True.

## Analyses (EOP_BL `*_Run`, per EOP_ControlId)
- Benefit: find/create ExerciseSession by `SessionKey_Value`; hardcoded BenefitLevel Likely, HurdleRate 10, Duration 5; writes
  `CVP_EOP_CAPABILITY_VALUE`, `_DRIVER_VALUE` (row by row) and `CVP_EOP_XO_UPLEVEL`.
- Tokens: volumes = users x ratio x **1150**; ~60 hardcoded percentages/volumes; writes `EOP_AnalysisTokens`, `CVP_EOP_TOKENS`, totals + links to XO_UPLEVEL.
- Insights: creates/loads CIV session (`SessionKey_Stories`), packages 3 stories + AI showcase; `Link_InsightsVault(_Report)`.

## Likely LLM-facing data (unconfirmed)
`CVP_EOP_XO_UPLEVEL` (one row per account, totals + report links), `CVP_EOP_CAPABILITY_VALUE`, `_DRIVER_VALUE`, `_TOKENS`,
`_SUCCESS_STORY`, `_SERVICES`, `_ASSUMPTION`; Value Framework master data `CVP_VF_*`.
**RV may not reach Snowflake:** in the 2 RV wrappers opened (of 11 that call Snowflake) the `RunSnowflakeSQL` node is **disabled**,
and `CVP_REALIZED_VALUE_CreateOrUpdate` still calls the EOP procedure with EOP-only attributes. Needs confirmation.
Dev writing to `PROD_USERDEFINED`: the literal is in every SQL; the answer depends on the Dev `SnowflakeConnection` "VCOE" row (data, not read).

## Additional deviations
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | Snowflake_CS.SnowflakeConnection | Password in plain text in a Public, readable entity | Encrypted site property/vault read only in Snowflake_BL; entity not public |
| BLOCKER | Snowflake_CS `SnowflakeConnection_CreateOrUpdate` (public) | No role check on writing credentials | Role check; admin-only wrapper |
| BLOCKER | EOP_BL `EOP_BenefitAnalysis_Run` | Hardcoded prod URL `https://value.genesys.com/...EOP_OnDemandRefresh?Control_ID=` prefixed by `AppServerURL` (malformed); unauthenticated GET refresh link in LLM-facing data | Site property; authenticated endpoint |
| MAJOR | RunSnowflakeSQL | Full SQL/result logged, no purge; error detail dropped | Log level, purge timer, keep error message |
| MAJOR | TimerController_SVC | Sync HTTP chain in one timer; no per-command handling/commit/timeout check; burst catch-up | Try/catch per command, commit per timer, RunNext from now, async trigger |
| MAJOR | EOP_BL, RV_BL | Business assumptions as literals (1150, 1872, ~60 %, HurdleRate 10, XOL_Target 4) | Config entity (`EOP_AssumptionType` exists) |
| MAJOR | EOP_BL | Outdated contract: removed attribute `NumberAIGuides` silently ignored; 6 Integer-instead-of-Identifier | Refresh references; review token inputs |
| MAJOR | SynchronizationSnowflake_BL `SP_*` | `WasSuccess=True` hardcoded; names unescaped | Check Success; escaping helper |
| MAJOR | Analysis*_BL | Server-side copy of ValueProposition calculation (NPV...); ~15 REST calls per account | One coarse action owned by ValueProposition |
| MINOR | RV_CS `TryAcquireRVProcessingLock` | `SELECT ROWCOUNT` likely wrong (`@@ROWCOUNT`); no stale-lock expiry | Test in SQL Sandbox |
| MINOR | Automation_BL / Timer / Sync logs | Logs lost with the caller's transaction | Separate transaction |
| MINOR | All modules | No descriptions; audit descriptions copy-pasted ("calculator") | Add descriptions |

## Open questions (remaining)
- Meaning of EOP (evidence: telemetry `EOP_LEVEL`, "XO UpLevel", `XOL_Target=4`): ask the PO.
- Dev `SnowflakeConnection` "VCOE" target database; `TimerCommand.Trigger` URLs and `Timer` schedules (data rows, not read).
- Are RV results really not pushed to Snowflake (disabled nodes)? Who owns the Snowflake procedures? Which tables does the LLM team read?
- Not verified: extension default timeout/error outputs, procedure bodies, the other 9 RV Snowflake calls, `TryAcquire...` SQL behaviour, callers of `SP_*`.
- Service Studio note: `CVP_Automation_EOP_BL` and `CVP_Automation_AnalysisTokens_BL` opened as "unsaved" (reference update on open); close with Don't Save.
