# CVP App Lead Generation

Status: **draft v0** (Wave 3). Author: os-architect. Date: 2026-12-07.
Source: local `.oml` snapshot of Dev (`dev-modules/CVP App Lead Generation/CVP_LeadGeneration.oml`, last modified 2026-09-16), read only with `oml` (inspect / describe / query / check / architecture). Nothing edited or published.
Core: [cvp-core-lead.md](cvp-core-lead.md) and [../01-data-model/CVP_LeadManagement_CS.md](../01-data-model/CVP_LeadManagement_CS.md) (not repeated here). This module owns no entities (2 structures only).
Legend: facts unless marked *(inferred)* or *(unverified)*.

**Function (landscape row):** Internal back office of the lead-gen calculators: create and configure campaigns (Eloqua form settings, asset URLs, brief), browse captured leads and sessions, and see per-campaign charts (leads per month, per domain, sessions per status / source / step).

## 1. Purpose
The public lead-gen calculators (BeyondCX, Cloud CX TCO, Value of AI ...) capture prospects through `CVP_LeadCapture_*` into `CVP_LeadManagement_CS`. This app is the **internal** side: marketing / VCoE users set up a **Campaign** (the Eloqua `PostURL`, form name, site id, campaign id, auto-responder, downloadable-asset and lead-viewer URLs, brief, synchronous download flag), switch it on/off, and inspect what came in: **leads** (LeadContact), **sessions** (LeadSession, with status, step progression, UTM source and the calculator data). It does not post to Eloqua itself.

## 2. Modules
| Module | Type / layer | Holds | Purpose |
|---|---|---|---|
| CVP_LeadGeneration | Reactive, End-User; theme `GenesysSpark_TH`, menu `MainMenu.LeadGeneration`; default screen `Landing` | 6 screens, 9 blocks (all private), 0 server actions, structures `LeadDataField` (public, FieldName/FieldValue) and `SessionProgression` (Step, Name, Count, ProgressionCount) | Whole app. Flows `ApplicationFlow` (screens), `ApplicationBlocks`, `Common` (OnException) |

No module references `CVP_LeadGeneration`.

## 3. Screens and what the user does
All screens role **`Registered`** only. Lists paginate with `MaxRecords = 10`.

| Screen | What the user does | Data / actions |
|---|---|---|
| Landing (default) | Empty page (breadcrumb "Lead Generation") | none. Navigation to Campaigns / LeadsBrowser comes from the theme menu *(unverified)* |
| Campaigns | List campaigns (keyword, active filter, sort, paging); New Campaign; activate / deactivate; shortcuts to dashboard, leads, sessions | Aggregate `Campaign` + creator `User`; `CVP_LeadManagement_CS.Campaign_ToggleActive`; popup `CampaignConfiguration` |
| CampaignDashboard (`LeadCampaignId`) | Charts of one campaign; open configuration popup | Blocks `CampaignLeadsPerMonth`, `CampaignSessionsPerSatus`, `CampaignSessionsProgression`, `CampaignLeadsPerDomain`, `CampaignSessionsPerSource` (OutSystems Charts `ColumnChart_v1`) |
| CampaignLeads (`LeadCampaignId`) | Leads of a campaign: keyword on first/last name, company, email; date range; open lead detail; `mailto:` link | Aggregate `LeadContact`; popup `CampaignLeadInformation` |
| CampaignSessions (`LeadCampaignId`) | Sessions of a campaign (date range, status, key), lead detail, UTM source popup, copy to clipboard | Aggregate `LeadSession` + `Campaign` + `LeadContact` + `LeadActivityStatus`; popups `CampaignLeadInformation`, `CampaignSessionSource` |
| LeadsBrowser | All leads of all campaigns (keyword, dates, campaign filter) | Aggregate `LeadContact` + `Campaign` + `LeadSession` |

