# EmissionsEvaluator — data model

Source: Dev (gcsi-dev) local `.oml`, read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 3). App: Cloud Evolution Emissions ([../02-apps/cloud-evolution-emissions.md](../02-apps/cloud-evolution-emissions.md)). Last modified (file header): 2026-09-16. Reactive module. **No server entities**: the three entities are static (reference data). User input and result are saved as JSON in `ExerciseData` of `CVP_ValueProposition_CS`.

## Static entities (private)
### GenesysCloudRegions (14 records)
Id (Integer), Label (Text 50), EmissionsSavedPerAgent (Decimal 37; tCO2e saved per agent per year), MarketBasedEmissionIntensity (Decimal 37), is100PercentRenewable (Boolean; **lower-case `is`**), Order, Is_Active.
| Region | Saved/agent | Intensity | 100% renewable |
|---|---|---|---|
| Asia Pacific (Mumbai) | 0.07415 | 0.016009 | True |
| Asia Pacific (Osaka) | 0.05679 | 0.033369 | True |
| Asia Pacific (Sydney) | 0.06667 | 0.023487 | False |
| Asia Pacific (Tokyo) | 0.08535 | 0.004809 | True |
| Canada (Central) | 0.08273 | 0.007425 | True |
| Europe (Frankfurt) | 0.08804 | 0.002122 | True |
| Europe (Ireland) | 0.08859 | 0.001565 | True |
| Europe (London) | 0.08492 | 0.005233 | True |
| Europe (Zurich) | 0.03534 | 0.054820 | True |
| South America (San Paulo) | 0.08629 | 0.003870 | False |
| US East (N. Virgina) | 0.08265 | 0.007508 | True |
| US East (Ohio) | 0.08848 | 0.001681 | True |
| US West (Oregon) | 0.08894 | 0.001216 | True |
| Unknown | 0.0840954 | 0.00606195 | False |
Typos in the data: "San Paulo", "Virgina". The numbers are emission factors maintained **by publishing the module** (no UI to edit them).

### MigrationScenarios (3): `FromOnPremDeployment` ("Migrating from an on-premises deployment"), `FromOnPremDeploymentWithLicenseConsolidation`, `OnboardingGenesysCloud`. Attributes Id, Description (Text 512), Order, Is_Active (no Label attribute).
### TypeofTarget (3): `ExistingCustomer`, `Prospect`, `NotSelected` ("Not Applicable"). Id, Label (Text 50), Order, Is_Active.

## Structures (private)
`UserInput` (Scenario, NumberOfAgentsConsolidated, NumberOfAgentsCloudPlatform, GenesysCloudRegion, AccountName, TypeOfTarget, RegionEmissionsSavedPerAgent, RegionEmissionIntensity, Regionis100PercentRenewable), `CalculatedResult` (MetricTonsCO2eSavedAnnually, TotalAnnualEmissions, FactorOfEmissionsReduction, EquivalentMilesDriven, EquivalentBarrelsOfOil, EquivalentRecyclingInsteadofLandfilling, EquivalentTreeSeedlingsGrownFor10Years; all Decimal), `SessionControl` (ExerciseType_ExerciseTypeId, ExerciseType_KnowledgeHub).
