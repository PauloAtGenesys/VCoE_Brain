# CVP Core Automation — Known issues backlog

Source: [00-recon.md](00-recon.md) (reconnaissance of 2026-12-04, Dev, read only).
Status of every item: **Open, deferred** (not part of the current feature). Each needs its own card
and an approved scope before any change. Rule for new work: do not copy these patterns into new code.

| ID | Sev | Module / element | Issue | Proposed fix |
|---|---|---|---|---|
| KI-01 | BLOCKER | SVC REST (EOP, RV, Pipeline, ExerciseSession) | No authentication; GET changes state; only a known active CommandTag protects them | `_API` module with OnAuthentication, POST, versioned `/v1/` (the timer must send the credential) |
| KI-02 | BLOCKER | EOP_CS `CVP_EOP_*_CreateOrUpdate`/`_DeleteAll`, `EOP_Control_CreateOrUpdate`; SVC `EOP_Process_02`; Sync `SP_*` | Snowflake SQL built by text concatenation, no escaping (injection; an apostrophe breaks the call) | Bind parameters in `RunSnowflakeSQL`, or one escaping helper in CVP_Snowflake_BL |
| KI-03 | BLOCKER | Snowflake_CS `SnowflakeConnection` | Password in plain text in a Public, readable entity | Encrypted site property/vault, read only in Snowflake_BL; entity not public |
| KI-04 | BLOCKER | Snowflake_CS `SnowflakeConnection_CreateOrUpdate` | Public, no role check on writing credentials | Role check; admin-only wrapper |
| KI-05 | BLOCKER | EOP_BL `EOP_BenefitAnalysis_Run` | Hardcoded prod URL (`value.genesys.com/...EOP_OnDemandRefresh?Control_ID=`) prefixed by `AppServerURL` (malformed); unauthenticated GET refresh link stored in LLM-facing data | Site property; authenticated endpoint |
| KI-06 | MAJOR | EOP_CS / SVC / Sync | `PROD_USERDEFINED.CVP` and ConnectionTag `VCOE` hardcoded; Dev may write to the PROD schema (to verify) | Site properties per environment |
| KI-07 | MAJOR | `_CS` wrappers (dual write) | Not atomic; `.Success` ignored in some; rollback leaves Snowflake out of step | Outbox/sync flag + retry, or check Success and raise |
| KI-08 | MAJOR | SVC trigger loops | No CommitTransaction per record, no timeout handling; one exception rolls back the batch | Commit per account, chunk, re-trigger |
| KI-09 | MAJOR | TimerController_SVC | Sync HTTP chain in one timer; no per-command handling; failure rolls back RunNext so it repeats every 15 min; RunNext from old value (catch-up bursts); 20 min timeout; master WasSuccess never True | Try/catch per command, commit per timer, RunNext from now, async trigger |
| KI-10 | MAJOR | `RunSnowflakeSQL` | Full SQL and result logged with no purge; error detail dropped; connection cached 60 min; CanRead/CanWrite never checked | Log level setting, purge timer, keep error message, check flags |
| KI-11 | MAJOR | EOP_BL, RV_BL | Business assumptions as literals (1150, 1872, ~60 percentages, HurdleRate 10, XOL_Target 4, 0.65, "Digital CS") | Config entity (`EOP_AssumptionType` exists) |
| KI-12 | MAJOR | EOP_BL | Removed attribute `NumberAIGuides` silently ignored; 6 Integer-instead-of-Identifier warnings | Refresh references; review token inputs |
| KI-13 | MAJOR | SynchronizationSnowflake_BL `SP_*` | `WasSuccess=True` hardcoded; names unescaped | Check Success; escaping helper |
| KI-14 | MAJOR | Analysis*_BL | Server-side copy of ValueProposition calculation (NPV...); ~15 REST calls per account | One coarse action owned by ValueProposition |
| KI-15 | MAJOR | Analysis_CS, EOP_CS | ~25 unused references; Core (EOP_CS) depends on another app's BL | Clean references; move Snowflake writes to BL |
| KI-16 | MAJOR | RV_CS `CVP_REALIZED_VALUE_*` wrappers | `RunSnowflakeSQL` node disabled in the 2 wrappers inspected; `CVP_REALIZED_VALUE_CreateOrUpdate` calls the EOP procedure (to verify: do RV results reach Snowflake?) | Verify, then fix or document |
| KI-17 | MINOR | RV_CS `TryAcquireRVProcessingLock` | `SELECT ROWCOUNT` likely wrong (`@@ROWCOUNT`); no stale-lock expiry | Test in SQL Sandbox |
| KI-18 | MINOR | Automation_BL, Timer, Sync logs | Logs in the caller's transaction, lost on failure; AutomationActivity Description (2048) can overflow | Separate transaction; truncate |
| KI-19 | MINOR | Analysis_CS, EOP_Control, EOP_Telemetry, TimerController | No/optional audit attributes (TC-ENT-02); `MeasureId` Delete Rule Ignore | Add audit attributes; Protect |
| KI-20 | MINOR | All modules | No descriptions; audit descriptions say "calculator" (copy-paste) | Add descriptions |
| KI-21 | MINOR | Structures, exceptions, triggers | Unused `Inputs_*`; typo `SnowflakeQueryUnsuscessful`; inverted `If` label "Not found?"; REST result as pseudo-JSON `"{[bool,'text']}"` | Clean up; return a structure |
| KI-22 | MINOR | Naming | Account id as `ACCOUNT_18DIGIT_ID`/`Account18Digit`/`Account_18Digit`; `isActive` lowercase; RV FK `CVP_SYNC_CONTROL_RVId` vs `EOP_ControlId` | Align (Paulo decides the convention) |

## To verify before tackling
- Which database the Dev `SnowflakeConnection` "VCOE" points to (KI-06).
- `TimerCommand.Trigger` URLs and `Timer` schedules (data rows).
- Snowflake procedure bodies and owners; extension default timeout.
- Open in Service Studio at the end of the recon: `CVP_Automation_EOP_BL` and `CVP_Automation_AnalysisTokens_BL` showed
  "unsaved" after opening (reference update); close with Don't Save.

## KPI Reconciliation addon (UseCaseValueProposition / CVP_VF_Relationships_CS / CVP_CalculatorRunner_BL)
Full detail: [01-kpi-reconciliation-assessment.md](01-kpi-reconciliation-assessment.md) (ids KR-01..KR-14).
**Fix KR-02 before exporting KPI data** (only the first KPI per calculator gets rows). KR-01 is an IDOR BLOCKER (pre-existing pattern).
Status: Open, deferred unless the new feature's scope includes them.

## Found during the design of the KPI snapshot (os-architect, 2026-12-04)
| ID | Sev | Element | Issue | Fix |
|---|---|---|---|---|
| KR-15 | BLOCKER | CVP_VF_Relationships_CS <-> CVP_BenefitAnalysis_CS | Core cycle (each references the other); pre-existing, the snapshot design does not worsen it | Break the cycle (ADR + refactor); separate card |
| KR-16 | MAJOR | KPIReconciliation aggregate | INNER join on CapabilityCalculator: a calculator in N capabilities has its improvement counted N times (design reproduces it for parity; Q18 for the PO) | Join once per calculator or de-duplicate |
| KR-17 | MINOR | RecalculateAll | `HasError` / `ErrorMessage` outputs never set | Set them |
| KR-18 | MINOR | RecalculateAll, popup | `CalculatorPerformanceMetric.Is_Active` ignored | Filter on it (needs PO rule) |
| KR-19 | INFO | RecalculateAll, popup | Both cut off silently at Max 50 records | Remove/raise limit or fail loudly |

