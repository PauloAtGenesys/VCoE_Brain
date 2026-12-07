# CVP_ValueDesign_SelfService_CS — data model

Source: local `.oml` (Dev export, last modified 2026-03-07), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Value Design ([../02-apps/cvp-core-value-design.md](../02-apps/cvp-core-value-design.md)). Service module.
Purpose: a **Self-Service Value Design**: for each customer *intent* (reason to contact) the design records which self-service strategy applies, the volume share and the rates achieved, for voice and digital. Intents come from `CVP_CustomerIntent_CS` (app Core Benchmark).
Limits: Expose Read Only, Delete Rule, indexes not reported by `oml inspect` (*unverified*).

## Entities (Public; Id Long Integer auto; CreatedBy/UpdatedBy User Id; CreatedOn/UpdatedOn mandatory; Is_Active mandatory)
| Entity | Attributes | FK |
|---|---|---|
| SelfServiceValueDesign | Name Text 128; Description Text 1024; ValueDesignTypeId (mandatory) | `CVP_ValueDesign_CS.ValueDesignType` |
| SelfServiceValueDesignIntent | SelfServiceValueDesignId mandatory; IntentId mandatory; IntentStrategyId mandatory; InputSourceId mandatory; VolumePercentage Decimal(5,2); OfferedRate Decimal(5,2); AttemptRate Decimal(5,2); EffectiveServiceRate Decimal(5,2); VoiceStatus, DigitalStatus (Status Id); Notes Text 512 | SelfServiceValueDesign; `CVP_CustomerIntent_CS.Intent` and `IntentStrategy`; `CVP_ValueDesign_CS.ValueDesignInputSource`; Status |
Static `Status` (Public): Opportunity(1), InPlace(2, "In Place"), NA(3, "N/A").
Also references `CVP_VF_Journey_CS` (1 element) *(purpose not read: probably a journey static or entity used by a structure)*.

```mermaid
erDiagram
  SelfServiceValueDesign }o--|| ValueDesignType : ValueDesignTypeId
  SelfServiceValueDesignIntent }o--|| SelfServiceValueDesign : SelfServiceValueDesignId
  SelfServiceValueDesignIntent }o--|| Intent : IntentId
  SelfServiceValueDesignIntent }o--|| IntentStrategy : IntentStrategyId
  SelfServiceValueDesignIntent }o--|| ValueDesignInputSource : InputSourceId
  SelfServiceValueDesignIntent }o--o| Status : VoiceStatus
  SelfServiceValueDesignIntent }o--o| Status : DigitalStatus
```

## Logic (6 Public wrappers)
`SelfServiceValueDesign_CreateOrUpdate/_Delete/_ToggleActive`, `SelfServiceValueDesignIntent_CreateOrUpdate/_Delete/_ToggleActive` (TC-ACT-01 pattern; audit stamped on create/update; the module defines the exceptions `SelfServiceValueDesignNotFound` / `SelfServiceValueDesignIntentNotFound`, presumably raised by ToggleActive *(inferred, bodies not opened)*). No validation: rates are not constrained to 0..100 and VolumePercentage sums are not checked. Site properties `TenantId`, `TenantName`. No roles.
Read by: `CustomerIntent` (UI, 5 calls) and `CVP_ValueDesign_BL` (4 calls).
