# CVP Opportunity Wire

Source: local Dev `.oml` export (`C:\Users\presende\oml-data\dev-modules\CVP Opportunity Wire\OpportunityWire.oml`), read only with `oml` 2.6.0 (`inspect`, `describe`) and the `kb` project map, 2026-12-07, os-architect (Wave 3). 1 module, **Reactive** (End-User). No own entities (no data-model file). Core data: [cvp-core-enhanced-wire.md](cvp-core-enhanced-wire.md). Statements marked *(inferred)* or *(unverified)* were not read directly.

**Function (landscape row):** Opportunity Wire Reactive app: shows, per won Salesforce opportunity (`?OppID=<opportunity number>`), the win announcement, MEDDPICC "why change / why now" and the account team from Salesforce/Snowflake, the approved Enhanced Wire; and lets the opportunity owner fill in the Enhanced Wire (why we won, challenges, use cases, lessons learned, capabilities, key resources) and submit it to the Competitive Intelligence team.

## 1. Purpose
Two journeys, both entered from a link with the opportunity number (sent by the Competitive Intelligence "CI" team, per the screen text):
1. **Read** (`Content`): any employee browses the key insights of a won opportunity.
2. **Contribute** (`WireEnhancing`): the opportunity owner, when the wire is in status *SentToOwner*, documents the win in six tabs and clicks Submit, which moves the wire to *SentToCI* (`EnhancedWireSendToCI`). The status workflow, the entities and the editorial steps are in [CVP Core Enhanced Wire](cvp-core-enhanced-wire.md); the editorial side is in CVP App Competitive Intel *(not this app)*.

## 2. Modules
| Module | Type | Owns | Purpose |
|---|---|---|---|
| OpportunityWire | Reactive (End-User) | 1 structure (`EnhancedWireValidation`), 1 client action (`OpenURLOnOtherTab`); 6 screens; 15 blocks (12 in `EnhancedWireDetailBlocks`, public) | UI of Opportunity Wire |

Settings: default theme `GenesysWeb_TH` (GenesysGlobalWeb_TH); `PopupContent` from `GenesysSpark_TH`; **server request timeout 15 s**; default screen `Welcome`; images folder `Icons` (cog, compass, megaphone, team).

## 3. Screens and flows
| Screen (flow) | Roles | Inputs | What the user does |
|---|---|---|---|
| Welcome (default) | Registered | OppID | Greeting and description. With `OppID` -> Content. "Start here" button to Browse is **invisible** (`visible=False`). |
| Browse | Registered | | Placeholder: title "Browse" and an image, no data. |
| Content | Registered | OppID | Header: opportunity name, account, region, country, operation size. Account team (up to 4 people with role, from `OpportunityTeam`). Left menu: **Win Announcement** (block `Announcement`: subscription term, competition, lead platform, key business objective, factors influencing price, reason for the win, from `CVP_Salesforce_BL.GetOpportunityWinWire`), **Why Change & Why Now** (block `MEDDPICC`: value success story, why Genesys, why now, why change, from `GetOpportunityMEDDPICC`), **Enhanced Wire** (block `EnhancedWire`, read-only; menu item visible only when the wire status is **Approved**). Unknown OppID -> Error. |
| WireEnhancing | Registered | OppID | Only when the wire status is **SentToOwner** (otherwise a "no longer valid" message with the CI mailbox). Intro text, then 7 tabs: Why We Won, Challenges, Use Cases, Lessons Learned, Capabilities (link/unlink Value Framework capabilities, filter by keyword and capability area, paginated), Key Resources (optional), MEDDPICC (read-only reference). Each list tab opens a detail popup to add, edit or delete an item. **Submit** is enabled only when Why, Challenges, Use Cases, Lessons and Capabilities each have at least one item; it calls `EnhancedWireSendToCI`, shows "Thank you" and returns to Content. |
| Error | Registered | | "Wire not ready for viewing" message, ValueCoE mailbox. |
| Mobile | Registered | | Desktop-only message (phone/tablet). |

Blocks: `<Concept>List` / `<Concept>Detail` pairs for Why, Challenge, UseCase, LessonLearned, Resource (list = table with pagination + popup; detail = form with Save / Discard / Delete, mandatory statement), `EnhancedWireCapabilityList`; `Announcement`, `MEDDPICC`, `EnhancedWire` (read view of the approved wire with links opened in a new tab); `VideoPlayer` (not used).

Exception handling: `Common/OnException` per TC-SEC-01, with Login and InvalidPermissions from `GenesysGlobalWeb_TH`.

