# CVP App Customer Advocacy

Status: **draft v0** (Wave 3). Author: os-architect. Date: 2026-12-07.
Source: local `.oml` snapshot of Dev (`dev-modules/CVP App Customer Advocacy/CVP_CustomerAdvocacy.oml`, last modified 2026-09-16), read only with `oml` (inspect / describe / check / architecture). Nothing edited or published.
Core content model: [cvp-core-customer-advocacy.md](cvp-core-customer-advocacy.md) (not repeated here). Data model of this module: [../01-data-model/CVP_CustomerAdvocacy.md](../01-data-model/CVP_CustomerAdvocacy.md).
Legend: facts unless marked *(inferred)* or *(unverified)*.

**Function (landscape row):** End-user app of the advocacy library: Account Hub (per Salesforce account: opportunities with CVP exercises, value expressions, AI assessments, vault packages, closed pipeline, stories, quotes, videos), read-only story / Why Genesys catalogues, and an editor Backoffice for stories, quotes, videos, Why Genesys, support resources and Connected Insights themes.

## 1. Purpose
Gives sellers and the VCoE content team one place to (a) look at everything CVP knows about a Salesforce **account** and (b) **author** the proof points (customer stories with their callouts, challenges, quotes, partners, competitors, capabilities, business use cases, resources, video and themes; customer quotes; customer videos; Why Genesys statements). All writes go through the Core wrappers of the Customer Advocacy, Connected Insights and Salesforce apps. One Reactive module, no own business data, no REST, no timers, no roles.

## 2. Modules
| Module | Type / layer | Holds | Purpose |
|---|---|---|---|
| CVP_CustomerAdvocacy | Reactive, End-User (theme `GenesysSpark_TH`, menu item `MainMenu.CustomerAdvocacy`) | 6 screens, 46 blocks (41 public), 13 server actions (private), 2 static entities | Whole app. UI flows: `CustomerAdvocacy` (screens), `AccountHubSupport`, `CustomerAdvocacyBackofficeCore` / `Detail` / `Extended`, `WhyGenesysBackofficeCore` / `Extended`, `CustomerAdvocacyNavigators`, `SalesforceBlocks`, `CustomerAdvocacyCommon` (OnException) |

No module references `CVP_CustomerAdvocacy` (architecture map, kb project): its 41 public blocks have no consumer.

## 3. Screens and what the user does
All screens: flow `CustomerAdvocacy`, role **`Registered`** only, `PageStructure` of GenesysSpark_TH.

| Screen | What the user does | Data / actions |
|---|---|---|
| Dashboard (default) | Empty page ("Dashboard" title, breadcrumb only) | none |
| Accounts | Filters active Salesforce accounts (keyword on name / 18-digit id, vertical, industry, country, region), paginated (10), opens one account | Aggregate on `CVP_Salesforce_CS.Account` + `CVP_System_CS` lookups. Joins `CustomerStoryStatus` with **no join condition** (filter `= Production`), so it does not restrict to accounts with production stories *(inferred: intent lost)* |
| AccountHub (`AccountToOpenId`) | Left navigator `AccountHubNavigator` (10 items), one `If` per item | Items: Opportunities with Assets (`AccountOpportunitiesWithExercises`: opportunities of the account with `ProfileSalesforce` count, open in Salesforce), Value Expressions / AI Resource Assessments / Vault Packages (`AccountValueExpressions`, `AccountAITokens`, `AccountVaultPackages`: `ExerciseSession` of the account whose `ExerciseType.AppURL` contains `UseCaseValueProposition` / `AIResourceAssessment` / `ConnectedInsights`; open report, copy link `GetHostName + URL`), Closed Pipeline (`AccountClosedPipeline`: `Pipeline` rows, open account/opportunity in Salesforce), Success Stories, Customer Quotes, Customer Videos (lists by account, edit popups), **EOP and Realized Value: empty branches** |
| CustomerStories | Read-only catalogue of **Production** stories, filters (keyword, vertical, status, "active" = vertical active), paginated | Status filter is useless (hard filter `Production`); New/Edit actions exist but are unused |
| WhyGenesys | Read-only catalogue of Why Genesys statements with filters, paginated | Aggregate joins `WhyGenesys` twice (`WhyGenesys with or without WhyGenesys on Account.Id = WhyGenesys.AccountId`): duplicates rows when an account has >1 statement *(inferred)* |
| Backoffice | Editor shell: `CustomerAdvocacyBackofficeNavigator` (6 items) + one `If` per item | Customer Stories (`CustomerStoryList`), Customer Videos (`CustomerVideoList`), Customer Quotes (`CustomerQuoteList`), Why Genesys (`WhyGenesysList`), Resources (`SupportResourceList`), Themes (`ThemesList`) |

