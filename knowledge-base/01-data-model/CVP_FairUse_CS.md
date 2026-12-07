# CVP_FairUse_CS — data model

Source: local `.oml` (Dev export, last modified 2026-12-04), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Fair Use ([../02-apps/cvp-core-fair-use.md](../02-apps/cvp-core-fair-use.md)). Service module.
Purpose: **Fair Use allotments** of the Genesys Cloud licence model (resources such as Data Storage, API On-demand, Voice Transcription that a licence includes for free), the add-ons that increase them, and the **overage prices** per region/currency.
Limits of the source: `oml inspect` does not report Expose Read Only, Delete Rule or indexes; entities are Public (`pub`), the rest is *unverified* (Protect assumed).

## Server entities (Public; Id Long Integer auto; MonthlyAmount/HourlyInteractingAmount/Amount Decimal(37,8), optional)
Audit on all five: `CreatedOn`, `UpdatedOn` mandatory DateTime; `CreatedBy`, `UpdatedBy` User Identifier optional. No `Is_Active`.
| Entity | Attributes (besides Id and audit) | FK (all to static entities) |
|---|---|---|
| FairUseAllocations | MonthlyAmount | LevelOfLicensingId -> `CVP_System_CS.LevelOfLicensing`; TypeOfLicensingId -> `CVP_System_CS.TypeOfLicensing`; FairUseResourceId -> FairUseResource |
| FairUseAddOns | MonthlyAmount | FairUseFeature -> TypeOfFeature; TypeOfLicensingId -> `CVP_System_CS.TypeOfLicensing`; FairUseResourceId -> FairUseResource |
| FairUseHourlyInteractingAllocation | HourlyInteractingAmount | LevelofLicensingId -> `CVP_System_CS.LevelOfLicensing`; FairUseResourceId -> FairUseResource |
| FairUseHourlyInteractingAddOn | HourlyInteractingAmount | FairUseFeature -> TypeOfFeature; FairUseResourceId -> FairUseResource |
| Overages | Amount | FairUseResourceId -> FairUseResource; AvailabilityZonesId -> AvailabilityZones |
All FK attributes are optional (not mandatory); no unique index known: one row per (level, type, resource) is not enforced. Attribute naming drift: `LevelOfLicensingId` vs `LevelofLicensingId`, `FairUseFeature` without `Id`.

## Static entities (Public; Integer Id, Label Text 50, Order, Is_Active)
| Entity | Extra attributes | Records |
|---|---|---|
| AvailabilityZones | RegionId (`CVP_System_CS.Region`), Acronym Text 50 | UnitedStates(1), Canada(2), England(3), Europe(4), SouthAfrica(5), Brazil(6), Australia(7), NewZealand(8), Japan(9). Acronym holds the currency (e.g. "AUD - Australian Dollar"); Brazil's is truncated ("BRL - Brazilian Rend"). The name says "zones" but the meaning is currency/region *(inferred)* |
| FairUseResource | none | BYOCCloud(1), DataStorage(2), BasicRoutingIVR(3), APIOnDemand(4), VoiceTranscription(5), BYOSMS(6), WorkItems(7), JourneyManagement(8), AIExperience(9) |
| TypeOfFeature | none | Digital(1), WEM(2), AgentAssist(3), WorkAutomation(4), JourneyMangement(5, typo), AgentCopilot(6), SpeechAndTextAnalytics(7) |
| FairUseNavigatorPricing | LevelofLicensingId, AllotmentValue Integer | CX1..CX4 (allotment per level, values not copied here) |
| FairUseTemplates | LevelOfLicensingId, TypeofLicensingId, NumberOfLicenses, AdditionalUCEndpoints, HourlyInteractingHours, UserAddOnWEM/AgentCopilot/STA, HourlyInteractingAddOnWEM (all Integer) | TemplateOne..TemplateFive: preset licence mixes (GCX1..GCX4, Named/Concurrent, 100 to 1000 licences) used to prefill a scenario *(inferred)* |
Referenced statics from `CVP_System_CS`: LevelOfLicensing, TypeOfLicensing, Region.

```mermaid
erDiagram
  FairUseAllocations }o--o| FairUseResource : FairUseResourceId
  FairUseAddOns }o--o| FairUseResource : FairUseResourceId
  FairUseAddOns }o--o| TypeOfFeature : FairUseFeature
  FairUseHourlyInteractingAllocation }o--o| FairUseResource : FairUseResourceId
  FairUseHourlyInteractingAddOn }o--o| FairUseResource : FairUseResourceId
  FairUseHourlyInteractingAddOn }o--o| TypeOfFeature : FairUseFeature
  Overages }o--o| FairUseResource : FairUseResourceId
  Overages }o--o| AvailabilityZones : AvailabilityZonesId
```

## Structures (Public, no persistence)
`AnalysisBaseStructure` (9 Decimals, one per resource), `AnalysisSummary` (monthly demand, GCX allocations, Communicate allocations, balance, growth potential, overage as `AnalysisBaseStructure` + `MonthlyTotalOverageCost`), `ComparativeOverages`, `ComparativeRecord`, `CustomerOperation` (call-centre inputs: IVR containment, AHT, agents, storage GB per agent, data dips), `CustomerResourceNeeds` (derived minutes/GB/API calls), `FairUseAddOnStruct` (WEM, Digital, AgentCopilot, SpeechAndTextAnalytics counts), `LicenseConfiguration` (level, type, currency, region, licences, UC endpoints, tier/type/currency text, hourly hours). They are the contract of the Fair Use analysis done in the consumer *(no calculation action in this module)*.

## Logic
Ten Public CRUD wrappers: `<Entity>_CreateOrUpdate` and `<Entity>_Delete` for the five entities (no `_ToggleActive`, no `Is_Active`). CreateOrUpdate sets CreatedOn/By on `Id = NullIdentifier()` and UpdatedOn/By on every save (TC-ACT-04 pattern), then the entity action. Deletes are hard deletes. No validation, no role checks, no uniqueness check. Descriptions copy-pasted from another module ("API to create or update a exercise data"). Parameter name drift: `FairUseHourlyInteractingAllocationsId` is the output of the *AddOn* wrapper.
Site properties: `TenantId`, `TenantName` (system). No roles, timers, REST.
