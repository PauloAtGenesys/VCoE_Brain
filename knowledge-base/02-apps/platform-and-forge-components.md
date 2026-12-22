# Platform, Forge, theme and demo components

Source: Dev (gcsi-dev), local `.oml` headers, references and (when loadable) module content read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, short depth). 41 applications, about 90 modules. The "CVP consumers" column comes from the reverse reference index of the local Dev set (309 modules, 228 loadable). **OutSystems-protected modules cannot be read: for them only name, type, version, description and who references them are recorded.** Statements marked *(inferred)* are not read from the logic. Business apps of the same wave have their own files: see [independent-modules.md](independent-modules.md), [sandbox-paulo.md](sandbox-paulo.md), [mcp-server.md](mcp-server.md), [discovery.md](discovery.md), [sql-sandbox.md](sql-sandbox.md), [integration-manager.md](integration-manager.md), [chatgpt.md](chatgpt.md), [aws-lambda-function-invoke.md](aws-lambda-function-invoke.md).

**Function (landscape row):** Shared building blocks of the CVP family and of the environment: Genesys themes, OutSystems UI / charts / maps frameworks, Forge widgets and utilities, platform system components, and demo / template apps that nobody in production depends on.

## 1. Table
Source key: **Genesys** = built by the team (themes); **Forge** = third-party Forge component *(inferred from descriptions, versions and naming; author not stored in the .oml)*; **OS** = OutSystems platform / product component; **Demo** = sample app. "Protected" = oml cannot load it.

