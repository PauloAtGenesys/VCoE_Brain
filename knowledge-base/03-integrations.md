# 03 — Integrations and dependencies (draft v0)

Status: **draft**. Author: os-architect. Date: 2026-12-07. Source: references of every `.oml` pulled from Dev (`oml inspect --only references`), plus the app files in `02-apps/`. 309 modules, 0 unreadable (OutSystems-protected, no edges). Edges are module references (producer elements consumed), not runtime calls. Runtime-only links (REST by URL, `/CVP/Login` redirects, Snowflake procedures) are listed in section 4 from the analysis files.

## 1. Most used producers (apps that consume them)

| Producer app | Consuming apps | Consumers (first 8) |
|---|---|---|
| CVP Core System | 54 | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App Lead Generation |
| CVP Core Value Proposition | 37 | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App MyWork, CVP App Value Discovery |
| CVP Core Salesforce | 36 | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App Value Propositions |
| CVP Core Value Framework | 35 | Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Customer Advocacy, CVP App Value Discovery, CVP App Value Framework, CVP Core Automation |
| CVP Service PDF | 19 | AI Resource Assessment, CVP App Backoffice, CVP App Benchmarks, CVP Opportunity Wire, CX Evolution TCO, Cloud Evolution Emissions, Connected Insights, Fair Use Allocations |
| CVP Service InputMask | 15 | AI Resource Assessment, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP Core Workforce, CVP Customer Intent, CX Evolution TCO, Cloud Evolution Emissions |
| CVP Core Benchmark | 15 | Backend Tools, CVP App Benchmarks, CVP Core Automation, CVP Core Benefit Analysis, CVP Core Lead, CVP Core Value Design, CVP Customer Intent, CX Evolution TCO |
| CVP Core Benefit Analysis | 12 | Backend Tools, CVP App Backoffice, CVP Core Automation, CVP Core Calculator Runner, CVP Core Value Framework, CVP Core Value Proposition, CVP Core Workforce, Data Extraction Tool |
| CVP Core Competitive Intel | 12 | Backend Tools, CVP App Backoffice, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Core REST, CVP Core Value Framework |
| CVP Core Customer Advocacy | 11 | Backend Tools, CVP App Backoffice, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Core REST, CVP Core Value Framework, CVP Service PowerPoint |
| CVP Core Enhanced Wire | 10 | Backend Tools, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Opportunity Wire, CVP Service PowerPoint, Connected Insights |
| CVP Core Connected Insights | 9 | Backend Tools, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core REST, CVP Service PowerPoint, Connected Insights, Leadgen Value of AI |
| CVP Core Lead | 9 | CVP App Lead Generation, CX Evolution TCO, Leadgen BeyondCX, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection |
| CVP Core Fair Use | 8 | AI Resource Assessment, Backend Tools, CVP Core Amazon Connect, CVP Core Automation, CVP Core Token Analysis, Fair Use Allocations, Fair Use Back Office, Fair Use Bill Projection |
| CVP Core Knowledge | 8 | AI Resource Assessment, CVP App Backoffice, CVP Core Value Framework, CVP Core Value Proposition, CVP IBD Survey Taker, Cloud Evolution Emissions, Connected Insights, Value Proposition of Use Case |
| CVP Access Rights | 8 | Backend Tools, CVP App Backoffice, CVP Core Automation, CVP Core Value Proposition, CVP IBD Survey Taker, Connected Insights, Genesys Spark Theme, Leadgen Value of AI |
| CVP Core CostAnalysis | 8 | CVP App Cost Analysis, CVP Core Benchmark, CX Evolution TCO, Leadgen Cloud CX TCO, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection |
| CVP Core Calculator Runner | 5 | CVP App Benchmarks, CVP Core Automation, LeadGen Capability Value, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Service Clipboard | 4 | CVP App Backoffice, CVP App Customer Advocacy, CVP App Lead Generation, CVP App Value Propositions |
| CVP Connector Snowflake | 4 | CVP App Backoffice, CVP Core Automation, CVP Core Salesforce, CVP Core Synchronization |
| CVP Core Collaboration | 4 | CVP App Value Discovery, CVP Core Benefit Analysis, CVP Core Value Discovery, CVP IBD Survey Taker |
| CVP Core Token Analysis | 3 | AI Resource Assessment, Backend Tools, CVP Core Automation |
| CVP Service PowerPoint | 3 | Connected Insights, Demos Traditional, Microsoft Powerpoint In Reactive |

