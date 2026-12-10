# CVP App Value Discovery

Source: local Dev `.oml` export in `oml-data/dev-modules/CVP App Value Discovery` (1 module, `CVP_ValueDiscovery`, file header version 11.55.100.65504, file timestamp 2026-12-07 17:01 UTC, which is probably the export time, not a change date), read only with `oml` 2.6.0 (`inspect`, `describe`), 2026-12-07, os-architect (Wave 3, full depth). The module loaded without errors. Statements marked *(inferred)* or *(unverified)* were not read directly. Service Studio was not used.
**Updated 2026-12-10 (os-developer, feature AHA-TBD-ibd-import-survey-takers, slices 1 and 2):** Dev `CVP_ValueDiscovery` v533 (was v528; v533 = slice 2, the template) and `CVP_ValueDiscovery_CS` v196 (was v195). Sections 2, 5.4, 6, 7, 10, 11 changed; read from the published models with `oml studio pull` + `describe`/`inspect`. Slice 2 (template download) is published in v533 (checked by QA 2026-12-10, `05-test-run-slice2.md`; section 5.4 and 11 updated).
Related: [cvp-core-value-discovery.md](cvp-core-value-discovery.md) (data, rules, producers), [cvp-core-collaboration.md](cvp-core-collaboration.md), [cvp-core-value-proposition.md](cvp-core-value-proposition.md) (session engine), [cvp-core-authentication.md](cvp-core-authentication.md) (survey-taker login). Data model of the app (2 static entities only): [../01-data-model/CVP_ValueDiscovery.md](../01-data-model/CVP_ValueDiscovery.md).

**Function (landscape row):** Analyst-facing console of the "Impact by Design" (IBD) value-discovery studies: an analyst creates a study for a customer account, picks question templates, invites customer survey takers by e-mail (single or Excel import), inspects the answers (scores, notes, flags, analyst override) and extracts the data to Excel; the backoffice maintains the discovery framework (framework > scope tier 1-3 > question), templates, role levels and role types. The customer-side survey runs in a different app (IBDSurveyTaker).

## 1. Purpose
`CVP_ValueDiscovery` is the **End-User UI** for the Value Discovery engagement described in [cvp-core-value-discovery.md](cvp-core-value-discovery.md). It owns no business entities: all data is read from `CVP_ValueDiscovery_CS`, `CVP_Collaboration_CS`, `CVP_ValueProposition_CS` and `CVP_VF_IndustryTaxonomy_CS` and written through the `_CS` wrappers and the `CVP_ValueDiscovery_BL` actions. In the shared menu (`GenesysSpark_TH.MainMenu.ValueDiscovery`, order 20) only **"Impact by Design"** (screen `ImpactByDesign`) is active for end users; `Dashboard` and `Browse` are inactive menu items and the screens are empty placeholders.

"Study" (UI) = `ValueDiscovery` (entity) = one IBD engagement for an account. "Survey taker" = a customer employee who answers the survey. The analyst is the Genesys person using this app.

## 2. Module
| Module | Type | Theme | Contents |
|---|---|---|---|
| CVP_ValueDiscovery | Reactive Web (CrossDevice), End-User layer | `GenesysSpark_TH` (menu item `MainMenu.ValueDiscovery`); also references `GenesysGlobalWeb_TH` for the `Redirector` layout | 6 screens, 51 blocks (11 public), 8 server actions (all private; 6 before v529), 7 structures (4 before), 3 static entities (2 before), 3 site properties (`SurveyTakerImportMaxRows` + system `TenantId`, `TenantName`), 8 UI flows, 1 e-mail (`IBDSurveyEmail`) (counts v532, `oml inspect` 2026-12-10) |

Server request timeout 180 s, cookies on, no cache. UI flows: `ValueDiscovery` (screens), `ValueDiscoveryBlocksCore` (lists/views), `ValueDiscoveryBlocksDetail` (forms), `ValueDiscoveryBlocksExtended` (tier trees, templates), `ValueDiscoveryBlocksNavigators`, `ValueDiscoveryCommon` (global `OnException`), `EmailHandling`, `Emails`.

