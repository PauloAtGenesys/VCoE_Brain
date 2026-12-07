# Secret Manager Local Service

Source: Dev (gcsi-dev), local `.oml` header and references read with `oml` (read-only), 2026-12-07, os-architect (Wave 3). **Module `SecretManager_IS` (Service, v11.53.27, last modified 2022-11-30) is OutSystems-protected: `oml` cannot load it. Only name, version and reverse references are recorded.**

**Function (landscape row):** Local service module of the OutSystems "Secret Manager" integration (Integration Manager / Integration Builder family): provides integration modules with a local store / accessor for secrets used by generated integrations *(inferred from the name; unverified)*.

## 1. Modules
| Module | Type | Version | Layer (by suffix) |
|---|---|---|---|
| SecretManager_IS | Service | 11.53.27.61662 | Foundation (`_IS`) |

## 2. Producers / consumers
No module in the local Dev set references `SecretManager_IS`. The team's own integrations keep secrets in Site Properties (for example `ChatAI_SECRET_KEY` in [chatgpt.md](chatgpt.md), `OpenAI_SecretKey` in [sql-sandbox.md](sql-sandbox.md), the JWT keys in [mcp-server.md](mcp-server.md)) or even in entities ([snowflake-connector-demo.md](snowflake-connector-demo.md), `ToolInternalCallInfo.ApiKey`), so this component is **not used** as the team's secret store.

## 3. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| INFO | Secrets handled ad hoc in the team's apps while a vault-style component is installed | os-standards §6 asks for secret Site Properties or a vault | Decide a single approach (secret Site Properties, or this component) and record it as an ADR |

## 4. Open questions
1. Is the component usable for the team's secrets, or only for platform-generated integrations?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| none new | | | | |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| Secret Manager | Platform component for storing integration secrets | Module name |
