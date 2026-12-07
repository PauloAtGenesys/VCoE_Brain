# ChatGPT

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Modules `ChatGPT_ChatAI_CS` v11.55.7 (2025-02-07) and `ChatGPT_Configuration_CS` v11.54.41 (2024-01-12). Statements marked *(inferred)* or *(unverified)* were not read from the logic. Demo app: [chatgpt-demo.md](chatgpt-demo.md).

**Function (landscape row):** Forge-style connector to the OpenAI API (chat completions and legacy completions) exposed as server actions, with the API key held in a configuration module.

## 1. Purpose
Wraps `https://api.openai.com` so any app can call ChatGPT with one action: `ChatGPT_ChatCompletions(Message, ModelAI)`, `ChatGPT_ChatCompletions_Model(Message, Model)` (free model name), `ChatGPT_ChatCompletionsv1(Messages, ModelAI)` (full message list) and `ChatGPT_Completions(Message, ModelAI, MaxTokens)` (legacy, text completion). `ChatAI_FixAnswer` cleans the answer text (regex replace) and `UTF8Encode_CS.UTF8_Encode` fixes ISO-8859-1 / UTF-8 mismatch. Verified: `ChatGPT_ChatCompletions_Model` trims both inputs, raises `Abort Activity Change Exception` when message or model is empty or when the answer is empty, and sends a single message with role `assistant` (not `user`), taking the first choice *(looks like a defect or a quirk of the original component)*.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| ChatGPT_ChatAI_CS | Service | Foundation (connector, `_CS` suffix is a Forge choice; no business entities) | REST consumer `OpenAI` (`POST /v1/chat/completions`, `POST /v1/completions`), 5 server actions (3 public), 3 structures (error shapes, `StChatGPTMessages`), 3 static entities (model lists) |
| ChatGPT_Configuration_CS | Service | Foundation (configuration) | Site Property `ChatAI_SECRET_KEY` (Text) and public action `ChatAI_SECRET_KEY` returning it |

## 3. Static entities
| Entity | Public | Records |
|---|---|---|
| ChatAIModelsChatCompletions | Yes | gpt35_turbo, gpt35_turbo_0301, gpt35_turbo_0613, gpt35_turbo_instruct |
| ChatAIModelsCompletions | No | CODEX_Cushman001, CODEX_Davinci002, GPT3_Ada001 ... GPT3_Davinci003 (11, all retired by OpenAI) |
| DEPRECATED_ChatAIModelsChatCompletions | No | GPT35_Turbo, GPT4, GPT4_0314, GPT4_32k, ... (6) |

## 4. Settings and security
- `ChatAI_SECRET_KEY` (Text Site Property; value not recorded). The configuration module exposes a **public server action that returns the key** to any referencing module; marked secret in Service Center is *(unverified)*.
- No roles; no authorisation inside the actions: any module that references the connector can spend the OpenAI budget.
- Error handling: structures `API_ChatAI_Error`, `API_Invalid_request_error` for non-200 answers; timeouts not read.

## 5. Producers / consumers
| Producer | Consumers seen |
|---|---|
| ChatGPT_ChatAI_CS | ChatGPTDemo ([chatgpt-demo.md](chatgpt-demo.md)) |
| ChatGPT_Configuration_CS | ChatGPT_ChatAI_CS |
| UTF8Encode_CS (UTF8 Encode) | ChatGPT_ChatAI_CS |
No CVP module references it. (The SQL Sandbox calls OpenAI with its own REST consumer, see [sql-sandbox.md](sql-sandbox.md).)

## 6. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Public action returns the API key to consumers | os-standards §6: secrets never exposed | Remove the action; read the Site Property inside the connector only (or use `Authorization` header from the module) |
| MAJOR | No caller authorisation, quota or logging on a paid external API | Cost and data exposure | Add a role check and usage log |
| MINOR | Message sent as role `assistant` | Model sees its own message; quality issue | Use `user` |
| MINOR | Retired models in static entities; legacy completions endpoint | Calls fail | Retire and move to current models |
| MINOR | `_CS` suffix on a connector (should be `_IS`) | Naming against canvas | Rename on next major version |
| MINOR | Prompts to a third party: no data classification rule | Possible leakage of customer data | Document allowed content |

## 7. Open questions
1. Is this connector used anywhere in Prod, or superseded by another AI integration in the CVP family?

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Secrets | Secret held in a Site Property of a separate `_Configuration_CS` module | ChatGPT_Configuration_CS | 1 | New (Forge) |
| Deprecation | Retired static entities prefixed `DEPRECATED_` | DEPRECATED_ChatAIModelsChatCompletions, DEPRECATED_OutSystemsSampleData | 2 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| ChatAI | Name used by the connector for the OpenAI chat API | Module name |
