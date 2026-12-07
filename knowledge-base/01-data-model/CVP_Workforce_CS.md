# CVP_Workforce_CS — data model

Source: Dev (gcsi-dev), `.oml` read only with `oml` (inspect/query/describe), 2026-12-07, os-architect (Wave 2b). App: CVP Core Workforce ([../02-apps/cvp-core-workforce.md](../02-apps/cvp-core-workforce.md)). Service module. Last entity change (Dev): 2026-06-17T19:34:33.
Purpose: reference data of the **Workforce Design (WFD)** calculator: the *measure tags* that identify each operational input (AHT, abandon rate, occupancy, number of agents ...), the per-channel tag tables that map each channel's measure to a platform tag code, and the calculation options.

## Entities
Conventions in every table below: Id is Long Integer (static: Integer), auto number, PK. `CreatedBy`/`UpdatedBy` are User Identifier (Protect) and `CreatedOn`/`UpdatedOn` Date Time, unless the table shows otherwise. Mand. = mandatory. FK column shows the delete rule. Indexes are the platform auto indexes on every FK unless stated.

### ChatMeasureTags (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Label | Text(50) |  |  |
| Order | Integer |  |  |
| Tag | Text(50) |  |  |
| MeasureTagId | MeasureTags Identifier |  | Protect |
| Is_Active | Boolean |  |  |
| CreatedOn | Date Time | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
Indexes: AutoIndex_MeasureTagId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### EmailMeasureTags (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Label | Text(50) |  |  |
| Order | Integer |  |  |
| Tag | Text(50) |  |  |
| MeasureTagId | MeasureTags Identifier |  | Protect |
| Is_Active | Boolean |  |  |
| CreatedOn | Date Time | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
Indexes: AutoIndex_MeasureTagId, AutoIndex_UpdatedBy, AutoIndex_CreatedBy

### InboundDigitalMeasureTags (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Label | Text(50) |  |  |
| Order | Integer |  |  |
| Tag | Text(50) |  |  |
| MeasureTagId | MeasureTags Identifier |  | Protect |
| Is_Active | Boolean |  |  |
| CreatedOn | Date Time | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
Indexes: AutoIndex_UpdatedBy, AutoIndex_MeasureTagId, AutoIndex_CreatedBy

### InboundVoiceMeasureTags (Public, Expose Read Only = Yes)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Long Integer | Yes |  |
| Label | Text(50) |  |  |
| Order | Integer |  |  |
| Tag | Text(50) |  |  |
| MeasureTagId | MeasureTags Identifier |  | Protect |
| Is_Active | Boolean |  |  |
| CreatedOn | Date Time | Yes |  |
| CreatedBy | User Identifier |  | Protect |
| UpdatedOn | Date Time | Yes |  |
| UpdatedBy | User Identifier |  | Protect |
Indexes: AutoIndex_UpdatedBy, AutoIndex_MeasureTagId, AutoIndex_CreatedBy

### MeasureTags (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

### OutboundMeasureTags (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Tag | Text(50) |  |  |
| Is_Active | Boolean | Yes |  |
| MeasureId | MeasureTags Identifier[?] |  |  |

### WFDCalculationOptions (Static entity)
| Attribute | Type | Mand. | FK delete rule |
|---|---|---|---|
| Id | Integer | Yes |  |
| Label | Text(50) | Yes |  |
| Order | Integer | Yes |  |
| Is_Active | Boolean | Yes |  |

```mermaid
erDiagram
  ChatMeasureTags }o--o| MeasureTags : "MeasureTagId"
  EmailMeasureTags }o--o| MeasureTags : "MeasureTagId"
  InboundDigitalMeasureTags }o--o| MeasureTags : "MeasureTagId"
  InboundVoiceMeasureTags }o--o| MeasureTags : "MeasureTagId"
```
(User FKs `CreatedBy`/`UpdatedBy` omitted from the diagram; all are Protect.)

## Static entity records
Static entities carry Id, Label (Text 50), Order, Is_Active unless the entity table shows more. Records (identifier; extra values if any):

| Static entity | Records |
|---|---|
| MeasureTags | AHT, AbandonRate, ChannelAvailability, CurrentContainmentRate, DaysOffPerWeek, HoursPerWeek, InteractionsPerMonth, NumberOfAgents, Occupancy, SimultaneousChatSessions, Utilization |
| OutboundMeasureTags | AHT(Tag="IN.1870"), AbandonRate(Tag="NA"), ChannelAvailability(Tag="IN.316"), CurrentContainmentRate(Tag="NA"), DaysOfPerWeel(Tag="IN.318"), HoursPerWeek(Tag="IN.317"), InteractionsPerMonth(Tag="IN.320"), NumberOfAgents(Tag="IN.314"), Utilization(Tag="IN.315") |
| WFDCalculationOptions | InteractionVolume, NumberOfAgents, OccupancyAndOperationalMetrics |

## Logic
Template wrappers only for the four channel tag entities: `ChatMeasureTag_CreateOrUpdate`, `EmailMeasureTag_CreateOrUpdate`, `InboundDigitalMeasureTag_CreateOrUpdate`, `InboundVoiceMeasureTag_CreateOrUpdate` (all described in the model as "API to create or update a exercise data": copy-paste description). Each has Label (50), Order, Tag (50: the code of the measure for that channel), the `MeasureTagId` FK (static `MeasureTags`) and audit attributes; **Is_Active, Label, Order and Tag are optional** (unlike static entities). No Delete or ToggleActive wrapper.
Static entities: `MeasureTags` (11 measures), `OutboundMeasureTags` (9 records with the platform tag code in `Tag`, e.g. AHT = `IN.1870`, ChannelAvailability = `IN.316`, HoursPerWeek = `IN.317`, DaysOff = `IN.318`, InteractionsPerMonth = `IN.320`, NumberOfAgents = `IN.314`, Utilization = `IN.315`, AbandonRate and CurrentContainmentRate = `NA`; the record `DaysOfPerWeel` is a typo of DaysOffPerWeek) and `WFDCalculationOptions` (3: InteractionVolume, NumberOfAgents, OccupancyAndOperationalMetrics). `OutboundMeasureTags.MeasureId` is a static-to-static FK to `MeasureTags` (delete rule not applicable to static). The `Tag` codes `IN.nnn` look like **identifiers of a Value Framework Measure / Genesys Cloud measure** *(inferred; meaning unverified)*.
