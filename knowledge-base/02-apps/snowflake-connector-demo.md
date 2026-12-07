# Snowflake Connector - Demo

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `SnowflakeConnectorDemo` v11.55.9 (Reactive, last modified 2025-03-02). Statements marked *(inferred)* or *(unverified)* were not read from the logic. The connector itself (`SnowflakeConnector`, Forge) is consumed by [cvp-connector-snowflake.md](cvp-connector-snowflake.md).

**Function (landscape row):** Reactive demo of the Forge Snowflake Connector: stores a query plus connection data, runs it with one of three authentication methods and renders the JSON response.

## 1. Purpose
Shows `SnowflakeConnector.RunQuery`, `RunQueryWithOAuth` and `RunQueryWithKeyPairAuthContent`. The user maintains a list of saved queries (`SnowflakeQueries`), edits one (`SnowflakeQueryDetail`: query, database, warehouse, scheme, account, role, host, port, extra parameters, user, authentication method) and runs it; `RenderedJsonResponse` displays the result with the `RenderJsonReactive` block.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| SnowflakeConnectorDemo | Reactive web app | End-User | 5 entities, 5 screens (all `Registered` except the error screens), 9 blocks, 3 server actions (`DoLogin`, `DoLogout`, `SnowflakeQueryCreateOrUpdate`) |

## 3. Data model
| Entity | Attributes | Notes |
|---|---|---|
| SnowflakeQuery | Id (Long), Query, Database, Warehouse, Scheme, Username, Account, Role, Host, Port, ExtraParametersForConnection (all Text), AuthenticationMethod (FK static) | Main record; no length set (Text default) |
| SnowflakeQuery_UsernameAndPassword | Id, SnowflakeQueryId, **Password** (Text) | 1:1 by auth method |
| SnowflakeQuery_OAuth | Id, SnowflakeQueryId, **Token** (Text) | |
| SnowflakeQuery_KeyPairAuth | Id, SnowflakeQueryId, **PrivateKey** (Text) | |
| AuthenticationMethod (static) | BrowserbasedSSO, KeyPairAuthentication, NativeSSOthroughOkta, OAuth, UsernameAndPassword | Only 3 methods are run by the connector calls |
Verified: `SnowflakeQueryCreateOrUpdate` saves the main record, then the secret record for the selected method.

## 4. Integrations, roles
- Consumes `SnowflakeConnector`, `BinaryData`, `RenderJsonReactive`, `OutSystemsUI`, `Users`. External system: Snowflake (any account entered by the user). No REST exposed, no timers, no site properties beyond platform ones. Roles: none custom, `Registered`.

## 5. Producers / consumers
Consumes the Snowflake Forge connector; consumed by nobody. A second, near-identical demo `SnowflakeConnectorDemoTest` exists in "Demos Reactive" ([platform-and-forge-components.md](platform-and-forge-components.md)).

## 6. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Passwords, OAuth tokens and private keys stored as clear Text in entities | os-standards §6: secrets never in code or data unencrypted | Encrypt at rest or keep only in a secret Site Property; do not use real credentials in this demo |
| MINOR | Entity attributes without length; `Scheme` (should be Schema) | Unbounded text, typo | Size and rename |
| INFO | Demo only; CVP uses its own `CVP_Snowflake_*` modules | Scope | Keep in Dev |

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Demo naming | See [chatgpt-demo.md](chatgpt-demo.md) | SnowflakeConnectorDemo | 1 | New |
| Auth-specific child entities | One 1:1 child entity per authentication method | SnowflakeQuery_OAuth / _KeyPairAuth / _UsernameAndPassword | 3/3 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Key-pair authentication | Snowflake login with a private key instead of a password | Static `AuthenticationMethod` |