## 2. Per application: depends on / used by (CVP family and tools)

| Application | Depends on (apps, by number of referenced modules) | Used by (apps) |
|---|---|---|
| AI Resource Assessment | CVP Core Value Proposition (3), CVP Core Knowledge (2), CVP Service PDF (2), CVP Core Fair Use (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Token Analysis (1), CVP Service InputMask (1) | — |
| AWS Lambda Function Invoke | — | CVP Service PowerPoint, Lambda Invocation Sample |
| Backend Tools | CVP Core Value Framework (26), CVP Core Customer Advocacy (7), CVP Core System (5), CVP Core Automation (4), CVP Core Benefit Analysis (3), CVP Core Competitive Intel (3), CVP Core Connected Insights (3), CVP Core Enhanced Wire (3), CVP Core Salesforce (3), CVP Core Value Proposition (3), CVP Access Rights (2), CVP Core Benchmark (1), CVP Core Fair Use (1), CVP Core Token Analysis (1) | — |
| CVP | — | — |
| CVP Access Rights | — | Backend Tools, CVP App Backoffice, CVP Core Automation, CVP Core Value Proposition, CVP IBD Survey Taker, Connected Insights, Genesys Spark Theme, Leadgen Value of AI |
| CVP App Authenticator | — | — |
| CVP App Backoffice | CVP Core Value Framework (55), CVP Core Automation (9), CVP Core System (9), CVP Core Salesforce (6), CVP Core Customer Advocacy (4), CVP Core Value Proposition (4), CVP Access Rights (4), CVP Core Knowledge (3), CVP Core Calculator Builder (2), CVP Core Timer Controller (2), CVP Service InputMask (2), CVP Service PDF (2), CVP Core REST (2), CVP Service Clipboard (2), CVP Connector Snowflake (2), CVP Core Synchronization (2), CVP Core Benefit Analysis (1), CVP Core Competitive Intel (1) | CVP App Customer Advocacy, CVP App Value Framework |
| CVP App Benchmarks | CVP Core Value Framework (10), CVP Core Benchmark (2), CVP Service PDF (2), CVP Core Calculator Runner (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Value Proposition (1), CVP Service InputMask (1) | — |
| CVP App Competitive Intel | CVP Core Competitive Intel (2), CVP Core Connected Insights (2), CVP Core Enhanced Wire (2), CVP Core Salesforce (2), CVP Core Value Framework (2), CVP Core System (1), CVP Service InputMask (1) | — |
| CVP App Cost Analysis | CVP Core CostAnalysis (2), CVP Core Value Proposition (2), CVP Core Salesforce (1), CVP Core System (1) | — |
| CVP App Customer Advocacy | CVP Core Customer Advocacy (8), CVP Core Value Framework (6), CVP Core Connected Insights (2), CVP Core Salesforce (2), CVP App Backoffice (1), CVP Core Competitive Intel (1), CVP Core Enhanced Wire (1), CVP Core System (1), CVP Core Value Proposition (1), CVP Service Clipboard (1) | — |
| CVP App Lead Generation | CVP Core Lead (1), CVP Core System (1), CVP Service Clipboard (1) | — |
| CVP App MyWork | CVP Core Value Proposition (1) | — |
| CVP App Value Design | — | — |
| CVP App Value Discovery | CVP Core Value Discovery (2), CVP Core Collaboration (1), CVP Core System (1), CVP Core Value Framework (1), CVP Core Value Proposition (1) | — |
| CVP App Value Framework | CVP Core Value Framework (9), CVP App Backoffice (1) | — |
| CVP App Value Propositions | CVP Core Salesforce (2), CVP Core Value Proposition (2), CVP Core System (1), CVP Service Clipboard (1) | — |
| CVP App Value Realization | — | — |
| CVP Connector Eloqua | — | — |
| CVP Connector Snowflake | — | CVP App Backoffice, CVP Core Automation, CVP Core Salesforce, CVP Core Synchronization |
| CVP Core Amazon Connect | CVP Core Fair Use (1), CVP Core System (1) | — |
| CVP Core App Analytics | — | — |
| CVP Core Authentication | CVP Core Value Proposition (3), CVP Core Value Discovery (1) | CVP Core Value Discovery, CVP IBD Survey Taker |
| CVP Core Automation | CVP Core Value Framework (51), CVP Core Salesforce (15), CVP Core Value Proposition (11), CVP Core System (9), CVP Core Customer Advocacy (7), CVP Connector Snowflake (6), CVP Core Benefit Analysis (5), CVP Core Connected Insights (4), CVP Core Token Analysis (4), CVP Core Benchmark (4), CVP Access Rights (3), CVP Core Fair Use (3), CVP Core Competitive Intel (2), CVP Core Enhanced Wire (2), CVP Core Timer Controller (2), CVP Core Calculator Runner (1) | Backend Tools, CVP App Backoffice |
| CVP Core Benchmark | CVP Core Value Framework (11), CVP Core System (3), CVP Core CostAnalysis (2) | Backend Tools, CVP App Benchmarks, CVP Core Automation, CVP Core Benefit Analysis, CVP Core Lead, CVP Core Value Design, CVP Customer Intent, CX Evolution TCO, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value Proposition of Use Case |
| CVP Core Benefit Analysis | CVP Core Value Framework (8), CVP Core Benchmark (1), CVP Core Collaboration (1), CVP Core System (1) | Backend Tools, CVP App Backoffice, CVP Core Automation, CVP Core Calculator Runner, CVP Core Value Framework, CVP Core Value Proposition, CVP Core Workforce, Data Extraction Tool, LeadGen Capability Value, Leadgen Value of AI, Sandbox Paulo, Value Proposition of Use Case |
| CVP Core BusinessCase | — | Connected Insights |
| CVP Core Calculator Builder | CVP Core Value Framework (12), CVP Core System (3) | CVP App Backoffice |
| CVP Core Calculator Runner | CVP Core Value Framework (7), CVP Core Benefit Analysis (2), CVP Core System (2) | CVP App Benchmarks, CVP Core Automation, LeadGen Capability Value, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Core Collaboration | CVP Core Value Proposition (2) | CVP App Value Discovery, CVP Core Benefit Analysis, CVP Core Value Discovery, CVP IBD Survey Taker |
| CVP Core Competitive Intel | CVP Core Salesforce (2), CVP Core System (1), CVP Core Value Framework (1) | Backend Tools, CVP App Backoffice, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Core REST, CVP Core Value Framework, CVP Service PowerPoint, Connected Insights, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Core Connected Insights | CVP Core Customer Advocacy (7), CVP Core Competitive Intel (2), CVP Core Enhanced Wire (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Value Framework (1) | Backend Tools, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core REST, CVP Service PowerPoint, Connected Insights, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Core Cost Framework | CVP Core Value Framework (1) | — |
| CVP Core CostAnalysis | CVP Core Value Proposition (2) | CVP App Cost Analysis, CVP Core Benchmark, CX Evolution TCO, Leadgen Cloud CX TCO, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection |
| CVP Core Customer Advocacy | CVP Core Value Framework (10), CVP Core Salesforce (9), CVP Core System (7) | Backend Tools, CVP App Backoffice, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Core REST, CVP Core Value Framework, CVP Service PowerPoint, Connected Insights, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Core Enhanced Wire | CVP Core Salesforce (2), CVP Core System (1), CVP Core Value Framework (1) | Backend Tools, CVP App Competitive Intel, CVP App Customer Advocacy, CVP Core Automation, CVP Core Connected Insights, CVP Opportunity Wire, CVP Service PowerPoint, Connected Insights, Leadgen Value of AI, Value Proposition of Use Case |
| CVP Core Fair Use | CVP Core System (1) | AI Resource Assessment, Backend Tools, CVP Core Amazon Connect, CVP Core Automation, CVP Core Token Analysis, Fair Use Allocations, Fair Use Back Office, Fair Use Bill Projection |
| CVP Core Knowledge | CVP Core Salesforce (1), CVP Core System (1), CVP Core Value Framework (1), CVP Core Value Proposition (1) | AI Resource Assessment, CVP App Backoffice, CVP Core Value Framework, CVP Core Value Proposition, CVP IBD Survey Taker, Cloud Evolution Emissions, Connected Insights, Value Proposition of Use Case |
| CVP Core Lead | CVP Core System (3), CVP Core Benchmark (1) | CVP App Lead Generation, CX Evolution TCO, Leadgen BeyondCX, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value of BeyondCX |
| CVP Core Mediaflly | — | — |
| CVP Core Operational Model | CVP Core Value Framework (4), CVP Core System (2) | — |
| CVP Core REST | CVP Core Value Framework (12), CVP Core Customer Advocacy (3), CVP Core Competitive Intel (1), CVP Core Connected Insights (1), CVP Core Salesforce (1), CVP Core System (1) | CVP App Backoffice |
| CVP Core Resource Assessment | — | — |
| CVP Core Salesforce | CVP Core System (3), CVP Connector Snowflake (1) | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App Value Propositions, CVP Core Automation, CVP Core Competitive Intel, CVP Core Connected Insights, CVP Core Customer Advocacy, CVP Core Enhanced Wire, CVP Core Knowledge, CVP Core REST, CVP Core Value Framework, CVP Core Value Proposition, CVP Customer Intent, CVP Opportunity Wire, CVP Service PowerPoint, CX Evolution TCO, Cloud Evolution Emissions, Connected Insights, Data Extraction Tool, Fair Use Allocations, Fair Use Bill Projection, Independent Modules, LeadGen Capability Value, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value Proposition of Use Case, Value of BeyondCX |
| CVP Core Synchronization | CVP Connector Snowflake (1) | CVP App Backoffice, CVP Core Value Framework |
| CVP Core System | — | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App Lead Generation, CVP App Value Discovery, CVP App Value Propositions, CVP Core Amazon Connect, CVP Core Automation, CVP Core Benchmark, CVP Core Benefit Analysis, CVP Core Calculator Builder, CVP Core Calculator Runner, CVP Core Competitive Intel, CVP Core Connected Insights, CVP Core Customer Advocacy, CVP Core Enhanced Wire, CVP Core Fair Use, CVP Core Knowledge, CVP Core Lead, CVP Core Operational Model, CVP Core REST, CVP Core Salesforce, CVP Core Token Analysis, CVP Core Value Framework, CVP Core Value Proposition, CVP Core Workforce, CVP Customer Intent, CVP Opportunity Wire, CVP Service Currency, CVP Service PowerPoint, CX Evolution TCO, Cloud Evolution Emissions, Connected Insights, Currency Details, Data Extraction Tool, Fair Use Allocations, Fair Use Back Office, Fair Use Bill Projection, Genesys Spark Theme, Independent Modules, LeadGen Capability Value, Leadgen BeyondCX, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value Proposition of Use Case, Value of BeyondCX |
| CVP Core Timer Controller | — | CVP App Backoffice, CVP Core Automation |
| CVP Core Token Analysis | CVP Core Fair Use (2), CVP Core System (2), CVP Core Value Proposition (2), CVP Core Value Framework (1) | AI Resource Assessment, Backend Tools, CVP Core Automation |
| CVP Core Value Design | CVP Core Benchmark (2), CVP Core Value Framework (1) | CVP Customer Intent |
| CVP Core Value Discovery | CVP Core Collaboration (3), CVP Core Value Proposition (3), CVP Core Value Framework (2), CVP Core Authentication (1) | CVP App Value Discovery, CVP Core Authentication, CVP IBD Survey Taker |
| CVP Core Value Exchange | — | — |
| CVP Core Value Framework | CVP Core System (6), CVP Core Competitive Intel (2), CVP Core Customer Advocacy (2), CVP Core Knowledge (2), CVP Core Salesforce (2), CVP Core Value Proposition (2), CVP Core Synchronization (1), CVP Core Benefit Analysis (1) | Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP App Customer Advocacy, CVP App Value Discovery, CVP App Value Framework, CVP Core Automation, CVP Core Benchmark, CVP Core Benefit Analysis, CVP Core Calculator Builder, CVP Core Calculator Runner, CVP Core Competitive Intel, CVP Core Connected Insights, CVP Core Cost Framework, CVP Core Customer Advocacy, CVP Core Enhanced Wire, CVP Core Knowledge, CVP Core Operational Model, CVP Core REST, CVP Core Token Analysis, CVP Core Value Design, CVP Core Value Discovery, CVP Core Value Proposition, CVP Core Workforce, CVP Customer Intent, CVP IBD Survey Taker, CVP Opportunity Wire, CVP Service PowerPoint, Connected Insights, Data Extraction Tool, LeadGen Capability Value, Leadgen Value of AI, Sandbox Paulo, Value Proposition of Use Case |
| CVP Core Value Proposition | CVP Core Value Framework (7), CVP Core Salesforce (4), CVP Core System (3), CVP Core Benefit Analysis (1), CVP Core Knowledge (1), CVP Access Rights (1) | AI Resource Assessment, Backend Tools, CVP App Backoffice, CVP App Benchmarks, CVP App Cost Analysis, CVP App Customer Advocacy, CVP App MyWork, CVP App Value Discovery, CVP App Value Propositions, CVP Core Authentication, CVP Core Automation, CVP Core Collaboration, CVP Core CostAnalysis, CVP Core Knowledge, CVP Core Token Analysis, CVP Core Value Discovery, CVP Core Value Framework, CVP Core Workforce, CVP Customer Intent, CVP IBD Survey Taker, CVP Service PowerPoint, CX Evolution TCO, Cloud Evolution Emissions, Connected Insights, Data Extraction Tool, Fair Use Allocations, Fair Use Bill Projection, Independent Modules, LeadGen Capability Value, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, Sandbox Paulo, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value Proposition of Use Case, Value of BeyondCX |
| CVP Core Workforce | CVP Core Value Framework (3), CVP Core Value Proposition (2), CVP Core Benefit Analysis (1), CVP Core System (1), CVP Service InputMask (1) | Value Proposition of Use Case |
| CVP Customer Intent | CVP Core Value Design (3), CVP Core Value Proposition (3), CVP Core Value Framework (2), CVP Core Benchmark (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| CVP IBD Survey Taker | CVP Core Knowledge (2), CVP Core Value Discovery (2), CVP Core Value Proposition (2), CVP Core Authentication (1), CVP Access Rights (1), CVP Core Collaboration (1), CVP Core Value Framework (1) | — |
| CVP Opportunity Wire | CVP Core Enhanced Wire (2), CVP Core Salesforce (2), CVP Core Value Framework (2), CVP Core System (1), CVP Service PDF (1) | — |
| CVP Service Clipboard | — | CVP App Backoffice, CVP App Customer Advocacy, CVP App Lead Generation, CVP App Value Propositions |
| CVP Service Currency | CVP Core System (1) | Currency Details |
| CVP Service Email | — | — |
| CVP Service InputMask | — | AI Resource Assessment, CVP App Backoffice, CVP App Benchmarks, CVP App Competitive Intel, CVP Core Workforce, CVP Customer Intent, CX Evolution TCO, Cloud Evolution Emissions, Fair Use Allocations, Fair Use Bill Projection, LeadGen Capability Value, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, Value Proposition of Use Case |
| CVP Service PDF | — | AI Resource Assessment, CVP App Backoffice, CVP App Benchmarks, CVP Opportunity Wire, CX Evolution TCO, Cloud Evolution Emissions, Connected Insights, Fair Use Allocations, Fair Use Bill Projection, Independent Modules, LeadGen Capability Value, Leadgen BeyondCX, Leadgen Cloud CX TCO, Leadgen Value of AI, PureBridge TCO, TCO Benchmark Cost Comparison, TCO Benchmark Cost Projection, Value Proposition of Use Case, Value of BeyondCX |
| CVP Service PowerPoint | CVP Core Customer Advocacy (3), CVP Core Value Framework (2), AWS Lambda Function Invoke (1), CVP Core Competitive Intel (1), CVP Core Connected Insights (1), CVP Core Enhanced Wire (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Value Proposition (1) | Connected Insights, Demos Traditional, Microsoft Powerpoint In Reactive |
| CX Evolution TCO | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core CostAnalysis (1), CVP Core Lead (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| ChatGPT | — | ChatGPT - Demo |
| ChatGPT - Demo | ChatGPT (1) | — |
| Cloud Evolution Emissions | CVP Core Value Proposition (3), CVP Core Knowledge (2), CVP Service PDF (2), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| Connected Insights | CVP Core Value Framework (12), CVP Core Customer Advocacy (7), CVP Core Value Proposition (5), CVP Core Competitive Intel (3), CVP Access Rights (2), CVP Core Connected Insights (2), CVP Core Enhanced Wire (2), CVP Core Knowledge (2), CVP Core Salesforce (2), CVP Core System (2), CVP Service PDF (2), CVP Core BusinessCase (1), CVP Service PowerPoint (1) | Value Proposition of Use Case |
| Currency Details | CVP Service Currency (1), CVP Core System (1) | — |
| CustomerStoriesJSON | — | — |
| Data Extraction Tool | CVP Core Value Framework (5), CVP Core Benefit Analysis (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Value Proposition (1) | — |
| Discovery | — | — |
| Fair Use Allocations | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Fair Use (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| Fair Use Back Office | CVP Core Fair Use (1), CVP Core System (1) | — |
| Fair Use Bill Projection | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Fair Use (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| Independent Modules | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Salesforce (1), CVP Core System (1) | — |
| LeadGen Capability Value | CVP Core Value Framework (7), CVP Core Value Proposition (3), CVP Core System (2), CVP Service PDF (2), CVP Core Benefit Analysis (1), CVP Core Calculator Runner (1), CVP Core Salesforce (1), CVP Service InputMask (1) | Leadgen Value of AI |
| Leadgen BeyondCX | CVP Core Lead (4), CVP Service PDF (2), CVP Core System (1) | — |
| Leadgen Cloud CX TCO | CVP Core Lead (4), CVP Core Salesforce (2), CVP Core Value Proposition (2), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core CostAnalysis (1), CVP Core System (1), CVP Service InputMask (1) | — |
| Leadgen Value of AI | CVP Core Value Framework (12), CVP Core Customer Advocacy (3), CVP Core Lead (3), CVP Core Benchmark (2), CVP Core Calculator Runner (2), CVP Core Value Proposition (2), CVP Service PDF (2), CVP Access Rights (1), CVP Core Benefit Analysis (1), CVP Core Competitive Intel (1), CVP Core Connected Insights (1), CVP Core Enhanced Wire (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1), LeadGen Capability Value (1) | — |
| MCP Server | — | — |
| Microsoft Powerpoint In Reactive | CVP Service PowerPoint (1) | — |
| PureBridge TCO | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core CostAnalysis (1), CVP Core Lead (1), CVP Core Salesforce (1), CVP Core System (1), CVP Service InputMask (1) | — |
| SQL Sandbox | — | — |
| Sandbox Paulo | CVP Core Value Framework (15), CVP Core System (3), CVP Core Benefit Analysis (2), CVP Core Value Proposition (2), CVP Core Benchmark (2), CVP Core Salesforce (1), CVP Core CostAnalysis (1) | — |
| Secret Manager Local Service | — | — |
| Snowflake Connector - Demo | — | — |
| TCO Benchmark Cost Comparison | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core CostAnalysis (1), CVP Core Lead (1), CVP Core Salesforce (1), CVP Core System (1) | — |
| TCO Benchmark Cost Projection | CVP Core Value Proposition (3), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core CostAnalysis (1), CVP Core Lead (1), CVP Core Salesforce (1), CVP Core System (1) | — |
| Value Proposition of Use Case | CVP Core Value Framework (11), CVP Core Customer Advocacy (3), CVP Core Value Proposition (3), CVP Core Calculator Runner (2), CVP Service PDF (2), CVP Core Benchmark (1), CVP Core Benefit Analysis (1), CVP Core Competitive Intel (1), CVP Core Connected Insights (1), Connected Insights (1), CVP Core Enhanced Wire (1), CVP Core Knowledge (1), CVP Core Salesforce (1), CVP Core System (1), CVP Core Workforce (1), CVP Service InputMask (1) | — |
| Value of BeyondCX | CVP Core Value Proposition (3), CVP Core Lead (2), CVP Service PDF (2), CVP Core Salesforce (1), CVP Core System (1) | — |

## 3. Cycles (strongly connected components)

### 3.1 Between modules

- CVP_Benchmark_BL <-> CVP_Benchmark_CS <-> CVP_BenefitAnalysis_CS <-> CVP_VF_Relationships_CS  (apps: CVP Core Benchmark, CVP Core Benefit Analysis, CVP Core Value Framework)
- MCPServer_Auth <-> MCPServer_CS  (apps: MCP Server)

### 3.2 Between applications

- CVP Core Benchmark <-> CVP Core Benefit Analysis <-> CVP Core Collaboration <-> CVP Core Competitive Intel <-> CVP Core CostAnalysis <-> CVP Core Customer Advocacy <-> CVP Core Knowledge <-> CVP Core Value Framework <-> CVP Core Value Proposition
- CVP Core Authentication <-> CVP Core Value Discovery

Compare with the cycles reported by the analysts in `team-conventions.md` (Core cycles vs §1).

## 4. Runtime and external integrations (from the analysis files; not visible as module references)
| Link | From -> To | How | Authentication / notes | Source file |
|---|---|---|---|---|
| Scheduler | `CVP_TimerController_SVC.MasterTimer` (every 15 min) -> `CVP_Automation_SVC` REST (EOP, RV, Pipeline, ExerciseSession) | HTTP GET of `TimerCommand.Trigger` URLs, in order | None; endpoints `Authentication = None`, gated only by `Command_IsActive(CommandTag)` | 02-apps/cvp-core-timer-controller.md, cvp-core-automation.md |
| Snowflake (write) | Core wrappers (`CVP_EOP_*`, Synchronization `SP_*`) -> `PROD_USERDEFINED.CVP.*` procedures | `CVP_Snowflake_BL.RunSnowflakeSQL`, tag "VCOE" | Shared account, password in clear text in a public entity; SQL by concatenation (31 sites) | cvp-connector-snowflake.md |
| Snowflake (read) | `CVP_Salesforce_BL` -> `PROD_USERDEFINED.VALUECONSULTING.*` functions | `RunSnowflakeSQL`; Salesforce data arrives through Snowflake | No direct Salesforce connection | cvp-core-salesforce.md |
| LLM consumers | Snowflake tables `CVP_EOP_*` -> external LLM team | Not an OutSystems link | Unconfirmed (open question 3) | 05-open-questions.md |
| Eloqua | `CVP_Lead` (Core) and `EloquaConnector` -> Eloqua post URL | HTTP | No authentication; PII in URL; caller-supplied URL | cvp-core-lead.md, cvp-connector-eloqua.md |
| Knowledge | `CVP_Backoffice_Knowledge_CW` -> `CVP_Knowledge_BL` REST on the same server | HTTP loopback, hardcoded Dev URL | No authentication | cvp-app-backoffice.md |
| Calculators REST (AIPI-5) | external callers (company Claude skills) -> `CVP_ExternalInterface` `Calculators` v1 (GET `/v1/calculators`) -> `CVP_CalculatorCatalog_BL` | REST | **No authentication** (decision BR4, ADR-01; data not confidential); HTTPS only; CORS model Restrict but runtime `*` (DEF-01); kill switch `Calculators_IsEnabled`; 5-minute cache; no rate limit | cvp-core-rest.md section 10, projects/ai-platform-integration/docs/calculators-api-v1.md |
| Connected Insights REST | external callers -> `CVP_ExternalInterface` (3 GET) | REST | Header `CVP_AppId` / `CVP_AppKey` checked against `API_Key` (keys in clear text); CORS open | cvp-core-rest.md |
| Customer stories | `CustomerStoriesJSON` -> `CVP_CustomerStory_REST` | REST | Unauthenticated; base URL hardcoded to gcsi-dev; producer not in the export | customer-stories-json.md |
| PPTX / PDF | `PowerpointGenerationService` -> `pptx-generator.fly.dev` or AWS Lambda; `PDFDownload` -> headless browser | HTTP | Hardcoded external host; no URL allow-list | cvp-service-powerpoint.md, cvp-service-pdf.md |
| GenAssist / EOP callback | AI Resource Assessment, Use Case VP -> Snowflake/GenAssist endpoint | HTTP GET with the session Key in the URL | Unauthenticated | ai-resource-assessment.md, value-proposition-of-use-case.md |
| ChatGPT | `ChatGPT_ChatAI_CS` -> OpenAI | REST | Key returned by a public action | chatgpt.md |
| Portal login | CVP UI apps -> `/CVP/Login`, `/CVP/InvalidPermissions` | Redirect | Runtime dependency not visible in the reference graph | cvp-portal.md |

Notes
- Cycles in section 3 confirm: `CVP_Benchmark_BL <-> CVP_Benchmark_CS <-> CVP_BenefitAnalysis_CS <-> CVP_VF_Relationships_CS` (modules), a nine-app Core knot (Benchmark, Benefit Analysis, Collaboration, Competitive Intel, CostAnalysis, Customer Advocacy, Knowledge, Value Framework, Value Proposition), `CVP Core Authentication <-> CVP Core Value Discovery`, and `MCPServer_Auth <-> MCPServer_CS`.
- Section 2 shows direct references only. For a change impact use `oml map impact <element> --project kb` (re-run `oml studio pull --app` and `oml map build kb --in ...` first).