| App | Modules (type, version, modified) | Purpose | Source | CVP consumers (from references) |
|---|---|---|---|---|
| Genesys Spark Theme | GenesysSpark_TH (Reactive theme, 11.55.82, 2026-08-11); GenesysSpark_LIB (library, 11.55.44) | Theme and icon library of the internal back-office apps: side-menu layout, 11 blocks, 13 icon blocks, static `MainMenu` / `SubMenu` listing the CVP apps and Backoffice sections; reads `CVP_AccessRights_LIB` (user type / level) and `CVP_System_LIB` | Genesys | TH: 27 modules in 16 apps (CVP, CVP App Backoffice x11, Benchmarks, Competitive Intel, Cost Analysis, Customer Advocacy, Lead Generation, MyWork, Value Design, Value Discovery, Value Framework, Value Propositions, Value Realization, Core Calculator Builder, Opportunity Wire) + Sandbox Paulo. LIB: 25 modules in 15 apps |
| Genesys Web Theme | GenesysGlobalWeb_TH (Reactive theme, 11.55.87, 2026-09-15); GenesysGlobalWeb_LIB (library, 11.55.44) | Public-facing theme of the calculators and customer apps: layouts (Base, Blank, SideMenu, TopMenu, GlobalWebBlue / Grey, ValueOfAI), global footer, loading block, tester screens, `DoLogin` | Genesys | TH: 37 modules in 31 apps: all lead-gen / TCO apps ([cx-evolution-tco.md](cx-evolution-tco.md), [leadgen-beyondcx.md](leadgen-beyondcx.md), [leadgen-capability-value.md](leadgen-capability-value.md), [leadgen-cloud-cx-tco.md](leadgen-cloud-cx-tco.md), [leadgen-value-of-ai.md](leadgen-value-of-ai.md), [purebridge-tco.md](purebridge-tco.md), both TCO Benchmark apps), Core widget modules (`CVP_LeadCapture_CW`, `CVP_ValueProposition_CW`, `CVP_Knowledge_CW`, `CVP_Workforce_CW`), AI Resource Assessment, Connected Insights, Currency Details, Fair Use apps, Customer Intent, IBD Survey Taker, Opportunity Wire, Service Email, Value Proposition of Use Case, Value of BeyondCX, Backend Tools, Independent Modules, Sandbox Paulo. LIB: 26 apps |
| Highcharts JS | HighchartsJS (Reactive library, 11.55.84, 2026-09-03) | Highcharts v10.1.0 chart block with 16 configuration structures (same version as OutSystems Charts) | Forge | CVP_ValueDiscovery, SandboxPaulo |
| JWT | JWT (Service, 11.55.69, 2026-05-02) | Create, sign and validate JSON Web Tokens (RS256/384/512, HS256/384/512; PEM / JWK keys; service actions; JWKS client) on the `JWT_Core` extension | Forge | MCPServer_Auth only |
| JSONata Transformation | JSONata_IS (CrossDevice, 11.54.47, 2024-02-25) | `Json_Transform` wrapper over the `JSONata_EXT` extension (IsSuccess / Error output) | Forge | none (MCPServer_CS references `JSONata_EXT` directly, bypassing the wrapper) |
| JSONBeautifier | JSONBeautifier (library, 11.54.68, 2024-08-03) | Collapsible JSON tree viewer | Forge | none |
| JSON Pretty Format Reactive | JSONPrettyFormatReactive (CrossDevice, 11.53.36, 2023-03-06) | Block that pretty-prints a JSON string (uses InjectHTML) | Forge | MCPServer |
| Markdown Text Widget | MarkdownTextWidget (library, 11.54.49, 2024-03-10) | Renders markdown text | Forge | MCPServer |
| InjectHTML | InjectHTML (library, 11.10.9, 2021-02-16) | Injects raw HTML into a page (XSS-sensitive if fed user text) | Forge | MCPServer, JSONPrettyFormatReactive |
| UTF8 Encode | UTF8Encode_CS (Service, 11.54.41, 2024-01-13) | Re-encodes ISO-8859-1 text to UTF-8 | Forge | ChatGPT_ChatAI_CS ([chatgpt.md](chatgpt.md)) |
| Increment Number Long Press | IncrementNumberLongPress_Pat (CrossDevice pattern, 11.10.3, 2020-12-29) | Increment / decrement while holding click or touch | Forge | none |
| Dynamic Radio and Button Group | DynamicRadioandButtonGroup (library, 11.54.53, 2024-04-04) | Radio / button group fed by a list | Forge | none |
| Multiple Selection Dropdown (ReactAndMob) | MultiSelect_ReactAndMob (CrossDevice, 11.53.11, 2022-08-31) | Multi-select dropdown for Reactive and Mobile | Forge | none |
| Reactive Drag & Drop & Sort | ReactiveDragDropSort (library, 11.53.22, 2022-10-28) | Drag, drop and sort widget | Forge | IBDSurveyTaker (CVP IBD Survey Taker) |
| Reactive Drag & Drop & Sort -Demo | ReactiveDragDropSortSample (CrossDevice, 11.55.80, 2026-07-27) | Demo of the widget | Demo | none |
| Integration Builder Utils | IntegrationUtils_Lib (library, 11.53.21, 2022-10-13; protected) | Utility actions used by modules generated by the Integration Builder | OS | none |
| Lambda Invocation Sample | LambdaInvocationSample (CrossDevice, 11.55.44, 2026-03-07) | Demo: invoke an AWS Lambda greeting synchronously and asynchronously through [aws-lambda-function-invoke.md](aws-lambda-function-invoke.md) (`DoLoginWithSampleUser`) | Demo | none |
| Dublin Template | DublinTheme, Template_Dublin (WebResponsive, 11.6.30, 2020-03-09; protected) | Silk UI "Dublin" theme and app template (left menu) | OS (legacy) | none |
| Demos Reactive | Demos, FormulaDemo, RenderJsonReactive, SnowflakeConnectorDemoTest, SpiderWebReactiveChart (CrossDevice, 11.55.42, 2025-10-16) | Component demos: Formula component, JSON renderer block (also a dependency of the Snowflake demos and of CVP_Backoffice), Snowflake connector test (entities `FiveTranAudit`, `VDMPremiseContract` of 30 attributes), spider-web chart | Demo | `RenderJsonReactive` is referenced by CVP_Backoffice and CVP_Backoffice_Snowflake_CW (a demo module used by production Backoffice) and by CustomerStoriesJSON |
| Demos Traditional | PowerPointGenerator_Sample (WebResponsive, 11.55.16, 2025-04-17) | Example of the PowerPoint generator | Demo | none |
| Silk UI Web | WebPatterns (WebResponsive, 11.6.30, 2020-03-09; protected) | Legacy Silk UI patterns for Traditional Web | OS (legacy) | none (Discovery cloned them into `Discovery_Layout_CW`) |
| OutSystems UI | OutSystemsUI (Reactive library, 11.10.18, 2021-04-14; description "Version 2.6.8"; protected); EmptyModule | OutSystems UI framework (patterns, layouts, widgets) | OS | 81 modules in 54 apps: practically every CVP app, Core widget module and calculator (the largest dependency of the family) |
| OutSystems UI Web | OutSystemsUIWeb (WebResponsive, 11.14.16, 2022-10-15, "Version 1.8.11"; protected), EmptyModuleWeb, Template_TraditionalWeb | UI framework for Traditional Web | OS | Demos Traditional, SQL Sandbox |
| OutSystems UI Templates Mobile | ScreenTemplatesMobile (1.3.12), Template_PhoneApp, Template_TabletApp (Mobile, 11.10.19, 2022-04-14; protected) | Mobile screen and app templates | OS | none |
| OutSystems UI Templates Reactive | ScreenTemplatesReactive (1.2.13), Template_ReactiveWebApp (CrossDevice, 2022; protected) | Reactive screen and app templates | OS | none |
| OutSystems UI Web Screen Templates | ScreenTemplatesWeb (1.0.41, WebResponsive, 2022-10-15; protected) | Traditional Web screen templates | OS | none |
| OutSystems Accelerators Reactive | 14 modules `OSAcc_*` (banking, insurance, customer, directory, authentication blocks, Google sign-in, format utils, resources, external web portal theme, `Template_ExternalWebPortal`; 11.10.x, 2021-2022; protected) | Industry accelerators (retail banking, insurance) | OS | none |
| OutSystems Data Grid | OutSystemsDataGrid (library, 11.54.27, 2023-10-13, "Version 2.13.0"; protected) | Data grid component | OS | SnowflakeConnectorDemoTest (demo) |
| OutSystems Maps | OutSystemsMaps (2.4.0), OutSystemsLocations (library, 11.55.76, 2026-06-29; protected; Google Places legacy API) | Maps and location widgets | OS | Independent Modules (Items, QDR_Chart demo) |
| OutSystems Now | OutSystemsNow, OutSystemsNowService (WebResponsive, 2022-10-15; protected) | Companion modules of the OutSystems Now app (sensor access, auth) | OS | none |
| OutSystems Sample Data | OutSystemsSampleDataDB (Service, 1.2.1, 2021-05-11), DEPRECATED_OutSystemsSampleData (backoffice UI, deprecated; protected) | Sample employees / departments / offices data | OS | Demo_DropdownTag_KeepSearchText_v3 (Independent Modules) |
| OutSystems Charts | OutSystemsCharts (Reactive library, 11.54.6, "Version 3.0.0", 2023-04-28; protected) | Chart widgets (the `Legacy_*` and `_v1` types used by the calculators) | OS | 21 modules in 13 apps: lead-gen calculators (BeyondCX, Capability Value, Value of AI), Value of BeyondCX, Value Proposition of Use Case, CVP App Lead Generation, IBD Survey Taker, AI Resource Assessment, Fair Use Bill Projection, Backend Tools, Independent Modules, Sandbox Paulo |
| OutSystems Charts Web | Charts (WebResponsive, 11.0.530, "Version 1.1.3", 2019-07-03; protected) | Chart widgets for Traditional Web | OS (legacy) | Discovery |
| OutSystems Email Templates | OutSystemsEmailTemplates (CrossDevice, "Version 1.0.0", 2021-08-27; protected) | Reusable e-mail templates | OS | none |
| App Feedback | ECT_Provider (WebResponsive, 11.55.28, 2025-11-24; protected) | Platform feature: end-user feedback on apps | OS | none |
| App Feedback Mobile | AppFeedbackPlugin, appfeedbackapi (Mobile, 2025-11-24; protected) | Native plugin and API of App Feedback | OS | none |
| Embedded Process Automation | EPA_Taskbox (WebResponsive, 11.54.83, 2025-11-24; protected) | Task box of the embedded process-automation feature | OS | none |
| Platform Extensibility | DBCleaner_API (11.53.30, 2025-11-24; protected) | API that frees database space | OS | none |
| System Components | ADAuthProvider, LDAPAuthProvider, ChartingServicesCore, DeviceDatabase, NativeAppBuilder, PerformanceProbe, PreviewInDevices, RESTDevService, SAPDevService, SOAPDevService, SecurityUtils, TemplateManager, RichWidgets (2025-11-24; all protected) | Platform system components (authentication plug-ins, REST / SOAP / SAP dev services, CSP report API in `SecurityUtils`, performance probe, device preview) | OS | `RichWidgets`: CVP Core Automation (2 modules), CVP Core Calculator Runner, Discovery (2), SQL Sandbox, Demos Traditional. The rest: none |
| Users | Users (WebResponsive, 11.55.15, 2025-11-24; protected), UsersServices (Service) | Back office to manage users, groups and roles (also the `User_Login`, `User_GetName`, `User_GetUnifiedLoginUrl` actions used for login) | OS | 67 modules in 53 apps: every UI app and several Core modules (login / user name) |
| UsersLibrary | UsersLibrary (Reactive library, 11.6.14, 2025-11-24; protected) | Library of the Users app | OS | none locally (consumers use `Users`) |