## 3. Screens and who may open them
Every screen has the role **Registered** only (no module-specific role exists); `Redirector` also allows Anonymous. Who sees which menu entry is decided by `GenesysSpark_TH.SubMenu` (flags `ShowToEmployee / Management / BusinessOwner / Partner`), not by roles.

| Screen | Roles | Inputs | What the user does |
|---|---|---|---|
| `ImpactByDesign` | Registered | none | Lists the IBD studies (block `DiscoverySessions`, `IsBackoffice = False`): only studies created or last updated by the current user; filter by keyword and active/inactive; **New Study**, **Open IBD**, **Edit Study**. Menu entry visible to Employee, Management, BusinessOwner **and Partner**. |
| `IBDDashboard` | Registered | `ValueDiscoveryId`, `IsEdit` | One study. Left navigator (sections Configuration and Execution) and a content area. Opens on *Study Configuration* when new or `IsEdit`, otherwise on *Survey Takers*. |
| `Backoffice` | Registered | none | Catalogue maintenance with the navigator section "Backoffice": Framework Organization (default), Discovery Questions, Question Templates, IBD Studies (all studies of all users, `IsBackoffice = True`), Role Levels, Role Types. Menu entry visible only to Management and BusinessOwner, **but the screen itself accepts any Registered user** (see deviations). |
| `Dashboard`, `Browse` | Registered | none | Empty placeholders (title only). Menu items inactive. |
| `Redirector` | Anonymous, Registered | `URL` | Runs `window.location.href = URL` in JavaScript, used from e-mail links (flow `EmailHandling`). |

### 3.1 IBD study navigator (`IBDDashboard`)
Static entity `ValueDiscoveryNavigatorItem` (11 records) grouped by `ValueDiscoverySection` (Configuration order 1, Execution 2, Backoffice 3). The block `IBDNavigator` shows the sections except Backoffice; the `Backoffice` screen shows only the Backoffice section (TC-UI-02 pattern: `ActiveSection` / `ActiveItem` and one named `If` per item).

| Section | Item (order) | Block shown | Purpose |
|---|---|---|---|
| Configuration | Study Configuration (21) | `StudyConfiguration` | Edit the study header and default template |
| Configuration | Business Units (22) | `BusinessUnitList` / `BusinessUnitForm` | Customer business units of this study |
| Configuration | Survey Takers (23) | `SurveyTakersList` / `SurveyTakerForm` / `TemplateSelection` | Invite and manage survey takers |
| Configuration | Survey Notes (24) | `SurveyNotes` | Free-form study notes |
| Execution | Form Inspection (31) | `AggregateView` | Analyse collected answers per scope and question, extract to Excel |
| Backoffice | Framework Organization (11), Discovery Questions (12), Question Templates (13), IBD Studies (14), Role Levels (15), Role Types (16) | see below | Catalogue maintenance |

## 4. Journeys
```mermaid
flowchart TD
  M[Menu: Value Discovery > Impact by Design] --> L[ImpactByDesign: my studies]
  L -->|New Study| C[IBDDashboard > Study Configuration]
  L -->|Open IBD| ST[IBDDashboard > Survey Takers]
  L -->|Edit Study| C
  C -->|Save: CreateOrUpdateValueDiscovery creates the study and its Value Proposition session| ST
  C --> BU[Business Units: add / edit / deactivate]
  ST -->|Add survey taker| F[SurveyTakerForm: name, e-mail, BU, role level, role type, expiry]
  F -->|SurveyTaker_CreateOrUpdate + SurveyTakerSetup| ST
  ST -->|Import Survey Takers: Excel| ST
  ST -->|Add template| T[TemplateSelection: pick and preview a question template]
  ST -->|Send survey| E[SendSurveyEmail: IBDSurveyEmail with survey URL]
  E -.->|customer opens link| X[IBDSurveyTaker app: answers the survey]
  X -.->|DiscoveryAnswer rows| FI
  ST --> N[Survey Notes: study notes]
  C --> FI[Form Inspection: scopes and questions]
  FI -->|click a question| R[SurveyResponses popup: ratings, comments, follow-up, highlight, analyst notes and score override]
  FI -->|Extract Survey Data| XLS[ExtractData: Excel]
  M2[Backoffice] --> FW[Framework Organization: frameworks, scope tree tiers 1-3, questions]
  M2 --> Q[Discovery Questions list and edit]
  M2 --> QT[Question Templates: build from scopes and questions]
  M2 --> RL[Role Levels / Role Types]
  M2 --> ALL[IBD Studies: all studies, all users]
```
The survey-taker side (customer opens the e-mailed link in the IBDSurveyTaker app, authenticates by one-time code through `CVPCoreAuthentication`, answers the questions) is outside this module; see [cvp-core-authentication.md](cvp-core-authentication.md) and [cvp-core-value-discovery.md](cvp-core-value-discovery.md).

