# CVP App Value Propositions

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App Value Propositions` (1 module, `CVP_ValuePropositions`, header version 11.55.87.65162, file timestamp 2026-09-16 12:32 UTC), read only with `oml` 2.6.0 (`inspect`, `describe`), 2026-12-07, os-architect (Wave 3, full depth). Loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly.
Related: [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (session engine, session statuses, save/clone rules), [cvp-core-salesforce.md](cvp-core-salesforce.md) (account / opportunity mirror), [cvp-core-benefit-analysis.md](cvp-core-benefit-analysis.md). The module owns no entity (no data-model file).

**Function (landscape row):** Seller-facing hub for the Value Proposition sessions of the CVP calculator apps: lists every exercise session (with who, type, status, Salesforce account and opportunity), opens the originating app or the finished report, clones, deletes or inspects the stored session data, and has an Opportunity Hub that shows the sessions of one Salesforce opportunity when called from outside (automation flag plus account / opportunity ids).

## 1. Purpose
A **Value Proposition** here is an `ExerciseSession`: one run of a calculator or analysis app (Value Proposition of Use Case, Value of BeyondCX, AI value calculator, TCO apps, ...). The app does not calculate anything; it is the **index** over `CVP_ValueProposition_CS` with three tools: browse and filter sessions, open a session in its own app (`ExerciseType.AppURL + "Key=" + session key`), and download or copy the report link (`ExerciseType.AssetURL + "Key=" ...`, enabled only for status *Completed*). Menu entry `MainMenu.ValuePropositions` (order 40). Of its five SubMenu items **only `OpportunityHub` is active**; Dashboard, Create New, Browse and Customer Hub are inactive (`Is_Active = False`), so the other screens are reached only by direct URL or navigation.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_ValuePropositions | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` | 5 screens, 5 blocks (1 public), no server action, no structure of its own, no entity, no static entity, no REST, no timer, no Advanced SQL, no site property (system only), 4 UI flows (`ValueProposition`, `ValuePropositionBlocksCore`, `ValuePropositionBlocksDetails`, `ValuePropositionCommon` with global `OnException`) |
Server request timeout 180 s.

## 3. Screens and who may open them
All screens: role **Registered** only.
| Screen | Inputs | What the user does |
|---|---|---|
| `Browse` | none | Block `ExerciseSessions`: all sessions of **all users**, newest first. Columns Id, Key/Name, Status, Type, Created, actions. Filters: keyword (creator name, session name, account name, opportunity name, opportunity 18-digit id, key), status, type. Actions per row: **Open the Analysis** (opens the app in a new tab), **Download the Report** and **Copy Report URL to Clipboard** (both only when *Completed*), click the name for **session detail** popup. Pagination with `Max Records` / `StartIndex`, dynamic sort (default `CreatedOn DESC`). |
| `OpportunityHub` | `Automation` (Boolean, default False), `AccountId`, `AccountName`, `OpportunityId`, `OpportunityName` (Text) | Shows the opportunity (block `OpportunityDetails`: names and links **View Account** / **View Opportunity** in Salesforce Lightning) and a table "Existing Value Propositions" for that opportunity: name, type, status, updated by, updated on, actions (open app, download report, copy report URL). Filters keyword, status, start and end date; detail popup. A **New Value Proposition** button exists but is `visible = False`. `OnInitialize` accepts the call only when `Automation = True` and both ids have 18 characters and both names are non-empty; otherwise it shows "Data necessary for automation not received. Cancelling automation!" and navigates to `Browse`. Without `Automation` it navigates to `Browse`. |
| `CreateNew` | none | Placeholder "Create a New Value Proposition" (title only). The wizard exists as block `CreateNewValueProposition` and is used inside the hub popup (button hidden). |
| `CustomerHub` | none | Placeholder "Customer Hub" (title only). |
| `Dashboard` | none | Placeholder "Dashboard" (title only). |

### 3.1 Session detail popup (`ExerciseSessionDetail`, opened from both lists)
Shows session name (or "Unnamed"), key, id, Salesforce account and opportunity (`ProfileSalesforce` -> `Account`, `Opportunity`), created by / on, updated by / on, status, and the **session data** (`ExerciseSessionData`): the stored `ExerciseData` rows of the session; the user picks a label (for example `Session Control`, `BenefitId`) and the block shows the JSON as a list of key / value fields (a hand-written parser that removes braces and quotes and splits on `,` and `:`, so nested JSON or values that contain commas are shown wrongly *(inferred from the logic)*). Buttons: **Clone** (calls `CVP_ValueProposition_BL.ValuePropositionCloneSession` with an empty new name; `isStandalone` = the session has no Salesforce account and no opportunity) and **Delete session** (calls `ValuePropositionDeleteSession`, no confirmation, then closes). **Copy report URL** inside the detail copies an empty string (`CopyStringToClipboard(Text = "")`) while saying that the URL was copied.

