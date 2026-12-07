# CVP Core Lead

Source: Dev (gcsi-dev) `.oml` files read only with `oml`, 2026-12-07, os-architect (Wave 2b). 4 modules: 1 **Service** `_CS`, 1 **Service** `_BL`, 1 **Reactive** `_BL` with client actions, 1 **Reactive** `_CW` library with screens and blocks. Data model: [../01-data-model/CVP_LeadManagement_CS.md](../01-data-model/CVP_LeadManagement_CS.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Lead-generation capture for the public value calculators (BeyondCX, TCO, Value of AI): campaigns, sessions, contact data with consent, UTM tracking and the posting of the lead to Eloqua.

## 1. Purpose
Powers the "lead gen" experiences: a prospect uses a calculator or report (Leadgen BeyondCX, Cloud CX TCO, Value of AI ...), fills a short contact form and receives a downloadable report. Each use is a **LeadSession** of a **Campaign**; the contact (**LeadContact**), the calculator inputs (**LeadData**), UTM source, destination links and activity statuses are stored, and the lead is posted to **Eloqua** (marketing automation) as a form submission built from the campaign settings.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| CVP_LeadManagement_CS | Service (Core) | 15 server entities (Campaign, CampaignAnswer, CampaignDestination, CampaignObjectionHandling, CampaignQuestion, CampaignSource, Destination, DestinationUtilization, InterestLevel, LeadContact, LeadData, LeadSession, LeadSessionSource, Source, SourceUtilization) + static LeadActivityStatus | Data and 18 public wrappers / update actions |
| CVP_LeadManagement_BL | Service (Core) | none | `PostSessionSource` (store UTM data of a session), `Destination_GetURLFromKey` (**Service Action**, key to URL, raises `DestinationNotFound`) |
| CVP_LeadCapture_BL | Reactive (`kind` CrossDevice, client logic) | none | Client actions: CreateSessionForCampaign, PostSessionData, UpdateSessionProgression, UpdateLeadDownloadStatus, UpdateLeadTransferStatus, CloseSession; server actions: IsCampaignActive, IsCampaignDownloadSynchornous, PostLeadToEloqua, PostValueLeadToEloqua |
| CVP_LeadCapture_CW | Reactive (library of UI blocks, but also **screens**) | static BeyondCXLanguages (private: English, French, German, Other, Portuguese, Spanish), TypeOfInput (Currency, Integer, Percentage) | Capture form blocks `BeyondCX`, `Simple`, `SimpleWithExerciseSession`; layout blocks (Layout*, Menu, UserInfo, ApplicationTitle); screens `DefaultScreen` (Registered), `Login`, `InvalidPermissions`; flows `CapturingForms`, `Common`, `Layouts` |

## 3. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Campaign | A lead-gen offer: Eloqua PostURL, Formname, SiteId, CampaignId, AutoResponder, LeadViewerURL, DownloadableAssetURL, InstructionalVideoURL, Brief (8192), `SynchronousDownload`, `Is_Active` | Campaign |
| Lead session | One visit: progress step, 4 activity statuses, `Key`, `PostingURL`, `NumberOfDownloads` | LeadSession |
| Lead contact | The person: name, company, email, phone, industry, country, state, job level/function, operation size, interest level, **consent flag** | LeadContact |
| Lead data | Label/Data pairs (calculator answers, 1024) per session | LeadData, structures `*Data` |
| Source / UTM | Campaign sources (utm_*), session sources and utilization | Source, CampaignSource, LeadSessionSource, SourceUtilization |
| Destination | Named URL (by `Key`) the user is sent to; campaign x destination; utilisation log | Destination, CampaignDestination, DestinationUtilization |
| Question / objection | Campaign questions and answers, objection handling text (sales enablement) | CampaignQuestion, CampaignAnswer, CampaignObjectionHandling |
| Form setup | Per-field `ShouldShowAtFirst` / `IsRequired` for FirstName, LastName, Email, Phone, Company, Industry, Country, State | structure FormSetup |

## 4. Business rules found in logic
- **Eloqua post** (`PostLeadToEloqua`, `PostValueLeadToEloqua`): reads the session joined to campaign, contact, country, state, industry and job function; **builds one GET-style URL** (`PostURL?elqFormName=...&elqSiteID=...&CID=...&firstName=...&lastName=...&emailAddress=...&company=...&country=...&stateProv=...&industry1=...&jobFunction1=...&utm_*=...&reusableField01..04=Tags, DownloadableAssetURL, SessionKey, ReportURL...&webContentAutoResponder...&integration=CVP`) by string concatenation, then calls `ardoHTTP.HTTPPost` (Forge component) with `Content-Type text/html`. Saves the final URL in `LeadSession.PostingURL` through `LeadSession_UpdatePostingURL`. Success = HTTP status `"200"` (compared as text); on failure returns the whole URL (with the person's data) as `ErrorMessage`. `PostValueLeadToEloqua` is the variant for value analyses (adds `ValueAnalysisURL` and `ValueAnalysisKey`, drops country/state). If the session is not found it returns `WasSuccess = False` with no message.
- `IsCampaignActive`: false when the campaign does not exist; `IsCampaignDownloadSynchornous` (typo) reads `SynchronousDownload`.
- Client actions create the session with status `InProgress`, store data, move the progression forward only, update download and transfer statuses, and `CloseSession` sets status `Completed`. No ownership check: any caller who knows a session id can update it.
- `Destination_GetURLFromKey` is a **Service Action** (REST-style, separate transaction), so other apps can resolve a destination key without a strong dependency.
- No timers, no processes, no REST exposed, no Advanced SQL in these modules. Site properties: only `TenantId` and `TenantName` (Eloqua URL/credentials are in `Campaign` data, not settings).

## 5. Roles and authorisation
`CVP_LeadCapture_CW` defines/uses `Registered` and `Anonymous` only (screens Login, InvalidPermissions, DefaultScreen = Registered). Login uses `Users.User_Login` and unified login/logout URLs. **No other role** exists in the four modules and no server-side authorisation in any action; the BeyondCX/TCO apps are anonymous-facing by design *(inferred)*.

## 6. Dependencies (producer / consumer)
| Direction | Module | App | Notes |
|---|---|---|---|
| Producer | CVP_System_CS | CVP Core System | weak: IndustryForLeadgen, State, Country, JobLevel, JobFunction, OperationSize, Region, Vendor, TypeOfPlatform |
| Producer | CVP_Benchmark_CS | CVP Core Benchmark | weak (2) by `CVP_LeadManagement_CS`: **a Core `_CS` referencing another app's `_CS`** (see Benchmark) |
| Producer | ardoHTTP | external (Forge) | strong, 2: the HTTP POST |
| Producer | Users, OutSystemsUI, GenesysGlobalWeb_TH | platform / theme | strong (CW) |
| Consumer | BeyondCX | Leadgen BeyondCX (Reactive) | strong on LeadCapture_BL (6), CW (4), LeadManagement_BL (1), CS (weak 11) |
| Consumer | CloudCXTCO | Leadgen Cloud CX TCO | strong BL (6), CW (3), LM_BL (1) |
| Consumer | ai_value_calculator | Leadgen Value of AI | strong BL (4), CW (3), CS (7) |
| Consumer | CVP_LeadGeneration | CVP App Lead Generation (Reactive) | strong on `LeadManagement_CS` (9): campaign administration |
| Consumer | CXEvolutionTCO, PureBridgeTCO, TCOBenchmarkCostComparison, TCOBenchmarkCostProjection, ValueOfBeyondCX | TCO / value apps | weak CS (3 to 4); ValueOfBeyondCX also weak on CW |
**Layering:** `CVP_LeadCapture_CW` is a Core module that contains **screens** (finding `core-ui`, medium) and a `Common` login flow: it behaves as an End-User shell used as a library (blocks exported). `CVP_LeadCapture_BL` (Reactive) carries client actions (UI-logic in a BL).

## 7. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Eloqua integration built inline in the business module: the lead's personal data (name, email, company, country) is concatenated into a URL **without `EncodeUrl`**, stored in `LeadSession.PostingURL` (Text 2048, plaintext) and returned to the client in `ErrorMessage` on failure | §7 (`_IS` isolation, mapped structures), §6 (PII in logs/URLs/client), injection of `&` or `=` from user text changes the form fields | Create `CVP_Eloqua_IS` (an `EloquaConnector` module already exists in the landscape) with a mapped structure, form-encoded POST body, timeout, no PII in URL or in error text; do not store the URL |
| BLOCKER | No server-side authorisation or ownership check: `LeadSession_Update*`, `LeadData_*`, `PostLeadToEloqua(SessionId)` accept any session id (sequential Long ids) from the client; sessions identified by guessable ids | §6 IDOR | Resolve the session by its unguessable `Key` and verify it belongs to the caller's browser session; make the `_CS` actions private behind a facade |
| MAJOR | Personal data (name, email, phone, company) kept in `LeadContact` with only a `GivenConsent` flag: no retention, no deletion/anonymise action | GDPR / data minimisation | Retention timer and anonymise action; encrypt or restrict exposure (`Expose Read Only = Yes` makes the table readable to every referencing app) |
| MAJOR | Campaign settings (PostURL, SiteId, form name) are data, any editor of `Campaign` can redirect lead data to any URL (SSRF/exfiltration) | Config in business data without validation | Validate PostURL against an allow-list host (site property) |
| MAJOR | `CVP_LeadCapture_CW` (Core) contains screens and layouts; `CVP_LeadCapture_BL` mixes client actions and server integration | Canvas: Core must not hold UI screens (end-user logic) | Split: `LeadCapture_CW` blocks only; screens to the consuming end-user apps |
| MAJOR | Timeout and retry are not configured on the Eloqua call; HTTP status compared as text; no logging of failures | §7 error handling | Configure timeouts, log failure without PII |
| MINOR | Typos: `IsCampaignDownloadSynchornous`, `Synchornous`, `Formname`; `Is_Active` on Campaign but no soft-delete wrapper | Naming | Rename |
| MINOR | Entities without audit or without any wrapper (`CampaignAnswer`, `DestinationUtilization`, `InterestLevel`, `LeadData` without CreatedBy, `LeadSession` without UpdatedOn) | Inconsistent | Align |
| MINOR | `InterestLevel` is a normal entity (Name only) used like a list: finite business list that should be a static entity | §2 | Static entity |
| INFO | 9 public Layout/Menu blocks in `_CW` and `_LeadManagement_CS` actions without consumer in the input set | Dead surface | Prune |

## 8. Open questions
1. Is `CVP_Eloqua` / `EloquaConnector` meant to replace the inline `ardoHTTP` call?
2. How long are leads retained and who purges `LeadContact`?
3. Are the sessions created by anonymous visitors (what is `GetUserId()` then)?
4. Why does `CVP_LeadManagement_CS` reference `CVP_Benchmark_CS` (2 elements)? Possible part of the Benchmark cycle reported by `oml architecture`.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `CVP_<Concept>_CS/_BL/_CW` plus Reactive capture variants | CVP_LeadCapture_BL, CVP_LeadCapture_CW | 4/4 | Matches Wave 2a |
| Public action descriptions | "API to <verb> <object>" in model descriptions | LeadSession_UpdateStatus | 18/18 public CS actions | New (same as CostAnalysis) |
| Update actions | `<Entity>_Update<Field>(<Entity>Id, value)` reads, sets, saves, raises `<Entity>NotFound` | LeadSession_UpdateProgression | 6/6 | New |
| Audit | CreatedBy/On, UpdatedBy/On, Is_Active on master data; transactional tables (LeadSession, LeadData) partial | Campaign vs LeadData | 8/16 entities | Inconsistency |
| Service Action use | Only one cross-app lookup exposed as Service Action | Destination_GetURLFromKey | 1/1 | New |
| UTM naming | lowercase snake `utm_*` attributes | LeadSessionSource | 2 entities + structure | New (breaks PascalCase baseline) |
| Core with UI | `_CW` Core module carrying screens and layouts | CVP_LeadCapture_CW, CVP_Workforce_CW | 2/2 `_CW` modules of Reactive type here | New (Contradicts canvas guidance, see deviations) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Lead session | One visit to a lead-gen calculator, with status and key | LeadSession |
| Campaign (lead gen) | Marketing offer posted to Eloqua | Campaign |
| Eloqua | Oracle marketing-automation tool receiving the leads | PostURL / elqFormName parameters |
| Destination | Named redirect URL resolved by key | Destination_GetURLFromKey |
| BeyondCX | Lead-gen calculator app (customer-experience value) | consumer app BeyondCX |
