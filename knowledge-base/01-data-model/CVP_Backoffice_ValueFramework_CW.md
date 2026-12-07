# CVP_Backoffice_ValueFramework_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Value Framework editor.

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| ValueFrameworkSection | Static | Yes (read only) *(unverified)* | Industry 1, Journey 2, Context 3, Performance 4, Solution 5, Platform 6, Services 7, Value 8, Narrative 9, EOP 10 |
| ValueFrameworkItem | Static | Yes (read only) *(unverified)* | extra attributes `ValueFrameworkSectionId` (FK -> ValueFrameworkSection), `ValueFrameworkItemURL` (Text). 37 records, Order = section x10 + n: Industry_Sectors 11, _Verticals 12, _BusinessLines 13, _Framework 14; Journey_Journeys 21, _JourneyStages 22, _EngagementChannels 23; Context_BusinessGoals 31, _BusinessChallenges 32, _BusinessImpactStrategies 33, _BusinessOutcomes 34; Performance_Categories 41, _Operational 42, _Organizational 43, _Corporate 44; Solution_BusinessUseCases 51, _FunctionalUseCases 52, _OperationalTactics 53, _UseCaseResources 54; Platform_CapabilitiesAreas 61, _Capabilities 62, _AppFoundry 63; Services_Offers 71; Value_MeasureCategories 81, _MeasureSubcategories "82 " (trailing space), _OperationalMeasures 83, _OperationalTransformations 84, _BenefitCalculators 85; Narrative_IdealCustomerProfile 91, _Personas 92, _XOLevels 94, _AIPillars 95, _ValueDimensions 97; EOP_ValueDrivers 101, EOP_CapabilityExpression 102. All active. |

Note: `Solution_UseCaseResources` has URL `OperationalTactics` (same as `Solution_OperationalTactics`): likely copy-paste *(inferred)*.
Business data owned by 24 `CVP_VF_*_CS` modules and `CVP_VF_Relationships_CS` (28 link entities).
