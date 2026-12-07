# CVP_OperationDesign_CS — data model

Source: local `.oml` (Dev export, last modified 2026-09-16), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Operational Model ([../02-apps/cvp-core-operational-model.md](../02-apps/cvp-core-operational-model.md)). Service module.
Purpose: an **Operational Design** is a saved model of how a customer operates (current operation, solution design, production), with the operational input values the user typed and the capabilities in scope. The definitions of the inputs live in `CVP_OperationalOrganization_CS`.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entities (Public; Id Long Integer; audit CreatedBy/UpdatedBy, CreatedOn/UpdatedOn mandatory; Is_Active mandatory)
| Entity | Attributes | FK |
|---|---|---|
| OperationalDesign | Name Text 256 mandatory; Description Text 512; Is_Locked Boolean mandatory | OperationalDesignVersionId (static) |
| OperationalDesignInputs | Value Text 50 (the value is stored as text); OperationalDesignId mandatory; OperationalInputId mandatory | OperationalDesign; `CVP_OperationalOrganization_CS.OperationalInput` |
| OperationalDesingCapability (typo) | OperationalDesignId mandatory; CapabilityId mandatory | OperationalDesign; `CVP_VF_Capability_CS.Capability` |
Static `OperationalDesignVersion` (Public): CurrentOperation("Current Operation",1), SolutionDesign("Solution Design",2), Production(3).
Also references `CVP_System_CS` (2 elements) and `CVP_VF_Channel_CS` (1, via the OperationalInput).

```mermaid
erDiagram
  OperationalDesign }o--o| OperationalDesignVersion : OperationalDesignVersionId
  OperationalDesignInputs }o--|| OperationalDesign : OperationalDesignId
  OperationalDesignInputs }o--|| OperationalInput : OperationalInputId
  OperationalDesingCapability }o--|| OperationalDesign : OperationalDesignId
  OperationalDesingCapability }o--|| Capability : CapabilityId
```
No server actions at all: callers use the generated entity actions (`CreateOrUpdate<Entity>`, `Delete<Entity>`) directly, so audit attributes are **not stamped by this module** (unverified how the UI sets them). No site properties besides `TenantId`/`TenantName`, no roles. The project map shows no reader or writer (UI aggregates are not mapped: consumers *unverified*).
