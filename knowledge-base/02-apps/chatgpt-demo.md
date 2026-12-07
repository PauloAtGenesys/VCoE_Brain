# ChatGPT - Demo

Source: Dev (gcsi-dev), local `.oml` read with `oml` (read-only), 2026-12-07, os-architect (Wave 3, normal depth). Module `ChatGPTDemo` v11.55.44 (Reactive, last modified 2026-03-26). Statements marked *(inferred)* or *(unverified)* were not read from the logic.

**Function (landscape row):** Reactive demo chat screen that calls the ChatGPT connector ([chatgpt.md](chatgpt.md)) to show a conversation UI.

## 1. Purpose
Sample that shows how to consume `ChatGPT_ChatCompletions` with a model chosen from the `ChatAIModelsChatCompletions` static entity. The `Home` screen is a chat with scroll-down and focus helpers (client actions `ScrollDown`, `SetFocus_Async`) and OutSystems UI `MessageStatus` / `AnimationType` components; `Screen1` is a template leftover.

## 2. Modules
| Module | Type | Layer | Holds |
|---|---|---|---|
| ChatGPTDemo | Reactive web app | End-User | 2 screens (`Home` Anonymous + Registered, `Screen1` Registered), 1 block (`Menu`), 2 client actions, 2 site properties (platform) |

## 3. Integrations, roles, data
- Consumes `ChatGPT_ChatAI_CS` (`ChatGPT_ChatCompletions`, static `ChatAIModelsChatCompletions`) and `OutSystemsUI`. No entities, REST, timers. Roles: none; `Home` is open to `Anonymous`.
- Data created: none (the conversation lives in a local list *(inferred)*).

## 4. Producers / consumers
Consumes ChatGPT_ChatAI_CS; consumed by nobody.

## 5. Deviations from os-standards
| Sev | Deviation | Why | Fix |
|---|---|---|---|
| MAJOR | Anonymous screen can trigger paid OpenAI calls through the connector | Cost / abuse | Require `Registered` or remove from Prod |
| INFO | Demo app in the Dev catalog | Scope rule: demos are out of the PROD landscape | Keep in Dev only |

## Observed conventions
| Area | Convention | Examples (module -> element) | Evidence (n/total) | New / Matches TC-xx / Contradicts TC-xx |
|---|---|---|---|---|
| Demo naming | `<Component> - Demo` application with module `<Component>Demo` | ChatGPT - Demo, Snowflake Connector - Demo, Reactive Drag & Drop & Sort -Demo | 3 | New |

## Glossary terms
| Term | Meaning | Evidence |
|---|---|---|
| none new | | |
