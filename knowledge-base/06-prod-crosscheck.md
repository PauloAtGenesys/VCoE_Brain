# 06 — Dev vs PROD cross-check (draft v0)

Status: **draft**. Author: os-architect. Date: 2026-12-07.
PROD side: list and "last published" dates transcribed from the developer's Service Center screenshots (92 apps; dates only, time zone unknown). Dev side: latest "last changed" of the app's modules in Service Studio (searchApps). No read of PROD was made by Claude.
Heuristic: **Dev ahead** = Dev changed more than 1 day after the PROD publish. It cannot see content differences: confirm in LifeTime (compare versions) before relying on the KB for PROD behaviour.

Summary: 75 apps in both (6 with Dev ahead), 17 only in PROD, 50 only in Dev.

## Apps in PROD

| App | Status | PROD last published | Dev last changed | Note |
|---|---|---|---|---|
| AI Resource Assessment | In both; PROD >= Dev | 2026-12-04 | 2026-12-04 | PROD published on or after the last Dev change (likely deployed) |
| AWS Lambda Function Invoke | In both; PROD >= Dev | 2026-03-31 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| App Feedback | PROD only | 2026-03-31 | — | not in Dev set |
| App Feedback Mobile | PROD only | 2026-03-31 | — | not in Dev set |
| Backend Tools | In both; PROD >= Dev | 2026-12-04 | 2026-10-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP | In both; PROD >= Dev | 2026-09-22 | 2026-08-28 | PROD published on or after the last Dev change (likely deployed) |
| CVP Access Rights | In both; PROD >= Dev | 2026-03-09 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Authenticator | In both; PROD >= Dev | 2026-09-16 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Backoffice | In both; PROD >= Dev | 2026-12-04 | 2026-11-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Benchmarks | In both; PROD >= Dev | 2026-10-15 | 2026-10-12 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Competitive Intel | In both; PROD >= Dev | 2026-10-15 | 2026-09-23 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Customer Advocacy | In both; PROD >= Dev | 2026-11-16 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Lead Generation | In both; PROD >= Dev | 2026-09-22 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App MyWork | In both; PROD >= Dev | 2026-09-22 | 2026-08-28 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Value Design | In both; PROD >= Dev | 2026-09-22 | 2026-08-28 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Value Discovery | In both; **Dev ahead** | 2026-10-15 | 2026-12-07 | Dev changed 53 days after PROD publish: unpublished or undeployed changes |
| CVP App Value Framework | In both; PROD >= Dev | 2026-11-16 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Value Propositions | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP App Value Realization | In both; PROD >= Dev | 2026-09-22 | 2026-08-28 | PROD published on or after the last Dev change (likely deployed) |
| CVP Connector Eloqua | In both; PROD >= Dev | 2026-03-09 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP Connector Snowflake | In both; PROD >= Dev | 2026-07-14 | 2026-07-14 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Authentication | In both; PROD >= Dev | 2026-10-15 | 2026-09-30 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Automation | In both; PROD >= Dev | 2026-12-04 | 2026-12-04 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Benchmark | In both; PROD >= Dev | 2026-10-15 | 2026-09-22 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Benefit Analysis | In both; PROD >= Dev | 2026-10-15 | 2026-09-21 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core BusinessCase | In both; PROD >= Dev | 2026-08-04 | 2026-08-04 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Calculator Builder | In both; **Dev ahead** | 2026-10-15 | 2026-11-16 | Dev changed 32 days after PROD publish: unpublished or undeployed changes |
| CVP Core Calculator Runner | In both; **Dev ahead** | 2026-10-15 | 2026-12-04 | Dev changed 50 days after PROD publish: unpublished or undeployed changes |
| CVP Core Collaboration | In both; PROD >= Dev | 2026-09-16 | 2026-05-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Competitive Intel | In both; PROD >= Dev | 2026-09-16 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Connected Insights | In both; PROD >= Dev | 2026-10-14 | 2026-10-14 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core CostAnalysis | In both; PROD >= Dev | 2026-09-16 | 2026-08-31 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Customer Advocacy | In both; PROD >= Dev | 2026-09-22 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Enhanced Wire | In both; PROD >= Dev | 2026-09-16 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Fair Use | In both; PROD >= Dev | 2026-12-04 | 2026-12-04 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Knowledge | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Lead | In both; PROD >= Dev | 2026-09-22 | 2026-09-22 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core REST | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Salesforce | In both; **Dev ahead** | 2026-09-22 | 2026-10-05 | Dev changed 13 days after PROD publish: unpublished or undeployed changes |
| CVP Core Synchronization | In both; PROD >= Dev | 2026-07-14 | 2026-07-14 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core System | In both; PROD >= Dev | 2026-09-22 | 2026-09-22 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Timer Controller | In both; PROD >= Dev | 2026-07-24 | 2026-07-24 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Token Analysis | In both; PROD >= Dev | 2026-12-04 | 2026-12-04 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Value Design | In both; PROD >= Dev | 2026-03-09 | 2026-03-07 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Value Discovery | In both; **Dev ahead** | 2026-10-15 | 2026-11-30 | Dev changed 46 days after PROD publish: unpublished or undeployed changes |
| CVP Core Value Framework | In both; PROD >= Dev | 2026-10-15 | 2026-10-15 | PROD published on or after the last Dev change (likely deployed) |
| CVP Core Value Proposition | In both; **Dev ahead** | 2026-10-15 | 2026-11-02 | Dev changed 18 days after PROD publish: unpublished or undeployed changes |
| CVP Core Workforce | In both; PROD >= Dev | 2026-10-15 | 2026-09-22 | PROD published on or after the last Dev change (likely deployed) |
| CVP Customer Intent | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Opportunity Wire | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service Clipboard | In both; PROD >= Dev | 2026-08-31 | 2026-08-31 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service Currency | In both; PROD >= Dev | 2026-09-22 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service Email | In both; PROD >= Dev | 2026-09-16 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service Formula | PROD only | 2026-03-31 | — | not in Dev set |
| CVP Service HTTP | PROD only | 2026-03-31 | — | not in Dev set |
| CVP Service InputMask | In both; PROD >= Dev | 2026-03-27 | 2026-03-27 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service PDF | In both; PROD >= Dev | 2026-08-31 | 2026-08-31 | PROD published on or after the last Dev change (likely deployed) |
| CVP Service PowerPoint | In both; PROD >= Dev | 2026-10-14 | 2026-10-08 | PROD published on or after the last Dev change (likely deployed) |
| CX Evolution TCO | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Cloud Evolution Emissions | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Connected Insights | In both; PROD >= Dev | 2026-11-08 | 2026-11-08 | PROD published on or after the last Dev change (likely deployed) |
| Data Extraction Tool | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Embedded Process Automation | PROD only | 2026-03-31 | — | not in Dev set |
| Fair Use Allocations | In both; PROD >= Dev | 2026-12-04 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Fair Use Back Office | In both; PROD >= Dev | 2026-12-04 | 2026-05-31 | PROD published on or after the last Dev change (likely deployed) |
| Fair Use Bill Projection | In both; PROD >= Dev | 2026-12-04 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Genesys Spark Theme | In both; PROD >= Dev | 2026-09-22 | 2026-08-11 | PROD published on or after the last Dev change (likely deployed) |
| Genesys Web Theme | In both; PROD >= Dev | 2026-09-16 | 2026-09-15 | PROD published on or after the last Dev change (likely deployed) |
| Image Compress Utils | PROD only | 2026-03-31 | — | not in Dev set |
| LeadGen Capability Value | In both; PROD >= Dev | 2026-10-15 | 2026-09-22 | PROD published on or after the last Dev change (likely deployed) |
| Leadgen BeyondCX | In both; PROD >= Dev | 2026-09-22 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Leadgen Cloud CX TCO | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Leadgen Value of AI | In both; PROD >= Dev | 2026-10-15 | 2026-10-07 | PROD published on or after the last Dev change (likely deployed) |
| Locale Toolbox | PROD only | 2026-08-31 | — | not in Dev set |
| OutSystems Charts | PROD only | 2024-02-10 | — | not in Dev set |
| OutSystems Charts Web | PROD only | 2022-10-14 | — | not in Dev set |
| OutSystems UI | In both; PROD >= Dev | 2022-10-18 | 2022-04-14 | PROD published on or after the last Dev change (likely deployed) |
| OutSystems UI Web | In both; PROD >= Dev | 2022-10-14 | 2022-10-15 | PROD published on or after the last Dev change (likely deployed) |
| Platform Extensibility | PROD only | 2026-03-31 | — | not in Dev set |
| PureBridge TCO | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Reactive Drag & Drop & Sort | In both; PROD >= Dev | 2026-09-18 | 2026-07-27 | PROD published on or after the last Dev change (likely deployed) |
| Render Json Reactive | PROD only | 2025-01-29 | — | not in Dev set |
| Sleep | PROD only | 2026-03-31 | — | not in Dev set |
| System Components | PROD only | 2026-03-31 | — | not in Dev set |
| TCO Benchmark Cost Comparison | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| TCO Benchmark Cost Projection | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Users | PROD only | 2026-03-31 | — | not in Dev set |
| UsersLibrary | PROD only | 2026-03-31 | — | not in Dev set |
| Value Discovery & Design | PROD only | 2026-10-15 | — | not in Dev set |
| Value Proposition of Use Case | In both; PROD >= Dev | 2026-11-13 | 2026-11-05 | PROD published on or after the last Dev change (likely deployed) |
| Value of BeyondCX | In both; PROD >= Dev | 2026-10-15 | 2026-09-16 | PROD published on or after the last Dev change (likely deployed) |
| Value of DX | PROD only | 2026-09-22 | — | not in Dev set |

