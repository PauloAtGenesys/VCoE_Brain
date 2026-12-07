# CVP_Automation_CS — data model

Source: local `.oml` (Dev export, last modified 2026-03-11), read only with `oml` 2.6.0, 2026-12-07, os-architect (Wave 2b). App: CVP Core Automation ([../02-apps/cvp-core-automation.md](../02-apps/cvp-core-automation.md)). Service module. Complements `projects/cvp-core-automation/docs/00-recon.md`.
Purpose: **activity log** of the automation pipelines (one row per trigger run).
Limits: Expose Read Only, Delete Rule and indexes not reported by `oml inspect` (*unverified*).

## Entity
| Entity | Public | Attributes |
|---|---|---|
| AutomationActivity | yes | Id Long Integer; Tag Text 16 mandatory (routing key, e.g. EOP_RETRIEVE, EOP_RUN, VP_USERUPDATE); Description Text 2048 (appended by the pipeline, can overflow); ModuleName Text 128; UserId User Identifier; WasSuccess Boolean; CreatedBy, UpdatedBy User Id; CreatedOn, UpdatedOn DateTime (optional here, mandatory elsewhere); Is_Active mandatory |
Wrappers: `AutomationActivity_CreateOrUpdate`, `_Delete`, `_ToggleActive` (exception `AutomationActivityNotFound`). Written through `CVP_Automation_BL.Automation_LogActivityEntry` (same transaction as the caller, so a rollback loses the log). No purge in this module (`Automation_TruncateActivityLog` is in the BL).

```mermaid
erDiagram
  AutomationActivity
```
Site properties `TenantId`, `TenantName`. No roles, no timers.