## 5. Screen-by-screen detail (blocks and logic)
### 5.1 Study list (`DiscoverySessions`, public)
Aggregate `GetValueDiscoveries` (ValueDiscovery + status) with dynamic sort, keyword on name, active filter, pagination (`StartIndex` / `MaxRecords`). When `IsBackoffice = False` the filter is `CreatedBy = GetUserId() or UpdatedBy = GetUserId()`. Row actions: Open IBD (`IBDDashboard(IsEdit=False)`), Edit Study (`IBDDashboard(IsEdit=True)`), Delete Study (action `DeleteValueDiscoverySession` is **empty**: the link does nothing).

### 5.2 Study Configuration (`StudyConfiguration`)
Form (all mandatory except brief and status): Study Name, Study Brief, Status (`ValueDiscoveryStatus`), Account Name ("used in communications with collaborators"), Primary Contact Name and Email, **Salesforce Opportunity URL**, Genesys Lead, Target Close Date (used as survey deadline in the e-mail), Active switch, Default Template dropdown with **Set default template**. `SaveOnClick` validates the form, then calls `CVP_ValueDiscovery_BL.CreateOrUpdateValueDiscovery` (creates the study and, on first save, a Value Proposition session for the ExerciseType named like "Value Discovery"; see core doc) and raises event `Refresh` so the dashboard reloads with the new Id. The success message is set **before** the server call. `GetQuestionTemplates` has no source entity in the model (empty aggregate); the default-template dropdown depends on it *(unverified how it is filled)*.

### 5.3 Business Units (`BusinessUnitList`, `BusinessUnitForm`)
List of the study's business units (created by, created on, active), add / edit in a popup, deactivate through `CVP_ValueDiscovery_BL.DeactivateBusinessUnit`.