```mermaid
flowchart LR
  L([Link with OppID from CI e-mail]) --> W[Welcome]
  W -- OppID given --> C[Content]
  C --> A[Win Announcement: Salesforce via CVP_Salesforce_BL]
  C --> M[Why Change & Why Now: MEDDPICC]
  C -- status Approved --> E[Enhanced Wire read view]
  L2([Link for the owner]) --> WE[WireEnhancing]
  WE -- status SentToOwner --> T[Tabs: Why / Challenges / Use cases / Lessons / Capabilities / Resources]
  T -- add, edit, delete --> CS[CVP_EnhancedWire_CS wrappers]
  T -- link capability --> BL[EnhancedWireAttachCapability / DetachFromCapability]
  T -- Submit, all required tabs filled --> CI[EnhancedWireSendToCI -> status SentToCI]
  CI --> C
  C -. unknown OppID .-> ER[Error]
```

## 4. Business concepts
| Concept | Meaning (as modelled) | Where |
|---|---|---|
| Opportunity wire | Insights page of a won opportunity, addressed by the Salesforce opportunity **number** (`Opportunity.NumberId`) | Content |
| Win announcement | Win details from Salesforce (via Snowflake functions, TC-ACT-11) | Announcement |
| MEDDPICC | Sales qualification notes of the opportunity plan | MEDDPICC block |
| Enhanced wire | Owner's write-up, see [cvp-core-enhanced-wire.md](cvp-core-enhanced-wire.md) | WireEnhancing |
| CI team | Competitive Intelligence team (screen texts, `competitive@` mailbox) | Welcome, WireEnhancing |

## 5. Business rules found in logic
1. The Enhanced Wire read view is offered only when `EnhancedWireStatusId = Approved`.
2. Editing is offered only when the status is `SentToOwner` (UI check only).
3. Submit requires at least one Why, Challenge, Use Case, Lesson Learned and Capability (Resources optional); each list notifies the screen through `Notify<X>Status` events.
4. A child statement needs a non-blank text (form validation `Trim(...) = ""`).
5. Capabilities list shows active capabilities, linked ones first.
6. Desktop only.

## 6. Integrations, site properties, roles
- **Roles:** only `Registered`. No owner or role check anywhere (UI or server).
- **Site properties:** only `TenantId`, `TenantName`.
- **External systems:** Salesforce data **through Snowflake** via `CVP_Salesforce_BL` (`GetOpportunityWinWire`, `GetOpportunityMEDDPICC`; `GetOpportunityDetailsByOpportunityNumber`, `GetOpportunityAccount`, `GetOpportunityPeople` are referenced only by dead screen actions). Local Salesforce mirror (`Opportunity`, `Account`, `OpportunityTeam`, `Person`) from `CVP_Salesforce_CS`. No Eloqua, no LLM, no e-mail sent by this app (the CI team e-mails the owner *(inferred from text)*).
- **REST/SOAP / Advanced SQL / timers:** none. `UltimatePDF` referenced (`OnApplicationReady_UltimatePDF`) with no PDF screen *(unverified use)*.

## 7. Producers consumed and data created
| Producer (app) | Elements used | Use |
|---|---|---|
| CVP_EnhancedWire_CS ([Enhanced Wire](cvp-core-enhanced-wire.md)) | 18: entities EnhancedWire, Why, Challenge, UseCase, LessonLearned, Resource, Capability, Status; `_CreateOrUpdate` and `_Delete` for the 5 child entities | Read and **write** wire content |
| CVP_EnhancedWire_BL | EnhancedWireAttachCapability, EnhancedWireDetachFromCapability, EnhancedWireSendToCI | Capability links, submit |
| CVP_Salesforce_BL / _CS ([Salesforce](cvp-core-salesforce.md)) | 5 actions (2 live), Opportunity, Account, OpportunityTeam, OpportunityTeamRole, Person, PersonType, Response_* structures | Opportunity header, team, announcement, MEDDPICC |
| CVP_VF_Capability_CS, CVP_VF_Relationships_CS ([Value Framework](cvp-core-value-framework.md)) | Capability, CapabilityArea, CapabilityAreaCapability | Capability picker |
| CVP_System_CS ([System](cvp-core-system.md)) | Country, Region, OperationSize, SalesforceIndustry/Vertical, ActiveFilterOptions | Header labels, filters |
| GenesysGlobalWeb_TH/_LIB, GenesysSpark_TH, OutSystemsUI, UltimatePDF, Users | Layouts, Login/InvalidPermissions, Tabs, Pagination | Platform / theme |

