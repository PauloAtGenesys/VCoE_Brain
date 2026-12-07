# CVP_Automation_EOP_CS — data model

Source: local `.oml` (Dev export, last modified 2026-12-07), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b); logic read in `projects/cvp-core-automation/docs/00-recon.md`. App: CVP Core Automation ([../02-apps/cvp-core-automation.md](../02-apps/cvp-core-automation.md)). Service module.
Purpose: data of the **EOP pipeline** (prospective value uplift per account; EOP is inferred to relate to "XO level 4", meaning unconfirmed): control record per account, telemetry from Snowflake, intermediate analysis rows, configuration, and **output tables mirrored to Snowflake** (TC-ENT-06 convention).
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*). 24 server entities, 4 statics, ~50 Public wrappers.

## Control and staging
| Entity | Attributes | FK |
|---|---|---|
| EOP_Control (Public) | GARN Text 15 mandatory; Account18Digit Text 18; **isActive** Boolean mandatory (naming: not `Is_Active`); DatePullInitial/Last/Next, DateResults DateTime; VoiceVolume, DigitalVolume, TotalInteractionVolume Long; VoiceRatio, DigitalRatio Decimal(37,8); SessionKey_Value, SessionKey_Tokens, SessionKey_Stories Text 32; CSM_Name Text 64. **No audit attributes** | StatusId -> EOP_ControlStatus; PriorityId -> EOP_ControlPriority; EvolutionStrategyId -> EOP_EvolutionStrategy |
| EOP_Telemetry (Public) | GARN 15; ACCOUNT_18DIGIT_ID 18; ACCOUNT_USER_CNT; ACCOUNT_LICENSE_MODELS 50; LICENSE_TIER 50; EOP_LEVEL; 22 usage counters (AI_GUIDES, AI_VIRTUAL_AGENT, AI_AGENTIC_VIRTUAL_AGENT, AGENT_COPILOT, SUPERVISOR_COPILOT, AI_VIRTUAL_SUPERVISOR, GPE, GPR, JOURNEY_MGMT, VOICE, VOICEBOT, CHATBOT, STA, SPEECH_IVR, WEB_MESSAGING, EMAIL, SMS, OPEN_SOCIAL_MESSAGING_APPS) all Long; columns 1:1 with the Snowflake C360 telemetry view. No audit | EOP_ControlId |
Statics: `EOP_ControlStatus` Loaded_01(1), TelemetryReady_02a(2), TelemetryFailed_02b(3), QualityChecked_03a(4), QualityFailed_03b(5), DataPreparationOK_04a(6), DataPerationFailed_04b(7, typo), AnalysisReady_05a(8), AnalysisFailed_05b(9), NeedRefresh_06(10), EditedByUser_07(11); `EOP_ControlPriority` High(1), Medium(2), Low(3), Advocacy(4); `EOP_EvolutionStrategy` VoiceOnly(1), DigitalOnly(2), BalancedEssential(3); `EOP_AssumptionType` Value(1), Tokens(2), SuccessStories(3).

## Intermediate analysis rows (Public; audit CreatedBy/On, UpdatedBy/On optional DateTime; Is_Active; FK EOP_ControlId on all)
`EOP_AnalysisCalculator` (CalculatorId mandatory), `EOP_AnalysisCapability` (CapabilityId mandatory, HasVoice, HasDigital), `EOP_AnalysisInputsValue` (MeasureId mandatory, MeasureValue Decimal), `EOP_AnalysisStories` (CustomerStory_One/Two/ThreeId all mandatory), `EOP_AnalysisTokens` (TokenCapability Text 50, VolumeCount, TokenCount, CostCount).

## Configuration (Public except where noted)
`EOP_ConfigApps` (ExerciseTypeValue, ExerciseTypeToken, ExerciseTypeStories mandatory; ValueApplicationTemplate -> FunctionalUseCase; **AppServerURL Text 256**), `EOP_ConfigCapabilityLogic` (TelemetryField Text 64, CapabilityId, DrivesVoice, DrivesDigital), `EOP_ConfigInputsTemplate` (**private**; ValueInputs Text 2049 (typo, 2048 elsewhere), TokenInputs, StoriesInputs Text 2048: serialised input templates), `EOP_ConfigStoryDetail` (CustomerStoryId, AccountId, CommonAccountName 50, KeyStatement 512, three callouts 256, URL 512), `EOP_ConfigStorySelection` (12 CustomerStory FKs: three stories per region APAC, EMEA, LATAM, NORAM), `EOP_ConfigTokenCapability` (CapabilityName 128, UnitExpression 64, CapabilityId).