## 2. Findings
| Sev | Area | Finding | Recommendation |
|---|---|---|---|
| MAJOR | Canvas | `GenesysSpark_TH` (Foundation theme) holds the list of CVP apps and Backoffice sections as static entities `MainMenu` / `SubMenu` and references `CVP_AccessRights_LIB` and `CVP_System_LIB`; `GenesysGlobalWeb_TH` contains business layouts (`LayoutGlobalValueOfAI`, `LayoutValueOfAIBlock`) and a login with tester screens | A Foundation theme should be business-agnostic (os-standards §1 rule 4): move menu data and the Value-of-AI layouts to an End-User / Core `_CW` module, keep the theme generic |
| MAJOR | Dependency | `CVP_Backoffice` and `CVP_Backoffice_Snowflake_CW` (production) reference `RenderJsonReactive`, a module that belongs to the *Demos Reactive* application | Move the block to a Foundation widget module (or reference the Forge original); do not depend on a demo application |
| MAJOR | Canvas | Two apps clone the same widget code instead of sharing: `PptxGenerator_BL` / `PowerpointGenerate` ([sandbox-paulo.md](sandbox-paulo.md)), `Discovery_Layout_CW` is a copy of `WebPatterns`, `SnowflakeConnectorDemo` / `SnowflakeConnectorDemoTest` | Keep one copy per component and reference it |
| MINOR | Dependency | `MCPServer_CS` uses `JSONata_EXT` directly although the wrapper `JSONata_IS` exists | Reference the wrapper (os-standards §7: consumers use the wrapper, not the raw action) |
| MINOR | Lifecycle | Old component versions: OutSystems UI 2.6.8 (2021), UI Web 1.8.11, Charts Web 1.1.3 (2019), Silk UI / Dublin (2020), InjectHTML (2021), plus 14 OSAcc modules. Platform modules are at 11.55 | Check Forge for updates of the components that the CVP apps depend on (OutSystems UI, Charts); drop unused apps (Dublin, Silk UI Web, OutSystems Now, Accelerators, Templates) from the factory |
| MINOR | Security | `InjectHTML` is consumed by MCPServer to render documentation; unsafe if it ever renders user-entered MCP descriptions | Sanitise or render markdown only |
| INFO | Scope | 22 of the 41 apps have no consumer in the local set (templates, accelerators, demos, unused widgets) | Candidate list for clean-up with the environment owner |
| INFO | Protected | 23 apps (all OutSystems-owned) cannot be read by `oml`; their detail is unverified | Read them in Service Studio only if needed |