Consumers: none found (map; `CVP_CompetitiveIntel` does not reference this module although its 12 blocks are public).

**Data created through Core wrappers:** EnhancedWireWhy, EnhancedWireChallenge, EnhancedWireUseCase, EnhancedWireLessonLearned, EnhancedWireResource (create, update, hard delete), EnhancedWireCapability (attach / detach), EnhancedWire status -> SentToCI plus an EnhancedWireActivity row (inside `EnhancedWireSendToCI`).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Any Registered user can open `WireEnhancing?OppID=<n>` of any opportunity, add/edit/delete its content and submit it to CI; the `SentToOwner` status check is client-side only and the Core wrappers do not check the owner | §6 missing server-side authorisation / IDOR | Check on the server that the current user is the opportunity owner (or an editor role) and that the status is SentToOwner, in an Enhanced Wire façade |
| MAJOR | `Content` shows Salesforce win details, MEDDPICC notes and the account team of any opportunity to every Registered user | §6 data exposure; may be intended for all employees | Confirm audience; if restricted, add a role |
| MAJOR | Server calls from block `OnInitialize` (`Announcement`, `MEDDPICC` call Snowflake-backed `CVP_Salesforce_BL`) with a **15 s** server request timeout | §4 blocks rendering; Snowflake latency can exceed 15 s | Data actions (fetch at start) and a realistic timeout |
| MINOR | List tabs in WireEnhancing do not filter `Is_Active`, while the read view does; deletes are hard deletes | Inconsistent semantics with the Core soft delete | Align on one policy |
| MINOR | 12 public blocks in an End-User module, no consumer | §1: shareable UI belongs in a `_CW` | Make private, or move to `CVP_EnhancedWire_CW` if Competitive Intel should reuse them |
| MINOR | Dead elements: `Content.LoadOpportunityDetails`, `Content.LoadOpportunityPeople` (never called), screen `Browse` (placeholder), hidden "Start here" button, block `VideoPlayer`, empty `WireEnhancing.OnInitialize` | Noise, unused references to 3 Salesforce BL actions | Delete and remove references |
| MINOR | Many inline styles; typos (`EnhancedWireLessonLearnedyId`, `UnlinkOnClick(CapabilityToDettach)`, "spcific", "informaiton") | §4 / naming | Theme classes; rename |
| INFO | MEDDPICC appears both as a Content section and a WireEnhancing tab (same block) | Reuse, fine | |

## 9. Open questions
1. Is Content meant for every employee, or only for sales and CI?
2. Should only the opportunity owner (from `OpportunityTeam` role Owner) be able to use WireEnhancing?
3. Is `Browse` planned (list of wires) or can it be removed?
4. Should the Enhanced Wire blocks be shared with CVP App Competitive Intel (which has its own editors)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Blocks | List/detail block pairs `<Entity>List(EnhancedWireId)` + `<Entity>Detail(EnhancedWireId, <Entity>Id)`; list raises `Notify<X>Status(Has<X>Content)`, detail raises `Done`; list opens the detail in a Popup | OpportunityWire -> EnhancedWireWhyList / EnhancedWireWhyDetail, ...ChallengeList/Detail | 5/5 pairs (+ CapabilityList) | New |
| Block flows | Flow named `<Concept>DetailBlocks` | OpportunityWire -> EnhancedWireDetailBlocks | 1 flow (+ OpportunityWireBlocks) | Matches inconsistency "Block folder naming" (`<Area>DetailBlocks`) |
| UI template | `IsPhone() or IsTablet()` -> `Mobile`, `LayoutGlobalWebGrey`, `Error` screen, copyright footer | Welcome, Content | 3/3 apps | New |
| Event handlers | `<Action>OnClick`, `<Aggregate>OnAfterFetch`, `On<Event>` | SaveOnClick, GetWhysForEnhancedWireOnAfterFetch, OnPaginationNavigate | ~25/25 | Matches baseline |
| Exception handler | `Common/OnException` with theme Login / InvalidPermissions | OnException | 3/3 apps | Matches TC-SEC-01 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Opportunity Wire | App that publishes the insights of a won opportunity | app and screen texts |
| Win announcement | Salesforce win summary of an opportunity | Announcement block |
| MEDDPICC | Sales qualification method; here the Why Change / Why Now / Why Genesys / value success story notes | MEDDPICC block |
| CI team | Competitive Intelligence team that requests and reviews enhanced wires | WireEnhancing texts |
| OppID | Salesforce opportunity number passed in the URL | screen inputs |