## Apps only in Dev (not in PROD): excluded from PROD scope

| App | Dev last changed | KB file |
|---|---|---|
| AI Mentor Studio Environment Probe | 2023-09-26 | see platform-and-forge-components.md / catalog |
| AI Mentor Studio Shared | 2023-09-26 | see platform-and-forge-components.md / catalog |
| CVP App Cost Analysis | 2026-09-16 | 02-apps/cvp-app-cost-analysis.md |
| CVP Core Amazon Connect | 2026-08-04 | 02-apps/cvp-core-amazon-connect.md |
| CVP Core App Analytics | 2026-05-31 | 02-apps/cvp-core-app-analytics.md |
| CVP Core Cost Framework | 2026-08-31 | 02-apps/cvp-core-cost-framework.md |
| CVP Core Mediaflly | 2026-08-31 | 02-apps/cvp-core-mediaflly.md |
| CVP Core Operational Model | 2026-09-22 | 02-apps/cvp-core-operational-model.md |
| CVP Core Resource Assessment | 2026-09-16 | 02-apps/cvp-core-resource-assessment.md |
| CVP Core Value Exchange | 2026-09-16 | 02-apps/cvp-core-value-exchange.md |
| CVP IBD Survey Taker | 2026-12-07 | 02-apps/cvp-ibd-survey-taker.md |
| ChatGPT | 2026-03-26 | 02-apps/chatgpt.md |
| ChatGPT - Demo | 2026-03-26 | 02-apps/chatgpt-demo.md |
| Common Shared Services | 2023-03-31 | 02-apps/common-shared-services.md |
| Currency Details | 2026-09-16 | 02-apps/currency-details.md |
| CustomerStoriesJSON | 2026-09-16 | 02-apps/customer-stories-json.md |
| Demos Reactive | 2025-10-16 | see platform-and-forge-components.md / catalog |
| Demos Traditional | 2025-04-17 | see platform-and-forge-components.md / catalog |
| Discovery | 2024-12-11 | 02-apps/discovery.md |
| Dublin Template | 2025-01-07 | see platform-and-forge-components.md / catalog |
| Dynamic Radio and Button Group | 2025-12-11 | see platform-and-forge-components.md / catalog |
| Highcharts JS | 2026-09-03 | see platform-and-forge-components.md / catalog |
| Increment Number Long Press | 2025-09-18 | see platform-and-forge-components.md / catalog |
| Independent Modules | 2026-03-08 | 02-apps/independent-modules.md |
| InjectHTML | 2026-09-23 | see platform-and-forge-components.md / catalog |
| Integration Builder Utils | 2023-03-31 | see platform-and-forge-components.md / catalog |
| Integration Manager | 2025-09-22 | 02-apps/integration-manager.md |
| JSON Pretty Format Reactive | 2026-09-23 | see platform-and-forge-components.md / catalog |
| JSONBeautifier | 2025-01-23 | see platform-and-forge-components.md / catalog |
| JSONata Transformation | 2024-12-02 | see platform-and-forge-components.md / catalog |
| JWT | 2026-09-23 | see platform-and-forge-components.md / catalog |
| Lambda Invocation Sample | 2026-03-07 | see platform-and-forge-components.md / catalog |
| MCP Server | 2026-09-23 | 02-apps/mcp-server.md |
| Markdown Text Widget | 2026-09-23 | see platform-and-forge-components.md / catalog |
| Microsoft Powerpoint In Reactive | 2026-08-12 | 02-apps/microsoft-powerpoint-in-reactive.md |
| Multiple Selection Dropdown (ReactAndMob) | 2023-04-27 | see platform-and-forge-components.md / catalog |
| OutSystems Accelerators Reactive | 2022-10-15 | see platform-and-forge-components.md / catalog |
| OutSystems Data Grid | 2024-01-09 | see platform-and-forge-components.md / catalog |
| OutSystems Maps | 2026-07-08 | see platform-and-forge-components.md / catalog |
| OutSystems Now | 2022-10-15 | see platform-and-forge-components.md / catalog |
| OutSystems Sample Data | 2021-05-18 | see platform-and-forge-components.md / catalog |
| OutSystems UI Templates Mobile | 2022-04-14 | see platform-and-forge-components.md / catalog |
| OutSystems UI Templates Reactive | 2022-10-15 | see platform-and-forge-components.md / catalog |
| Reactive Drag & Drop & Sort -Demo | 2026-07-27 | see platform-and-forge-components.md / catalog |
| SQL Sandbox | 2026-12-02 | 02-apps/sql-sandbox.md |
| Sandbox Paulo | 2026-12-07 | 02-apps/sandbox-paulo.md |
| Secret Manager Local Service | 2023-03-31 | 02-apps/secret-manager-local-service.md |
| Silk UI Web | 2025-01-07 | see platform-and-forge-components.md / catalog |
| Snowflake Connector - Demo | 2026-02-23 | 02-apps/snowflake-connector-demo.md |
| UTF8 Encode | 2026-03-26 | see platform-and-forge-components.md / catalog |

## Reading guide
- Dev ahead on the CVP Core and UI apps means the KB may describe code not yet in PROD (for example `CVP_ValueDiscovery`, `CVP_CalculatorRunner_BL`).
- PROD-only apps (`CVP Service Formula`, `CVP Service HTTP`, `Value Discovery & Design`, `Value of DX`, platform components) are not inspectable from Dev: see open questions 17 and 19.