## 2b. Screen structure blocks of the Genesys themes (read 2026-12-22)
Source: Dev (gcsi-dev), read **live** with `oml query --live` (module open in Service Studio 11.55.102.15, read only), os-architect, 2026-12-22. The offline `oml inspect` / `describe` fail the self-test on this Studio version (REST parser), so the model was read through the open module. Versions: `GenesysSpark_TH` v592, `GenesysSpark_LIB` v49, `GenesysGlobalWeb_TH` v556, `GenesysGlobalWeb_LIB` v27. Purpose: reference for the layout blocks of the Flare theme (reusable blocks with placeholders).

**GenesysSpark_TH** (back-office look). No separate layout blocks: the page structure is a block (`PageStructure`), content goes in `PageContent`.
| Flow | Block | Inputs | Placeholders |
|---|---|---|---|
| SparkPage | `PageStructure` (shell: menu, user, application title) | ActiveMenuId | Breadcrumbs, PageContent, Footer, LeftColumnTitle, LeftColumnContent |
| SparkPage | `PageContent` (screen header + content) | none | ContentTitle, ContentActions, PageContent, ContentRightColumn |
| SparkPopup | `PopupStructure` | none | PopupMainContent, PopupTitle, PopupActions |
| SparkPopup | `PopupContent` | none | PopupContentTitle, PopupContentActions, PopupContent, PopupContentFilters |
| SparkComponents | `ColumnsVerySmallLeft`, `ColumnsVerySmallRight` (2 responsive columns, the left or right one smaller) | GutterSize, TabletBehavior, PhoneBehavior, ExtendedClass | Column1, Column2 |
| SparkComponents | `SparkSideBarItem` | IconText, MainMenuId, IsActive | Icon |
| SparkCommon | `Menu`, `MenuItems` (14 fixed items), `UserInfo`, `ApplicationTitle` | ActiveItem, ActiveSubItem (Menu); ActiveMenuId (MenuItems) | none |

