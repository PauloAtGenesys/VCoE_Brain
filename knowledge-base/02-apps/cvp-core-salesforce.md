# CVP Core Salesforce

Source: local `.oml` snapshot of Dev (folder `CVP Core Salesforce`), read only with `oml` (inspect / describe / query / map), 2026-12-07, os-architect (Wave 2b, full depth). 2 modules, both **Service** type: `CVP_Salesforce_CS` (entities and CRUD wrappers) and `CVP_Salesforce_BL` (30 actions). Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_Salesforce_CS.md](../01-data-model/CVP_Salesforce_CS.md). Consumed integration module: [cvp-connector-snowflake.md](cvp-connector-snowflake.md).

**Function (landscape row):** Local mirror of the Salesforce account / opportunity / people / closed-pipeline data that CVP needs; filled **not from Salesforce but from Snowflake table functions** (`PROD_USERDEFINED.VALUECONSULTING.*`) through the Snowflake connector; consumed by Value Proposition, Automation (EOP/RV pipelines), Backoffice, Customer Advocacy, Competitive Intel, Connected Insights and the public REST API.

## 1. Purpose
Gives every CVP app one place to resolve a Salesforce 18-character id (pasted by users as a Salesforce Lightning URL, or arriving from Snowflake) into a local `Account`, `Opportunity`, `Pipeline` row and team members, and to refresh those rows from Snowflake. There is **no direct Salesforce connection** (no Salesforce connector, no SOQL, no OAuth): see section 4. The module has no UI and no roles; the Backoffice (`CVP_Backoffice_Salesforce_CW`, see [cvp-app-backoffice.md](cvp-app-backoffice.md)) exposes the manual actions.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_Salesforce_CS | Core | 9 server entities, 4 static entities, 29 Public wrappers, 15 `Response_*` structures, 9 NotFound exceptions | Entities mirroring Salesforce plus the CRUD template |
| CVP_Salesforce_BL | Core | 30 Public server actions in folders Account, Integrity, Opportunity, OpportunityTeam, Person, Pipeline, Snowflake | URL parsing, lookup-or-create, linking, and the 12 actions that read Snowflake |

## 3. Business concepts and the entities that mirror Salesforce
| Concept | Entity (key) | Salesforce meaning (inferred from names and columns) | Populated by |
|---|---|---|---|
| Account | `Account` (`EighteenDigitId`, Text 50) | Customer account; name, region, country, industry sector, vertical, website | `GetAccountDetails` (Snowflake `GET_ACCOUNT_DETAIL`); stub rows by `GetOrCreateAccountIdByEighteenDigitId`; `CommonAccountName` and logo edited by hand |
| Partner | `Partner` (`EighteenDigitId`) | Account record of a partner | `GetPartnerDetails` (`GET_PARTNER_DETAILS`); it only returns values and **does not write** `Partner` (`oml map brief` lists it as having no caller, while `map uses` shows a reference from `CVP_Automation_PIPELINE_BL`: unverified) |
| Opportunity | `Opportunity` (`EighteenDigitId`, `NumberId` Text 16) | Sales opportunity: name, region, country, size of operation, direct/indirect, competitor, partner, account | `GetOpportunityDetail` / `UpdateOpportunityDetailsForEighteenDigitId` (`GET_OPPORTUNITY_DETAIL`, `GET_OPPORTUNITY_DETAIL_BYOPPORTUNITYNUMBER`) |
| Pipeline | `Pipeline` (`OpportunityEighteenDigitId`, `AccountEighteenDigitId` as text, optional FK `OpportunityId`) | One closed opportunity: record type, type, close date, WinStatus, Top-X flag, Gross ACV, TCV, competitor at close; SalesStage and ForecastStatus | `GetOpportunityClosed`, `GetOpportunitiesClosedBetween` (`GET_CLOSED_OPPORTUNITY`, `GET_OPPORTUNITY_CLOSED_BETWEEN`); also called by the Automation `PIPELINE_BL.IngestClosedPipeline` |
| Person | `Person` (`EighteenDigitId` Text 18, `UserId` FK to platform User by email) | Salesforce user: opportunity owner, L4 manager, solution consultant, customer success manager | `IngestSalesforcePerson` from `GetOpportunityPeople` (`Get_opportunity_People`) |
| Opportunity team | `OpportunityTeam` (Opportunity x Person x `OpportunityTeamRole`) | Roles Owner, Manager, SolutionConsultant, CustomerSuccessManager | `OpportunityAttachTeamMember` / `OpportunityDettachAllTeamMembers` |
| Competitor master data | `Competitor`, `CompetitorType`, `CompetitorToType` | CVP's own competitor list and typing (no Salesforce source seen) | Backoffice only |
| Static lists | `SalesStage` (13), `ForecastStatus` (7), `OpportunityTeamRole` (4), `PersonType` (3) | Sales stages (SalesQualifiedLead ... NegotiateClose, ClosedWonPending, Closed, ClosedLost, OnHold, Renewal) and forecast categories (Booked, InHand, Undefined, Expected, Upside, Pipeline, Omitted) | Seeded in the model |