### Editor blocks (Backoffice and Account Hub popups)
| Block | Tabs / what the user does | Core actions called |
|---|---|---|
| CustomerStoryList / CustomerStoryDetail | Story, Account, Quotes, Challenges, Impact Callouts, Capabilities, Business UCs, Partner, Competitors, Resources, Video, Themes, EOP (13 tabs); Excel downloads (all stories / Production stories) | `CVP_CustomerStory_CS.CustomerStory_CreateOrUpdate`, `CVP_Salesforce_BL.AccountUpdateCommonName`, `CVP_Salesforce_CS.Account_CreateOrUpdate` (account logo upload) |
| CustomerStoryQuoteList / QuoteDetail | Quotes of a story, primary flag | `CustomerStoryPrimaryQuoteSet` / `CleanUp` (BL), `CustomerQuote_CreateOrUpdate`, `CustomerStoryCustomerQuote_CreateOrUpdate`, `CustomerStoryQuote_Delete`, `CustomerStoryGetAccount` |
| CustomerStoryCallout*, CustomerStoryChallenge* | Impact callouts (with optional `PerformanceMetric` of CVP_VF_BusinessPerformance_CS) and challenges | `CustomerStoryCallout_*`, `CustomerStoryChallenge_*` (CS) |
| CustomerStoryCapabilityList, CustomerStoryResourceSelection, CustomerStoryVideo | Link capabilities (by `CapabilityAreaCapability`), support resources / Intel landmines, videos | `CustomerStoryAttach/DetachFrom{Capability, Resource, CustomerVideo}` (CVP_CustomerStory_BL) |
| CustomerStoryPartner, CustomerStoryCompetitor | Partners, competitors, primary competitor | `CustomerStoryPartner_*`, `CustomerStoryCompetitor_CreateOrUpdate/_Delete/_TogglePrimary`, `CustomerStoryCompetitorPrimaryCleanUp` |
| BusinessUseCaseToCustomerStory | Business use cases of a story | **block from `CVP_Backoffice_ValueFramework_CW`** (other app's UI module) |
| ThemeToCustomerStory / Quote / Video, ThemesList, ThemeDetail | Connected Insights themes and their links | `CVP_ConnectedInsights_BL.ThemeAttach*/ThemeDetachFrom*`, `CVP_ConnectedInsights_CS.Theme_CreateOrUpdate` |
| CustomerQuoteList / Detail / CapabilityList | Quotes (filter, Excel download), capability links; hidden Admin card (see §7) | `CustomerQuote_CreateOrUpdate`, `CustomerQuoteAttach/DetachFromCapability` |
| CustomerVideoList / Detail / CapabilityList, CustomerVideoPlayer | Videos, capability links, play embed (`iframe src = EmbedCode`) | `CustomerVideo_CreateOrUpdate`, `CustomerVideoAttachCapability` |
| WhyGenesysList / Detail / Callout* / Challenge* / CapabilityList | Statements, callouts, challenges, capabilities, Excel download | `WhyGenesys_CreateOrUpdate`, `WhyGenesysCallout_*`, `WhyGenesysChallenge_*`, `WhyGenesysAttach/DetachFromCapability` |
| SupportResourceList / Detail | Support resources | `CVP_CustomerStory_CS.SupportResource_CreateOrUpdate` |
| SalesforceSelectAccount / SalesforceImportAccount | Pick a CVP account, or paste a Salesforce URL: `GetAccountEighteenDigitIdFromURL` -> `GetAccountIdByEighteenDigitId` -> `GetAccountDetails` (creates or refreshes the `Account` mirror from Salesforce/Snowflake *(inferred, see [cvp-core-salesforce.md](cvp-core-salesforce.md))*) | CVP_Salesforce_BL (3 calls from one client action) |

### Main journey
```mermaid
flowchart LR
    Menu[GenesysSpark menu: Customer Advocacy] --> Dashboard
    Dashboard --> Accounts
    Accounts -->|open account| AccountHub
    AccountHub --> Opp[Opportunities with assets]
    AccountHub --> VE[Value expressions / AI assessments / Vault packages]
    AccountHub --> CP[Closed pipeline]
    AccountHub --> SQV[Stories / Quotes / Videos]
    SQV -->|edit popup| StoryDetail[CustomerStoryDetail]
    Opp -->|open| SF[(Salesforce Lightning)]
    VE -->|open report| VP[Value Proposition / AI Assessment / Connected Insights apps]
    Dashboard --> CustomerStories[CustomerStories catalogue]
    Dashboard --> WhyGenesys[WhyGenesys catalogue]
    Dashboard --> Backoffice
    Backoffice --> Lists[Stories / Videos / Quotes / Why Genesys / Resources / Themes]
    Lists --> StoryDetail
    StoryDetail -->|import account by URL| SFImport[SalesforceImportAccount]
    StoryDetail -->|save| Core[(CVP_CustomerStory_CS / _BL, CVP_ConnectedInsights, CVP_Salesforce)]
```
How the user reaches Accounts / CustomerStories / WhyGenesys / Backoffice from the empty Dashboard: menu sub-items of `GenesysSpark_TH` *(unverified)*.

## 4. Roles and authorisation
- Only system roles `Anonymous` / `Registered`; every screen `Registered`. No application role, no `Check<Role>` in the module, no client-side `CVP_AccessRights_LIB` check either.
- Any authenticated platform user can open `Backoffice` and edit or delete every story, quote, video, Why Genesys statement, theme and support resource, upload account logos (`Account_CreateOrUpdate` with the whole `Account` record from the client), and call the hidden mass-delete actions (§7).
- Server-side checks in the Core wrappers called: none (Wave 2b, [cvp-core-customer-advocacy.md](cvp-core-customer-advocacy.md)).
- Exception handling: `CustomerAdvocacyCommon/OnException` redirects to **`/CVP/InvalidPermissions`** or **`/CVP/Login`** of the CVP portal module (see [cvp-portal.md](cvp-portal.md)), with the unified-login redirect first (variant of TC-SEC-01).

## 5. Integrations and dependencies
Site properties: only platform `TenantId` / `TenantName`. Theme `GenesysSpark_TH` (+ `GenesysSpark_LIB.SparkIcon`). No consumed / exposed REST or SOAP. External systems: **Salesforce** indirectly (through `CVP_Salesforce_BL`) and by **hardcoded** Lightning links `https://genesys.lightning.force.com/lightning/r/{Account|Opportunity}/<18-digit id>/view`.

| Producer | Strong / weak | Used for |
|---|---|---|
| CVP_CustomerStory_CS / _BL | strong | Story model and 17 wrappers; attach/detach/primary (27 + 10 elements) |
| CVP_CustomerQuote_CS / _BL, CVP_CustomerVideo_CS / _BL, CVP_WhyGenesys_CS / _BL | strong | Quotes, videos, Why Genesys CRUD and capability links |
| CVP_ConnectedInsights_CS / _BL | strong | Theme, Package, PackageContent (+ `PackageContent_Delete`), theme links |
| CVP_Salesforce_CS / _BL | strong | Account, Opportunity, Pipeline, Partner, Person, Competitor; `GetAccountDetails`, `GetAccountEighteenDigitIdFromURL`, `GetAccountIdByEighteenDigitId`, `AccountUpdateCommonName`, `Account_CreateOrUpdate` |
| CVP_ValueProposition_CS | weak | ExerciseSession, ExerciseType, ExerciseStatus, ProfileSalesforce (Account Hub) |
| CVP_System_CS | weak | Country, Region, SalesforceIndustry/Vertical, Offer, filter statics, `GetHostName` |
| CVP_VF_Capability_CS, CVP_VF_Relationships_CS, CVP_VF_BusinessPerformance_CS, CVP_VF_BusinessUseCase_CS | weak | Capability / area, CapabilityAreaCapability, PerformanceMetric (callouts), BusinessUseCase |
| CVP_CompetitiveIntel_CS | weak | IntelLandmine (resource selection); IntelBattleCard referenced, no use found *(inferred unused)* |
| CVP_EnhancedWire_CS, CVP_VF_Channel_CS, CVP_VF_ValueDimension_CS, CVP_VF_Vertical_CS (`Vertical2`) | weak | **no use found** in the 46 blocks / 6 screens *(inferred unused)*; `CVP_VF_Vertical_CS` is not in Dev (stale reference) |
| CVP_Backoffice_ValueFramework_CW | strong | Block `BusinessUseCaseToCustomerStory` |
| CopyStringtoClipboard_Lib, OutSystemsUI, Users | strong | clipboard, UI patterns, unified login |

### Data created through Core wrappers
CustomerStory and all its children (Callout, Challenge, Partner, Competitor, CustomerQuote link, Capability / Resource / Video links), CustomerQuote (+ capability links), CustomerVideo (+ capability links), WhyGenesys (+ Callout, Challenge, Capability), SupportResource, Theme and theme links (Connected Insights), Salesforce `Account` (logo, common name, import from Salesforce). Deletes: quotes (all), story-quote links (all), package contents of type quote (all), callouts, challenges, partners, competitors.

## 6. Server actions in the module (all private, called from screen actions)
| Action | Purpose / logic |
|---|---|
| GetCustomerStoriesForDownload, GetCustomerStoryDownload, GetCustomerQuoteDownload, GetCustomerVideoDownload, GetWhyGenesysDownload | Aggregate (Production stories: max 65536) -> `RecordListToExcel` -> binary for `Download` |
| ImportCustomerStoriesQuotes | One-off migration: every `CustomerStoryQuote` (max 2048) -> new `CustomerQuote` (type CaseStudy, IsKey = IsPrimary, date = today) + `CustomerStoryCustomerQuote` link. Not idempotent (re-run duplicates) |
| ImportCapabilitiesForCustomerQuotes / ...ForCustomerVideos -> ImportCapabilityLinksFromCustomerStoryFor{Quotes,Videos} | For each quote / video, attach every capability of every story of the same account (nested loops, `Attach*` per row: N+1) |
| DettachQuotesFromStories | Deletes **every** `CustomerStoryCustomerQuote` (max 2048) |
| DettachQuotesFromPackages | Deletes **every** Connected Insights `PackageContent` of type CustomerQuote |
| DeleteAllQuotes | Deletes **every** `CustomerQuote` (max 2048) |

The last three plus the imports are wired to buttons in a `visible=False` "Admin" card of `CustomerQuoteList`; the screen actions still exist, so their server endpoints are generated and callable by any `Registered` user.

## 7. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | All screens / Backoffice | No application role; any `Registered` user edits and deletes the whole advocacy library; no server-side check in the Core wrappers (§6) | Create roles (e.g. `AdvocacyEditor`, `AdvocacyViewer`), set them on `Backoffice` and edit popups, and check them in the Core wrappers |
| BLOCKER | CustomerQuoteList hidden Admin card -> DeleteAllQuotes, DettachQuotesFromStories, DettachQuotesFromPackages | Mass deletes of all quotes / links / package contents, hidden only by `visible=False`; endpoint reachable by any authenticated user (§6) | Remove the one-off migration actions if the migration is finished, or move them to a role-protected admin tool / timer with a server-side role check |
| MAJOR | `BusinessUseCaseToCustomerStory` from CVP_Backoffice_ValueFramework_CW | Side reference to another app's UI module (Backoffice `_CW` holds end-user admin UI) (§1 rule 2) | Move the block to a real Core `_CW` (e.g. CVP_CustomerStory_CW) or duplicate locally |
| MAJOR | AccountClosedPipeline, AccountOpportunitiesWithExercises | Hardcoded Salesforce Lightning base URL (§2 literals) | Site property / `CVP_System_CS` setting `Salesforce_LightningBaseURL` |
| MAJOR | CustomerVideoPlayer | `iframe src` bound to editor-typed `EmbedCode` with no URL whitelist or `sandbox`; combined with no roles, any user can store a `javascript:` / foreign URL shown to others (§6, XSS *(inferred)*) | Validate the URL (YouTube/Vimeo/Brightcove whitelist) in `CustomerVideo_CreateOrUpdate`, add `sandbox` |
| MAJOR | CustomerStoryDetail / UploadLogoOnChange | Writes the Salesforce `Account` mirror with the whole client-side record (`Account_CreateOrUpdate(GetAccountDetailsById...)`): client controls every attribute (IDOR / mass assignment, §6) | A dedicated `Account_SetLogo(AccountId, Logo)` wrapper with checks |
| MAJOR | Account Hub exercise blocks | Exercise kind detected by `Index(ExerciseType.AppURL, "<module name>") > 0` (fragile literal) | Static entity / attribute on ExerciseType (`ExerciseCategory`) |
| MAJOR | Import* actions | Nested loops with one Attach per row (N+1, up to 2048 x 2048), synchronous in a UI request (§4, §8) | Remove (one-off) or batch in a timer |
| MAJOR | References | Unused weak references (EnhancedWire, VF_Channel, VF_ValueDimension, VF_Vertical stale, IntelBattleCard) (§1 "reference only what you use") | Remove references; refresh |
| MINOR | Accounts | Cross join with `CustomerStoryStatus` without condition; unused `GetActiveFilterOptions` | Join through CustomerStory or remove |
| MINOR | CustomerStories / WhyGenesys | Status filter overridden by hard `Production` filter; "Active" filter on vertical; WhyGenesys joined twice (duplicates) | Fix filters / remove extra join |
| MINOR | AccountHub | EOP and Realized Value items active but empty | Deactivate the static records until built |
| MINOR | CustomerQuoteList.DeleteSingleQuoteOnClick | Only shows messages, deletes nothing (unused) | Delete or implement |
| MINOR | Detail blocks (Story, Quote, Video, WhyGenesys) | Save calls 2–3 server actions per click; refreshes in OnInitialize/OnAfterFetch (oml check: 8 + 8) (§4) | One coarse server action per save in the `_BL` |
| MINOR | All | 84 elements without description (41 public blocks); inline `CustomStyle`; typo "Dettach" | Describe, move CSS to theme |
| INFO | Dashboard | Empty default screen | Replace with Accounts or a real dashboard |

## 8. Open questions
1. Who should edit the library (VCoE content team only?) and who may only read? Needed for roles.
2. Were the quote migration actions (Import / Dettach / DeleteAll) already run in PROD? Can they be removed?
3. EOP and Realized Value tabs of the Account Hub: planned (Automation EOP/RV outputs) or obsolete?
4. Is `CVP_VF_Vertical_CS` gone for good (stale reference) and can EnhancedWire / Channel / ValueDimension references go?
5. Is the 18-digit Salesforce link meant for all users (Lightning access) and is the org URL the same in Pre-prod/Prod?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| UI navigation | Area navigator static entity `<Area>NavigatorItem` + shell screen with one `If` per item, `NavigateToHandler(ToItem)` | AccountHubNavigatorItem/AccountHub, CustomerAdvocacyBackofficeNavigatorItem/Backoffice | 2/2 shells | Matches TC-UI-02 |
| Block flows | `<Concept>Backoffice{Core,Detail,Extended}`, `<Concept>Navigators`, `<Concept>Support` | CustomerAdvocacyBackofficeCore/Detail/Extended, WhyGenesysBackofficeCore/Extended | 8/10 flows | Matches TC-UI-01 word order (`<Concept><X>Core`), differs from Backoffice `_CW` `<Area>CoreBlocks` |
| Blocks | `<Entity>List` + `<Entity>Detail` (event `Done`), child blocks `<Parent><Child>List/Detail` | CustomerQuoteList/Detail, CustomerStoryCalloutList/Detail, WhyGenesysChallengeList/Detail | ~30/46 | New |
| List pattern | Locals `FilterKeyword`, `FilterActive` (ActiveFilterOptions), `StartIndex`, `MaxRecords` (10), `TableSort`; actions `OnFilter`, `OnClearFilters`, `OnPaginationNavigate`, `OnSort` (toggle " DESC"); popup flag `Toggle<X>DetailPopup` + `PassThrough<X>Id` | CustomerQuoteList, CustomerStoryList, Accounts, WhyGenesys | ≥8 lists | New |
| Exception handler | `OnException` redirects to `/CVP/InvalidPermissions` and `/CVP/Login` (portal module) after `User_GetUnifiedLoginUrl` | CVP_CustomerAdvocacy, CVP_LeadGeneration, CVP | 3/3 modules of this batch | Variant of TC-SEC-01 (which uses GenesysGlobalWeb_TH screens) |
| Downloads | `Get<X>Download` / `Get<X>ForDownload` server action -> RecordListToExcel | GetCustomerQuoteDownload, GetCustomerStoriesForDownload | 5 | Matches inconsistency "Export action verbs" |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Account Hub | Per-account page joining CVP exercises, Salesforce pipeline and advocacy content | Screen AccountHub, AccountHubNavigatorItem |
| Value Expression | Exercise session of the "Value Proposition of Use Case" app for an account | AccountValueExpressions (`AppURL` contains UseCaseValueProposition) |
| Vault Package | Connected Insights package (exercise) for an account | AccountVaultPackages (`AppURL` contains ConnectedInsights) |
| Opportunities with Assets | Salesforce opportunities that have at least one CVP exercise (`ProfileSalesforce`) | AccountOpportunitiesWithExercises |
| Theme | Connected Insights grouping of stories, quotes and videos | ThemeToCustomerStory, CVP_ConnectedInsights_CS.Theme |
