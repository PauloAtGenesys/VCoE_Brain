# AIResourceAssessment — data model

Source: local Dev `.oml` export, read only with `oml` 2.6.0 (`inspect --own`), 2026-12-07, os-architect (Wave 3). App: AI Resource Assessment ([../02-apps/ai-resource-assessment.md](../02-apps/ai-resource-assessment.md)). Module type: Reactive (End-User).
Purpose: the module owns only two private static entities and UI structures. Session data is stored as JSON rows in `ExerciseData` of `CVP_ValueProposition_CS` ([CVP_ValueProposition_CS.md](CVP_ValueProposition_CS.md)); prices and calculation structures come from `CVP_TokenAnalysis_CS` ([CVP_TokenAnalysis_CS.md](CVP_TokenAnalysis_CS.md)) and `CVP_FairUse_CS` ([CVP_FairUse_CS.md](CVP_FairUse_CS.md)).

## Entities
Both static entities: Id Integer (PK), Label Text(50) mandatory, Order Integer mandatory, Is_Active Boolean mandatory; Label / Order By / Is Active attributes set (matches TC-ENT-03; Use Translations not verified). Private.

### FlowChartResourceType (Static entity)
| Record | Label | Order |
|---|---|---|
| Voice | Voice | 1 |
| Digital | Digital | 2 |
| Social | Social | 3 |
| AgentSupervisor | AgentSupervisor | 4 |

### TypeOfAnalysis (Static entity)
| Record | Label | Order |
|---|---|---|
| TokenOnly | Token Only | 1 |
| TokenandCost | Token + Cost | 2 |
| TokenandCostandDiscount | Token + Cost + Discount | 3 |

## Structures (private)
| Structure | Content | Use |
|---|---|---|
| AIProductDiscounts | Decimal discount per AI product (SocialListening, SocialMessaging, PredictiveEngagement, Voicebot, Chatbot, AgentAssistAndAgentCopilot, PredictiveRouting, SpeechAndTextAnalyticsAgents, AITranslateInteractions, ...) | JSON "AI Discounts" |
| AISettings | TypeofAnalysis (TypeOfAnalysis Identifier) | JSON "AI Settings" |
| AICostAdditions | Voicebot / digital bot / web visitor / predictive engagement assumptions | Calculation inputs |
| MonthlyLicenses | Jan..Dec Integer | Seasonality |
| MonthlyAnalysis | BasicRoutingIVR, BYOCCloud, DataStorage, APIOnDemand, VoiceTranscription (MonthlyLicenses each) | Seasonality / overages |
| SessionControl | ExerciseType_KnowledgeHub, ExerciseType_ExerciseTypeId | Exercise type parameters |
| VideoAccordion | Link, IsOpen | Video education |

```mermaid
erDiagram
  FlowChartResourceType {
    Integer Id PK
    Text Label
    Integer Order
    Boolean Is_Active
  }
  TypeOfAnalysis {
    Integer Id PK
    Text Label
    Integer Order
    Boolean Is_Active
  }
```
