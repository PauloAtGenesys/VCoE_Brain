# CVP_Automation_RV_CS — data model

Source: local `.oml` (Dev export, last modified 2026-08-13), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b); logic from `projects/cvp-core-automation/docs/00-recon.md`. App: CVP Core Automation ([../02-apps/cvp-core-automation.md](../02-apps/cvp-core-automation.md)). Service module.
Purpose: data of the **RV pipeline** (**Realized Value**: value a customer already gets from deployed capabilities, from telemetry), mirroring the EOP model with a processing lock and a translation step (value to FTE and hours). Shares the Snowflake dual-write pattern (TC-ENT-06, TC-ACT-06).
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Control and staging (Public)
| Entity | Attributes | FK |
|---|---|---|
| CVP_SYNC_CONTROL_RV | GARN Text 15 mandatory; Account18Digit 18; isActive mandatory; **HasSuccessStory Boolean mandatory**; DatePullInitial/Last/Next, DateResults; VoiceVolume, DigitalVolume, TotalInteractionVolume Long; VoiceRatio, DigitalRatio Decimal(37,8); Session_Key Text 16; CSM_Name 64; **IsProcessing** Boolean, **ProcessingStartTime** DateTime (lock). No audit | StatusId -> RV_ControlStatus; EmployedStrategyId -> RV_Strategy; ControlPriorityId -> RV_ControlPriority (**mandatory**) |
| CVP_TELEMETRY_RV | same telemetry columns as EOP_Telemetry (GARN, ACCOUNT_18DIGIT_ID, ACCOUNT_USER_CNT, license model/tier, EOP_LEVEL, 18 usage counters) | CVP_SYNC_CONTROL_RVId |
Statics (same shape and labels as EOP): `RV_ControlStatus` Loaded_01(1), TelemetryReady_02a(2), TelemetryFailed_02b(3), QualityChecked_03a(4), QualityFailed_03b(5), DataPreparationOK_04a(6), DataPerationFailed_04b(7), AnalysisReady_05a(8), AnalysisFailed_05b(9), **AnalysisTranslated_06a(10)**, NeedRefresh_90(90), EditedByUser_99(99); `RV_ControlPriority` High, Medium, Low, Advocacy; `RV_Strategy` VoiceOnly, DigitalOnly, BalancedEssential; `RV_AssumptionType` Value, Tokens, SuccessStories (no FK uses it in this module).

## Intermediate and configuration (Public except noted; FK CVP_SYNC_CONTROL_RVId)
`RV_AnalysisCalculator`, `RV_AnalysisCapability` (HasVoice, HasDigital), `RV_AnalysisInputsValue` (MeasureId, MeasureValue); `RV_ConfigApps` (ExerciseTypeValue mandatory, AppServerURL 256), `RV_ConfigCapabilityLogic` (TelemetryField, CapabilityId, DrivesVoice, DrivesDigital), `RV_ConfigInputsTemplate` (**private**, ValueInputs Text 2049).

## Output entities (Public; audit; Is_Active; GARN mandatory)
| Entity | Content |
|---|---|
| CVP_REALIZED_VALUE | XOL_Current Text 2; Total_Value_Annual/5Year/5Year_NPV/5Year_OppyCost; Link_Value, Link_Value_Report, Link_OnDemandRefresh Text 512 |
| CVP_CAPABILITY_REALIZED_VALUE | CAPABILITY_ID; VALUE_ANNUAL, VALUE_5YEAR, _NPV, _OPPYCOST |
| CVP_DRIVER_REALIZED_VALUE | DRIVER_ID; same values; CAPABILITY_LIST 256 |
| CVP_REALIZED_VALUE_ANALYSIS_DATA | Currency; Voice_ and Digital_ Salary, AHT, AHT_Impact, CR_Impact, Subtotal, Total; Total_Impact, Total_Value, Total_FTE |
| CVP_REALIZED_VALUE_TRANSLATION | CapabilityNumber Integer; TotalAnnualValue_Efficiency, _Loyalty; RegionalAverageSalary; FTE; Hours; WorkforceReductionRate |
Unlike EOP the RV outputs have **no `IS_RV` flag** and their FK is `CVP_SYNC_CONTROL_RVId`.

```mermaid
erDiagram
  CVP_SYNC_CONTROL_RV ||--o{ CVP_TELEMETRY_RV : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ RV_AnalysisCalculator : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ RV_AnalysisCapability : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ RV_AnalysisInputsValue : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ CVP_REALIZED_VALUE : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ CVP_CAPABILITY_REALIZED_VALUE : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ CVP_DRIVER_REALIZED_VALUE : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ CVP_REALIZED_VALUE_ANALYSIS_DATA : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV ||--o{ CVP_REALIZED_VALUE_TRANSLATION : CVP_SYNC_CONTROL_RVId
  CVP_SYNC_CONTROL_RV }o--o| RV_ControlStatus : StatusId
  CVP_SYNC_CONTROL_RV }o--o| RV_Strategy : EmployedStrategyId
  CVP_SYNC_CONTROL_RV }o--|| RV_ControlPriority : ControlPriorityId
```

## Logic
`<Entity>_CreateOrUpdate/_Delete/_DeleteAll` (Snowflake dual write; per recon the Snowflake call is disabled in the two RV wrappers opened and `CVP_REALIZED_VALUE_CreateOrUpdate` still calls the EOP procedure), `CVP_SYNC_CONTROL_RV_ToggleActive`, `RV_AnalysisCapability_Get`. Private lock pair: `TryAcquireRVProcessingLock(CVP_SYNC_CONTROL_RVId) -> RowsUpdated` (Advanced SQL setting IsProcessing/ProcessingStartTime; recon: `SELECT ROWCOUNT` probably wrong, no stale-lock expiry) and `ReleaseRVProcessingLock`. 11 `<Entity>NotFound` exceptions. Site properties `TenantId`, `TenantName`.
