# CVP Core REST

Source: local `.oml` snapshot of Dev (folder `CVP Core REST`), read only with `oml` (inspect / describe / query / map), 2026-12-07, os-architect (Wave 2b, full depth). 3 modules, all **Service** type: `CVP_ExternalInterface` (the REST API), `CVP_REST_BL` (key validation), `CVP_REST_CS` (API keys). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_REST_CS.md](../01-data-model/CVP_REST_CS.md).

**Function (landscape row):** The read-only, API-key protected REST API `ConnectedInsights` that publishes the active Business Use Cases, Customer Stories and Competitive Landmines (with all their children) as large JSON documents for an outside consumer (AI / Connected Insights automation), plus the API-key store.

## 1. Purpose
Exposes CVP content to systems outside OutSystems. Three GET methods, each returning **everything that is active** in one call, as a JSON text. Every record carries a deep link back to the Connected Insights app (`<URL_Server><URL_ConnectedInsights>?Automation=true&<Kind>Id=<id>`), so the consumer can send people to the full asset. The API keys are managed by admins in the Backoffice (`CVP_Backoffice_AccessManagement_CW` calls `API_Key_CreateOrUpdate`, see [cvp-app-backoffice.md](cvp-app-backoffice.md)). The consumer is not visible inside OutSystems (see open questions).

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_ExternalInterface | Core (acts as an API) | REST service `ConnectedInsights` (3 GET methods), `OnAuthentication`, 27 private server actions `Get<Concept><Child>` / `Get<Concept>IP`, 28 `*STRUCT` structures, exception `InvalidAPIKey`, site properties `URL_Server`, `URL_ConnectedInsights`, extension `HTTPRequestHandler` | The API and its payload builders. References 20 `_CS` modules (Value Framework, Customer Advocacy, Competitive Intel, Connected Insights, Salesforce, System) |
| CVP_REST_BL | Core | Service action `ValidateAPIKey(ApplicationId, ApplicationKey) -> Valid`, exception `InvalidAPIKey` | Credential check |
| CVP_REST_CS | Core | `API_Key` entity + `API_Key_CreateOrUpdate/_Delete/_ToggleActive`, exceptions `API_KeyNotFound`, `API_ContactNotFound` | Key store |

## 3. Exposed API
REST service `ConnectedInsights` (module `CVP_ExternalInterface`): base path `/rest/ConnectedInsights`; full URL by the platform convention `https://<environment host>/CVP_ExternalInterface/rest/ConnectedInsights/<Method>` *(inferred pattern)*. HTTP security: **SSL** (HTTPS only). Documentation page: shown (`ShowDocumentation = Yes`). Cross-site requests: **Allow** (CORS open to any origin). Internal access: Yes. Not versioned (no `/v1/`). Interoperability: No.

