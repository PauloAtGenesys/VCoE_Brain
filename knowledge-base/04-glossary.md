# Glossary

| Term | Meaning | Evidence |
|---|---|---|
| Capability | What the Genesys platform can do; grouped in Capability Areas | 02-apps/cvp-core-value-framework.md, CVP_VF_Capability_CS |
| Value Driver | Business lever of value, category Efficiency or Loyalty | CVP_VF_ValueDrivers_CS |
| Value Dimension | Named category of value used to scope KPIs | CVP_VF_ValueDimension_CS |
| Performance Metric (KPI) | Business metric with level and category | CVP_VF_BusinessPerformance_CS |
| Measure | Operational input of a calculator (unit, format, min/max) | CVP_VF_Measure_CS |
| Calculator | Benefit calculator with status lifecycle, ordered steps and scenario values | CVP_VF_Calculator_CS |
| Calculation Step | Calculator step of type Reconciliation, Impact or Output, with formula | CVP_VF_Calculator_CS |
| Transformation | Named impact input with default value and optional journey stage | CVP_VF_Transformation_CS |
| Scenario (value type) | Conservative, Likely, Optimistic | CVP_VF_Transformation_CS |
| Confidence level | Validated, Calibrated, Contextualized, BenchmarkBased: how well an impact % is substantiated | CVP_VF_Transformation_CS |
| Business Use Case | Sales-storyline use case; Umbrella (agnostic) or Vertical | CVP_VF_BusinessUseCase_CS |
| Functional Use Case | Product-level use case linked to offers, platforms and calculators | CVP_VF_FunctionalUseCase_CS |
| Service Offer | Professional-services package with effort and schedule | CVP_VF_Services_CS |
| XO Level | Maturity level (expansion inferred, unverified) | CVP_VF_XOLevel_CS |
| EOP | Prospective uplift pipeline; acronym unverified | CVP_VF_EOP_CS |
| Attach / DetachFrom | Create-or-reactivate / remove-or-deactivate a link between two VF entities | CVP_VF_Relationships_BL |
| User type | Classification of the person (Employee, Partner, Customer, Consultant, Prospect) from IdP groups | IdentifyUserType |
| User level | Seniority/permission tier for CVP (Regular, Management, BusinessOwner, Administrator) from platform roles | IdentifyUserLevel |
| Contingent Worker | Group value treated as Employee | `employeetype.Contingent Worker` |
| Max days offline | Days without login before a platform user is deactivated (default 30) | Site property description |
| User deadline | Absolute date after which a user loses access | UserDeadline entity |
| Eloqua | Oracle marketing-automation platform to which leads are posted | Module name and form structure |
| elqSiteID / elqFormName | Eloqua site and form identifiers carried in the payload | EloquaFormData |
| CID | Campaign / content identifier field of the form (meaning inferred) | EloquaFormData |
| VCOE | Tag of the only Snowflake connection | Callers |
| Scheme | Snowflake schema (connector parameter name) | SnowflakeConnection.Scheme |
| ConnectionTag | Lookup key of a `SnowflakeConnection` (Text 16) | RunSnowflakeSQL |
| ResultingJSON | The query result serialised as JSON text by the extension | RunSnowflakeSQL |
| DID | Direct Inward Dialling number | DIDDayCharge |
| TF | Toll-free number | TFDayCharge |
| Contact Lens | AWS Connect analytics service priced by minutes | ContactLensF5/P5 |
| Lex | AWS conversational (voice/chat bot) service | Lex |
| WFM | Workforce management | WFM |
| Activity category | OnScreen or Navigation classification of a user action | ActivityCategory |
| Tag | Short code identifying an application | Application.Tag |
| CVPUser | Email-identified external user (survey taker), distinct from the platform `User` | Entity |
| AccessCode / OTP | One-time code sent by email to open a resource; stored clear text | CVPUserResource |
| MFA | Name used by the email action (`SendAuthCodeMFA`) although only one factor (the email code) is used | ValueProposition_CW |
| IBD | Name of the survey app (`IBDSurveyTaker`, "IBDDashboard" in Value Discovery); expansion not verified | Map |
| RV | Realized Value | RV_CS |
| CIV | Customer Insights Vault | CIVAnalysis_* |
| GARN | Genesys account reference number (inferred) | GARN Text 15 on every control record |
| XO Level / XO UpLevel | Experience Orchestration maturity level and its uplift | CVP_EOP_XO_UPLEVEL |
| C360 telemetry | Customer-360 usage counters from Snowflake | Response_C360TELEMETRY_Record |
| CSM | Customer Success Manager | CSM_Name |
| Control status | Pipeline state per account | EOP_ControlStatus |
| Benchmark (transformation) | Reference impact of a transformation in three scenarios | TransformationBenchmark |
| Mediafly | Former sales-enablement tool whose analysis data is in the Raw tables | MediaflyId |
| Intent | A reason customers contact a company | Intent |
| Containment | Resolving the intent without a live agent (deflection, fulfilment, proactive) | ContainmentStrategy |
| Fully loaded salary | Salary x (1 + overhead rate) | Workforce_GetAverageSalary |
| Benefit analysis | Calculation case of one session: selected calculators, inputs, impacts and results | BenefitAnalysis |
| Time to realize | Time until the benefit of a calculator starts (per analysis, default from CalculatorDetails; unit not stated, probably months) | BenefitAnalysisCalculator.TimeToRealize |
| Measure source | Origin of an input: Customer, Assumption, Industry benchmark, Genesys default benchmark | BenefitAnalysisMeasureSource |
| Calibration level (confidence) | How reliable an impact value is; "Benchmark Based" when taken from benchmark data | BenefitAnalysisCalculatorTransformation.ImpactCalibrationLevel* |
| RecAndImp | Reconciliation-and-Impact result row per step and scenario | BenefitAnalysisCalculatorRecAndImp |
| Summary roll-up | Annual / 5Y / 5Y NPV / 5Y opportunity cost per capability, value driver, solution | BenefitAnalysisCapability, ...ValueDriver, ...Solution |
| Benefit level | Conservative, Likely or Optimistic scenario | BenefitLevel |
| Business Case | Customer-specific justification of a Genesys investment, in five pillars | BusinessCase entity, screen groups |
| Business Deliverability / Technical Feasibility / Financial Viability | Pillars of the business case | BusinessCaseScreenGroups |
| Input | Measure attached to a calculator; marked minimum and/or visible | CalculatorMeasure, InputAttach |
| Reconciliation / Impact / Output | The three kinds of calculation step; tags `REC.n`, `IMP.n`, `OUT.$` | ReconciliationCreate, ImpactCreate, OutputCreate |
| Upward support | Another step depends on this step (blocks deletion) | CalculationStep_HasUpwardSupport |
| Downward dependency | Dependencies of a step on measures/transformations/other steps | CalculationStep_RemoveDownwardDependencies |
| Recalculate | Re-run of all formulas of an analysis for the three scenarios | RecalculateAll |
| Output step (`OUT.$`) | The calculation step whose value is the calculator result | CalculateResult |
| Reconciliation / Impact expression | Steps that give the initial KPI value and the KPI change, mapped to a KPI by `CalculatorPerformanceMetric` | CalculateResult |
| Annualisation | Result x 12 stored as total per scenario | RecalculateAll |
| Voice-only / digital-only run | Recalculation restricted to non-digital or digital calculators | RecalculateAll |
| Collaborator | Person (internal or external) invited to an exercise session | CVP_Collaboration_CS.Collaborator |
| Engagement | A collaborator's participation in one exercise session, with rights and role | CVP_Collaboration_CS.CollaboratorEngagement |
| Exercise session | Value Proposition / Discovery working session (entity lives in CVP_ValueProposition_CS) | FK CollaboratorEngagement.ExerciseSessionId |
| Landmine | A pair of statements (we ask / we attack ...) aimed at a competitor weakness; formerly "argument pair" | IntelLandmine, FK name IntelArgumentPairId |
| Battle card | Curated set of landmines for one competitor or topic | IntelBattleCard |
| Proof resource | Evidence (story, doc, video, tool) backing a landmine | IntelProofResource |
| Intel category tier | Level of the three-tier category tree | IntelCategoryTier |
| Package | A curated bundle of content items shared from Connected Insights | CVP_ConnectedInsights_CS.Package |
| Theme | Grouping of stories, quotes, videos, landmines, enhanced wires, Why Genesys items | CVP_ConnectedInsights_CS.Theme |
| Connected Insights | Portal that surfaces sales content (stories, intel, wires) | app / module names |
| Cost Framework | Draft model of cost input categories for the business case | module name; entities |
| TCO / Cost analysis | Total cost of ownership comparison between a current and a future cost structure | CostAnalysis, CostStructure |
| Cost structure | Set of cost items representing one scenario (Current or Future) | CostStructure |
| CapEx / CustomerCosts / PlatformCosts | Top-level cost item categories | CostItemCategory |
| Projection | Saving = Current subtotal - Future subtotal | CostStructure_GetProjection |
| Customer story | Case study of a Genesys customer | CustomerStory |
| Why Genesys | Customer statement of why they chose Genesys | WhyGenesys |
| Callout | Highlighted headline fact with description | CustomerStoryCallout, WhyGenesysCallout |
| Key quote (IsKey) | Primary quote used by default | CustomerQuote.IsKey |
| EOP (callout flag) | `ShowInEOP`: show in EOP content (acronym unverified) | CustomerStoryCallout.ShowInEOP |
| AI Showcase | Story status family for AI-related showcase content | CustomerStoryStatus |
| Enhanced Wire (Opportunity Wire) | Curated win write-up of one opportunity | EnhancedWire |
| Editorial review | Review stage before content is approved | EnhancedWireStatus.EditorialReview |
| IsSlide | Flag to include a statement in the generated slide *(inferred)* | EnhancedWire* child entities |
| Fair Use | Policy of included monthly amounts of metered resources per licence | FairUseAllocations |
| Overage | Charge for usage above the Fair Use allotment | Overages entity |
| GCX1..GCX4 / CX1..CX4 | Genesys Cloud licence levels | LevelOfLicensing, FairUseNavigatorPricing |
| Named / Concurrent | Licence types | TypeOfLicensing, FairUseTemplates |
| Hourly interacting | Hour-based allotment model for some add-ons (WEM) | FairUseHourlyInteracting* |
| Knowledge Hub | In-app library of learning content | KnowledgeIcon block ("Knowledge Hub") |
| Asset / Set / Track | Content item; ordered group of assets; ordered group of sets offered to an exercise type | CVP_Knowledge_CS |
| Genie | Genesys learning content type (GenieDocument, GenieLearning) opened externally | KnowledgeAssetType, KnowledgeAssetGenie |
| Tag (knowledge) | Key that links a UI location to assets | KnowledgeTag |
| Activation | A user's consumption record of an asset | KnowledgeActivation |
| Lead session | One visit to a lead-gen calculator, with status and key | LeadSession |
| Campaign (lead gen) | Marketing offer posted to Eloqua | Campaign |
| Destination | Named redirect URL resolved by key | Destination_GetURLFromKey |
| BeyondCX | Lead-gen calculator app (customer-experience value) | consumer app BeyondCX |
| Business Benefit | Type of analysis the profile belongs to | entity description |
| Operational Design | Saved model of a customer's current or designed operation | OperationalDesign |
| Operational Input | Defined input value (volume, AHT...) of an operation | OperationalInput |
| Solution Design / Current Operation | The two categories of operational inputs | OperationalInputCategory |
| Resource Assessment | AI resource assessment feature; no data in this module | module and UI app names |
| Competitive landmine | Intel item (`IntelLandmine`) with two counter-actions against a competitor | CompetitiveLandmineSTRUCT |
| API Key (AppId + Key) | Credential pair sent in headers `CVP_AppId`, `CVP_AppKey` | OnAuthentication |
| Automation=true | Query flag in the deep links that targets the Connected Insights automation mode (inferred) | URLs built in GetCustomerStoriesIP |
| Anonymized / AnonymizedAIShowcase / ApprovedAIShowcase | Customer story statuses published by the API besides Production | GetCustomerStoriesIP filter |
| EighteenDigitId | The 18-character Salesforce record id (case-sensitive form), the cross-system key | Account / Opportunity / Person / Partner attribute |
| Pipeline (Salesforce) | A closed opportunity record (won/lost) with ACV and TCV, not an open sales pipeline | Entity attributes WinStatus, CloseDate, GrossACV |
| Gross ACV / TCV | Annual and total contract value as delivered by Snowflake (`GROSS_ACV`, `TCV_TOTAL_ANNUAL_CONTRACT_VALUE`) | Pipeline attributes |
| Top-X opportunity | Flag `TOP_X_OPPORTUNITY` on closed deals | Pipeline.IsTopX |
| MEDDPICC / Why Genesys / Why Now / Why Change / Value Success Story | Qualification fields read from Salesforce (`GET_OPPORTUNITY_MEDDPICC`) | Response_GetOpportunityMEDDPICC |
| WinWire | Win announcement detail (term, competition, lead platform, objective, price factors, reason for win) | `Get_Opportunity_WinWireDetails` |
| L4 manager / SC / CSM | Owner's level-4 manager, solution consultant, customer success manager | Response_GetOpportunityPeople |
| ForecastStatus | Booked, InHand, Undefined, Expected, Upside, Pipeline, Omitted | Static entity |
| SP_ | Prefix of an action that pushes one entity to a Snowflake stored procedure | Action names |
| Push / Pull / Control | Values of `SyncActivityMotion`: direction (OutSystems -> Snowflake, reverse) or control action | Static entity |
| OnDemand / Timed | Values of `SyncActivityType`: user-triggered vs scheduled sync; only OnDemand is used | Static entity |
| VALUE_FRAMEWORK | Tag written by every Value Framework push | SP_* actions |
| FUSECASE | Snowflake abbreviation of Functional Use Case (`CVP_VF_FUSECASE_*`) | Procedure names |
| NORAM / EMEA / APAC / LATAM | Genesys sales regions (statics `Region`); Salesforce text "North America" maps to NORAM | Region static, GetAccountDetails |
| OperationSize | Size of a customer contact-centre operation as a range of agents (1-5, 6-50, ... above 5000) | Static with `RangeStart`/`RangeEnd` |
| GCX1-GCX4 / Communicate | Genesys Cloud licensing levels | `LevelOfLicensing` |
| PPU | Pay-per-use commercialization model | `Commercialization` |
| CloudCX / MulticloudCX / Engage / CXone / InContact / Aura / DX / Choice | Product offers (static `Offer`); precise meaning per product not verified | `Offer` records |
| ComplexityLevel | Attribute of `Platform` (migration or TCO complexity, meaning inferred) | Platform static |
| IsPhaseTwo | Site property toggling a phase-two UI in the theme | CVP_System_LIB |
| IsConsentRequired | Country flag for marketing consent (GDPR-type) | Country static |
| Master Timer | The single platform timer that schedules all CVP jobs every 15 minutes | TimerController_SVC |
| Command tag | Text key of a TimerCommand that the called endpoint checks with `Command_IsActive` | TimerController_BL |
| Trigger | URL of a TimerCommand (not an event) | TimerCommand.Trigger |
| RunNext / RanLast | Next scheduled and last scheduled time of a Timer | Timer entity |
| Token (AI token) | Unit of AI consumption pricing | TokenConversion, AITotals |
| Agentic Virtual Agent | Virtual agent with generative/agentic behaviour, separate session pricing | AgenticVirtualAgentSessions |
| Navigator | Genesys AI delegation product with a Fair Use allotment | CalculatedParametersNavigator |
| CX4 entitlement | Tokens included in CX4 per agent | CX4EntitlementSubtraction |
| Predictive Engagement (PE) / Predictive Routing (PR) | Genesys products referenced in the volume model | CalculatedParameters |
| Self Service | Contact handled without an agent (virtual agent, bots) | ValueDesignType |
| Effective service rate | Share of attempts successfully served by self-service | SelfServiceValueDesignIntent |
| Value Discovery | Engagement that gathers a customer's maturity, challenges, goals and KPIs through a survey | ValueDiscovery entity |
| Survey Taker | Customer person invited to answer | SurveyTaker |
| Scope Tier 1/2/3 | Levels of the discovery scope hierarchy | DiscoveryTier |
| Maturity Level | Great, Good, Fair, Poor, None, NA with a numeric score | MaturityLevel |
| Question Template | Selected scopes and questions assigned to survey takers | QuestionTemplate |
| Land / Expand / Migrate | Journey motions: win a new customer, grow, migrate platform | JourneyMotion records |
| Asset | Deliverable produced by Genesys teams for a customer | Asset entity |
| Moment of leveraging | Journey point where an existing asset is reused | AssetMomentLeveraging |
| Exercise | One use of a Value Proposition / calculator app, stored as an ExerciseSession | CVP_ValueProposition_CS entities |
| Exercise type | Registered app (calculator or analysis) with AppURL, AssetURL and parameters | ExerciseType |
| Session key | 16-character random text identifying a session in URLs and e-mails | ExerciseSession_CreateOrUpdate |
| Session Control | JSON structure kept by each app in ExerciseData (benefit level, hurdle rate, schedule, currency, BenefitAnalysisId, selected calculator) | structure SessionControl |
| Package / standalone package | Save option that is not tied to a Salesforce opportunity (marketing use, consultant, opportunity without account) | TypeOfSave, StandalonePackageType |
| Profile (customer / finance / localization / Salesforce) | Structured context attached 1:1 to a session | Profile* entities |
| WFD | Workforce Design calculator | module and action names |
| AHT | Average handle time (seconds) | MeasureTags.AHT, DemandInputs.AverageHandleTimeSeconds |
| Occupancy | Share of available agent time spent handling interactions | formulas |
| Shrinkage | Seconds of the day not available (1 - utilisation) | WorkforceCalculatedParameters.Shrinkage |
| Containment rate | Share of interactions resolved without an agent (self-service) | DemandInputs.ContainmentRate |
| Measure tag | Code that links a VF measure to a calculator input | MeasureTags |
| AI Resource Assessment | Token and cost estimate of Genesys Cloud AI products for a customer | app title |
| AI token | Consumption unit of the Genesys Cloud tokens-based pricing model | help link, Calculate |
| GenAssist | Tool that generates the EOP for an account; notified by the "Update" callback | UpdateSnowflake message |
| Automated session | Exercise session created by the automation pipeline | ExerciseStatus.Automated |
| Asset producer | Page that regenerates the PDF from an e-mailed 16-character key | AssetProducer |
| Invocation type | Synchronous (wait), Asynchronous (event) or DryRun (validate only) | Static `InvocationType` |
| Rewiring | Re-link calculators to transformations by name/tag | RewiringModule |
| Matrix | Snapshot of calculator name x transformation tag links | CalculatorTransformationMatrix |
| EntityExport | Excel export of Core content | DataExportTool |
| none new | | |
| ChatAI | Name used by the connector for the OpenAI chat API | Module name |
| CO2e | Carbon dioxide equivalent, metric tons | CalculatedResult |
| Market-based emission intensity | Emission factor per agent of a cloud region using purchased renewable energy | GenesysCloudRegions |
| Infrastructure_Lib / SharedServices_Lib | OutSystems platform service libraries (protected) | module headers |
| Vault | Main Connected Insights screen where content is filtered and added to a package | ConnectedInsights.Vault |
| View level (Internal / External) | Output mode of a package: GenesysInternal shows internal-only fields to employees | AnalysisSettings, ViewAccess |
| Callback handler | Exercise parameter `AppCallbackHandler`: URL template called to refresh the analysis/Snowflake for a session | Vault, AnalysisSettings.UpdateSnowflake |
| Country Data | Excel master file of country currency formats | CVP_Currency resources |
| RenderJsonReactive | Forge block that shows JSON as a tree | CustomerStoriesJSON references |
| CVP Login block | Unused form (name + e-mail) meant to identify an external user | CVPLoginBlock |
| Benchmark report | User-named set of production transformation benchmarks (`BenchmarkTemplate`), optionally public, printable to PDF | BenchmarkReportBlock, ReportAsset |
| Business Impact benchmark | Conservative / Likely / Optimistic impact of a Calculator x Transformation | BusinessImpactBlock |
| Customer intent | Reason for contact at a journey stage, complexity 1-10 | CustomerIntentDetail |
| Containment strategy | Deflection / Fulfilment / Proactive per channel for an intent | CustomerIntentStrategyDetail |
| Enhanced Wire | Structured win/loss story for a closed opportunity (challenges, whys, lessons learned, use cases, resources, capabilities) with an editorial workflow | EnhancedWireList / Detail |
| Closed Pipeline | Closed won/lost Salesforce pipeline rows from which wires are requested | ClosedPipeline |
| Field Engagement / Battle Card | Planned CI views (empty in Dev) | FieldEngagementList, BattleCardList |
| Analysis session | Value Proposition `ExerciseSession` that groups cost analyses for an account/opportunity | ExerciseSessionList, Session_AnalysesList |
| Cost analysis | TCO analysis in a session; one active per session | CostAnalysisOpen |
| Account Hub | Per-account page joining CVP exercises, Salesforce pipeline and advocacy content | Screen AccountHub, AccountHubNavigatorItem |
| Value Expression | Exercise session of the "Value Proposition of Use Case" app for an account | AccountValueExpressions (`AppURL` contains UseCaseValueProposition) |
| Vault Package | Connected Insights package (exercise) for an account | AccountVaultPackages (`AppURL` contains ConnectedInsights) |
| Opportunities with Assets | Salesforce opportunities that have at least one CVP exercise (`ProfileSalesforce`) | AccountOpportunitiesWithExercises |
| Campaign | Lead-gen offer configured with Eloqua form settings and asset URLs | CampaignConfiguration |
| Synchronous download | Campaign flag: the asset is downloaded at once instead of sent later *(inferred)* | Campaign.SynchronousDownload |
| Session progression | Number of in-progress sessions per calculator step | CampaignSessionsProgression |
| My Work | Personal area of the CVP portal | `MainMenu.MyWork` |
| My Analyses | List of the user's own calculator sessions | `MyAnalyses` block |
| Open the Analysis / Download the Report | Open the originating app in a new tab / download the PDF of a completed session | tooltips |
| Value Design (UI app) | Planned hub to design a value analysis (Custom / Capability / Vertical); empty today | `CreateNew` |
| Custom / Capability / Vertical Value | Three planned kinds of analysis | button names |
| IBD / Impact by Design | Name of the value-discovery study product; menu item "Impact by Design"; ExerciseType name contains "Value Discovery" | SubMenu `ValueDiscovery_IBD`, `StudyConfiguration` |
| Study | A `ValueDiscovery` row: an IBD engagement for one customer account | `DiscoverySessions` |
| Form inspection | Analyst view of collected answers per scope and question | navigator item `FormInspection` |
| Analyst notes / override score | Analyst's own notes and score per question, independent of the customer answers | `SurveyResponses` |
| Highest priority / follow-up / highlight | Answer flags (`IsHighestPriority`, `IsMarkedForFollowUp`, `IsHighlight`) | `SurveyResponses`, `ExtractData` |
| Maturity level / score | Rating of an answer (Great..None, NA) mapped to a numeric `Score` | `MaturityLevel` (core) |
| Value Framework navigator | Accordion of 8 sections / 26 items that selects an editor block | `ValueFrameworkBackofficeNavigator*` |
| EOP section | Value Drivers and Capability Expressions used by the EOP pipeline of the Automation app | navigator records `EOP_*` |
| Operational / Organizational / Corporate | Three levels of performance metrics (KPIs) | `Performance_*` items |
| Value Proposition (UI sense) | One exercise session of any calculator app | `ExerciseSessions` |
| Opportunity Hub | Per-opportunity list of value propositions, opened from outside with ids | screen `OpportunityHub` |
| Asset URL | URL of the printable report / PDF producer of a calculator app | `ExerciseType.AssetURL` |
| Automation flag | Boolean URL parameter that marks a call prepared by an outside caller | `OpportunityHub(Automation)` |
| Value Realization | Planned hub to follow realized (post-sale) value against the plan; empty UI | menu `ValueRealization`, screen title |
| Self-Service Assessment | App title of CustomerIntent: sizing of self-service automation by intent | screen titles |
| Estimated Opportunity | Selected intents' volume % x average monthly interactions | Calculate.UpdateTotals |
| Input source | Origin of a figure: Benchmark (Default), Industry, Assumption, Customer data | ValueDesignInputSource legend |
| Impact by Design (IBD) Study | Customer survey that benchmarks CX/EX maturity per discovery scope | IBDSurveyTaker screen titles; IBDSurveyEmail |
| Discovery tier | Depth of the survey (Tier One / Two / Three) deciding how scopes are grouped | GetSurveyAnalysisTier |
| Highest priority | Flag on an answer marking the area the participant cares most about | DiscoveryAnswer.IsHighestPriority |
| Opportunity Wire | App that publishes the insights of a won opportunity | app and screen texts |
| Win announcement | Salesforce win summary of an opportunity | Announcement block |
| MEDDPICC | Sales qualification method; here the Why Change / Why Now / Why Genesys / value success story notes | MEDDPICC block |
| CI team | Competitive Intelligence team that requests and reviews enhanced wires | WireEnhancing texts |
| OppID | Salesforce opportunity number passed in the URL | screen inputs |
| CVP portal | The `/CVP` root application that forwards to My Work and hosts the shared login | CVP.Home, CVP.Login |
| CVP Service (app prefix) | Group of shared technical service apps (clipboard, currency, e-mail, input mask, PDF, PowerPoint) used by many CVP apps | landscape "Shared service" rows |
| RFC4646 | IETF language tag (e.g. `en-US`) stored in `Locale.RFC4646` | CVP_Currency.Locale |
| IsSymbolPrefix | True when the currency symbol precedes the amount | CVP_Currency.Currency |
| Redirector | Screen that forwards the browser to a URL given as input | CVP_EmailHandler.Redirector |
| Input mask | Client-side formatting of an input as the user types | InputMaskReact blocks |
| Asset screen | Print-styled screen rendered by the headless browser to make a PDF | FairUseAllocations.AllocationAsset |
| Ultimate PDF | Forge component that prints a URL to PDF/PNG with a headless Chromium/Firefox | UltimatePDF |
| Connected Insights Vault | Title text of the generated deck | PrepareTitleSlide |
| Headline layout | Slide with 4, 5 or 6 callout headline/description pairs | Slide4/5/6headlines |
| TCO | Total cost of ownership of the contact-centre platform | Structures `CostStructure`, `SavingsAnalysis` |
| PureConnect / PureEngage | Genesys legacy platforms the customer migrates from | Static `CXECurrentPlatform` |
| Deployment type | Cloud, Hosted or On-premise run mode of the current platform | Static `CXEDeploymentType` |
| Benchmark profile | Cost model: Cloud consumption, Cloud subscription, On-premises | Static `BenchmarkProfiles` |
| FY26 | Genesys fiscal year 2026 (reporting layout of the export) | FY26Structure |
| AHT impact | Reduction in average handle time x interactions per agent | SetVoiceValues |
| Snapshot | JSON picture of the factory (apps, modules, references) taken daily | Timer `CreateSnapshot` |
| Domain | Group of applications that belong together (horizontal or vertical) | Static `DomainLayer`, entity `Domain` |
| Upper / side / cyclic violation | Canvas rule breaches (upward reference, side reference between same layer, cycle) | `CollectModuleViolations` |
| Trespassing | Application referencing another domain | Structure `DomainTrespassingsDetails` |
| GCX1..GCX4 | Genesys Cloud CX licence levels | LevelOfLicensing |
| Communicate | Lower-priced UC-style licence level whose allotments scale with additional UC endpoints | BuildRecord |
| BYOC / BYOSMS | Bring-your-own carrier / SMS | FairUseResource |
| Availability zone | Region/currency used to price overages (`AvailabilityZones` in Core) | FairUseBackOffice.Overages |
| Seasonality | Monthly variation of demand over a year | SeasonalityAnalysis |
| IVR containment | Share of IVR calls fully handled without an agent | Calculate |
| Application template | Starter module for a calculator app | ApplicationTemplate |
| Integration Manager / Integration Builder | OutSystems tooling that generates integration modules from REST / DB sources | Module names |
| First contact resolution | Share of contacts solved in the first interaction | Screen `FirstContact`, structure `Result.FirstContactValue` |
| Attrition | Agent attrition (turnover) lever | Screen `Attrition` |
| Realization time | Months until a benefit is realised | Static `RealizationTimes` (0 to 6 months) |
| Schedule duration | Projection horizon: 3 or 5 years | Static `ScheduleDuration` |
| UTM | Marketing tracking parameters posted with the session | `PostUTMData` handler |
| Value of AI | Calculator for the ROI of AI in the contact centre | App name |
| Agent utilization | Share of time agents are busy | Site properties `*AgentUtilizationRateId` |
| MCP | Model Context Protocol: standard for AI clients to list and call tools, prompts and resources | App purpose |
| InternalMCP | Name of the REST API a business app must expose so MCP Server can call its tools | `CallTool` comment |
| SSE | Server-sent events channel (`AllowsSSE`, `InitializeSSE`) | REST `mcp` |
| JSON-RPC | Envelope of every MCP request (`ValidateJSONRPC`) | MCPServer_CS |
| PPTX | PowerPoint Open XML format built by `PowerPointGenerator` | PPT module |
| Spark | Visual identity of the internal Genesys back-office apps (icons, side menu) | GenesysSpark_LIB `SparkIcon` |
| Global Web | Visual identity of the public Genesys web / calculator apps | GenesysGlobalWeb_TH layouts |
| Protected module | OutSystems-owned module that Service Studio and `oml` do not open | oml load error |
| Silk UI | Legacy OutSystems UI framework for Traditional Web (replaced by OutSystems UI) | WebPatterns |
| PureBridge | Genesys migration offer from PureConnect / PureEngage to Genesys Cloud *(inferred from the name and platform statics)* | App and module name |
| Calculator usage | How many sessions used each calculator, with transformations and confidence | Structure `CalculatorUsageRow` in CalculatorExport |
| Secret Manager | Platform component for storing integration secrets | Module name |
| Key-pair authentication | Snowflake login with a private key instead of a password | Static `AuthenticationMethod` |
| Contextual statement | SQL written with entity names, rewritten to physical tables for a module | `BuildContextualStatement` |
| DML | Insert / Update / Delete statements, protected by role `DML` | Role description |
| Platform complexity | Score of how complex the customer's platform is, used for the comparison | Structure `PlatformComplexity`, handler `CalculateComplexity` |
| P1 / P2 | The two platforms compared | Structure `P1P2CostAnalysis` |
| Cost projection | Customer cost per category projected from the benchmark | Structure `CustomerCostProjection` |
| FCR / First Contact Resolution | Share of interactions resolved without a repeat contact; the third lever | `FirstContactData` |
| Handle time (AHT) | Average seconds an agent spends on an interaction | `AverageHandleTime` |
| Turnover / attrition rate | Percentage of agents who leave in a year | `TurnoverRate` |
| Avoided turnover | Agents retained thanks to the reduction rate | `AttritionData.AvoidedTurnover` |
| Reference ID | `Key - OpportunityEighteenDigitId` printed on the report | `Asset` |
| AppDriver | Exercise-type parameter `AppValueDriver`; "1" means use-case driven (no Narrative step) | `SessionControl.AppDriver`, `Welcome.DetermineNextScreen` |
| Hurdle rate | Required rate of return used as discount rate | Summary tooltip |
| NPV / NPC | Present value of benefits / present cost of the investment | `CalculatePresentValue`, `CalculatePresentCost` |
| ROI, Payback, Break-even | `(NPV - NPC) / NPC`, months to recover the investment, months to cover the professional-services year-1 cost | Summary |
| Cost of Delay | Value lost when the project starts later | `CostOfDelayDuration` |
| Data form | Customer-facing page `AnalysisInputs` to confirm the measure values | `DataFormStatus` |