## Output entities, folder `eOP_Results` (mirrored to Snowflake; UPPER_SNAKE attributes; Public; audit; Is_Active; FK EOP_ControlId; GARN Text 15 mandatory)
| Entity | Content |
|---|---|
| CVP_EOP_XO_UPLEVEL | per account: XOL_Current, XOL_Target Text 2; Total_Value_Annual, _5Year, _5Year_NPV, _5Year_OppyCost Decimal(37,8); Total_AITokens Long; Link_AIValue, _Report, Link_AIResources, _Report, Link_InsightsVault, _Report, Link_OnDemandRefresh2 Text 512 |
| CVP_EOP_CAPABILITY_VALUE | CAPABILITY_ID; VALUE_ANNUAL, VALUE_5YEAR, VALUE_5YEAR_NPV, VALUE_5YEAR_OPPYCOST; IS_EOP |
| CVP_EOP_DRIVER_VALUE | DRIVER_ID (ValueDriver); same values; CAPABILITY_LIST Text 256; IS_EOP |
| CVP_EOP_TOKENS | CAPABILITY_ID; TOKEN_SKU 64; CAPABILITY_MEASURE 64; CAPABILITY_CONSUMPTION, CAPABILITY_TOKENS Long; IS_EOP |
| CVP_EOP_SERVICES | CAPABILITY_ID; PSOFFER_ID (ServiceOffer); IS_EOP |
| CVP_EOP_SUCCESS_STORY | CustomerStoryId; CUSTOMER_COMMON_NAME 64; KEY_STATEMENT 512; CALLOUT_ONE/TWO/THREE 256; URL 512; ORDER_NUMBER; IS_EOP |
| CVP_EOP_ASSUMPTION | AssumptionTypeId (mandatory); Assumption Text 512; Account18Digit |

```mermaid
erDiagram
  EOP_Control ||--o{ EOP_Telemetry : EOP_ControlId
  EOP_Control ||--o{ EOP_AnalysisCalculator : EOP_ControlId
  EOP_Control ||--o{ EOP_AnalysisCapability : EOP_ControlId
  EOP_Control ||--o{ EOP_AnalysisInputsValue : EOP_ControlId
  EOP_Control ||--o{ EOP_AnalysisStories : EOP_ControlId
  EOP_Control ||--o{ EOP_AnalysisTokens : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_XO_UPLEVEL : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_CAPABILITY_VALUE : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_DRIVER_VALUE : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_TOKENS : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_SERVICES : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_SUCCESS_STORY : EOP_ControlId
  EOP_Control ||--o{ CVP_EOP_ASSUMPTION : EOP_ControlId
  EOP_Control }o--|| EOP_ControlStatus : StatusId
  EOP_Control }o--o| EOP_ControlPriority : PriorityId
  EOP_Control }o--o| EOP_EvolutionStrategy : EvolutionStrategyId
```
(All `EOP_ControlId` FKs are optional.) External FKs: Capability, Calculator, Measure, ValueDriver, ServiceOffer, FunctionalUseCase (VF); CustomerStory (Customer Advocacy); ExerciseType; Account.

## Logic
Per output/analysis entity: `<Entity>_CreateOrUpdate` (local write then Snowflake stored procedure, TC-ACT-06: dual write, not atomic), `<Entity>_Delete`, `<Entity>_DeleteAll` (per control/GARN, idempotent refresh). `EOP_Control_CreateOrUpdate/_Delete/_ToggleActive`, `EOP_AnalysisCapability_Get(EOP_ControlId, CapabilityId)`. 17 `<Entity>NotFound` exceptions (plus `EOP_C360TelemetryNotFound`, `EOP_SyncControlNotFound`). Structures: `Response_C360TELEMETRY_Record`, `Response_SYNCCONTROL_Record` (Snowflake JSON result rows), `Inputs_Insights/_Tokens/_Value` (unused, per recon). Security and SQL-injection findings: see the recon and the app file.
