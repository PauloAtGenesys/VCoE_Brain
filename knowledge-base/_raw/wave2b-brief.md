# Wave 2b common brief (for the analysing agents)

READ-ONLY analysis of OutSystems 11 modules from local `.oml` files with `oml`. Do NOT use Service Studio or its MCP.
Never start, open or close Service Studio. Never run: `oml apply`, `install`, `publish`, `references`, `pull`, `studio start`,
`studio permit`, `new`, `migrate`. Never open, patch or rewrite an `.oml` with an editor or script.

Tools
- `oml` is at `C:\Users\presende\tools\oml-2.6.0\app\bin\oml.exe` (call it by full path). Skill/rules: `C:\Users\presende\tools\oml-2.6.0\app\skill\SKILL.md`; help: `oml --help`, `oml doc --search "<words>"`, `oml <command> --help`.
- Modules: `C:\Users\presende\oml-data\dev-modules\<Application>\<Module>.oml` (one folder per application).
- Map of all modules (project `kb`): `oml map overview --project kb`, `oml map brief --module <Name> --project kb`, `oml map uses|impact|data|api ...`.
- Per module: `oml inspect <file.oml> --own --only entities,actions,screens,blocks,...`, `oml describe <file.oml> <Element> ...`, `oml find`, `oml tree`. Read the logic of important actions, not only names. Output is JSON: read with care, limit output (head, filters), do not dump whole files repeatedly. Use `oml batch` or one call with several steps to save turns.

Format to follow EXACTLY: read `knowledge-base/02-apps/cvp-core-value-framework.md` and one file in `knowledge-base/01-data-model/CVP_VF_*.md`, plus `knowledge-base/00-landscape.md`. Reuse, do not redo: `projects/cvp-core-automation/docs/00-recon.md` and existing files in `knowledge-base/`.

FULL DEPTH per module: entities (attributes with type/mandatory, PK/FK, relations, delete rules, public/read-only exposure, static entity records), server/service actions (inputs/outputs, purpose; business rules found in logic), structures, REST/SOAP exposed and consumed, Advanced SQL purpose, timers, site properties (names, types, defaults; never record secret values), roles and permission checks, dependencies (producers consumed, referrers), screens and blocks (UI modules: main screens, flows, what the user does).

WRITE (English; facts only; mark "inferred" / "unverified"; write incrementally after each module):
- `knowledge-base/01-data-model/<module>.md` per module that owns entities (entity tables, static records, Mermaid erDiagram).
- `knowledge-base/02-apps/<app-slug>.md` per application (slug = lowercase, hyphens): purpose, each module, business concepts, business rules, integrations, roles, producer/consumer table, deviations from os-standards (severity, why, fix), open questions; END with "## Observed conventions" (Area | Convention | Examples | Evidence n/total | New / Matches TC-xx / Contradicts TC-xx), "## Glossary terms" (Term | Meaning | Evidence) and a one-line "**Function (landscape row):**" near the top.
- Do NOT edit `00-landscape.md`, `04-glossary.md`, `team-conventions.md` or any file outside your assigned apps: another agent writes in parallel; the lead consolidates.
- Modules that oml cannot load (OutSystems-protected): note name and references only.
Final reply (max 12 lines): files written, apps/modules covered, key findings (BLOCKERs first), modules that failed to read, questions for the developer.

## Wave 3 additions (UI apps, services, tools)
- For UI / end-user apps, add per app: the screens and flows (what the user does on each), roles and who may open them, REST/Service Actions consumed (which Core app, which action), Site Properties, theme used, external systems (Eloqua, Salesforce, Snowflake, LLM), and the data it creates through Core wrappers. Draw one Mermaid flowchart of the main user journey when the app has more than 5 screens.
- For platform, Forge, theme, demo and sandbox apps (OutSystems UI, Charts, Silk UI, Highcharts, JWT, Demos, Dublin Template, ...): ONE short file per app (purpose, version/source, who consumes it from the CVP family via `oml map uses|impact`). No deep analysis. OutSystems-protected modules: name and references only.
- Folders are under `C:\Users\presende\oml-data\dev-modules\<App>`; skip an app whose folder is missing and say so.
- Existing KB files for CVP Core apps are in `knowledge-base/02-apps/`: link to them (relative links) instead of repeating their content.