## Terms from AIPI-5 (Calculators API), 2026-12-17
| Term | Meaning | Evidence |
|---|---|---|
| Calculators API | Public read-only REST API `Calculators` v1 in `CVP_ExternalInterface` returning the full calculator catalogue (capabilities, KPIs, transformations, benchmarks); no authentication | cvp-core-rest.md section 10 |
| KPI (in the API) | A `PerformanceMetric` linked to a calculator through `CalculatorPerformanceMetric`; returned as id and name | AIPI-5 BR2 |
| Natural tag order | Transformation order in the API: empty tag first, text prefix case-insensitive, trailing number numerically (`TR.2` before `TR.10`), then Id | `BuildTransformationSortKey` |
| Tripwire (catalogue) | The BL refuses to return a catalogue when any level reaches `CalculatorCatalog_MaxRecords` (10000), instead of truncating | `GetCalculatorCatalog` |
| Whole-percent scale | Percentage benchmark values are stored as whole percent (5 means 5 %); the API returns them as stored | Dev data, AIPI-5 Q13 |
| Flare Theme | Business-agnostic OutSystems theme with the Spark: Flare 4.0 values (modules `Flare_TH`, `Flare_LIB`); token prefix `--gse-`, dark mode attribute `flare-mode="dark"` | FLR-001 |
| Derived value | A theme value Spark does not publish, computed from published tokens and registered in `projects/flare-theme/docs/derived-values.md` | FLR-001 BR14 |
