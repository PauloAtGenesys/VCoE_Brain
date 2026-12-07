# CustomerIntent — data model

Source: local Dev `.oml` export, read only with `oml` 2.6.0 (`inspect --own`), 2026-12-07, os-architect (Wave 3). App: CVP Customer Intent ([../02-apps/cvp-customer-intent.md](../02-apps/cvp-customer-intent.md)). Module type: Reactive (End-User).
Purpose: the module owns no business data. Its business data lives in `CVP_ValueDesign_SelfService_CS` ([CVP_ValueDesign_SelfService_CS.md](CVP_ValueDesign_SelfService_CS.md)), `CVP_CustomerIntent_CS` ([CVP_CustomerIntent_CS.md](CVP_CustomerIntent_CS.md)) and `ExerciseData` of `CVP_ValueProposition_CS` ([CVP_ValueProposition_CS.md](CVP_ValueProposition_CS.md)).

## Entities
### DataFormStatus (Static entity, private)
Description: "Copied from UseCaseValueProposition module". Not used in the flows read.
| Attribute | Type | Mand. |
|---|---|---|
| Id | Integer | Yes (PK) |
| Label | Text(50) | Yes |
| Order | Integer | Yes |
| Is_Active | Boolean | Yes |

Records: `Unlocked` (Order 1), `Locked` (Order 2), both active.

## Structures (private)
| Structure | Attributes | Use |
|---|---|---|
| SessionControl | ExerciseTypeId, SelfServiceValueDesignId, SelectedIndustryVertical, SelectedDigitalStatus, SelectedVoiceStatus, SelectedCustomerJourney, SelectedJourneyStage, AverageMonthlyInternactionInput [sic] (Integer) | JSON saved in ExerciseData |
| IntentStrategyByFilters | IntentStrategyId, IntentName, IntentId, JourneyStageId | Output of the intent SQL |
| ValueDesignIntentStrategyStructure | SelfServiceValueDesignIntent (record) | Edit buffer of an intent row |
| GetSumPercentageVolume | TotalPercentageVolume | Output of unused SQL |
| ValueProposition | SelfServiceValueDesignId | Not used in the flows read |

```mermaid
erDiagram
  DataFormStatus {
    Integer Id PK
    Text Label
    Integer Order
    Boolean Is_Active
  }
```