| Block | What it shows / does |
|---|---|
| CampaignConfiguration (`CampaignId`, event `OnDoneWithDetail`) | Create / edit a campaign: Name, Active, Synchronous Download; tabs General (description, downloadable asset URL, lead viewer URL), **Eloqua Integration** (Post URL, Form Name, Site Id, Campaign Id, Auto Responder: all mandatory), Campaign Brief, Instructional Video (**empty tab**). Save -> `CVP_LeadManagement_CS.Campaign_CreateOrUpdate(LeadCampaign = <aggregate record>)` |
| CampaignLeadInformation (`LeadContactId`) | Full lead record (country, state, industry, job level, creator/updater users, campaign, session); open / copy the asset download link `DownloadableAssetURL + "?Key=" + LeadSession.Key`; session data popup |
| CampaignSessionData / CampaignSessionSource (`LeadSessionId`) | `LeadData` rows of a session (all, or Label = "UTM"); client-side parser `AdjustLeadKeyDetails` splits the JSON-like `Data` text into `LeadDataField` rows by removing `{ } "` and splitting on `,` and `:` (breaks on values containing commas or colons) |
| CampaignLeadsPerMonth / PerDomain, CampaignSessionsPerSatus / PerSource / Progression | Group-by aggregates (count per month, per e-mail domain of Completed sessions, per status, per UTM source, per step of InProgress sessions) |

### Main journey
```mermaid
flowchart LR
    Menu[GenesysSpark menu: Lead Generation] --> Landing
    Landing --> Campaigns
    Landing --> LeadsBrowser
    Campaigns -->|new / edit| Config[CampaignConfiguration popup]
    Config -->|save| CS[(CVP_LeadManagement_CS.Campaign_CreateOrUpdate)]
    Campaigns -->|activate / deactivate| Toggle[(Campaign_ToggleActive)]
    Campaigns --> CampaignDashboard
    Campaigns --> CampaignLeads
    Campaigns --> CampaignSessions
    CampaignLeads --> LeadInfo[CampaignLeadInformation popup]
    CampaignSessions --> LeadInfo
    CampaignSessions --> Source[CampaignSessionSource popup]
    LeadsBrowser --> LeadInfo
    LeadInfo -->|asset link with session Key| Asset[(Downloadable asset / lead viewer)]
```

## 4. Roles and authorisation
- Only `Anonymous` / `Registered`; every screen `Registered`; no application role, no `Check<Role>`, no client-side access check.
- Any authenticated platform user can read **all prospects' personal data** (name, e-mail, phone, company, country, job) of every campaign, copy their personal asset links (session `Key`), and change the Eloqua target of any campaign (`PostURL`), redirecting future leads to another endpoint.
- Exception handler `Common/OnException`: unified login redirect, else `/CVP/Login`; logged-in security errors -> `/CVP/InvalidPermissions` (CVP portal, see [cvp-portal.md](cvp-portal.md)).

## 5. Integrations and dependencies
Site properties: only `TenantId` / `TenantName`. Theme `GenesysSpark_TH`. No REST/SOAP consumed or exposed, no server actions. External systems: **Eloqua** only as configuration data (the posting happens in `CVP_LeadCapture_BL`, see [cvp-core-lead.md](cvp-core-lead.md) and [cvp-connector-eloqua.md](cvp-connector-eloqua.md)).

| Producer | Strong / weak | Used |
|---|---|---|
| CVP_LeadManagement_CS | strong | Campaign, LeadContact, LeadData, LeadSession, LeadSessionSource, InterestLevel, LeadActivityStatus; `Campaign_CreateOrUpdate`, `Campaign_ToggleActive` |
| CVP_System_CS | weak | Country, State, IndustryForLeadgen, JobFunction, JobLevel, OperationSize, Region, ActiveFilterOptions |
| (System) | strong | User (creator / updater names), ListAppend / ListClear |
| OutSystemsCharts, OutSystemsUI, GenesysSpark_TH, Spark_Lib, CopyStringtoClipboard_Lib, Users | strong / weak | charts, UI patterns, clipboard, unified login |

