# CVP_CustomerIntent_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Benchmark ([../02-apps/cvp-core-benchmark.md](../02-apps/cvp-core-benchmark.md)). Service module. Last entity change (Dev): 2025-01-30T21:24:30.
Purpose: **customer intents** (reasons why customers contact a company) with the containment strategy (deflection, fulfilment, proactive) and channel proposed per intent, with offered, attempt and effective service rates.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### ContainmentChannel (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### ContainmentStrategy (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### Intent (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Name | Text(128) |  |  |
| Description | Text(1024) |  |  |
| JourneyStageId | JourneyStage Identifier | Yes | Protect |
| IntentComplexityId | IntentComplexity Identifier |  | Protect |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_IntentComplexityId, AutoIndex_UpdatedBy, AutoIndex_JourneyStageId

### IntentComplexity (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### IntentStrategy (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| IntentId | Intent Identifier | Yes | Protect |
| ContainmentChannelId | ContainmentChannel Identifier | Yes | Protect |
| ContainmentStrategyId | ContainmentStrategy Identifier | Yes | Protect |
| IsRecommended | Boolean | Yes |  |
| VolumePercentage | Decimal(5) |  |  |
| OfferedRate | Decimal(5) |  |  |
| AttemptRate | Decimal(5) |  |  |
| EffectiveServiceRate | Decimal(5) |  |  |
| Notes | Text(512) |  |  |
| CreatedBy | User Identifier |  | Protect |
| CreatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| Is_Active | Boolean | Yes |  |
Indexes: AutoIndex_CreatedBy, AutoIndex_UpdatedBy, AutoIndex_IntentId, AutoIndex_ContainmentChannel, AutoIndex_ContainmentStrateg

```mermaid
erDiagram
  Intent }o--|| JourneyStage : "JourneyStageId"
  Intent }o--o| IntentComplexity : "IntentComplexityId"
  IntentStrategy }o--|| Intent : "IntentId"
  IntentStrategy }o--|| ContainmentChannel : "ContainmentChannelId"
  IntentStrategy }o--|| ContainmentStrategy : "ContainmentStrategyId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| ContainmentChannel | Digital, InPerson, Omnichannel, Voice |
| ContainmentStrategy | Deflection, Fullfilment, Proactive |
| IntentComplexity | Eight, Five, Four, Nine, One, Seven, Six, Ten, Three, Two |

## Logic
Template wrappers `Intent_CreateOrUpdate` and `IntentStrategy_CreateOrUpdate` (audit stamping) plus Delete/ToggleActive; `IntentStrategy_Delete`, `Intent_Delete`, `Intent_ToggleActive` have no consumer in the Dev set. `IntentComplexity` static has records One..Ten (Id 1..10 *(inferred)*), used as a 1 to 10 complexity score. `IntentStrategy.IsRecommended` marks the proposed strategy for an intent; `VolumePercentage`, `OfferedRate`, `AttemptRate`, `EffectiveServiceRate` are Decimal(5) percentages. `Intent.JourneyStageId` (mandatory) refers to `JourneyStage` of the Value Framework (`CVP_VF_Journey_CS`); the module also references `Vertical2` (`CVP_VF_Vertical_CS`). `Name` and `Description` are optional on Intent.