| Method | Verb | Output | Content |
|---|---|---|---|
| `BusinessUseCasesGetActiveList` | GET | `BusinessUseCasesJSON` (Text containing a JSON array of `BusinessUseCaseSTRUCT`) | All active `BusinessUseCase`, ordered by Tag: scenario, what-if, best fit, value story, differentiation, summary, storyboard script and steps, type, vertical, agnostic use case, pain points, discovery questions, business outcomes, AI pillars, capabilities, impact strategies, performance metrics, verticals, ICPs, personas (job description, motivations, guidance), resources, competitive advantages, customer stories, deep link |
| `CustomerStoriesGetActiveList` | GET | `CustomerStoriesJSON` (Text) | All active `CustomerStory` with status Production, Anonymized, AnonymizedAIShowcase or ApprovedAIShowcase, ordered by account common name: account name and common name, title, description, flags (IsGlobal, IsNew), operation size, country, region, industry sector and vertical, status, capabilities, callouts, challenges, competitors, **customer quotes** (quote, individual's position, date, type), resources, themes, videos, business use cases, deep link |
| `CompetitiveLandminesGetActiveList` | GET | `CompetitiveLandminesJSON` (Text) | Active `IntelLandmine` with status Production: name, intel type, two action statements (`ActionOne`, `ActionTwo` with type), competitors, resources, deep link |

The result is a **JSON string inside the JSON response** (the method returns Text after `JSONSerialize`), not a typed structure: consumers must parse twice, and the OpenAPI/Swagger page shows only a string. There is no pagination, filter, or delta: each call loads everything (queries with `max 65536`).

## 4. How it authenticates (and how the callers authenticate)
- **Inbound (this API):** custom authentication `OnAuthentication`: reads two HTTP **request headers**, `CVP_AppId` and `CVP_AppKey` (via the extension `HTTPRequestHandler.GetRequestHeader`), and calls the service action `CVP_REST_BL.ValidateAPIKey`. Valid = a row of `API_Key` with `AppId = header`, `Key = header`, `Is_Active = True` and `ExpirationDate >= now`. If invalid it raises `InvalidAPIKey` ("Invalid authentication, credentials may have expired or been deactivated.") *(HTTP status of the raised exception not verified; the platform normally returns 500 with the message)*.
- **Key storage:** `API_Key.Key` Text 100 in **clear text**, with the owner's name, job title, phone and email (all mandatory) in the same row; keys are typed by an admin in the Backoffice (no generator, no rotation); expiry mandatory. Public entity, Expose Read Only = Yes.
- **Weaknesses:** the keys travel in headers (good, HTTPS only); equality comparison in a query (not constant time, acceptable); no rate limiting, no per-key scope (every valid key reads all three feeds), no audit of calls, no lockout after failed attempts; `ValidateAPIKey` is a **service action** called from the same application (a REST round trip inside the platform on every request, instead of a server action).
- **Other REST exposed in these three apps:** none. (The timer-triggered Automation endpoints and `AuthenticateREST` are in other apps: see [cvp-core-timer-controller.md](cvp-core-timer-controller.md) and [cvp-core-authentication.md](cvp-core-authentication.md).)
- **Outbound:** none.

## 5. Business rules found in logic
1. Only active rows (`Is_Active = True`); landmines additionally require `IntelStatus = Production`; stories limited to 4 statuses (see above).
2. A story's deep link uses `Site.URL_Server + Site.URL_ConnectedInsights` plus `?Automation=true&CustomerStoryId=<id>`; the `Automation=true` flag suggests the Connected Insights app has an automation mode for the consumer *(inferred)*. For landmines the link is built **before** the Id is assigned (`CompetitiveLandmineJSON.CompetitiveLandmineURL = ...&LandmineId=" + CompetitiveLandmineJSON.Id` precedes `set ...Id = IntelLandmine.Id`), so the first record carries an empty id and every record carries the previous record's id (struct reused in the loop): **bug in the link**.
3. Customer story data is emitted as stored: `AccountName` and `CommonAccountName` are written for **all** statuses, including `Anonymized` and `AnonymizedAIShowcase`. Whether the anonymisation also scrubs `Account.Name` is not visible here: possible disclosure of customer names (*inferred, verify*).
4. Child collections are loaded by one server action per child type per parent row (N+1): per customer story 9 queries (capabilities, callouts, challenges, competitors, quotes, resources, themes, videos, business use cases), per business use case 13, per landmine 2. With a few hundred rows this is thousands of queries per call.

## 6. Roles and authorisation
No roles. The only control is the API key (section 4). The API-key CRUD wrappers are Public with no role check (the Backoffice enforces its own role). Anyone with a valid key reads all three feeds, including customer quotes with the person's position.

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVP_ExternalInterface | CVP_REST_BL, CVP_REST_CS, CVP_System_CS, CVP_Salesforce_CS, CVP_ConnectedInsights_CS, CVP_CompetitiveIntel_CS, CVP_CustomerQuote_CS, CVP_CustomerStory_CS, CVP_CustomerVideo_CS, CVP_VF_AIPillar / BusinessOutcome / BusinessPerformance / BusinessUseCase / Capability / Channel / IdealCustomerProfile / ImpactStrategy / Persona / Relationships / ValueDimension / **Vertical** `_CS`, `HTTPRequestHandler` | Nothing in OutSystems (entry point for external callers). `oml map api` finds no consumer inside the Dev snapshot |
| CVP_REST_BL | CVP_REST_CS, `HTTPRequestHandler` | CVP_ExternalInterface (1 call), Backoffice AccessManagement CW |
| CVP_REST_CS | (System), `CVP_VF_AIPillar_CS` (unused reference) | CVP_REST_BL, CVP_ExternalInterface, Backoffice AccessManagement CW (`API_Key_CreateOrUpdate`) |

`CVP_VF_Vertical_CS` is referenced but is **not in the Dev landscape list** of the Value Framework (24 modules): a stale or renamed producer *(unverified; refresh references)*. The module sits above 20 Core modules: a change in any of them can break the JSON contract (no `_API` layer between). The referenced `CVP_VF_AIPillar_CS` from `CVP_REST_CS` is unused (MAJOR hygiene).

Possible related legacy: the app **CustomerStoriesJSON** (end-user Reactive, a JSON browser) consumes `https://gcsi-dev.outsystemsenterprise.com/CVP_CustomerStory_REST/rest/CustomerStoriesREST/CustomerStoriesGetActiveList` with **no authentication**: an earlier version of this API on a different module (`CVP_CustomerStory_REST`, not in the apps assigned to this analysis, *unverified*).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | `API_Key.Key` stored in clear text, mixed with personal contact data; entity Public and readable by every referencing module | Credential and personal-data exposure (section 6) | Store a hash (show the key once at creation), restrict the entity, and keep contact data in a separate entity |
| MAJOR | CORS `Allow` and documentation page shown on an API that returns customer content | Any web page can call it with a stolen key from a browser; docs reveal the contract | CrossSiteRequests = Deny unless needed, hide documentation in Prod |
| MAJOR | Unbounded full-dump GETs with N+1 queries (9 to 13 queries per row), `max 65536`, no pagination, no filter by modified date | Response time and database load grow with content; timeout risk for callers | Paginated or delta endpoints (`modifiedSince`), bulk queries joined by parent id, cache the serialised result (refresh on publish) |
| MAJOR | Customer account names returned for Anonymized statuses; quotes and resources of customer stories in one feed | Possible breach of anonymity/contract with customers | Review status rules with the content owner; blank the account fields when `Anonymized*`; add per-key scope |
| MAJOR | No versioning (`/v1/`), no stable typed schema (JSON string inside JSON), 28 structures in an API module | Breaking changes hit the external caller; Swagger useless | Version the API, return typed structures (`List of BusinessUseCaseSTRUCT`) |
| MAJOR | Payload building logic and 20 Core references inside the API module (no `_API` over `_CS`/`_BL`) | Standard says exposed APIs call `_CS/_BL` logic and contain none themselves | Move builders to `CVP_ConnectedInsights_BL`; the REST module only maps and authenticates |
| MINOR | `ValidateAPIKey` is a service action used inside the same app; `InvalidAPIKey` declared twice (REST_BL and ExternalInterface) | Extra round trip, duplicate | Server action, one exception |
| MINOR | Landmine URL built before the id is set (wrong links); stale reference `CVP_VF_Vertical_CS`; unused reference `CVP_VF_AIPillar_CS` in `CVP_REST_CS`; `API_ContactNotFound` never raised | Defects and hygiene | Fix assignment order, refresh references |
| MINOR | No rate limit, no logging of API calls and failed keys | No audit of external access | Log key id, endpoint and count in a table; rate limit at the gateway |
| MINOR | Site properties `URL_Server` / `URL_ConnectedInsights` have no defaults and no descriptions | Broken links when unset | Defaults per environment, describe |
| INFO | The platform returns exceptions from `OnAuthentication` with a stack-style message | May leak internals | Return 401 with a short message |

## 9. Open questions
1. Who calls this API (which system, which schedule) and does it handle the double-encoded JSON?
2. How many keys exist, who issues them, and who rotates them?
3. Are `Anonymized` customer stories really stripped of the account name before export?
4. What is the status of `CVP_CustomerStory_REST` and the app `CustomerStoriesJSON` (legacy, unauthenticated)?
5. Does the consumer need all rows each time, or can it use a modified-since parameter?
6. Site property values of `URL_Server` and `URL_ConnectedInsights` per environment (data, not read).

## 10. Update from feature AIPI-5 (Calculators API), 2026-12-17 (Dev, published model)
Source: `oml studio pull --version published` and the QA runs of AIPI-5 (`projects/ai-platform-integration/features/AIPI-5-calculators-api/`). The sections above describe the state of 2026-12-07 and are **not** all re-read; only the facts below were verified.
- **New module `CVP_CalculatorCatalog_BL`** (Service module, in this app since BL v1, 2026-12-17; published v5 at the end of S4). One public server action `GetCalculatorCatalog() -> CalculatorCatalog: CalculatorCatalogSTRUCT` (folder `CalculatorCatalogAPIs`, **Cache in Minutes = 5**), a private function `BuildTransformationSortKey`, six public `*STRUCT` structures (JSON names camelCase), user exception `CatalogUnavailable`, site property `CalculatorCatalog_MaxRecords` (Integer, 10000). Read only, five aggregates (calculators, capabilities, KPIs, transformations, benchmarks), assembly in memory with `ListDuplicate` per calculator. Weak references (entities only) to `CVP_VF_Calculator_CS`, `CVP_VF_Capability_CS`, `CVP_VF_BusinessPerformance_CS`, `CVP_VF_Transformation_CS`, `CVP_VF_Relationships_CS`, `CVP_System_CS`, `CVP_Benchmark_CS` plus FK-type references added by the platform (`CVP_VF_Channel_CS`, `CVP_VF_Journey_CS`, `CVP_VF_Measure_CS`, `CVP_VF_IndustryTaxonomy_CS`, `CVP_VF_ValueDimension_CS`). Consumed only by `CVP_ExternalInterface` (strong reference). No cycle found (producers do not reference CVP Core REST).
- **New REST service `Calculators`** in `CVP_ExternalInterface`: `GET /rest/Calculators/v1/calculators` (method `CalculatorsGetList`), **no authentication** (decision BR4 / ADR-01: data not confidential, accepted by Paulo), SSL, Internal Access No, Show Documentation Yes, Send Default Values Yes, typed output (`CalculatorCatalogSTRUCT`, not Text), `OnResponse` rewrites `"key":""` to `"key":null`, kill switch site property `Calculators_IsEnabled` (Boolean, default True, checked before the cached BL call), local user exception `CalculatorCatalogUnavailable` and an AllExceptions handler (generic 500 body). Authentication is **per REST API**: `ConnectedInsights` keeps its API-key `OnAuthentication`; `Calculators` has none. Consumer guide: `projects/ai-platform-integration/docs/calculators-api-v1.md`.
- **CORS (DEF-01, accepted):** the model sets Restrict ("Deny") on `Calculators`, but the environment answers `Access-Control-Allow-Origin: *` to requests with an `Origin` header, the same as `ConnectedInsights` (Allow). The model value has no runtime effect that was observed; treat CORS as not a mitigation. Cause (environment setting?) *unverified*.
- **`ValueFramework` REST stub deleted** from `CVP_ExternalInterface` in AIPI-5 S1 (it was an empty method `BusinessValueCalculatorsGetActiveList` with a Text output, published by another developer as v121/v122 on 2026-12-15; the owner had not started it; decision by Paulo). The URL now answers 404. The module is at v123 (republished without model change after each BL publish).
- **Publish rule (DEF-02):** `CVP_ExternalInterface` has a strong reference to `CVP_CalculatorCatalog_BL`. After every BL publish the consumer shows "(outdated)" and keeps running the old BL until it is republished (1-Click Publish, no model change). In LifeTime the whole CVP Core REST app is deployed together; check that the plan lists both modules.
- **Measured (QA, 2026-12-17):** 98,242 B per call (16,742 B gzipped); cached call median about 270-285 ms from outside the datacentre (network floor about 215 ms); cache rebuild about 750 ms; first call after a publish about 3 s. See the consumer guide section 7.
- Section 3 "Other REST exposed: none" and the count "3 GET methods" describe `ConnectedInsights` only: the app now exposes two REST services plus the BL.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| REST | API key auth: headers `CVP_AppId` / `CVP_AppKey` in `OnAuthentication`, validated by `ValidateAPIKey` service action against `API_Key` | CVP_ExternalInterface | 1/1 REST services with auth (the Automation SVC services have none) | New (matches baseline section 6 minimum; contradicts the unauthenticated Automation REST) |
| REST naming | One REST service per consumer (`ConnectedInsights`), methods `<Concept>GetActiveList`, output `<Concept>JSON` Text | ConnectedInsights.* | 3/3 | New |
| Structures | Payload structures suffixed `STRUCT`, children `<Parent><Child>STRUCT` | BusinessUseCaseSTRUCT, CustomerStoryQuoteSTRUCT | 28/28 | New |
| Builders | `Get<Concept>IP()` returns the serialised list; `Get<Concept><Child>(ParentId)` per child list | GetBusinessUseCaseIP, GetCustomerStoryQuotes | 3 parents, 24 children | New (meaning of "IP" unverified) |
| Wrappers | `API_Key_CreateOrUpdate/_Delete/_ToggleActive`, exceptions `API_KeyNotFound` | CVP_REST_CS | 1/1 entity | Matches TC-ACT-01, TC-OTHER-02 (folder `API_Key` instead of `<Concept>APIs`, TC-OTHER-01) |
| Module naming | `CVP_REST_<BL|CS>` and `CVP_ExternalInterface` (no layer suffix) | 3 modules | 2/3 | Matches TC-MOD-01 partly |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Connected Insights | CVP app and API that serves use cases, customer stories and competitive landmines to sellers and automation | REST service and URL site property |
| Competitive landmine | Intel item (`IntelLandmine`) with two counter-actions against a competitor | CompetitiveLandmineSTRUCT |
| API Key (AppId + Key) | Credential pair sent in headers `CVP_AppId`, `CVP_AppKey` | OnAuthentication |
| Automation=true | Query flag in the deep links that targets the Connected Insights automation mode (inferred) | URLs built in GetCustomerStoriesIP |
| Anonymized / AnonymizedAIShowcase / ApprovedAIShowcase | Customer story statuses published by the API besides Production | GetCustomerStoriesIP filter |