### 3.2 Create wizard (`CreateNewValueProposition`, used in `OpportunityHub` popup)
Four wizard steps: 1 Account (searchable dropdown of up to 50 `CVP_Salesforce_CS.Account` rows, id resolved with `CVP_Salesforce_BL.GetOrCreateAccountIdByEighteenDigitId`), 2 Opportunity (dropdown of up to 10 opportunities of the account, `GetOpportunityIdByEighteenDigitId`), 3 Type (gallery of active `ExerciseType` cards with name and description cut at 256 characters, max 50), 4 Name. **Create** is enabled when account, opportunity and type are chosen and only raises event `CreateEvent`; the host closes the popup and **no session is created** (no server call in the block). The feature is unfinished and hidden.

## 4. Journeys
```mermaid
flowchart TD
  SF[Salesforce opportunity page or automation link] -->|URL with Automation=True, account and opportunity ids and names| OH[OpportunityHub]
  OH -->|missing or invalid data| BR[Browse]
  OH --> L1[List of sessions of this opportunity]
  BR --> L2[List of all sessions: filters, sort, pages]
  L1 --> D[Session detail popup]
  L2 --> D
  L1 -->|Open the Analysis| APP[Calculator app of the ExerciseType in a new tab: AppURL + Key]
  L2 -->|Open the Analysis| APP
  L1 -->|Download / copy report| REP[AssetURL + Key: PDF producer of the app]
  L2 -->|Download / copy report| REP
  D -->|Show data| DATA[ExerciseData labels and fields]
  D -->|Clone| CL[ValuePropositionCloneSession: new session and new benefit analysis]
  D -->|Delete| DEL[ValuePropositionDeleteSession]
  OH -.->|New Value Proposition: hidden, not implemented| W[CreateNewValueProposition wizard]
```

## 5. Data read and written
| Entity (producer) | Use |
|---|---|
| `ExerciseSession`, `ExerciseType`, `ExerciseStatus`, `ExerciseActivityStatus`, `ExerciseData`, `ProfileSalesforce` (CVP_ValueProposition_CS) | read in aggregates of both lists, the detail and the data viewer |
| `Account`, `Opportunity`, `Person`, `Partner`, `Competitor`, `PersonType` (CVP_Salesforce_CS) | joined for display / filters; `Account`, `Opportunity` in the wizard |
| `Country`, `Region`, `OperationSize`, `SalesforceIndustry`, `SalesforceVertical` (CVP_System_CS) | referenced; `Country` joined for the account |
| `User` (system) | creator / updater names, filter by name |
Writes happen only through two server actions of `CVP_ValueProposition_BL`: `ValuePropositionCloneSession` and `ValuePropositionDeleteSession`, and through `CVP_Salesforce_BL` lookups that **get or create** a local `Account` row (`GetOrCreateAccountIdByEighteenDigitId`; see [cvp-core-salesforce.md](cvp-core-salesforce.md)). Service action `CVP_System_CS.GetHostName` is used to build absolute report links. Client action `CopyStringtoClipboard_Lib.CopyStringToClipboard`.

## 6. Integrations and external systems
| System | How |
|---|---|
| Salesforce | read-only mirror (`CVP_Salesforce_CS`) plus **hard-coded** Lightning links `https://genesys.lightning.force.com/lightning/r/Opportunity/<id>/view` and `.../Account/<id>/view` built in `OpportunityDetails.OnInitialize` |
| Other CVP apps | URLs stored in `ExerciseType.AppURL` and `AssetURL` |
| Snowflake, Eloqua, LLM | none |
| REST / SOAP / e-mail / timers | none |

## 7. Roles and authorisation
No module role. Any Registered user: (a) sees the sessions of **every** user in `Browse` (the aggregate has no creator filter), (b) opens, clones or **deletes any session by clicking**, (c) sees the session data JSON of any session (it may hold customer inputs). Menu visibility: `OpportunityHub` for Employee, Management and BusinessOwner, not Partner.

