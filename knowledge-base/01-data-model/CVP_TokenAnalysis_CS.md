# CVP_TokenAnalysis_CS — data model

Source: local `.oml` (Dev export, last modified 2026-12-04), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Token Analysis ([../02-apps/cvp-core-token-analysis.md](../02-apps/cvp-core-token-analysis.md)). Service module.
Purpose: data of the **AI Token Analysis** (consumption-based AI licensing: how many tokens and what cost a customer needs for Virtual Agent, Copilot, Predictive Engagement, Social, etc.). Unit prices are static entities; the **input contract** is a large set of structures that `CVP_TokenAnalysis_BL` serialises into Value Proposition session data.
Limits: Expose Read Only, Delete Rule and indexes are not reported by `oml inspect` (*unverified*).

## Server entities (no CRUD wrapper exists in this module)
| Entity | Public | Attributes | FK |
|---|---|---|---|
| TokenAnalysis | yes | Name Text 256 mandatory; TokenAnalysisStatusId mandatory; Is_Locked Boolean mandatory; audit; Is_Active | TokenAnalysisStatus |
| TokenAnalysisCapability | yes | TokenAnalysisId; CapabilityId; audit; Is_Active | TokenAnalysis; `CVP_VF_Capability_CS.Capability` |
| TokenAnalysisConfiguration | **no (private)** | TokenAnalysisId mandatory; CountAgents, CountHours Integer; LicenseLevelId mandatory (LevelOfLicensing); LicenseTypeId mandatory (TypeOfLicensing); SelfServiceDesignTypeId mandatory | TokenAnalysis; `CVP_System_CS` statics; SelfServiceDesignType |
| TokenAnalysisInput | **no (private)** | TokenAnalysisId; Value Decimal(37,8); Notes Text 512; TokenAnalysisInputSourceId; audit; Is_Active | TokenAnalysis; TokenAnalysisInputSource |
The project map shows **no flow reading or writing these four entities** (`neitherReadNorWritten`). `CVP_TokenAnalysis_BL` does not use them: it keeps state as JSON in the Value Proposition session (see the app file). UI aggregates are not in the map, so a UI consumer is *unverified*; they may be legacy.

## Static entities
| Entity | Extra | Records |
|---|---|---|
| AutomationTypes (Public) | | VirtualAgentAndBots(1), VirtualAgent(2), Bots(3), None(4) |
| SelfServiceDesignType (not public) | | VirtualAgents(1), VirtualAgentWithBots(2), BotsOnly(3), None(4) |
| TokenAnalysisInputSource | | CustomerData("Customer",1), Assumption(2), IndustryBenchmark("Industry",3), GenesysBenchmark("Default",4) |
| TokenAnalysisStatus | | New(1) only |
| TypeOfAgent | | AgentAssist_DISABLED(1), AgentCopilot(2) |
| ConsumptionPricingPerUnitNamed | Price Decimal(37,8) | 19 products (AADigital, AAOmni, AIScoring, AISummaryAndInsight, AITranslate, AgenticVirtualAgentInteractions, CopilotDigital, CopilotOmni, DigitalBots, Navigator, PredictiveEngagement, PredictiveRouting, SocialListening, SocialMessaging, SpeechAndTextAnalytics, VirtualAgent, VirtualAgentSessions, VirtualSupervisor...) with the **tokens-per-unit price for Named licensing**; prices not copied here |
| ConsumptionPricingPerUnitConcurrent | Price Decimal(37,8) | same products for **Concurrent** licensing (names differ slightly: AgenticVirtualAgentSessions, VirtualAgentInteractions) |
Prices live in static entity records, so a price change needs a code publish.

## Structures (Public; the module's real content, about 20 plus 62 anonymous)
| Group | Structures |
|---|---|
| Inputs | `LicenseVolume` (InboundVoicePerMonth, InboundDigitalPerMonth, NumberOfWebVisitsPerMonth, AveragePagePerVisit, NumberOfAgents, TypeOfLicensing, Currency (AvailabilityZones Id), GenesysPlatformId, AutomationTypeId, LevelofLicensingId/Name); `LicenseParameters` = Voicebot, Chatbot, AAandCopilot, SocialListening, SocialMessaging, SpeechAndTextAnalytics, SupervisorCopilot, VirtualSupervisor parameter structures (percent contained, abandon rate, AHT, % handled by VA/Navigator...); `AIProductToggle` (11 booleans: Social, PredictiveEngagement, VirtualAgent, Voicebot, Chatbot, AgentAssistAndAgentCopilot, PredictiveRouting, SupervisorCopilot, VirtualSupervisor, SpeechAndTextAnalytics, Navigator) |
| Intermediate | `CalculatedParameters`, `CalculatedParametersVAChatbot`, `CalculatedParametersSocialPlus`, `CalculatedParametersNavigator`, `AgenticVACalculatedParameters` (session and interaction counts per channel) |
| Outputs | `AISummary` (volumes/tokens/costs per product plus CX4EntitlementSubtraction, FairUseAllotment), `AITotals` (Tokens, Cost), `TokenConversion` (token-per-unit prices) |
Depends on `CVP_FairUse_CS` (1 element, the Navigator allotment) and `CVP_VF_Capability_CS`.

```mermaid
erDiagram
  TokenAnalysis }o--|| TokenAnalysisStatus : TokenAnalysisStatusId
  TokenAnalysisCapability }o--o| TokenAnalysis : TokenAnalysisId
  TokenAnalysisCapability }o--o| Capability : CapabilityId
  TokenAnalysisConfiguration }o--|| TokenAnalysis : TokenAnalysisId
  TokenAnalysisConfiguration }o--|| SelfServiceDesignType : SelfServiceDesignTypeId
  TokenAnalysisInput }o--o| TokenAnalysis : TokenAnalysisId
  TokenAnalysisInput }o--o| TokenAnalysisInputSource : TokenAnalysisInputSourceId
```

No server actions, no site properties besides `TenantId`/`TenantName`, no roles. Readers: `ConsumptionPricingPerUnitNamed/Concurrent` read by `CVP_TokenAnalysis_BL.LoadTokenPricing`.