`PageStructure` places three blocks of `SparkCommon`/`SparkPage` (by block key; the names Menu, UserInfo and ApplicationTitle are *inferred*). `MenuItems` holds the application list (business data in the theme, see finding on the Canvas) and the module reads `CVP_AccessRights_LIB`.

**GenesysSpark_LIB**: icons only. `SparkIcon` (SparkIconId, SparkIconColorId, IsClickable) and 11 sidebar icon blocks (Icon with IconId, IsActive, plus BadgeEdit, UserDirectory, Filter, Globe, CJV_OfferOpened, ChatMulti, FolderOpen, Folder, CJV_PageView, Refresh, FileVideo).

**GenesysGlobalWeb_TH** (public calculators). 12 blocks in flow `GlobalWebLayouts`; `GlobalWebCommon` has `Menu`, `MenuIcon`, `ApplicationTitle`, `UserInfo` and the screens `Login`, `InvalidPermissions`, `RedirectToURL`; flow `Tester` has three test screens. The three layouts with a header share the inputs HasFixedHeader, EnableAccessibilityFeatures and ExtendedClass.
| Block | Inputs | Placeholders |
|---|---|---|
| `LayoutBase` (base for custom layouts) | HasFixedHeader, EnableAccessibilityFeatures, ExtendedClass | Header, MainContent |
| `LayoutBlank` | EnableAccessibilityFeatures, ExtendedClass | Content |
| `LayoutTopMenu` (menu in the header) | HasFixedHeader, EnableAccessibilityFeatures, ExtendedClass | Header, Title, Actions, Breadcrumbs, MainContent, Footer |
| `LayoutSideMenu` (menu on the side) | HasFixedHeader, MenuBehavior, EnableAccessibilityFeatures, ExtendedClass | Navigation, Header, Title, Actions, Breadcrumbs, MainContent, Footer |
| `LayoutBaseSection` (page section) | BackgroundColor, Padding, ExtendedClass | BackgroundImage, Content |
| `LayoutGlobalWebBlue` | HasFixedHeader, EnableAccessibilityFeatures, ExtendedClass | AppContent, PhoneAppTitleContent, DeskTopAppTitleContent |
| `LayoutGlobalWebGrey` | HasFixedHeader, EnableAccessibilityFeatures, ExtendedClass | AppContent, AppTitleContent, FooterContent |
| `LayoutGlobalValueOfAI` | none | AppContent, AppTitleContent, FooterContent |
| `LayoutValueOfAIBlock` | HasBackgroundImage | Title, Intro, Actions, Content |
| `LayoutValueOfAIIntroBlock` | none | Title, Intro, Actions, Disclaimer |
| `GlobalFooter`, `GlobalFooterMobile`, `LoadingBlock` (LoadingMessage) | none | none |

