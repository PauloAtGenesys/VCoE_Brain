# Connected Insights

Source: Dev (gcsi-dev) `.oml` read only with `oml` (inspect / describe / map), 2026-12-07, os-architect (Wave 3). 2 modules: `ConnectedInsights` (Reactive, End-User, last modified 2026-11-08) and `CVP_ConnectedInsights_CW` (Reactive, Core widgets, last modified 2026-10-08). The data and wrappers are in [CVP Core Connected Insights](cvp-core-connected-insights.md) (Package, PackageContent, Theme; [data model](../01-data-model/CVP_ConnectedInsights_CS.md)), which this file does not repeat. UI-owned static entity: [../01-data-model/ConnectedInsights.md](../01-data-model/ConnectedInsights.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Sales-content portal ("Connected Insights Vault"). A Genesys user filters customer stories, AI showcases, quotes, enhanced wires, landmine statements, Why Genesys items and business use cases, adds them to a Package, and downloads the package as PDF or PowerPoint. It can also be started by automation (deep link) and can trigger the Snowflake/automation callback.

## 1. Purpose
Each visit is a **Value Proposition exercise session** (`ExerciseSession` of the site's `ExerciseTypeId`, tag "CIV") with one `Package` behind it. The user narrows content by account criteria (region, industry, product, number of agents, performance metric) and content criteria (capability area/capability, competitor, battle card, intel type, theme, business outcome). They tick cards in the Vault to add or remove `PackageContent`, choose the output (file type PDF/PPTX, view level Internal/External) and download. The PDF is rendered by `PDFGenerationService` from the anonymous `AnalysisAsset` screen and e-mailed (`CVP_ValueProposition_CW.SendExerciseSessionPDF`). The PPTX comes from `PowerpointGenerationService.PreparePackagePptx`. The Core widget module supplies the "Value of customer story" connector block, which `UseCaseValueProposition` embeds.

## 2. Modules
| Module | Type / layer | Owns | Purpose |
|---|---|---|---|
| ConnectedInsights | Reactive, End-User | 11 screens, 21 blocks, 9 server actions, 10 client actions, 10 structures, static `AppStep`, site property `ExerciseTypeId` | Portal UI |
| CVP_ConnectedInsights_CW | Reactive, Core (`_CW`) | 5 blocks (4 public), 4 structures (`CustomerStoryResources` / `...Details` public) | `ValueOfCustomerStoryConnector` (+ a `...2` copy), `ValueOfCardCustomerStory`, `ValueOfSlideCustomerStory` / `...PDF`, used by UseCaseValueProposition |

## 3. Screens and what the user does
| Screen | Roles | What the user does | Logic / Core consumed |
|---|---|---|---|
| Introduction | Registered | Landing page: "Create package" (-> PackageSave) or "Open existing" (-> PackageSelection). With `Automation=true` + content ids in the URL, it builds a package automatically and opens the Vault. With a `Key`, it reopens the session | `AutomationSetUp` -> `SetUpPackage` (`ValuePropositionCreateSession`, `ExerciseActivitySessionCreate`, `Package_CreateOrUpdate`), `ToggleMultiplePackageContents` (`PackageContentTypeAttach`), `ValuePropositionUpdateSessionStatus(Automated)`; Knowledge Hub popup (`CVP_Knowledge_CW.KnowledgeTrack`) when exercise parameter `AppKnowledge = "True"` |
| PackageSave | Registered | Without a Key, creates a new session + package. Enters the account profile (`CVP_ValueProposition_CW.PackageSave` / `ValuePropositionProfile` blocks: account, opportunity, vertical). Proceeds to Filter or skips to the Vault | `SetUpPackage`, `FilterTypesSave`, `GetUserAccessRights` |
| PackageSelection | Registered | Paged list of **own** previous packages (`ExerciseType.Tags = "CIV"`, `CreatedBy = GetUserId()`) to reopen or clone | `NavigateToClone` opens the URL in a new tab (JavaScript) |
| Filter | Registered | Picks account and content filters, shown as tags | `FilterTypesLoad/Save` (JSON labels "AccountFilter", "ContentFilter"), `ConfigureFilterTags` |
| AssetTypes | Registered | Picks the content kinds and sees the counts per kind | Data Action `LoadAssetCount`, `ContentTypeSave` (label "ContentType") |
| Vault | Registered | Main work screen. Accordions per content kind with filtered, paged cards. Add/remove a card to/from the package, "selected only" toggle, keyword filter, view slide popups, analysis settings (file type, view level), download PDF/PPTX, trigger the "Snowflake" refresh | ~12 screen aggregates (one per kind + filters + parameters); `TogglePackageContent` (`PackageContentTypeAttach/Detach` + `ExerciseActivityLogInteraction` per action); `DownloadPDF`, `DownloadPowerpoint`; `ExerciseActivityLog*` |
| AssetProducer | **Anonymous**, Registered | Downloads the package by Key (PDF or PPTX according to the saved settings) | `PDFGenerationService.PDFDownload(GetOwnerURLPath()+"AnalysisAsset?Key="+Key)`, `SendExerciseSessionPDF`, `PreparePackagePptx` |
| AnalysisAsset / AnalysisPPT | **Anonymous**, Registered | Print layouts (UltimatePDF `ScreenToPDF`) of the package stories and quotes, with the account/opportunity header | `ValuePropositionLoadData("ClientSessionControl")`, aggregates on PackageContent |
| Confirmation | Anonymous, Registered | On ready, calls `PDFDownload` of `GetOwnerURLPath()+"Asset?Key="` | **The screen `Asset` does not exist** (broken or dead *(inferred)*) |
| Mobile | Registered | "Use a desktop" message. Every main screen redirects here when `IsPhone() or IsTablet()` | |

Blocks (flow `Blocks`): `Card<Kind>` (AIShowcase, BusinessUseCase, CustomerQuote, CustomerStory, EnhancedWire, LandmineStatement, WhyGenesys; each card runs 5 to 7 aggregates of its own), `Slide<Kind>` + `Slide<Kind>PDF` twins, `AnalysisSettings`, `GenesysAccordion`, `ProgressBarBlock`, `ValueOfCustomerStoryConnector` (older copy of the CW block), `VideoPlayer` (iframe from a URL input).

### Main journey
```mermaid
flowchart LR
  I[Introduction] -->|new| PS[PackageSave]
  I -->|open existing| SEL[PackageSelection]
  I -->|Automation=true deep link| V[Vault]
  SEL -->|reopen / clone| V
  PS --> F[Filter]
  PS -->|skip| V
  F --> AT[AssetTypes]
  AT --> V
  V -->|add / remove cards| V
  V -->|Download PDF| PDF["PDFGenerationService -> AnalysisAsset (anonymous)"]
  V -->|Download PPTX| PPT[PowerpointGenerationService]
  V -->|Analysis settings: UpdateSnowflake| CB["Callback URL (ExerciseParameter AppCallbackHandler)"]
  AP["AssetProducer (anonymous, by Key)"] --> PDF
```

## 4. Data created through Core wrappers
| Data | Core action (module) | From |
|---|---|---|
| ExerciseSession + activity session | `ValuePropositionCreateSession`, `ExerciseActivitySessionCreate` (CVP_ValueProposition_BL) | SetUpPackage |
| Package (`Name = "Package_" + CurrDateTime()`) | `Package_CreateOrUpdate` (CVP_ConnectedInsights_CS); audit fields are set by the caller | SetUpPackage; CW `ValueOfCustomerStoryConnector*` OnInitialize |
| PackageContent | `PackageContentTypeAttach` / `PackageContentTypeDetach` | TogglePackageContent, ToggleMultiplePackageContents, CW blocks |
| ExerciseData JSON labels "ClientSessionControl", "ContentType", "ContentFilter", "AccountFilter", "Package Details" | `ValuePropositionSaveData` / `LoadData` | client actions `<X>Load` / `<X>Save` |
| Session status Automated / Completed | `ValuePropositionUpdateSessionStatus` | AutomationSetUp; profile popup save |
| Activity log (navigation, interaction Add/Remove/View, asset download) | `ExerciseActivityLogNavigation`, `ExerciseActivityLogInteraction`, `ExerciseActivityLogAssetDownload` | every screen |
| PDF e-mail | `CVP_ValueProposition_CW.SendExerciseSessionPDF(Key, PDF, UserId)` | DownloadPDF (Vault, AssetProducer) |

## 5. Business rules found in logic
- **Automation deep link** (`Introduction?Automation=true&CustomerStoryId=..&...`): creates a session + package, stores access rights and content kinds, and attaches the given ids (text -> integer -> identifier). `"ALL"` for story / use case / AI showcase means "not automation" (`isAutomation = False`). The session is marked `Automated` only when **all** ids are empty. An AI showcase is stored as a CustomerStory id. The same `ToggleMultiplePackageContents` logic is **duplicated** in `CVP_Automation_AnalysisInsights_BL.CIVAnalysis_PackageAssets` (the insights/LLM analysis pipeline, *inferred*, see [cvp-core-automation.md](cvp-core-automation.md)).
- **Enhanced wires are attached with type `OpportunityWire`** (ToggleMultiplePackageContents). This answers in part the open question about types without an FK column in the Core KB.
- **Internal vs External view:** `ViewAccess` (static of the Core) is the "view level" dropdown in AnalysisSettings, saved in ClientSessionControl. Internal-only parts (account names, competitor tags, internal callouts) show only when `ViewAccessId = GenesysInternal` **and** `UserAccessRights.UserTypeId = Employee`. Partner / Consultant see a subset. This is **client-side visibility only**. The access rights are kept in the ClientSessionControl JSON, which the browser writes back (`ClientSessionControlSave`). This answers open question 1 of [cvp-core-connected-insights.md](cvp-core-connected-insights.md).
- **Anonymized stories:** the card shows "Anonymized" when `CustomerStoryStatus = Anonymized`, but the account data is still fetched by the card aggregates *(inferred from the aggregate joins)*.
- **Knowledge Hub:** shown when the exercise parameter `AppKnowledge` of the site's exercise type is "True".
- **Snowflake / automation callback:** `AnalysisSettings.UpdateSnowflake` takes `CallbackEndpoint` (exercise parameter `AppCallbackHandler` of the exercise type), replaces `{SessionKey}` and `{Immediate}=True`, and calls `ardoHTTP.HTTPGet(URL)`, a **server action called from the client with a URL built in the browser**. The target is presumably the unauthenticated `CVP_Automation_SVC` GET trigger *(inferred)*.

## 6. Roles, settings, theme, external systems
- **Roles:** no application roles. 7 screens need Registered, and 4 (AssetProducer, AnalysisAsset, AnalysisPPT, Confirmation) allow Anonymous. Type checks (Employee / Partner / Consultant) come from `CVP_AccessRights_LIB.GetUserAccessRights` and are used for UI visibility only. No server action checks a role or package ownership.
- **Site properties:** `ExerciseTypeId` (ExerciseType Identifier, the exercise type of this portal; the default value is not visible in the `.oml` read), `TenantId`, `TenantName`.
- **Theme:** `GenesysGlobalWeb_TH` (`GenesysWeb_TH`, `LayoutGlobalWebGrey`, Login, InvalidPermissions), `GenesysGlobalWeb_LIB`, OutSystemsUI, UltimatePDF. Exception handler `Common/OnException` follows TC-SEC-01 with the theme's Login/InvalidPermissions.
- **External systems:** PDFGenerationService (service action), PowerpointGenerationService (service action), UltimatePDF, ardoHTTP (outbound GET to the callback), SharePoint (hardcoded link to "AVA Customer Stories Package 2026.pptx" in `Vault.OpenAIShowcaseSlides`), video iframes. Snowflake and the LLM analysis are reached indirectly through the callback / automation pipeline *(inferred)*. No direct Salesforce: Account / Opportunity come from `CVP_Salesforce_CS` (mirror).

## 7. Dependencies (producer / consumer)
| Direction | Module | App | Elements |
|---|---|---|---|
| Producer | CVP_ConnectedInsights_CS | CVP Core Connected Insights | 12 (Package*, PackageContent*, Theme*, ViewAccess, PackageContentType) |
| Producer | CVP_ValueProposition_BL / _CS / _CW | CVP Core Value Proposition | 9 BL actions; ExerciseSession, ExerciseParameter, ProfileSalesforce; CW blocks PackageIntro, PackageSave, ValuePropositionProfile, PopupAutomationMessage, `SendExerciseSessionPDF` |
| Producer | CVP_CustomerStory_CS, CVP_CustomerQuote_CS, CVP_CustomerVideo_CS, CVP_WhyGenesys_CS | CVP Core Customer Advocacy | content entities |
| Producer | CVP_CompetitiveIntel_CS / _BL, CVP_EnhancedWire_CS | Competitive Intel, Enhanced Wire | content entities, `IntelCategory_GetStructure` |
| Producer | CVP_VF_* (BusinessUseCase, Capability, BusinessPerformance, BusinessOutcome, Channel, ValueDimension, Relationships), **CVP_VF_Vertical_CS** | CVP Core Value Framework | filters. `CVP_VF_Vertical_CS` is a stale reference (not in Dev), in both modules |
| Producer | CVP_Salesforce_CS, CVP_System_CS, CVP_BusinessCase_CS, CVP_Knowledge_CS / _CW, CVP_AccessRights_LIB | various | Account/Opportunity/Competitor, Region/Country/OperationSize/FileExtension, Knowledge Hub, access rights |
| Producer | PDFGenerationService, PowerpointGenerationService, UltimatePDF, ardoHTTP, GenesysGlobalWeb_TH / _LIB, Users, Text | services / Forge / theme | |
| Producer (CW) | CVP_ConnectedInsights_CS, CVP_CustomerStory_CS, CVP_ValueProposition_BL / _CS, CVP_VF_*, CVP_Salesforce_CS, CVP_System_CS, CVP_AccessRights_LIB, GenesysGlobalWeb_TH | Core / Foundation | Core -> Core / Foundation, no upward reference |
| Consumer of CW | UseCaseValueProposition (ValueOfCustomerStoryConnector, ValueOfSlideCustomerStory), ConnectedInsights (structure CustomerStoryResources) | | `ValueOfCustomerStoryConnector2` has no consumer |
| Consumer of ConnectedInsights | none (deep links by URL from automation; `CW.OpenConnectedInsights` builds the URL by text) | | |

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | SSRF: `AnalysisSettings.UpdateSnowflake` calls the server action `ardoHTTP.HTTPGet(URL)` from the client. The URL comes from a block input and is built in the browser | §6: any Registered user can make the server send a GET to any URL (internal network, the automation triggers) | Move it to a server action that reads `AppCallbackHandler` itself, whitelists the host, and takes only the session Key (validated as owned by the user) |
| BLOCKER | Anonymous screens expose package content by Key: `AssetProducer` (download + e-mail), `AnalysisAsset` / `AnalysisPPT` (account, opportunity, stories), whose aggregates use `ClientSessionControl.PackageId` loaded through `ValuePropositionLoadData` | §6 IDOR / data exposure: anyone with a 16-character Key (sent in e-mails) gets customer-facing content and account data without login. The aggregates trust a client-side PackageId | Render the PDF with a short-lived signed token, or a service user, instead of Anonymous. Derive the PackageId server-side from the Key |
| BLOCKER | Internal/External content and Employee/Partner rights enforced only by client `visible` conditions. The access rights travel in the ClientSessionControl JSON that the client saves back | §6: data is sent to the browser anyway, and a Partner can edit the JSON to get the Employee view | Filter internal fields server-side (Data Action by `GetUserAccessRights`); never persist rights in client-editable state |
| BLOCKER | No server-side authorisation or ownership: Vault / Filter / AssetTypes open any session by `Key` + `SessionId` from the URL. `TogglePackageContent` changes any `PackageId` the client sends | §6 IDOR | Check that `ExerciseSession.CreatedBy = GetUserId()` (or a sharing rule) in every server action and data action |
| MAJOR | State-changing GET: the `Introduction?Automation=true` deep link creates sessions and packages when the page opens. `PackageSave` without a Key creates a new session + package on every OnInitialize | CSRF-like, orphan data | Explicit user action / POST; clean up empty packages |
| MAJOR | N+1 in lists: each card block runs 5 to 7 aggregates (story callouts, capabilities, competitors, image, resources, package content) per card in the Vault list. `TogglePackageContent` logs and writes in two server calls per click | §4 performance | One aggregate per kind with joins / grouping, pass data to cards as inputs |
| MAJOR | Server calls in `OnInitialize` (Introduction `AutomationSetUp`, PackageSave `SetUpPackage`, Vault `ExerciseActivityLogNavigation`, LoadData) | §4 blocks rendering | Data Actions / OnReady |
| MAJOR | Hardcoded SharePoint URL (`OpenAIShowcaseSlides`) and the URL built by string replace in the CW (`Index(GetBookmarkableURL(),"UseCaseValueProposition")`) | §2 config: hardcoded URLs (baseline BLOCKER; here it is a document link) | Site Property / exercise parameter |
| MAJOR | Logic duplicated: `ToggleMultiplePackageContents` (also in CVP_Automation_AnalysisInsights_BL), `ValueOfCustomerStoryConnector` in both modules (+ an unused `...2` copy), `GetSiteExerciseType`/`PrintPDF`/`ValueProposition*Event` copied across ~15 apps | §5 duplication; fixes must be made in several places | Move package attach to `CVP_ConnectedInsights_BL`; delete the copies |
| MAJOR | Business logic in the End-User module (package assembly, automation setup) | §1: logic not reusable; the automation BL had to copy it | Move to `CVP_ConnectedInsights_BL` |
| MINOR | `Confirmation` calls the non-existent screen `Asset`; `PrintPDF` calls itself (recursive stub); static `AppStep` with all Order = 1, unused | Dead or broken code | Remove or fix |
| MINOR | Stale reference `CVP_VF_Vertical_CS` (both modules) | §1 unused/outdated producers | Refresh references |
| MINOR | Identifiers built with `IntegerToIdentifier(TextToInteger(text))` for Long Integer ids; activity log text concatenates ids | Overflow risk for ids > 2^31; untyped log | `TextToLongInteger`, typed inputs |
| MINOR | Inline colours (`background-color: #46d5b9`), lowercase booleans (`isActive`, `isAutomation`, `isPDF`) | §4 UI, TC-ATTR-01 | Theme classes, rename |

## 9. Open questions
1. What does the `AppCallbackHandler` URL point to in Dev/Prod (CVP_Automation_SVC trigger? Snowflake procedure)? Who sets it?
2. Must AssetProducer / AnalysisAsset stay Anonymous for PDFGenerationService, and can the service authenticate instead?
3. Can Partners and Consultants log in to this portal (UserType Partner/Consultant branches exist)? If so, the client-side Internal view is a real exposure.
4. Is the `Confirmation` screen (calls `Asset`) and `ValueOfCustomerStoryConnector2` still used?
5. Is `Automation=true` used by the LLM insights pipeline (`CIVAnalysis_PackageAssets`) or by e-mails?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI state | Screens take `Key` + `SessionId`. State is kept as JSON labels in ExerciseData, wrapped by client actions `<State>Load` / `<State>Save` | ConnectedInsights -> ClientSessionControlLoad/Save, ContentTypeLoad/Save, FilterTypesLoad/Save | 9/11 screens; 6/6 wrappers | Matches TC-OTHER-03 / -05; the wrapper pair is New |
| Activity log | Every user interaction is logged with `ExerciseActivityLogInteraction(ContextDetail_L1 = verb Add/Remove/View/SAVE/OPEN, ContextDetail_L2 = Type + " " + Id, Screen)`, and navigation with `ExerciseActivityLogNavigation(LandingScreen)` | TogglePackageContent, Vault.PopUp*, ValuePropositionPopUp | ~20 call sites | New |
| Device gate | `OnInitialize`: `if IsPhone() or IsTablet() -> navigate to Mobile()` | Introduction, Vault, Filter, AssetTypes, PackageSave, PackageSelection | 6/6 desktop screens | New |
| Content cards | `Card<Kind>` blocks with events Add/Remove/View, plus `Slide<Kind>` and `Slide<Kind>PDF` twins | CardCustomerStory, SlideCustomerStory/SlideCustomerStoryPDF, SlideEnhancedWirePDF | 7 cards, 4 PDF twins | Matches TC-UI-03 (PDF twin) |
| Exceptions | `Common/OnException` with Login / InvalidPermissions from `GenesysGlobalWeb_TH` | ConnectedInsights -> OnException | 1/1 | Matches TC-SEC-01 |
| Copied app template | Every exercise-based app has the same `GetSiteExerciseType`, `PrintPDF`, `ValuePropositionProfileEditEvent`, `ValuePropositonSaveFromPublic{Save,Cancel}Event` (typo "Propositon") | ConnectedInsights, IBDSurveyTaker, ~13 other apps (`oml map`) | 15 apps | New (duplication; record as inconsistency/debt) |
| Popups | `PopUp<Kind>` / `Popup<X>Toggle` actions with `IsPopupOn_<X>` / `PopUp<Kind>2` booleans | PopUpCustomerQuote, PopupKnowledgeHub, IsPopupOn_KnowledgeHub | mixed spellings | Inconsistency vs TC-UI-03 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Vault | Main Connected Insights screen where content is filtered and added to a package | ConnectedInsights.Vault |
| CIV | Exercise type tag of Connected Insights (Vault) sessions; also the prefix of the automation analysis `CIVAnalysis_*` | PackageSelection filter `ExerciseType.Tags = "CIV"` |
| AI Showcase | Customer story shown as an AI showcase (stored as a CustomerStory id) | CardAIShowcase, AutomationSetUp |
| View level (Internal / External) | Output mode of a package: GenesysInternal shows internal-only fields to employees | AnalysisSettings, ViewAccess |
| Asset producer | Anonymous screen that downloads a package (PDF/PPTX) by Key | ConnectedInsights.AssetProducer |
| Callback handler | Exercise parameter `AppCallbackHandler`: URL template called to refresh the analysis/Snowflake for a session | Vault, AnalysisSettings.UpdateSnowflake |