## 8. Producer / consumer table
| Producer | Consumers |
|---|---|
| CVP Core Value Proposition (`_CS`, `_BL`) | `CVP_ValuePropositions` |
| CVP Core Salesforce (`_CS`, `_BL`) | `CVP_ValuePropositions` |
| CVP Core System (`_CS`) | `CVP_ValuePropositions` |
| `CVP_ValuePropositions` | nobody in the map; reached from Salesforce / the menu through URLs *(inferred; the caller of `OpportunityHub` with `Automation = True` is not in the export)* |

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | **No ownership or role check on delete / clone / view**: `ValuePropositionDeleteSession(SessionId)` and `CloneSession` are called with the Id of the clicked row; `Browse` lists every user's sessions | §6 IDOR and missing server-side authorisation; one click removes a colleague's analysis and its data | Filter `Browse` by owner unless the user is a manager; check ownership in a `_CS` facade; add a confirmation and soft delete |
| BLOCKER | Hard-coded Salesforce host `https://genesys.lightning.force.com` | §2 hard-coded URL | Site Property in `CVP_Salesforce_BL` (`SalesforceLightningBaseUrl`) |
| MAJOR | `OpportunityHub` trusts `AccountId`, `AccountName`, `OpportunityId`, `OpportunityName` from the URL and shows them, then lists sessions by `Opportunity.EighteenDigitId = OpportunityId`; the "Automation" boolean is also client-supplied | §6 input trust: anyone can craft a URL; names are not verified against Salesforce | Resolve names server-side from the id; check access to the opportunity |
| MAJOR | Session data viewer returns every `ExerciseData` row (up to 50) to the client and shows raw JSON | §4 data exposure (customer inputs, benefit ids) | Restrict to administrators or show only whitelisted labels |
| MAJOR | `GetSalesforceAccounts` loads at most 50 accounts (no name filter) into the `DropdownSearch`, which filters those 50 on the client *(inferred from the pattern)*; `GetExercicseTypes` max 50 | §4: accounts beyond the first 50 can never be found; no server search | Server-side search aggregate with debounce |
| MAJOR | Unfinished create wizard: **Create** triggers an event but creates nothing | Misleading UI (hidden today) | Implement via `ValuePropositionCreateSession` or remove |
| MAJOR | `GetOrCreateAccountIdByEighteenDigitId` creates local `Account` rows as a side effect of selecting a dropdown item | Writes from a read-like action; duplicates under concurrency *(inferred)* | Separate lookup and create; unique index on EighteenDigitId |
| MINOR | Copy URL in the detail popup copies `""`; clone passes an empty name and offers no feedback of the new key | Bug | Pass `AssetURL + Key`; show the new session |
| MINOR | Report links are `AssetURL + "Key=" + key`; the key is the only secret in the URL (anyone with the link opens the report) | By design of the Core engine | Document; consider expiry |
| MINOR | 4 of 5 screens are placeholders or inactive; typo `GetExercicseTypes`, `ValuePropositonSave` (core); `Dashboard`, `CreateNew`, `CustomerHub` have no content | Dead weight | Remove or implement |
| MINOR | `Max Records` of both lists comes from a screen variable without a visible default; `ExerciseSessions` filters by name or key with `like "%x%"` on four joined tables (no index help) | Performance at volume *(volume unknown)* | Set a default (for example 20), add search indexes |
| MINOR | Global `OnException` shows the raw exception message to the user (`message Error: AllExceptions.ExceptionMessage`) | §6 no internal details | Show a friendly text and log |
| INFO | `OpportunityHub` is the only active menu entry; the dashboards of the other hubs are not built | Product scope | Confirm roadmap |

## 10. Open questions
1. Who calls `OpportunityHub` with `Automation = True` (Salesforce button, automation job, e-mail)? What exactly is passed?
2. Should sellers see other sellers' sessions? Which role is a manager?
3. Is the create wizard still planned?
4. Is deleting a session meant to be possible from this app (the Core delete does not remove profiles and activity; see [cvp-core-value-proposition.md](cvp-core-value-proposition.md) §8)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Hub apps | An end-user "hub" app has `Dashboard`, `Browse`, `CreateNew`, `CustomerHub` screens; many are placeholders | CVP_ValuePropositions, CVP_ValueDesign | 2 apps | New |
| Open / report links | `ExerciseType.AppURL + "Key=" + Key` and `AssetURL + "Key=" + Key` | ExerciseSessions, OpportunityHub, MyAnalyses | 3 blocks | New |
| List blocks | Same filter / sort / pagination local variables and actions as in the other CVP apps | ExerciseSessions | 2/2 | New (see [cvp-app-value-discovery.md](cvp-app-value-discovery.md)) |
| UI flows | `<Concept>Blocks<Category>` and `<Concept>Common` | ValuePropositionBlocksCore, ValuePropositionBlocksDetails | 3/3 | Matches TC-UI-01 |
| Popups | `Toggle<X>Popup` boolean + Done event | ToggleDetailPopup, ToggleCreateNewPopup | 3/3 | Matches TC-UI-03 |
| Global exception | `OnException` in `ValuePropositionCommon` | | 1/1 | Matches TC-SEC-01 |
| Typos | `GetExercicseTypes`, `ValueProposition` flow vs `ValuePropositions` module | | 2 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Value Proposition (UI sense) | One exercise session of any calculator app | `ExerciseSessions` |
| Opportunity Hub | Per-opportunity list of value propositions, opened from outside with ids | screen `OpportunityHub` |
| Asset URL | URL of the printable report / PDF producer of a calculator app | `ExerciseType.AssetURL` |
| Session key | 16-character secret in the URL that identifies a session | `Key=` parameters |
| Automation flag | Boolean URL parameter that marks a call prepared by an outside caller | `OpportunityHub(Automation)` |
