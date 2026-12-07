# CVP_ValueDesign_CS — data model

Source: local `.oml` (Dev export, last modified 2026-03-07), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Value Design ([../02-apps/cvp-core-value-design.md](../02-apps/cvp-core-value-design.md)). Service module.
Purpose: only **two static lookups** for Value Design. The module has no server entity and no action; it is read by `CVP_ValueDesign_SelfService_CS`.

## Static entities (Public; Integer Id, Label Text 50, Order, Is_Active)
| Entity | Records |
|---|---|
| ValueDesignType | Generic(1), SelfService(2, label "Self Service") |
| ValueDesignInputSource | Benchmark(1), CustomerData(2, label "Customer"), Assumption(3), Industry(4) |
The input source tells where a design value came from: benchmark, customer-provided data, assumption or industry benchmark (same idea as `TokenAnalysisInputSource`).

Referenced by: `SelfServiceValueDesign.ValueDesignTypeId` and `SelfServiceValueDesignIntent.InputSourceId` (see [CVP_ValueDesign_SelfService_CS.md](CVP_ValueDesign_SelfService_CS.md)).
The module also holds an entity diagram and no site property except `TenantId`/`TenantName`. No roles, no logic.
