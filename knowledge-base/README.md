# Knowledge base of the OutSystems environment (CVP platform)

Single shared map of the environment, for every person and agent, to read **before any feature**.
Source: Service Studio Dev (gcsi-dev), read only, through `oml` and Service Studio read tools. Dates: 2026-12-07.
Status: **draft v0**; facts only, "inferred" / "unverified" marked. Dev may be ahead of PROD: see `06-prod-crosscheck.md`.

| File / folder | What it holds |
|---|---|
| [00-landscape.md](00-landscape.md) | The 92 applications of PROD, grouped by layer, with their modules and function |
| [01-data-model/](01-data-model/) | One file per module that owns entities: attributes, relations, static records, ER diagram |
| [02-apps/](02-apps/) | One file per application: purpose, modules, screens and flows, business rules, roles, integrations, deviations |
| [03-integrations.md](03-integrations.md) | Dependencies between apps, cycles, runtime and external integrations (Snowflake, Salesforce, Eloqua, LLM, AWS...) |
| [04-glossary.md](04-glossary.md) | Business and technical terms |
| [05-open-questions.md](05-open-questions.md) | What nobody could answer from the model; answer here |
| [06-prod-crosscheck.md](06-prod-crosscheck.md) | Dev vs PROD per application |
| [_raw/](_raw/) | Raw catalogs and working notes (not authoritative) |

Orchestrator: **CVP App Backoffice** ([02-apps/cvp-app-backoffice.md](02-apps/cvp-app-backoffice.md)): the operator console. The engine is **CVP Core Automation** (pipelines EOP and RV, driven by `CVP Core Timer Controller`).
How to refresh: `oml studio pull --app <App>` (Studio started with the developer's permit), then `oml map build kb --in <folder>`; see [../setup/oml-setup.md](../setup/oml-setup.md).
