# 05 — Open questions

Status: living list. Author: os-architect. Created 2026-12-07 from waves 1, 2a and 2b.
Answer in the "Answer" column (who, date). Answers feed the app files, the glossary and `team-conventions.md`.

| # | Question | Why it matters | Source | Ask | Answer |
|---|---|---|---|---|---|
| 1 | What do **EOP** and **CI** stand for? (EOP: telemetry `EOP_LEVEL`, "XO UpLevel", `XOL_Target=4`) | Glossary and naming; core of the automation pipelines | recon, 2a, 2b | PO | |
| 2 | Does the Dev `SnowflakeConnection` row "VCOE" point to `PROD_USERDEFINED`? Do Dev runs write to PROD data? | Risk of Dev writing to PROD; every SQL hardcodes the schema | recon, 2b | Developer (data row) | |
| 3 | Who owns the Snowflake stored procedures and functions (`CVP_*`, `PROD_USERDEFINED.VALUECONSULTING.*`) and which tables does the LLM team read? | Contract with the LLM team; not visible in OutSystems | recon, 2b | Data/LLM team | |
| 4 | Is RV (Realized Value) really not pushed to Snowflake (nodes disabled) in the RV wrappers? | Data completeness for the LLM | recon | Developer | |
| 5 | Who may use the Backoffice, and is its URL restricted outside OutSystems? Do the Core CS/BL actions it calls check roles on the server? | Backoffice has no roles; any `Registered` user can edit timer URLs and run SQL | wave 1 | Developer / Paulo | |
| 6 | `TimerCommand.Trigger` URLs and `Timer` schedules in Dev and PROD (data rows). | Defines what runs and when | recon | Developer (data) | |
| 7 | Are `CVP_VF_ExperienceJourney_CS`, `CVP_VF_Vertical_CS`, `CVP_Capability_CS`, `CVP_VF_BusinessPerformance` renamed modules or stale references? Is `CVP_VF_Journey_CS` the new name of ExperienceJourney? | Stale references break after refresh | 2a, 2b | Developer | |
| 8 | Can the empty or skeleton modules be retired: `CVPCoreAIResourceAssessment`, `CostFramework_CS`, `ValueExchange_CS`, `AppAnalytics_CS`, `CVP_VF_StructuralIntegrity_BL`, `CVP_BenefitAnalysis_BL`, `System_CW`? Is `CVP_VF_ProductTaxonomy_CS` legacy? | Cleanup scope | 1, 2a, 2b | Developer / Paulo | |
| 9 | Who may open a Value Proposition session by its 16-character Key? Is open-by-Key intended? | IDOR by design | 2b | PO | |
| 10 | Is fixing the KPI reconciliation to level Likely intentional? Which of the 3 NPV calculations (Runner, Benefit Analysis, client) is canonical? | Correctness of results | 2b | PO / Developer | |
| 11 | Is the anonymous `Redirector` used by any e-mail? | Open redirect; removal may break links | 2b | Developer | |
| 12 | How are the Knowledge REST services (18 methods) called and authenticated? Who calls the `ConnectedInsights` REST and the Eloqua connector? (no consumer in the Dev map) | Authentication property is only visible in Service Studio | 2b | Developer | |
| 13 | Is `CVP_BenchmarkRaw_CS` (2.2 MB, 3 entities) still needed? Should `CVP_SuccessTheme_CS` merge with `Theme` in Connected Insights? | Cleanup / design | 2b | Developer | |
| 14 | Is it intended that the nightly `DeactivateUser` timer deactivates every platform user and ignores `MaxDaysOffline`? | Production impact | 2b | Paulo | |
| 15 | Do Value Discovery and Authentication really depend on each other at app level (`SurveyTaker`)? Are the app-level cycles VF <-> Benefit Analysis and VF <-> Value Proposition accepted? | Architecture (§1) | 2b | Paulo (ADR) | |
| 16 | `UltimatePDF_Service` (Espace in `CVP Service PDF`) could not be pulled: its name clashes with an Extension. Needed? | KB gap | pull | Developer | |
| 17 | PROD apps not in Dev: `Value Discovery & Design`, `Value of DX`, `CVP Service Formula`, `CVP Service HTTP`. Which Dev apps do they match (renamed)? | PROD cross-check | landscape | Developer | |
| 18 | Dev-only CVP apps (Value Exchange, Cost Framework, Operational Model, Resource Assessment, Amazon Connect, Mediaflly, App Analytics, App Cost Analysis, IBD Survey Taker, MCP Server): in development or retired? | Scope of the KB and of PROD cross-check | landscape | Paulo / PO | |
| 19 | Dev is ahead of PROD in places (`CVP_ValueDiscovery` 2026-12-07; Backoffice and Runner 2026-11-16 / 2026-12-07). Which Dev changes are published in PROD? | Accuracy of the KB for PROD | landscape, 2b | Developer (LifeTime) | |
| 20 | Which Core modules produce into `CVP_VF_Relationships_CS`? Are `CanDetach` rules (constant True in ~25 link families) planned? | Data integrity on detach | 2a, 2b | Developer | |
| 21 | Are Backend Tools, PPT and CustomerStoriesJSON published in PROD? Is `RewiringModule` finished (can it be retired)? Which PPTX transport is live: the `pptx-generator.fly.dev` proxy or AWS Lambda? | Anonymous destructive screens (RewiringModule) and external data transfer | wave 3 | Developer / Paulo | |
| 22 | Who may edit advocacy content and who may see lead personal data? Is the IBD session check off on purpose and is that app live? Must PDF screens (ReportAsset, AnalysisAsset, AssetProducer, AnalysisPPT) stay Anonymous? | Defines the roles to introduce; IDOR on anonymous screens | wave 3 | PO / Developer | |
| 23 | Where do the `AppCallbackHandler` URLs point (GenAssist/EOP) and who owns that endpoint? Who calls `Redirector` (CVP_EmailHandler, Competitive Intel, Value Discovery)? | Unauthenticated GET callbacks; open redirects | wave 3 | Developer | |
| 24 | Can `CVP App Authenticator` be deleted? Are Value Design / Value Realization stub screens and menu entries to be built, hidden or removed? Should `CVP_ValueFramework` (app) be retired in favour of `CVP_Backoffice`? | Dead code and dead menu entries; duplicate editors with different roles | wave 3 | Paulo / PO | |
| 25 | Is the first-contact value in Value of BeyondCX annual or monthly (computed result about 12x too small at defaults)? Is the `IsAdmin` URL parameter of `AnalysisInputs` used by an internal link? Which exercise types point their AppURL to `UseCaseValueProposition`? | Correctness of customer-facing numbers; auth bypass | wave 3 | PO / Developer | |
| 26 | Are the PureBridge, CX Evolution, TCO Benchmark and Leadgen apps all still live, or can they be merged? Should `CalculatorExport` (Sandbox Paulo) become a Backoffice report? | 6 TCO apps are clones | wave 3 | PO / Paulo | |
| 27 | Are `Auth_*` site properties, `ChatAI_SECRET_KEY` and the AWS keys marked secret in Service Center? Are `EmailsAPI` and the Discovery REST `GetLatestSnapshotJSON` reachable from outside the intranet? | Secrets and unauthenticated endpoints (not visible in .oml) | wave 3 | Developer (Service Center) | |
| 28 | Do partners log in to Connected Insights? Have the quote migration actions already run in PROD? Are the stub tabs (Realized Value, Total Cost, Battle Cards, Field Engagement, Browse, EOP) planned? | Scope and data state | wave 3 | PO / Developer | |
