# SQL Sandbox

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `SQL` v11.55.18 (Traditional Web / WebResponsive, last modified 2025-04-25). Statements marked *(inferred)* or *(unverified)* were not read from the logic. This is the "SQL Sandbox" tool named in the team rules (`https://gcsi-dev.outsystemsenterprise.com/SQL/`).

**Function (landscape row):** Developer tool that runs SQL (Select and DML) against the modules and entities of the environment, with contextual entity names, execution plan, CSV export, saved statements and an OpenAI-based SQL assistant; used by the team to test Advanced SQL before publishing.

## 1. Purpose
Based on the OutSystems Forge "SQL Sandbox" component (sandbox of the platform's `SQLCMD` extension). The user picks a module (`SelectModule`), writes a statement using entity names (the app rewrites them into physical tables: `BuildContextualStatement` -> `SQLCMD.ParseContextualQuery`), chooses connection, max records, rollback and execution plan, and runs it (`ExecuteContextualQuery` -> `SQLCMD.Execute`). A side panel lists the module's entities and builds `SELECT` / `UPDATE` templates; a chat panel sends prompts to OpenAI (`PostCompletions`, `/v1/chat/completions`) with a prefix describing the tables, to draft SQL.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| SQL | Traditional web app | End-User | 7 entities, 7 screens, 21 blocks, 25 server actions, REST consumer `Openai`, 1 timer, 2 roles, 17 site properties |

## 3. Data model
| Entity | Attributes (count) | Purpose |
|---|---|---|
| SavedStatements | 5 | Statements saved by users |
| StatementHistory | 6 | Executed statements per user and module (history) |
| ModuleHistory | 3 | Last modules used per user (`NumberModulesToKeepPerUser`) |
| FavoriteEntity | 3 | User favourite entities |
| UserPreferences | 7 | UI preferences |
| OpenAIMessage | 6 | Chat messages (role, text) |
| OpenAIRole (static) | 3 records: Assistant, System, User | Chat role |
Timer `TransferHistory` (WhenPublished) copies old history into `SavedStatements` (site property `IsHistoryTransfered` guards re-runs).

## 4. Roles and rules
| Role | Allows |
|---|---|
| Select | Run statements whose type is valid for the Select role |
| DML | Run Data-Manipulation statements |
Both are non-public, persistent. All screens require `Select` and/or `DML` (`Query/Execute`, `Saved`, `SelectModule`); the error screens allow `Anonymous`. `CheckPriviligesForStatement` parses the statement (`SQLCMD.GetStatementType`) and allows it only if the type is valid for a role the user holds (DML role also required for DML types). `ProductionWarning` block and `SQLCMD.IsProduction` warn on production *(inferred)*. The `RollbackTransaction` flag lets a DML run be rolled back.

## 5. Screens
| Screen | What the user does |
|---|---|
| SelectModule | Chooses application and module (`ApplicationModules`, `ModuleHistory`) |
| Query/Execute | Editor (CodeMirror), execute, explain plan, export CSV, download binary, save, history, chat assistant, options modal, entities sidebar |
| Saved | Lists and removes saved statements |
| Login, InternalError, InvalidPermissions, NoPermission | Support |

## 6. Integrations and settings
- Consumed REST `Openai` (`https://api.openai.com`, `POST /v1/chat/completions`). Site Properties `OpenAI_SecretKey`, `OpenAI_Model`, `OpenAI_MaxTokens`, `OpenAI_Temperature`, `OpenAI_Top_p`, `OpenAI_FrequencyPenalty`, `OpenAI_PresencePenalty`, `OpenAI_Role_System_Content`, `OpenAI_Role_Assistant_QueryPrefixTemplate`, `OpenAI_Role_Assistant_TablePrefixTemplate` (values not recorded; whether the key is marked secret is unverified). Data sent to OpenAI: table / column metadata and the user's prompt; query results are not sent *(inferred)*.
- Other settings: `CSVSeparator`, `DefaultMaxRecords`, `IsIncludeConnections`, `NumberModulesToKeepPerUser` (all Integer / Text / Boolean).
- Forge / platform: `SQLCMD` (extension), `Sanitization`, `BinaryData`, `HTTPRequestHandler`, `RichWidgets`, `OutSystemsUIWeb`, `Text`, `Users` (see [platform-and-forge-components.md](platform-and-forge-components.md)). System entities read: Application, Espace, Entity, Entity_Attr, DBCatalog, DBConnection.

## 7. Producers / consumers
No module of the local set references `SQL`. It is a stand-alone tool; the team's agents use it through the browser (team rules: test Advanced SQL here before and after any change).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| INFO | Executes arbitrary SQL by design; protection is only the two roles | By-design tool | Keep roles tightly assigned; keep out of Prod (check `ProductionWarning`) |
| MAJOR | Table / column names and user prompts are sent to OpenAI | Possible leakage of the data model of CVP to a third party | Confirm it is allowed, or disable the assistant outside the sandbox |
| MINOR | `OpenAI_SecretKey` as Site Property of type Text | Must be marked secret / encrypted | Verify in Service Center |
| MINOR | Traditional Web module (legacy), Forge version from 2025-04 | Not Reactive | Accept (tool), plan upgrade if the Forge component moves |
| MINOR | `CheckPriviligesForStatement` typo | Naming | Rename |

## 9. Open questions
1. Is the DML role limited to Dev (it can change data in every Dev module)? Who holds it?
2. Does the app exist in Pre-prod / Prod? (`ProductionWarning` suggests it may be installed there.)

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | Short tool module name without suffix (`SQL`, `Discovery`, `Items`) for stand-alone tools / Forge components | SQL | 1 | New (Forge origin) |
| Roles | Roles named after the action (`Select`, `DML`) | SQL | 2/2 | New |
| Settings | Integration settings prefixed by system (`OpenAI_...`) | OpenAI_Model, OpenAI_SecretKey | 10/17 | Matches os-standards §2 |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Contextual statement | SQL written with entity names, rewritten to physical tables for a module | `BuildContextualStatement` |
| DML | Insert / Update / Delete statements, protected by role `DML` | Role description |