## 4. Integration: how this app "talks to Salesforce" and how it authenticates
- **Channel:** every read is `CVP_Snowflake_BL.RunSnowflakeSQL(ConnectionTag = "VCOE", ModuleName = GetEntryEspaceName(), SQLStatement = "SELECT * FROM TABLE(PROD_USERDEFINED.VALUECONSULTING.<FUNCTION>('<id>'))", UserId = GetUserId())`. The function returns rows as JSON (`ResultingJSON`), deserialised into `Response_<Function>` structures (UPPER_SNAKE attributes = Snowflake column names).
- **Authentication:** none to Salesforce. To Snowflake: **username/password** of the `SnowflakeConnection` row with Tag `"VCOE"` (a data row, plain text, see [cvp-connector-snowflake.md](cvp-connector-snowflake.md)); one shared technical account for all callers; the OutSystems user is only written to the activity log, not passed to Snowflake. The tag and the schema `PROD_USERDEFINED.VALUECONSULTING` are **hard-coded in each of the 11 call sites**, so Dev reads the same Snowflake object path as Prod unless the Dev `VCOE` row points to a Dev database *(unverified, data)*.
- **Snowflake functions called (11):** `GET_ACCOUNT_DETAIL`, `GET_OPPORTUNITY_DETAIL`, `Get_oppportunity_detail` (typo, used by `UpdateOpportunityDetailsForEighteenDigitId`), `GET_OPPORTUNITY_DETAIL_BYOPPORTUNITYNUMBER`, `GET_OPPORTUNITY_ACCOUNT`, `GET_CLOSED_OPPORTUNITY`, `GET_OPPORTUNITY_CLOSED_BETWEEN(start, end)`, `GET_OPPORTUNITY_MEDDPICC`, `Get_Opportunity_WinWireDetails`, `Get_opportunity_People`, `GET_PARTNER_DETAILS`.
- **Salesforce is also a user-facing input:** `GetAccountEighteenDigitIdFromURL` / `GetOpportunityEighteenDigitIdFromURL` extract the 18 characters after `Account/` or `Opportunity/` from a URL containing `genesys.lightning.force.com/` (users paste a Lightning link).
- **Error handling:** `RunSnowflakeSQL` failure -> `SnowflakeQueryUnsuscessful` (typo, message "Error running Snowflake Query to get Opportunity Details!" reused even for accounts and partners); the connector error detail is lost. No timeout, retry or logging level is set in this app.
- **Input hygiene:** ids are concatenated into SQL with `Trim()` only (no escaping or binding): SQL injection / broken statement risk, see section 8.

## 5. Business rules found in logic
1. Region: the Snowflake region `"North America"` is mapped to `NORAM` (copy-pasted 6 times in BL); regions, countries, operation sizes are matched **by label** against the System statics (`GetRegionId`, `GetCountryId`, `GetOperationSizeId`); no match leaves the FK empty (no error).
2. Industry sector and vertical: blank or 3 characters or fewer become `Other`; unknown names create a new `SalesforceIndustry` / `SalesforceVertical` row on the fly (`CVP_System_BL`).
3. `IsDirect` = `DIRECT_INDIRECT_SALE = "Direct"` (after Trim).
4. Closed opportunities are ingested **once**: if a `Pipeline` row already exists for the opportunity id, the row is skipped (never updated), so later changes in Salesforce (ACV, status) are not refreshed.
5. `IngestSalesforceDetailsForSingleOpportunity`: for an existing Pipeline row refreshes opportunity detail, account detail, links pipeline -> opportunity -> account, **replaces the whole team** (detach all, attach four roles) and sets `SalesStageId` = `Closed` if `WinStatus = "Won"`, otherwise `ClosedLost`.
6. `IngestSalesforcePerson`: creates the `Person` once (type always `Employee`, even for partner staff), linking `UserId` to the platform `User` whose email matches; existing persons are never updated (names/emails go stale).
7. `GetOrCreateAccountIdByEighteenDigitId` creates a bare account (id only) when unknown; `OpportunityToAccountLinkage` links opportunity to account and renames both from user input.
8. Team replacement is delete-then-insert row by row (no transaction guard beyond the request).

## 6. Roles and authorisation
No role is defined and no action checks the caller (only system roles). The wrappers and BL actions are Public: any module that references them can create, update or delete mirrored Salesforce data and can trigger Snowflake queries under the shared account. **Missing server-side authorisation: BLOCKER-level against os-standards section 6**, mitigated only by consumers being internal apps. Personal data stored: names and emails of employees (`Person`), account names.

