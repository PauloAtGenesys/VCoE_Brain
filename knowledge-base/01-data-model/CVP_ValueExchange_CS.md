# CVP_ValueExchange_CS — data model

Source: local `.oml` (Dev export, last modified 2026-09-16), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Value Exchange ([../02-apps/cvp-core-value-exchange.md](../02-apps/cvp-core-value-exchange.md)). Service module.
Purpose: model of **assets** that Genesys teams create and reuse along the customer journey: which asset, what activity creates it (and which role does it), which assets it depends on, and at which journey moment (motion x stage) it is created and leveraged. Meaning of "Value Exchange" is *inferred* from the entity descriptions.
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entities (note: no audit attributes, no CreatedBy/On)
| Entity | Public | Attributes | FK |
|---|---|---|---|
| Asset | no | Name Text 50 mandatory; Description Text 50 mandatory; IsActive Boolean mandatory (no underscore: contradicts TC-ATTR-01) | none. Description in model: "Define the assets to be worked on by Genesys teams." |
| AssetCreationActivity | no | Description Text 50; AssetId mandatory; RoleId optional; IsActive | Asset; **Role** (this module's own entity) |
| AssetDependencies | no | AssetId; AssetRequiredId | Asset (twice) |
| AssetMomentCreation | no | AssetId; JourneyMotionId; JourneyStageId | Asset; JourneyMotion; JourneyStage (statics of this module) |
| AssetMomentLeveraging | no | same as Creation | same |
| Role | **yes** | Name Text 50 mandatory; Description Text 50 | none |
`Role` is a business role of a Genesys team (not an OutSystems role) and shares its name with the platform `Role` entity of `(System)`; the project map shows it read by `CVP_AccessRights_LIB`, which probably only resolves the name to the System role *(unverified; possible name clash)*.

## Static entities (Public; Integer Id, Label Text 50, Order, Is_Active)
- JourneyMotion: Land(1), Expand(2), Migrate(3).
- JourneyStage (a **different** static from `CVP_VF_Journey_CS.JourneyStage`, same name): Interest(1), Awareness(2), Solution(3), Award(4), Onboarding(5), ProofOfValue(6, "Proof of Value"), UseGrowRenew(7, "Use, Grow and Renew").

```mermaid
erDiagram
  AssetCreationActivity }o--|| Asset : AssetId
  AssetCreationActivity }o--o| Role : RoleId
  AssetDependencies }o--o| Asset : AssetId
  AssetDependencies }o--o| Asset : AssetRequiredId
  AssetMomentCreation }o--o| Asset : AssetId
  AssetMomentCreation }o--o| JourneyMotion : JourneyMotionId
  AssetMomentCreation }o--o| JourneyStage : JourneyStageId
  AssetMomentLeveraging }o--o| Asset : AssetId
  AssetMomentLeveraging }o--o| JourneyMotion : JourneyMotionId
  AssetMomentLeveraging }o--o| JourneyStage : JourneyStageId
```
Five of six entities are private and there are no server actions, so **nothing outside the module can use them**: the module is a model draft *(inferred)*. No roles, site properties only `TenantId`/`TenantName`.
