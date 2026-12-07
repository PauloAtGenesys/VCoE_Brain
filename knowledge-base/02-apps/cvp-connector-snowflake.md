# CVP Connector Snowflake

Source: local `.oml` snapshot of Dev (folder `CVP Connector Snowflake`), read only with `oml`, 2026-12-07, os-architect (Wave 2b, full depth). Builds on the Service Studio recon `projects/cvp-core-automation/docs/00-recon.md` (Part 2, "Snowflake integration"); only what the `.oml` adds is detailed here. 2 modules, both **Service** type. Statements marked *(inferred)* or *(unverified)* were not read directly. Data model: [../01-data-model/CVP_Snowflake_CS.md](../01-data-model/CVP_Snowflake_CS.md).

**Function (landscape row):** The single gateway from OutSystems to Snowflake: stores the connection definitions (including credentials) and runs any SQL statement through the `SnowflakeConnector` extension, logging each call; used for Salesforce data reads, Value Framework pushes and the Automation (EOP / RV) pipelines.

## 1. Purpose
All Snowflake traffic of CVP goes through one action, `CVP_Snowflake_BL.RunSnowflakeSQL(ConnectionTag, ModuleName, UserId, SQLStatement) -> Success, ResultingJSON`. Callers pass a **complete SQL text** (SELECT on a table function, `CALL` of a stored procedure, or ad-hoc SQL); the module looks up the connection by tag, runs it and returns the result as JSON text. It has no UI; the Backoffice (`CVP_Backoffice_Snowflake_CW`) edits connections, tests a connection with an `ExecuteOnClick` that calls `RunSnowflakeSQL`, and truncates the log.

## 2. Modules
| Module | Layer (as named) | Holds | Purpose |
|---|---|---|---|
| CVP_Snowflake_CS | Core (`_CS`, in a Connector app) | `SnowflakeConnection`, `SnowflakeActivityLogEntry`, 4 Public wrappers, exceptions `SnowflakeConnectionNotFound`, `SnowflakeActivityLogEntryNotFound` | Connection settings (with credentials) and call log |
| CVP_Snowflake_BL | Core (`_BL`) | `RunSnowflakeSQL` (only action, Public, folder `SnowflakeAPIs`); references the Forge/own extension `SnowflakeConnector` (action `RunQuery`) and `BinaryData` | The gateway |

Naming note: it is an integration module (Foundation by purpose: no business logic, no business entities) but is named `_BL`/`_CS`, not `_IS`/`_Drv` (baseline section 1 and 7).

## 3. Business concepts
| Concept | Meaning |
|---|---|
| Connection (`SnowflakeConnection`) | One Snowflake target: `Tag` (Text 16, the lookup key), `Name`, `Description`, `Host`, `Account`, `Port`, `Database`, `Scheme` (schema), `Warehouse`, `Role`, `Username`, `Password`, `ExtraParametersForConnection`, `CanRead`, `CanWrite` |
| Connection tag | The only value callers use is `"VCOE"` (literal in the 65 call sites counted by the map, across Salesforce, Synchronization, Automation and the Backoffice test) |
| Activity log (`SnowflakeActivityLogEntry`) | One row per call: user, calling module, connection tag, timestamp, SQL text, success, status message, returned data as binary |