## 7. Dependencies (producer / consumer)
| Module | Consumes (producers) | Consumed by (from the Dev map) |
|---|---|---|
| CVP_Salesforce_CS | (System), CVP_System_CS (Country, Region, OperationSize, SalesforceIndustry, SalesforceVertical statics/entities) | About 37 applications / 65 modules: Backoffice (Salesforce, Automation, ValueFramework, ValueProposition CW), Value Proposition (BL, CS, CW), Automation (AnalysisBenefits/Insights/Tokens, EOP, PIPELINE, RV, SVC), Customer Advocacy (Quote/Story/Video/WhyGenesys), Competitive Intel, Connected Insights, Benchmark, CostAnalysis, Enhanced Wire, Knowledge CW, the REST module `CVP_ExternalInterface`, VF Relationships, PowerPoint service, Backend Tools, Data Extraction, many TCO/leadgen calculators |
| CVP_Salesforce_BL | CVP_Salesforce_CS, **CVP_Snowflake_BL** (connector), CVP_System_BL, CVP_System_CS | 9 applications / 15 modules: Backoffice Salesforce CW, Automation (7 modules), Customer Advocacy, Competitive Intel, Value Proposition CW, Opportunity Wire, Cloud CX TCO, Value Propositions |

`CVP_Salesforce_CS` is one of the widest producers of the landscape: any structural change (new mandatory attribute, rename) has a blast radius over ~40 apps. No cycles found: Salesforce_BL -> System_BL -> System_CS, Salesforce_CS -> System_CS; none of them references back.

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | No role and no server-side authorisation in any wrapper or BL action (section 6) | Any referencing module can write mirrored data and run Snowflake queries | A Salesforce data role checked in `_CS` wrappers and in the Snowflake-reading BL actions; or an owner facade |
| BLOCKER | SQL built by concatenating `Trim(id)` (and dates) into `SELECT * FROM TABLE(...)` in 11 actions (and PROD schema hard-coded) | An apostrophe breaks the call; injection into a shared service account with write grants *(unverified)* | Escaping helper in `CVP_Snowflake_BL` or validate the 18-character pattern (`^[A-Za-z0-9]{15,18}$`) before use; parameter binding if the connector allows |
| MAJOR | Integration not isolated in an `_IS`: Snowflake calls, JSON deserialisation and Salesforce column structures live in a Core `_BL`/`_CS`; callers get Response structures from `_CS` | Foundation concern in Core; Salesforce column changes ripple into a Core module with 40 consumers | Move the 12 `Snowflake` actions and `Response_*` structures to a `CVP_Salesforce_IS` that returns clean business-agnostic structures |
| MAJOR | Hard-coded `"VCOE"` tag and schema `PROD_USERDEFINED.VALUECONSULTING` | Not environment-configurable | Site Properties (`Salesforce_SnowflakeConnectionTag`, `Salesforce_SnowflakeSchema`) |
| MAJOR | Row-by-row loops with per-row lookups and writes (`GetOpportunitiesClosedBetween`: one `GetPipelineForOpportunityEighteenDigitId` + one write per returned row; team replace: 1 delete + up to 4 inserts each with lookups); 5 to 6 Snowflake calls per opportunity in the Automation caller | N+1; each Snowflake call logs full SQL and result | Bulk load keyed by `OpportunityEighteenDigitId`, one chunked timer action with commit per chunk |
| MAJOR | No unique index on `EighteenDigitId` (Account, Opportunity, Person, Partner); lookup-or-create is not atomic | Duplicate rows under concurrency, then `max 1` picks any | Unique indexes plus handled unique violation |
| MAJOR | Closed opportunities are never refreshed once in `Pipeline`; `Person` never refreshed | Silent staleness of ACV, status, names | Upsert by key with `UpdatedOn` comparison or a refresh flag |
| MAJOR | `Opportunity.AccountId/CountryId/OperationSizeId` Delete Rule = Ignore | Orphans possible | Protect |
| MINOR | `Date` / `Time` typed audit columns (`Account.CreatedOn` Date; `Competitor`, `CompetitorType`, `CompetitorToType`, `Partner` `UpdatedOn` = Time) | Cannot record when a row changed | DateTime everywhere (TC-ENT-02) |
| MINOR | Duplicated mapping code (6 copies of the NORAM rule, 5 copies of the same deserialise block) | Drift | One mapper action |
| MINOR | `SnowflakeQueryUnsuscessful` typo and generic message; unused public actions (18 wrappers + `GetPartnerDetails`, `UpdateOpportunitySalesStage` per `oml map brief`) | Dead API surface | Retire or private |
| MINOR | `StageNumber` duplicates and mixed naming in `SalesStage`; `ForecastStatus`/`SalesStage` use `StatusName`/`StageName` instead of `Label` | Unreliable key, template drift | Document `Order` as key, rename |
| MINOR | No descriptions on entities, attributes and actions (only auto text) | Public API without documentation | Add descriptions |
| INFO | `Account_ImportSelectiveUpdate` does not persist `WebsiteURL` | Inferred omission | Add if wanted |

