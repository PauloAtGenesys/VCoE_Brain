# MCP Server

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth; core actions read). 3 modules, all v11.55.85, last modified 2026-08-28. Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Hosts configurable Model Context Protocol (MCP) servers on OutSystems: a back-office UI to define servers, prompts, resources and tools, and a public JSON-RPC / SSE endpoint, protected by an OAuth bearer token (JWT), that AI clients call; tools are executed by calling an `InternalMCP` REST API of the target business app.

## 1. Purpose
Lets a developer expose OutSystems apps to LLM clients (Claude, Copilot, ...) without writing a protocol server. The admin UI (`MCPServer`) creates an **MCP server** (name used in the URL, instructions, version, flags `HasPrompts / HasResources / HasTools / AllowsSSE`, draft flag), then adds **prompts** (arguments, role-based messages), **resources** (URI, MIME type, optional binary) and **tools** (name, description, JSON input schema, plus app name and API key for the internal call). The REST service `mcp` (`/rest/mcp/{ServerName}/`) implements the protocol (`initialize`, `prompts/list|get`, `resources/list|read`, `tools/list|call`, `notifications/initialized`); each call validates the bearer token, the JSON-RPC envelope and the server name. A tool call posts to `https://<host>/{AppName}/rest/InternalMCP/{FunctionName}` with the stored API key; the response (list of content items) is returned as the MCP result. Convention documented in the `CallTool` action comment: the business app must expose an API named `InternalMCP` with one POST method per tool whose name equals the tool name.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| MCPServer | Reactive web app | End-User | 9 screens, 10 blocks, `DoLogin`/`DoLogout`, 1 client action, structure `InstallationStep` |
| MCPServer_CS | Service | Core (entities + protocol logic) | 14 entities, 23 structures, 26 server actions, REST `mcp` (exposed), REST `internal_tool_calling` (consumed), 1 timer, 4 site properties |
| MCPServer_Auth | Service | Foundation (auth) | `ValidateBearerToken` (public), REST `mcp_auth` (`GET /oauth-protected-resource`), 6 site properties |

## 3. Data model (MCPServer_CS)
| Entity | Public | Attributes (type) |
|---|---|---|
| MCPServer | Yes | Id (Long), Name (150), Instructions (1000), Version (50), HasPrompts, HasResources, HasTools, AllowsSSE, IsDraft (Boolean), CreatedOn (DateTime) |
| Prompt | Yes | Id, MCPServerId, Name (150), Description (500), CursorPointer (254) |
| PromptArgument | Yes | Id, PromptId, Name (150), Description (500), IsRequired |
| PromptMessage | Yes | Id, PromptId, Order, RoleId (static `Role`), Message (5000) |
| Resource | Yes | Id, MCPServerId, Name (50), URI (250), Description (1000), MimeType (50), CursorPointer |
| ResourceBinary | Yes | ResourceId (PK = FK), Filename (250), Binary |
| Tool | Yes | Id, MCPServerId, Name (50), Description (1000), InputSchema (2000), CursorPointer |
| ToolInternalCallInfo | Yes | ToolId (PK = FK), AppName (250, mandatory), ApiKey (250) |
| Session | No | Id, MCPServerId, McpSessionId (50), ClientName (150), Version (50), CreatedOn |
| SSEClient | No | Id, ClientURL (250), CreatedOn |
| MCPLog | No | Id, Timestamp (Long), LogTypeId, SessionId, Description (250) |
| Static: ErrorCode (Code, Error: ParseError, InvalidRequest, MethodNotFound, InvalidParams, InternalError), LogType (Initialization, ToolsList, ToolCall, ResourcesList, ResourceRead), Role (Assistant, System, User; PK `Role` Text) | | |
Expose Read Only not reported by the reader; wrappers are `<Entity>CreateOrUpdate` / `<Entity>Delete` (public) with a `Source` structure input. Delete rules not read *(unverified)*. Binary data is correctly in a separate 1:1 entity (`ResourceBinary`).

## 4. Business rules (verified in logic)
- `CheckToken(Authorization)` calls `MCPServer_Auth.ValidateBearerToken`; invalid -> status 401, header `WWW-Authenticate: Bearer realm="mcp", resource_metadata="https://mediaweb-creations.outsystemscloud.com/MCPServer_Auth/rest/mcp_auth/oauth-protected-resource"` and raises `MethodNotAllowedException`.
- `ValidateBearerToken`: header must start with `Bearer `; `JWT.ReadAndValidateToken` with expected audience, issuer, key id and signature key from the Site Properties; verifies audience, issuer, lifetime and signature; reads claims `sub` -> UserId and `scope` -> Scope; any exception -> invalid (fail closed). The `Scope` is returned but **not checked** by `CheckToken`/`Request`.
- `ValidateServer(ServerName)`: server must exist and not be a draft, else 404.
- `ToolsCall`: JSONata (`JSONata_EXT.Transform`) extracts `name` and `arguments`; tool looked up by name and server; 404 if missing; `CallTool` posts to the internal API using the tool's `AppName` + `ApiKey`.
- `PurgeAbandonedDrafts` timer (daily 03:00) removes servers still in draft *(inferred from the name)*.
- Every request is logged (`LogMessage` with the raw request body, `MCPLOG-ENTRY`).

