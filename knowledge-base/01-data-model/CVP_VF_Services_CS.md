# CVP_VF_Services_CS — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP Core Value Framework ([../02-apps/cvp-core-value-framework.md](../02-apps/cvp-core-value-framework.md)). Last changed (Dev): 2026-03-07 Giuliano daSilva. Service module.
Purpose: **Service Offers** (Genesys professional/consulting services that deliver or enable a capability or use case), with typical effort and schedule. Linked to capabilities and functional use cases in `CVP_VF_Relationships_CS` (`CapabilityServiceOffer`, `FunctionalUseCaseServiceOffer`). Backoffice -> Value Framework -> Services -> Offers.

## Entities
### ServiceOffer (Public, read only)
| Attribute | Type | Mandatory | Notes |
|---|---|---|---|
| Id | Long, auto | PK | |
| Tag | Text 10 | Yes | |
| Name | Text 128 | Yes | |
| Description | Text 512 | No | |
| EffortHours | Integer | No | typical effort |
| TypicalScheduleDuration | Text 50 | No | free text (e.g. weeks), not numeric |
| ServiceOfferTypeId | ServiceOfferType Id | Yes | FK static, Protect |
| CreatedBy/UpdatedBy | User Id | No | Protect |
| CreatedOn/UpdatedOn | DateTime | Yes | |
| Is_Active | Boolean | Yes | default True |

### ServiceOfferType (static, Public, read only, translations; Id Integer, Label 50, Order, Is_Active)
Foundational (1), Delivery (2), Advisory (3), Custom (4), Educational (5), Other (6). All active.

```mermaid
erDiagram
  ServiceOffer }o--|| ServiceOfferType : ServiceOfferTypeId
```

## Logic
Template CRUD: `ServiceOffer_CreateOrUpdate/_Delete/_ToggleActive`. Not referenced inside the module. Snowflake push of offers is `SP_ServiceOffer_*` in `CVP_SynchronizationSnowflake_BL` (other app). Roles: system only.