## 9. Open questions
1. Which Snowflake database does the Dev `VCOE` connection point to (same `PROD_USERDEFINED`)? Which Snowflake team owns `VALUECONSULTING` and the replication of Salesforce into it, and how fresh is it?
2. Is there any direct Salesforce integration elsewhere (e.g. Opportunity Wire, Value Proposition CW)? None was found in these two modules.
3. Is `Partner` ever populated (no BL action writes it; `Opportunity.PartnerId` set by whom)?
4. What do `Response_GetOpportunityAllDetail`, `Response_GetOpportunityMergeDup`, `Response_GetOpportunityProfile`, `Response_GetOpportunityExtendedDetails` serve (structures without an action here)?
5. Should closed `Pipeline` rows be refreshed after the first ingest?
6. Who may call the Snowflake-reading actions (cost and data-exposure view)?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Entities | Server entities Public, Expose Read Only = Yes, Long Integer Id, `Is_Active`, 4 audit attributes | Account, Opportunity, Pipeline, Person | 9/9 | Matches TC-ENT-01/02/05 (types of the audit columns inconsistent, see deviations) |
| Actions | `<Entity>_CreateOrUpdate` / `_Delete` / `_ToggleActive` in folder `<Entity>APIs`, NotFound exception per entity | Account_*, Pipeline_*, `AccountNotFound` | 9/9 entities, 9/9 exceptions | Matches TC-ACT-01, TC-OTHER-01, TC-OTHER-02 |
| Keys | Salesforce 18-character id stored as `EighteenDigitId`; BL parameters `<Entity>EighteenDigitId`; Pipeline keeps text keys `AccountEighteenDigitId`, `OpportunityEighteenDigitId` | Account.EighteenDigitId, GetOpportunityIdByEighteenDigitId | 4/4 mirror entities, 25/30 BL actions carry it in a name or parameter | New (Automation uses `Account18Digit`, see Inconsistencies) |
| Snowflake read | `SELECT * FROM TABLE(PROD_USERDEFINED.VALUECONSULTING.<FN>('<id>'))` via `RunSnowflakeSQL(ConnectionTag="VCOE", ModuleName=GetEntryEspaceName(), UserId=GetUserId())`, JSON deserialised to `Response_<Get...>` | Salesforce_BL -> Snowflake folder | 11/11 | New (extends TC-ACT-06) |
| Structures | Snowflake result structures named `Response_<ActionName>`, attributes UPPER_SNAKE, all optional | Response_GetAccountDetail | 15/15 | New |
| BL folders | Folders by entity (Account, Opportunity, Pipeline, Person, OpportunityTeam) plus `Snowflake` for remote reads and `Integrity` | Salesforce_BL | 7/7 folders | New |
| Naming | Typos preserved (`Dettach`, `Unsuscessful`, `oppportunity`) | OpportunityDettachAllTeamMembers | 3 | New (inconsistency) |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| EighteenDigitId | The 18-character Salesforce record id (case-sensitive form), the cross-system key | Account / Opportunity / Person / Partner attribute |
| Pipeline (Salesforce) | A closed opportunity record (won/lost) with ACV and TCV, not an open sales pipeline | Entity attributes WinStatus, CloseDate, GrossACV |
| Gross ACV / TCV | Annual and total contract value as delivered by Snowflake (`GROSS_ACV`, `TCV_TOTAL_ANNUAL_CONTRACT_VALUE`) | Pipeline attributes |
| Top-X opportunity | Flag `TOP_X_OPPORTUNITY` on closed deals | Pipeline.IsTopX |
| MEDDPICC / Why Genesys / Why Now / Why Change / Value Success Story | Qualification fields read from Salesforce (`GET_OPPORTUNITY_MEDDPICC`) | Response_GetOpportunityMEDDPICC |
| WinWire | Win announcement detail (term, competition, lead platform, objective, price factors, reason for win) | `Get_Opportunity_WinWireDetails` |
| L4 manager / SC / CSM | Owner's level-4 manager, solution consultant, customer success manager | Response_GetOpportunityPeople |
| VCOE | Name (tag) of the only Snowflake connection; probably "Value Consulting / Value Engineering" *(unverified)* | RunSnowflakeSQL callers |
| ForecastStatus | Booked, InHand, Undefined, Expected, Upside, Pipeline, Omitted | Static entity |