### Data created through Core wrappers
Only **Campaign** (create / update / toggle active). Leads, sessions and data are read-only here.

## 6. Deviations from os-standards
| Sev | Element | Finding | Fix |
|---|---|---|---|
| BLOCKER | All screens | Prospect PII (GDPR data with consent flag) readable by every `Registered` user; no role, no server-side check (§6) | Role `LeadGenManager` (and a viewer role), set on all screens; server-side filtering in a `_BL` data action if needed |
| BLOCKER | CampaignConfiguration | Any registered user can change the Eloqua `PostURL` / form of a live campaign (lead data redirected); wrapper has no role check (§6) | Role on the screen and check in `Campaign_CreateOrUpdate`; validate PostURL against an allowed Eloqua host (site property) |
| MAJOR | CampaignConfiguration.OnSaveClick | Sends the whole aggregate record to `Campaign_CreateOrUpdate` (client controls `CreatedBy`, `Id` etc.: mass assignment / IDOR) (§6) | Pass only editable fields; wrapper sets audit fields (TC-ACT-04) |
| MAJOR | CampaignLeadInformation | Asset link with the session `Key` copied/opened by internal users: the key is the only protection of the prospect report *(inferred)* (§6) | Treat the Key as a secret; audit access |
| MINOR | CampaignSessionData / Source | Hand-made JSON parser on the client; breaks on `,` or `:` inside values | `JSONDeserialize` into `LeadDataField` list |
| MINOR | CampaignConfiguration | Instructional Video tab empty although `Campaign.InstructionalVideoURL` exists | Add the field or remove the tab |
| MINOR | Block name `CampaignSessionsPerSatus` | Typo | Rename |
| MINOR | Landing | Empty default screen | Make Campaigns the default |
| MINOR | All | No descriptions; inline `CustomStyle`; OnException duplicated from CVP (oml check: duplicated-flow) | Describe; reuse theme handler (TC-SEC-01) |

## 7. Open questions
1. Who must see lead PII (marketing ops only?) and is there a retention / GDPR rule for LeadContact?
2. Is the theme menu the only entry to Campaigns / LeadsBrowser (Landing is empty)?
3. Should the Eloqua PostURL be per environment (site property) instead of per campaign record?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches / Contradicts |
|---|---|---|---|---|
| List pattern | `FilterKeyword` / `FilterStartDate` / `FilterEndDate`, `StartIndex`, `MaxRecords` default 10, `TableSort`; `OnFilter`, `OnClearFilters`, `OnPaginationNavigate`, `OnSort` | Campaigns, CampaignLeads, CampaignSessions, LeadsBrowser | 4/4 lists; MaxRecords = 10 in 5/5 | New (same as CVP_CustomerAdvocacy) |
| Popups | `Is<X>PopupOn` boolean + `<X>ToShow` id local, popup hosts a detail block with `OnDoneWithDetail` | IsDetailPopupOn/CampaignIdToShow, IsContactDataPopupOn/ContactDetailsToShow | 4/4 popups | New (close to TC-UI-03 `Is<X>Popup`) |
| Flows | `ApplicationFlow`, `ApplicationBlocks`, `Common` | CVP_LeadGeneration | 1 module | Contradicts TC-UI-01 (`<Concept>Blocks<Category>`) |
| Exception handler | Redirect to `/CVP/InvalidPermissions` / `/CVP/Login` | Common/OnException | 3/3 in this batch | Variant of TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Campaign | Lead-gen offer configured with Eloqua form settings and asset URLs | CampaignConfiguration |
| Lead session | One prospect visit of a calculator, with key, status and step | CampaignSessions |
| Synchronous download | Campaign flag: the asset is downloaded at once instead of sent later *(inferred)* | Campaign.SynchronousDownload |
| Session progression | Number of in-progress sessions per calculator step | CampaignSessionsProgression |
