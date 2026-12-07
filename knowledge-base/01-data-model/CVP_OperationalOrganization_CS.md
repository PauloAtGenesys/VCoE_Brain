# CVP_OperationalOrganization_CS — data model

Source: local `.oml` (Dev export, last modified 2026-09-22), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Operational Model ([../02-apps/cvp-core-operational-model.md](../02-apps/cvp-core-operational-model.md)). Service module.
Purpose: **catalogue of operational inputs** a customer's contact-centre operation is described with, organised as Scope > Subscope > Input, with links to channels and capabilities. Values typed by users are stored in `CVP_OperationDesign_CS.OperationalDesignInputs`.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entities (Public; Id Long Integer; audit CreatedBy/UpdatedBy, CreatedOn/UpdatedOn mandatory; Is_Active mandatory)
| Entity | Attributes | FK |
|---|---|---|
| OperationalDesignScope | Name Text 256 mandatory; Description 512; Order Integer | none |
| OperationalDesignSubscope | Name 256 mandatory; Description 512; Order Integer; OperationalDesignScopeId mandatory | OperationalDesignScope |
| OperationalInput | Name 256 mandatory; Description 1024; Tag Text 10; MinimumThresholdValue, MaximumThresholdValue, DefaultValue Decimal(37,8) all mandatory; Unit Text 50; NumberFormatId mandatory; NumberPrecisionId; EngagementChannelId mandatory; OperationalInputCategoryId mandatory; OperationalDesignSubscopeId mandatory; CapabilityId optional; Order Decimal(8,2) mandatory | `CVP_System_CS.NumberFormat`, `NumberPrecision`; `CVP_VF_Channel_CS.EngagementChannel`; OperationalInputCategory; Subscope; `CVP_VF_Capability_CS.Capability` |
| OperationalDesignScopeChannel | OperationalDesignScopeId mandatory; ChannelId mandatory; LinkDescription Text 512 | Scope; EngagementChannel |
| OperationalDesignScopeCapability | **OperationalDesignSubsopeId** (typo, points to the Subscope) mandatory; CapabilityId mandatory; LinkDescription 512 | Subscope; Capability |
The two link entities carry audit and `Is_Active`, unlike the TC-ENT-02 link convention. `OperationalInput` mirrors `CVP_VF_Measure_CS` (Tag, thresholds, unit, number format/precision): an input is a Measure-like definition per channel *(inferred)*.
Static `OperationalInputCategory` (Public): OperationalInputs("Current Operation",1), DesignDecisions("Solution Design",2). Labels match `OperationalDesignVersion` in OperationDesign_CS.

```mermaid
erDiagram
  OperationalDesignScope ||--o{ OperationalDesignSubscope : OperationalDesignScopeId
  OperationalDesignSubscope ||--o{ OperationalInput : OperationalDesignSubscopeId
  OperationalInput }o--|| EngagementChannel : EngagementChannelId
  OperationalInput }o--|| OperationalInputCategory : OperationalInputCategoryId
  OperationalInput }o--o| Capability : CapabilityId
  OperationalDesignScopeChannel }o--|| OperationalDesignScope : OperationalDesignScopeId
  OperationalDesignScopeChannel }o--|| EngagementChannel : ChannelId
  OperationalDesignScopeCapability }o--|| OperationalDesignSubscope : OperationalDesignSubsopeId
  OperationalDesignScopeCapability }o--|| Capability : CapabilityId
```
No server actions (generated entity actions only), no roles, site properties only `TenantId`/`TenantName`. No reader or writer in the project map (UI consumers *unverified*).