## 4. How it works and how it authenticates
1. Build a log entry (user, `ModuleName` = caller's entry module, tag, SQL, `CurrDateTime()`).
2. `GetConnectionSettings`: aggregate on `SnowflakeConnection.Tag = ConnectionTag max 1` with **client cache of 60 minutes**.
3. If found: `SnowflakeConnector.RunQuery(Account, Database, ExtraParametersForConnectionString, Host, Password, Port, Query = SQLStatement, Role, Scheme, Username, Warehouse)` -> `IsSuccessful`, `ResultInJSON`.
   - Success: `Success = True`, `ResultingJSON = ResultInJSON`, log `StatusMessage = "CVP EXECUTED!"`, `DataReturned = TextToBinaryData(result)`.
   - Failure: `Success = False`, empty JSON, log `"CONNECTOR ERROR - Statement not executed, potential connection error."`; the connector's own error text is **not** kept and **no exception** is raised.
4. If not found: logs `"CVP ERROR - Connection Settings Not Found."` and raises `SnowflakeConnectionNotFound`.
- **Authentication to Snowflake:** user name + password stored **in the database row** (`Username`, `Password` Text 512, plain text, not a secret site property, no key pair, no OAuth, no per-user identity). Everything runs under the same technical account for all callers and environments; role, warehouse, database and schema come from the same row. `CanRead` / `CanWrite` are never evaluated, so they do not restrict anything.
- **Who can read the credentials:** `SnowflakeConnection` is Public with Expose Read Only = Yes, so every module that references `CVP_Snowflake_CS` can read the password. Referrers of `CVP_Snowflake_CS` (Dev map): `CVP_Snowflake_BL` and `CVP_Backoffice_Snowflake_CW` only.
- **Timeout:** none set on the connector call (extension default *(unverified)*). **No parameter binding** (callers concatenate values).
- **Data returned to the caller:** full JSON result as one Text; large results are kept twice (response plus the binary in the log).

## 5. Business rules found in logic
- Each call is logged, successful or not (except when an exception aborts the caller's transaction, which also rolls back the log, because the log is written in the caller's transaction).
- The log stores the **complete SQL** (Text 4096; a longer statement makes the log insert fail) and the **complete result**, including personal data returned by Salesforce functions (names, emails of employees) and EOP telemetry: retention is manual (`Admin_SnowflakeTruncateActivityLog` in the Backoffice).
- Only one connection tag is in use, so "multi-connection" support is unused.

## 6. Roles and authorisation
No roles, no checks. `RunSnowflakeSQL`, `SnowflakeConnection_CreateOrUpdate` and `_Delete` are Public: any consumer can (a) run arbitrary SQL with the shared account (read or write per Snowflake grants) and (b) create or change connection credentials. **BLOCKER-level against os-standards section 6.**

## 7. Dependencies (producer / consumer)
| Module | Consumes | Consumed by (Dev map) |
|---|---|---|
| CVP_Snowflake_CS | (System) | CVP_Snowflake_BL, `CVP_Backoffice_Snowflake_CW` |
| CVP_Snowflake_BL | CVP_Snowflake_CS, `SnowflakeConnector` (extension), `BinaryData` | **65 call sites** in 4 applications / 9 modules: Automation (EOP_BL, EOP_CS, PIPELINE_BL, RV_BL, RV_CS, SVC), Core Salesforce (`CVP_Salesforce_BL`, 11 calls), Core Synchronization (`CVP_SynchronizationSnowflake_BL`, 20 calls), Backoffice (connection test) |

It sits at the bottom of the call tree: no references to Core business modules, so no cycles; but `CVP_Automation_EOP_CS` (a `_CS`) depends on it, which couples entity wrappers to Snowflake (recon).

## 8. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Password in plain text in a Public, readable entity; credentials editable by any caller | Credential disclosure, no secret handling (section 6) | Encrypted Site Property (secret) or vault read only inside the connector module; make the entity non-Public; admin role in the wrapper |
| BLOCKER | `RunSnowflakeSQL` and the connection wrappers have no role check | Any consumer runs arbitrary SQL with the shared account | Role check, or expose only typed wrapper actions (`_IS`) and make `RunSnowflakeSQL` private |
| BLOCKER | No parameter binding; callers concatenate values (recon, Salesforce, Synchronization) | SQL injection, broken statements with apostrophes | Binding support or one escaping helper in the connector |
| MAJOR | Connector error detail dropped; failure returns `Success = False` with no exception; most callers ignore it | Silent failures, no diagnosis | Keep the message in the log, return it, raise a user exception on request |
| MAJOR | Full SQL and full result logged, no retention; log written in the caller's transaction | PII retention, size, lost on rollback | Log level setting, truncation of result, retention timer, separate transaction |
| MAJOR | `CanRead` / `CanWrite` never checked; tag 60-minute cache | Controls that do nothing; rotating the password takes up to 1 hour to apply | Enforce (reject writes on read-only connections) or drop the attributes; shorter cache or invalidate on update |
| MAJOR | Not an `_IS`: no typed wrappers, no mapped structures; the module returns raw JSON and every consumer owns its structures | Each consumer re-implements deserialisation (Salesforce `Response_*`) | `_IS` with typed actions (`GetAccountDetail`, `PushCapability`...) or keep this as the `_Drv` and add `_IS` per domain |
| MINOR | `SQLStatement` Text 4096 in the log; `Scheme` spelled as in the connector; entity `SnowflakeConnection.CreatedBy` mandatory | Overflow of long CALLs | Truncate or use Text(2000)+ binary |
| MINOR | No descriptions on the Public action and entities | Undocumented public API | Add |

## 9. Open questions
1. How many `SnowflakeConnection` rows exist per environment, and does Dev's `VCOE` row point to a Dev database or to production?
2. Is the Snowflake service account read-write (grants)? What does the extension do about timeouts and errors?
3. Is the `SnowflakeConnector` extension a Forge component or custom (`_Ext`)? Who maintains it?
4. Is a key-pair or OAuth login possible for the account?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Wrappers | `<Entity>_CreateOrUpdate/_Delete` (no ToggleActive; no `Is_Active`), folders `SnowflakeActivityLogAPIs`, `SnowflakeConnectionAPIs`, exceptions `<Entity>NotFound` | CVP_Snowflake_CS | 2/2 entities | Matches TC-ACT-01, TC-OTHER-01/02 partially |
| Call contract | `RunSnowflakeSQL(ConnectionTag, ModuleName = GetEntryEspaceName(), UserId = GetUserId(), SQLStatement)` always with tag `"VCOE"` | 31 of 31 call sites read in Salesforce_BL and SynchronizationSnowflake_BL (65 per map) | 31/31 | Matches TC-ACT-06 |
| Logging | Log entity per integration (UserId, ModuleName, Tag, SQL, WasSuccessful, StatusMessage) | SnowflakeActivityLogEntry | 1/1 | Matches TC-OTHER-04 (shape differs: no Tag text, `ConnectionTag` Text 50) |
| Status messages | Fixed English strings prefixed `CVP`: "CVP EXECUTED!", "CVP ERROR - ...", "CONNECTOR ERROR - ..." | RunSnowflakeSQL | 3/3 | New |
| Module naming | Integration module named `_BL`/`_CS` instead of `_IS`/`_Drv` | CVP_Snowflake_BL | 1/1 | Contradicts baseline section 2 naming |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| VCOE | Tag of the only Snowflake connection | Callers |
| Scheme | Snowflake schema (connector parameter name) | SnowflakeConnection.Scheme |
| ConnectionTag | Lookup key of a `SnowflakeConnection` (Text 16) | RunSnowflakeSQL |
| ResultingJSON | The query result serialised as JSON text by the extension | RunSnowflakeSQL |