**GenesysGlobalWeb_LIB**: no blocks, actions, structures or resources (dependencies only).

**Common vocabulary (use for Flare layouts):** Header, Title, Actions, Breadcrumbs, MainContent, Footer, Navigation (+ Filters and RightColumn in Spark). Pattern: one page-structure block (menu, user, title) plus one content block with title and actions placeholders. Flare today has `AppBar`, `SideNav`, `SideNavItem`, `LayoutApp` and `LayoutBlank` (see [flare-theme.md](flare-theme.md)); it has no screen-header block, popup structure or column blocks yet. Layout usage per application was not counted (*unverified*).

## 3. Open questions
1. Which of the 22 unreferenced apps are intentionally installed (Forge components for future use) and which are leftovers?
2. Is the OutSystems UI version in Dev (2.6.8, 2021 header) the one actually deployed in Prod?
3. Who owns the Genesys themes (the Spark theme menu is edited whenever a CVP app is added)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Theme naming | `<Brand>_TH` for the theme and `<Brand>_LIB` for its library | GenesysSpark_TH / _LIB, GenesysGlobalWeb_TH / _LIB | 2/2 | Matches os-standards `_Th` (uppercase `_TH`, `_LIB`) |
| Widget naming | Forge widgets use `_Pat` / `_Lib` / `_ReactAndMob` suffixes inconsistently | IncrementNumberLongPress_Pat, IntegrationUtils_Lib, MultiSelect_ReactAndMob | 3/12 Forge modules | New (inconsistency, vendor owned) |
| Library module type | Shared widgets published as Reactive Library | HighchartsJS, JSONBeautifier, MarkdownTextWidget, InjectHTML, DynamicRadioandButtonGroup | 5/7 widget modules | New |
| Demo apps | Dev set keeps demos next to production apps (no `_Tests` / `_Demo` separation) | Demos Reactive, ChatGPT - Demo, Snowflake Connector - Demo | 6 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Spark | Visual identity of the internal Genesys back-office apps (icons, side menu) | GenesysSpark_LIB `SparkIcon` |
| Global Web | Visual identity of the public Genesys web / calculator apps | GenesysGlobalWeb_TH layouts |
| Protected module | OutSystems-owned module that Service Studio and `oml` do not open | oml load error |
| Silk UI | Legacy OutSystems UI framework for Traditional Web (replaced by OutSystems UI) | WebPatterns |