## 5. Integrations
| Direction | Name | Detail |
|---|---|---|
| Exposed | `mcp` (REST) | `GET /{ServerName}/` `InitializeSSE`; `POST /{ServerName}/` `Request`, 2 methods |
| Exposed | `mcp_auth` (REST) | `GET /oauth-protected-resource` (RFC 9728 metadata, structure `ProtectedResourceMetadata`) |
| Consumed | `internal_tool_calling` | `POST https://hso-dev.outsystems.app/{AppName}/rest/InternalMCP/{FunctionName}` (apikey header) |
| Forge | JWT, JSONata_EXT (via JSONata Transformation), HTTPRequestHandler, BinaryData, InjectHTML, JSONPrettyFormatReactive, MarkdownTextWidget, OutSystemsUI, Users | see [platform-and-forge-components.md](platform-and-forge-components.md) |
No LLM is called by this app: the LLM client is the caller.

## 6. Site Properties
| Module | Name | Type | Purpose |
|---|---|---|---|
| MCPServer_Auth | Auth_ExpectedAudience, Auth_ExpectedIssuer, Auth_SignatureKey, Auth_SignatureKeyId | Text | JWT validation parameters. Whether `Auth_SignatureKey` is marked secret is not visible in the model *(unverified)*; values not recorded |
| MCPServer_CS | MCPServer_BearerToken | Text | Legacy static bearer token *(inferred: no longer read by `CheckToken`)* |
| MCPServer_CS | PaginationRecords | Integer | Page size for list calls (cursor pagination) |

## 7. Screens (MCPServer, Reactive)
| Screen | Role | What the user does |
|---|---|---|
| MCPServers | Registered | List and create servers |
| MCPServerDetail | Registered | Edit server, add prompts / resources / tools |
| PromptDetail, ResourceDetail, ToolDetail | Registered | Edit a prompt (arguments, messages), resource (binary), tool (schema, app name, API key) |
| InstallationGuide, Documentation | Registered | Step-by-step guide for client setup (`GuideCheckbox`, `InstallationStep`); markdown / JSON-formatted docs |
| Login, InvalidPermissions | Anonymous + Registered | Platform login |
Roles: only `Registered`; there is no admin role.

## 8. Producers / consumers
| Producer | Consumers seen |
|---|---|
| MCPServer_CS | MCPServer (UI), MCPServer_Auth (reads MCPServer, Resource) |
| MCPServer_Auth | MCPServer_CS (`ValidateBearerToken`) |
| JWT, JSONata_EXT, InjectHTML, JSONPrettyFormatReactive, MarkdownTextWidget | MCPServer* only (JWT: MCPServer_Auth; JSONata_EXT: MCPServer_CS) |
Referenced by no CVP module.

## 9. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| BLOCKER | Hardcoded environment URL in the 401 `WWW-Authenticate` header (`mediaweb-creations.outsystemscloud.com`) | Wrong host in any other environment; clients cannot discover the auth server | Build from `GetOwnerURL` / a site property |
| MAJOR | Any `Registered` user can create servers, tools and prompts; wrappers `ToolCreateOrUpdate`, `ToolDelete`, ... (public) have no role check | os-standards §6: server-side authorisation | Add an `MCPAdmin` role and check it in every wrapper |
| MAJOR | Token `scope` and `sub` are read but never enforced; any valid token reaches any server and any tool | No per-server or per-tool authorisation | Enforce scope per server / tool; map `sub` to an audit field |
| MAJOR | `ToolInternalCallInfo.ApiKey` stored as plain Text(250) in an entity that is public | Secrets in data, readable by any consumer | Encrypt (`Encrypt`) or store in a vault / secret site property |
| MAJOR | `MCPLOG-ENTRY` logs the full JSON-RPC request body | Tool arguments may carry business or personal data | Log method and ids only |
| MINOR | REST consumer base URL `https://hso-dev.outsystems.app` and a second host in the 401 header: the app was moved between environments | Inconsistent endpoints | Use per-environment effective URL |
| MINOR | Dead Site Property `MCPServer_BearerToken` | Secret-like setting left behind | Remove |
| MINOR | Unclear delete rules and Expose Read Only on the public entities | Consumers could bypass wrappers | Verify |

## 10. Open questions
1. Which business apps already expose `InternalMCP` and which MCP servers are live in Prod?
2. Is `InitializeSSE` (GET) protected by `CheckToken` too? Not read.
3. Is `Auth_SignatureKey` a secret Site Property and which identity provider issues the tokens?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Module naming | `<App>`, `<App>_CS`, `<App>_Auth` (auth split into its own Service module) | MCPServer, MCPServer_CS, MCPServer_Auth | 3/3 | New (`_Auth` is not in the baseline suffix list) |
| Wrapper naming | `<Entity>CreateOrUpdate` / `<Entity>Delete` (no underscore) | PromptCreateOrUpdate, ToolDelete | 9/9 | New (differs from `<Entity>_CreateOrUpdate` used in CVP Core) |
| Site property naming | Group prefix `Auth_` for related settings | Auth_ExpectedAudience, Auth_SignatureKey | 4/4 | Matches os-standards §2 |
| Documentation | Integration contract written as a comment in the action | CallTool comment (InternalMCP) | 1/1 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| MCP | Model Context Protocol: standard for AI clients to list and call tools, prompts and resources | App purpose |
| InternalMCP | Name of the REST API a business app must expose so MCP Server can call its tools | `CallTool` comment |
| SSE | Server-sent events channel (`AllowsSSE`, `InitializeSSE`) | REST `mcp` |
| JSON-RPC | Envelope of every MCP request (`ValidateJSONRPC`) | MCPServer_CS |