### 5.4 Survey Takers (`SurveyTakersList`, public; `SurveyTakerForm`; `TemplateSelection`; `CompletionRate`)
- List columns: name, e-mail, status, title, role level, business unit, completion %, active, actions. Filters keyword and active, sort, **pagination 50 per page** (since v529: block `Pagination` `SurveyTakersPagination` under the table, `TotalCount = GetSurveyTakersByValueDiscoveryId.Count`, screen action `OnPaginationNavigate`; the list refreshes and `StartIndex` resets to 0 after an import).
- **Add / Edit** (popup): name, e-mail (mandatory), title, access expiration date, business unit, role level, role type, survey-taker status, active. On save the block calls `SurveyTaker_CreateOrUpdate` (existing survey taker) or `CVP_ValueDiscovery_CS.SurveyTakerSetup` (new; creates the CVP user for the e-mail if needed, the resource link and assigns the default template; see core doc §4). **Since v529** a new survey taker with an invalid or duplicate e-mail (same study, active or inactive, case-insensitive) is refused by `SurveyTakerSetup`: `SaveOnClick` has one handler `OnSaveUserException` for the generic **User Exception** (Abort Transaction No, Log Error No) that puts `ExceptionMessage` in `SaveErrorMessage`; the container `SaveErrorContainer` (class `survey-taker-form-message`, `role="alert"`) at the top of the popup shows it and the popup stays open. The specific exceptions `SurveyTakerInvalid` / `SurveyTakerEmailAlreadyExists` could not be handled one by one (see open question 29). The edit path (`SurveyTaker_CreateOrUpdate`) does not validate (known gap).
- **Import Survey Takers** (rebuilt in v529 to v532, spec v0.5 / design v0.3.1): popup with an Upload, **Import** and **Close** buttons and a persistent result area (`survey-taker-import-result`, `role="status"`). Import is disabled while no file is chosen, while running and after an import until another file is chosen (`Upload1.onChange = ClearImportResult`); Close is disabled while running. Screen action `ImportSurveyTakers` calls the private `ImportSurveyTakersList(File, ValueDiscoveryId) -> Summary: SurveyTakerImportSummary, Items: List of SurveyTakerImportItem`, which, in this order:
  1. checks file received, the study, its **default template** and that the template has questions (each a single file-level message and nothing is created);
  2. reads the file with the private `ReadSurveyTakersFile(File) -> Rows: List of SurveyTakerImportRow` (built-in `ExcelToRecordList` node `ParseFile` whose record type is the entity `SurveyTaker`, i.e. the Studio type `List of SurveyTaker Record`; a loop copies only `Name`, `Email`, `Title` into `SurveyTakerImportRow`, so an `Id`, status or study column in the file is ignored);
  3. trims every cell, drops rows empty after trimming, refuses a file with no data rows, more than `Site.SurveyTakerImportMaxRows` (200) rows, or no e-mail value in any row (this last one with the same message as an unreadable file);
  4. loads the study's survey takers once (max 10000), then per row: `SurveyTaker_Validate`, skip if the normalised e-mail is already in the study (active or inactive) or earlier in the file, else the private `ImportSurveyTakerRow` (`SurveyTakerSetup` + `CommitTransaction`, per-row `AllExceptions` handler -> Rejected `Unexpected error. The row was not created.`). Status of new rows is *Registered*. Each row is its own transaction, so a failure does not undo earlier rows;
  5. returns the counts and the Skipped / Rejected items (data row number = position among non-empty rows, 1-based, e-mail, name, reason). The popup shows `N created, N skipped, N rejected` (success / warning style class) and a table for skipped and rejected rows.
  Handler `OnImportException` (All Exceptions, Abort Transaction yes, Log Error **no**, `LogMessage` with a fixed text, no exception text) turns any read failure into the single file message, or into "The import was interrupted ..." once the file was read (local `IsFileRead`). **Header matching:** the built-in node matches the first row to the attributes of the record type **by name, case-sensitive, with the header written like the attribute** (`Name`, `Email`, `Title`); extra columns are ignored; a matched column that is not text (`Business Unit`, `Access Expiration Date`) with a value of the wrong type makes the node throw and the whole file is refused; wrong headers, a title line above the headers, an empty first row all give `None of the column headers match with the record attributes.` (QA runs 2026-12-10, TC-02 to TC-10f; not an official platform statement). Slice-1 QA re-run (`05-test-run-slice1-rerun.md`, on v531): all executed cases pass except TC-53 (DEF-02, logging); hotfix h5 was published as v532 and TC-53 then passed (addendum of the same file). Not run: TC-35 (forced DB error, needs a temporary build), TC-37, slice-2 cases. **Download template** (since v533): `GetSurveyTakersTemplate` builds a generated list (`TemplateRows`, structure `SurveyTakerImportRow`) with 2 fictional rows (Alex Example, Sam Sample on `example.invalid`) and exports it with `RecordListToExcel` (node `ExportTemplate`): file `SurveyTakersTemplate.xlsx`, headers `Name`, `Email`, `Title` in that order (QA TC-40). It has **no query on `SurveyTaker` or any entity**, so it no longer shows the data of an existing survey taker (before v533 it exported one real survey taker, which leaked another study's person data: UAT-04 H6). Importing the downloaded file works (TC-42). The column order depends on the node's attribute selection, which oml cannot set; it came out right in Dev v533. Slice 2: Review 7 (`07-review.md`).
- **Add template** (`TemplateSelection`): lists the templates already linked, previews a template (`TemplatePreview`) and links a new one with `CVP_ValueDiscovery_BL.LinkTemplateToSurveyTaker`. The "Remove template" link is permanently disabled (`enabled=False`).
- **Send survey** (`SendSurveyEmail`): fails with a message when the survey taker is missing, has no template, the study is missing or no active ExerciseType matches `Name like "%Value Discovery%"`; otherwise sends e-mail `IBDSurveyEmail` to the survey taker with company name, engagement lead, study name, sender name, deadline (target close date) and the URL `<ExerciseType.AppURL>Key=<session key>&SurveyTakerId=<id>`. The missing-ExerciseType branch returns `IsSuccess = False` **without an error message**.
- **Open IBD** link opens the survey (`GenesysSpark_TH.OpenURLOnOtherTab`).
- `CompletionRate` = answers total / questions total x 100 from `QuestionTemplateSurveyTaker` (`AnswersTotalSum / QuestionsTotalSum`, a division with no zero guard) *(inferred from the read expression)*.

### 5.5 Form Inspection (`AggregateView`, `FormInspection`, `TemplateNavigator*`, `DiscoveryScopesList`, `DiscoveryQuestionsList`, `SurveyResponses`, `AverageScore`, `AnswerDetail`)
Left: tree of the scopes in the study's templates (tiers 1-3, blocks `TemplateNavigatorFormInspection`, `...Tier1/2/3`). Right: for the selected scope, `DiscoveryScopesList` resolves the scope and its nested scopes (`GetNestedScopes`, a loop with one query per scope) and shows `DiscoveryQuestionsList` per scope with an active-only switch and the average score. Clicking a question opens popup `SurveyResponses`: every answer with rating (maturity level score), comment (show/hide), per-answer **Flag for follow up** and **Highlight** (saved at once through `DiscoveryAnswerSave`), and the analyst's **Analyst notes** and **Override score** (`ValueDiscoveryDiscoveryQuestion_CreateOrUpdate`). `FormInspectionQuestionDetail` is a second editor of the same analyst notes with a maturity-level override dropdown. `Extract Survey Data` calls `ExtractData` and downloads an Excel with scope, question, survey taker id, business unit, answer, score and highest-priority flag per answer; it is enabled only when there are answers.
`SurveyNotes`: add and delete (`InspectionNoteDetail`) study notes through `InspectionNote_CreateOrUpdate` / `_Delete`.

### 5.6 Backoffice blocks
| Item | Blocks | Behaviour |
|---|---|---|
| Framework Organization | `FrameworkOrganization`, `DiscoveryFramework`, `DiscoveryTier1/2/3`, `DiscoveryQuestionsForScope`, `DiscoveryFrameworkDetail`, `DiscoveryScopeDetail`, `DiscoveryQuestionDetail` | Tree of framework > tier-1 scope > tier-2 > tier-3 with options "Open by default" and "Show actions"; new framework, scope and question buttons; edit scope; "View questions" per scope. Scope form: framework, tier, parent scope (enabled only for tier 2 and 3, filtered by tier level through `DiscoveryScope_GetTierLevel`), name, order, active, description, video URL. Save through `DiscoveryFramework_CreateOrUpdate`, `DiscoveryScope_CreateOrUpdate`, `DiscoveryQuestion_CreateOrUpdate`. |
| Discovery Questions | `DiscoveryQuestions` | Flat list with filters framework, tier, scope, category (People / Process / Technology) and active; edit in the same detail block. |
| Question Templates | `DiscoveryQuestionsTemplates`, `TemplateName`, `DiscoveryTier1/2/3` with `IsTemplateCreation = True` | Create / rename / delete templates; "select questions" popup where a tier-1 / 2 / 3 toggle calls `SetupQuestionsToTemplate` / `RemoveQuestionsToTemplate` (see core doc rule 3). The delete link has no confirmation. |
| IBD Studies | `DiscoverySessions(IsBackoffice=True)` | All studies, all users, same actions as 5.1. |
| Role Levels, Role Types | `RoleLevelList` + `RoleLevelForm`, `RoleTypeList` + `RoleTypeForm` | Simple master-data CRUD in popups. |
Several detail forms show the unfinished template message `"Navigate to another screen or implement the required logic."` in an `else` branch of `SaveDetail`.

## 6. Integrations and systems
| System | How | Where |
|---|---|---|
| E-mail | Built-in e-mail `IBDSurveyEmail` (Reactive e-mail screen in flow `Emails`) | `SendSurveyEmail` |
| Excel | `RecordListToExcel` / `ExcelToRecordList` nodes | `ExtractData`, `GetSurveyTakersTemplate`, `ReadSurveyTakersFile` (the import node moved here from `ImportSurveyTakersList` in v531/v532) |
| HighchartsJS | Box-plot structures (`ChartBoxplot` block) | block exists, **not placed on any screen or block** *(inferred from the model)* |
| Salesforce | only the typed text field `SalesforceOpportunityURL`; no call | `StudyConfiguration` |
| Eloqua, Snowflake, LLM | none | none |
| REST, SOAP, timers, Advanced SQL | none | module |
| Site properties | `SurveyTakerImportMaxRows` (Integer, 200, since v529) and system `TenantId`, `TenantName` | `ImportSurveyTakersList` |
`HTTPRequestHandler.GetRequestDomain` is referenced *(use not traced)*.

## 7. Services consumed (Core)
| Core app | What the UI uses |
|---|---|
| CVP Core Value Discovery (`CVP_ValueDiscovery_CS`, `_BL`) | 22 entities (read in about 40 aggregates), wrappers `BusinessUnit_`, `DiscoveryAnswerSave`, `DiscoveryFramework_`, `DiscoveryQuestion_`, `DiscoveryScope_`, `InspectionNote_*`, `QuestionTemplate_*`, `RoleLevel_`, `RoleType_`, `SurveyTakerSetup`, `SurveyTaker_`, `ValueDiscoveryDiscoveryQuestion_CreateOrUpdate` (14 in the CS; since v532 also `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail`) and `CreateOrUpdateValueDiscovery`, `DeactivateBusinessUnit`, `DiscoveryScope_GetStructure`, `DiscoveryScope_GetTierLevel`, `LinkTemplateToSurveyTaker`, `RemoveQuestionsToTemplate`, `SetTemplateAsDefault`, `SetupQuestionsToTemplate` (8 in the BL) |
| CVP Core Collaboration (`CVP_Collaboration_CS`) | `Collaborator*` entities in block `CollaboratorsList` / `CollaboratorForm` (block exists but is not placed on any screen) |
| CVP Core Value Proposition (`CVP_ValueProposition_CS`) | `ExerciseSession`, `ExerciseType` (AppURL), `ExerciseStatus`, `ExerciseActivityStatus` |
| CVP Core System (`CVP_System_CS`) | static `ActiveFilterOptions` |
| CVP Core Value Framework (`CVP_VF_IndustryTaxonomy_CS`) | referenced (`IndustrySector`, `IndustryVertical`, `VerticalBusinessLine`); use not traced *(unverified)* |
| Users (`Users`), theme / libraries | `User_GetUnifiedLoginUrl` (SSO), `GenesysSpark_TH/_LIB`, `GenesysGlobalWeb_TH/_LIB`, `OutSystemsUI`, `HighchartsJS` |

Data created through Core wrappers: studies (`ValueDiscovery` + one Value Proposition session), business units, survey takers (+ CVP user and resource link), template links, discovery frameworks / scopes / questions, templates, role levels / types, inspection notes, answer flags, analyst notes and scores.

## 8. Roles and authorisation
No role is defined in the module (only the system roles) and no screen or action checks one beyond *Registered*. Access to the menu is filtered by user type in the theme (`SubMenu.ShowTo*`, fed by [cvp-access-rights.md](cvp-access-rights.md)); the screens do not repeat it. The study list filters by creator for non-backoffice use, but the study itself is opened by Id.

## 9. Producer / consumer table
| Producer | Consumers |
|---|---|
| CVP Core Value Discovery, Collaboration, Value Proposition, System, Value Framework | `CVP_ValueDiscovery` |
| `CVP_ValueDiscovery` | none: no module of the map calls or reads it (end-user app; reached through the menu and e-mail links) |
| `GenesysSpark_TH` (`MainMenu`, `SubMenu`, `OpenURLOnOtherTab`) | `CVP_ValueDiscovery` (`MainMenu.ValueDiscovery`) |

## 10. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | **IDOR**: `IBDDashboard(ValueDiscoveryId)` and the study blocks load any study (account name, contact e-mails, survey takers, answers) by Id from the URL; the "my studies" filter exists only in the list | §6 IDOR: never trust an Id from the client | In `_CS`/`_BL` check that the user created/is assigned to the study (or is a backoffice user) before every read and write |
| BLOCKER | **No role guards the Backoffice screen**; only the menu hides it from Employees. Any Registered user can open `/CVP_ValueDiscovery/Backoffice` and change frameworks, questions, templates and see all studies | §6 missing server-side authorisation | Add a `ValueDiscoveryBackoffice` role (or use `CVP_AccessRights_LIB` level) checked in the screen and in the wrappers |
| BLOCKER | `Redirector(URL)` is Anonymous and navigates to any URL (open redirect) | §6 input trust | Allow-list hosts or drop the screen (same finding as `CVP_ValueProposition_CW`) |
| MAJOR | The `Impact by Design` menu entry is shown to **Partners** (`ShowToPartner = True`) although the screens expose customer PII (names, e-mails) and all studies of the backoffice | data exposure | Review the audience; restrict by ownership |
| MAJOR | Aggregates return whole entities to the client in Reactive (survey takers, answers, comments) | §4 data exposure | Select only shown attributes in structures |
| MAJOR | N+1 and nested loops: `GetNestedScopes`, `DiscoveryScopesList.InitialLoad` (one query per scope), per-row `SurveyTakerSetup` in the Excel import (kept on purpose, capped at 200 rows; the checks themselves run in memory, no query in a loop), `CompletionRate` per row, `AverageScore` per question | §4 no queries in loops | Fetch scope tree and counts in one aggregate / Advanced SQL; batch import |
| ~~MAJOR~~ closed in v532 | Excel import had no validation, duplicate check, size limit or result report | data quality | Fixed by the import feature (see 5.4). Remaining: no unique index on (study, e-mail); edit path of the form does not validate. The template no longer reads `SurveyTaker` (v533) |
| MAJOR | `SendSurveyEmail` and `CreateOrUpdateValueDiscovery` find the ExerciseType with the literal `like "%Value Discovery%"`; the core app already has the Site Property `ValueDiscoveryExerciseTypeName` | hard-coded business value, wrong match risk | Use the site property |
| MAJOR | Survey e-mail: `From` is empty in the read output, recipient is whatever e-mail was typed or imported | e-mail spoofing / delivery *(unverified: sender may be set at platform level)* | Set a sender and validate recipients |
| INFO | DEF-02 (logging of the import failure) closed in v532: `OnImportException` Log Error No and fixed `LogMessage` text, checked with `oml describe` and by the lead in Service Center Dev (2026-12-10). Reconsider logging before Prod | os-standards 6 | none |
| MINOR | Dead or stub code: `DeleteValueDiscoverySession` (empty, but linked to "Delete Study"), `DeleteSurveyTaker`, `RemoveCollaborator`, `SendReminder`, `RemoveTemplate` (disabled), `ChartBoxplot` + `PrepareAnswerDataPoints` + `BoxplotChartStructure` unused, `CollaboratorsList` / `CollaboratorForm` not placed, placeholder `Browse` / `Dashboard`, "implement the required logic" messages | Dead weight and misleading UI | Implement or remove |
| MINOR | Success message shown before the server call in `StudyConfiguration.SaveOnClick`; no confirmation dialog on delete / deactivate actions | UX, wrong feedback if the call fails | Message after the call; confirm destructive actions |
| MINOR | Two blocks named `DiscoveryQuestionDetail` in different flows (Core and Detail); typo `ValueDiscoverySatusId` (attribute of the core entity) | Confusing names | Rename |
| MINOR | `ValueDiscoverySection` static entity is `Public = No` while `ValueDiscoveryNavigatorItem` is Public and references it | Inconsistent | Align |
| INFO | Module contains 51 blocks and about 11 800 model nodes: above the "split when > ~10 screens or ~15 entities" rule of thumb for blocks | Maintainability | Consider splitting Backoffice (framework / templates) from the study console |

## 11. Open questions
1. Who may open the Backoffice (expected: Management / BusinessOwner as in the menu)? Is there a plan to add a role?
2. Which app and URL is `ExerciseType.AppURL` for the IBD survey (the IBDSurveyTaker app)? Where is the sender address of `IBDSurveyEmail` set?
3. Are `CollaboratorsList` / `CollaboratorForm` and the box-plot chart planned features (the Core Collaboration app supports them)?
4. Should partners see "Impact by Design" at all?
5. How is the default-template dropdown filled (`GetQuestionTemplates` has no source in the model)?
6. The import popup and `SurveyTakerForm` still carry old inline styles on untouched widgets (team rule 2026-12-09: move to classes when the widget is next changed) *(inferred from `describe` of v532)*.

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| UI flows | `<Concept>Blocks<Category>` with Core, Detail, Extended, Navigators | ValueDiscoveryBlocksCore/Detail/Extended/Navigators | 4/4 block flows | Matches TC-UI-01 |
| Navigation | `ActiveSection` / `ActiveItem` plus static `<App>NavigatorItem` / `<App>Section`, one named `If` per item | Backoffice, IBDDashboard | 2/2 screens | Matches TC-UI-02 |
| List blocks | Local vars `FilterKeyword`, `FilterActive`, `TableSort`, `StartIndex`, `MaxRecords`; actions `OnFilter`, `OnClearFilters`, `OnSort`, `OnPaginationNavigate`; sort resets pagination | SurveyTakersList, BusinessUnitList, DiscoverySessions, RoleLevelList, RoleTypeList | 14 of 14 list blocks read | New |
| Detail blocks | Event `Done`, input `<Entity>Id`, actions `SaveDetail` / `SaveOnClick`, `ValidateForm` | BusinessUnitForm, RoleLevelForm, DiscoveryScopeDetail | 8/8 forms | New |
| Popups | `Toggle<X>Popup` screen action plus `Is<X>` boolean | ToggleSurveyTakerPopup, ToggleImportPopup, TogglePopup | 10 of 10 | Matches TC-UI-03 |
| Server actions of an end-user module | Private, VerbNoun, no `_CS` suffix | ExtractData, SendSurveyEmail | 6/6 | Matches baseline |
| Menu | Shared static `MainMenu` / `SubMenu` in the theme with `ShowToEmployee/Management/BusinessOwner/Partner` flags | GenesysSpark_TH.SubMenu | 8/8 apps of this wave | New |
| Placeholder screens | `Dashboard` / `Browse` empty with title only | CVP_ValueDiscovery, CVP_ValueDesign, CVP_ValuePropositions, CVP_ValueFramework | 4 apps | New (inconsistency) |
| Typos kept | `ValueDiscoverySatusId`, `GetExercicseTypes` | CVP_ValueDiscovery_CS, CVP_ValuePropositions | 2 | Inconsistency |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| IBD / Impact by Design | Name of the value-discovery study product; menu item "Impact by Design"; ExerciseType name contains "Value Discovery" | SubMenu `ValueDiscovery_IBD`, `StudyConfiguration` |
| Study | A `ValueDiscovery` row: an IBD engagement for one customer account | `DiscoverySessions` |
| Survey taker | Customer employee invited to answer the IBD survey (name, e-mail, title, business unit, role level, role type, expiry) | `SurveyTakerForm` |
| Form inspection | Analyst view of collected answers per scope and question | navigator item `FormInspection` |
| Analyst notes / override score | Analyst's own notes and score per question, independent of the customer answers | `SurveyResponses` |
| Highest priority / follow-up / highlight | Answer flags (`IsHighestPriority`, `IsMarkedForFollowUp`, `IsHighlight`) | `SurveyResponses`, `ExtractData` |
| Maturity level / score | Rating of an answer (Great..None, NA) mapped to a numeric `Score` | `MaturityLevel` (core) |
| Scope tier 1 / 2 / 3 | Three-level topic tree below a discovery framework | `DiscoveryScopeDetail`, `DiscoveryTier` |
