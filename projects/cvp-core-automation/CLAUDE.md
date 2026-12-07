# Project: CVP Core Automation

Aha! project: CVP Core Automation. Product Owner: <TBD>. Main developers: <TBD>.

## Context
Automation project that collects and processes data, then stores it in OutSystems tables and in
Snowflake, so that an external LLM (owned by another team) consumes it. All code lives in
OutSystems (no external repository). Existing code base: built earlier by the team; new features
are built on top of it. Reconnaissance report: `docs/00-recon.md`.

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP Core Automation | CVP_Automation_SVC | Service | REST entry points (`EOP`, `RV`, `Pipeline`, `ExerciseSession`), step/process actions, gated by `Command_IsActive` |
| CVP Core Automation | CVP_Automation_EOP_BL | Business | EOP (prospective XO uplift) control, data identification, Benefit/Tokens/Insights runs, Admin actions |
| CVP Core Automation | CVP_Automation_EOP_CS | Core | 24 entities: control, telemetry, config, `CVP_EOP_*` output tables (Snowflake mirror) |
| CVP Core Automation | CVP_Automation_RV_BL / _CS | Business / Core | RV = Realized Value; mirrors EOP; processing lock; Translate step (FTE/hours) |
| CVP Core Automation | CVP_Automation_AnalysisBenefits_BL | Business | Service Actions `BenefitAnalysis_*` (ExerciseSession, NPV) |
| CVP Core Automation | CVP_Automation_AnalysisInsights_BL | Business | Service Actions `CIVAnalysis_*` (Customer Insights Vault) |
| CVP Core Automation | CVP_Automation_AnalysisTokens_BL | Business | Service Actions `TokenAnalysis_*` (AI tokens) |
| CVP Core Automation | CVP_Automation_Analysis_CS | Core | Analysis input configs (measure + formula) |
| CVP Core Automation | CVP_Automation_PIPELINE_BL | Business | Salesforce closed opportunity/pipeline ingestion |
| CVP Core Automation | CVP_Automation_BL / _CS | Business / Core | `Automation_LogActivityEntry`; `AutomationActivity` |
| CVP Connector Snowflake | CVP_Snowflake_BL / _CS | Business / Core | `RunSnowflakeSQL`, `SnowflakeConnection` (**plain-text password**), activity log |
| CVP Core Synchronization | CVP_SynchronizationSnowflake_BL | Business | On-demand push of Value Framework master data (`SP_*`) |
| CVP Core Timer Controller | CVP_TimerController_CS / _BL / _SVC | Core / Business / Service | `MasterTimer` every 15 min, HTTP GET of `TimerCommand.Trigger` URLs |

Layers taken from suffixes and confirmed by the reconnaissance. Details: [docs/00-recon.md](docs/00-recon.md).

## Project rules
None yet beyond the team CLAUDE.md.

## Environments and test data
- Dev: https://gcsi-dev.outsystemsenterprise.com (Service Studio connected to development environment #3)
- Pre-prod / Prod: read only, only when the developer asks.
- Test users and data: <TBD>
