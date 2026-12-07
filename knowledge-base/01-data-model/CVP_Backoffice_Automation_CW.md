# CVP_Backoffice_Automation_CW — data model

Source: Dev (gcsi-dev), read only, 2026-12-07, os-architect. App: CVP App Backoffice ([../02-apps/cvp-app-backoffice.md](../02-apps/cvp-app-backoffice.md)).
Purpose: Operator UI of CVP Core Automation (EOP / RV).

Attributes (all static entities below unless stated): `Id` (Integer, auto-number), `Label` (Text 50, mandatory), `Order` (Integer, mandatory), `Is_Active` (Boolean, mandatory). No descriptions. No business data: UI navigation/filter lists only.

| Entity | Kind | Public | Records |
|---|---|---|---|
| AutomationSection | Static | Yes (read only) | Activity (Activity) 1, EOP (EOPs) 2, RV (Realized Value) 3 |
| AutomationItem | Static | Yes (read only) | extra FK `NavigatorsSectionId` -> AutomationSection. Activity: ActivityLog 0. EOP: EOP_Applications "Application Selections" 1, EOP_TokenCapability 2, EOP_CapabilityLogic 3, EOP_CustomerStories 4, EOP_SalaryInputs 5, EOP_VolumeInputs 6, EOP_ControlRecords 10. RV: RV_Applications 21, RV_CapabilityLogic 22, RV_SalaryInputs 23, RV_VolumeInputs 24, RV_ControlRecords 29, RV_Summary "Summary + Analysis" 30 (**Is_Active = False**) |
| AutomationDateOptions | Static | No | InitialPull 1, LastPull 2, NextPull ("NextPull") 3, Results 4 (date filter on control records) |

Business data shown here is owned by `CVP_Automation_CS`, `CVP_Automation_EOP_CS`, `CVP_Automation_RV_CS`, `CVP_Automation_Analysis_CS` (see `projects/cvp-core-automation/docs/00-recon.md`).
