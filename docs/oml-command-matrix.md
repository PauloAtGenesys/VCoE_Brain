# oml command matrix

Service Studio and OutSystems modules are reached through `oml` and its add-on (`oml studio`) **first**. A need that `oml`
cannot meet is a **gap** below. For a gap, and only then, Service Studio's own MCP server may be used as a **last resort**
(read tools only, developer's OK each time, see `CLAUDE.md`); the gap is also a change to ask of `oml`. The `os-module-navigator` is not used.
Tested with oml 2.6.0 (the latest release at the time), Service Studio 11.55.100, environment Dev. Platform tested: Windows 11.
macOS / Linux: **unverified** (see [platform-notes.md](platform-notes.md)). Re-check with `pwsh tools/check-oml-matrix.ps1`
(`sh tools/check-oml-matrix.sh` on macOS/Linux; add `-Studio` / `--studio` for the rows that need a signed-in Studio).

## Machine-checked rows
`tools/check-oml-matrix.ps1` runs every row of the block below. Fields: `id | scope | command | accepted exit codes | text that must appear`.
Placeholders: `{fx}` fixture module, `{spec}` spec file, `{staged}` staged copy, `{mod}` a small Dev module (`-Module`, default `SandboxMP1`),
`{pulled}` pulled file, `{since}` seven days ago. Scopes: `offline` (no Studio), `studio` (needs `oml studio status` ready, reads the server only),
`absent` (the command must still NOT exist: when oml gains it, move the row to a real scope), `manual` (never run by the script).

```matrix
R01|offline|oml --version|0|"oml":"2.6.0"
R02|offline|oml commands --check|0|"ok":true
R03|offline|oml doctor --selftest|0|"selfTest"
R04|offline|oml spec check {spec} --module {fx}|0|"ok":true
R05|offline|oml apply {fx} {spec} {staged}|0|"saved":true
R06|offline|oml validate {staged}|0|"errorCount":0
R07|offline|oml inspect {staged} --own --only entities|0|Probe
R08|offline|oml describe {staged} Probe|0|ServerEntity
R09|offline|oml find Probe {staged}|0|"name":"Probe"
R10|offline|oml query {staged} "Root { Entities { Name } }"|0|Probe
R11|offline|oml tree {staged} Probe --depth 1|0|"type":"Entity"
R12|offline|oml check {staged}|0|"summary"
R13|offline|oml check --diff {fx} {staged}|0,1|"summary"
R14|offline|oml review {fx} {staged}|0|"added"
R15|studio|oml studio status|0|"ready":true
R16|studio|oml studio tabs|0|"tabs"
R17|studio|oml studio apps --limit 5|0|"applications"
R18|studio|oml studio modules --filter {mod}|0|"modules"
R19|studio|oml studio versions {mod}|0|"publishedVersion"
R20|studio|oml studio pull {mod} --version published --out {pulled}|0|"sha256"
R21|studio|oml studio consumers {mod}|0|"consumers"
R22|studio|oml studio changes --since {since}|0|"changes"
R23|studio|oml studio search "Customer" --limit 3|0|"elements"
R24|absent|oml studio merge x.oml|2|Unknown oml studio verb
R25|absent|oml studio messages|2|Unknown oml studio verb
R26|absent|oml studio close X --discard|2|Unknown option --discard
R27|absent|oml references X --list|2|Unknown option --list
```

## Matrix
Result: **ok** = ran on this machine (exit code shown); **gap** = oml 2.6.0 cannot do it. Rows marked "MCP on" were run with Service Studio's MCP server on (developer's choice) and the `oml-cli` dialog approved.

| Operation | Old route | oml command | Exit | Result |
|---|---|---|---|---|
| Check the tool and the setup | none | `oml --version`, `oml commands --check`, `oml doctor --selftest`, `oml doctor` | 0 | ok (R01-R03; `doctor` warns that Studio's own MCP is off: expected) |
| Is Studio ready and signed in | MCP tool + navigator `get_service_studio_status` | `oml studio status` | 0 | ok (R15). Bare `oml studio` exits 2 while Studio's own MCP is off, so use `status` |
| Which modules are open | MCP `listOpenModules` / navigator `get_open_modules` | `oml studio tabs` | 0 | ok (R16) |
| Find apps and modules in the environment | MCP `searchApps` / navigator `search_modules` | `oml studio apps`, `oml studio modules --filter <text>` | 0 | ok (R17, R18) |
| Published versions, who changed what | navigator `search_modules` (changed / by) | `oml studio versions <Module>`, `oml studio changes --since <date>` | 0 | ok (R19, R22) |
| Who consumes a module or element | MCP read tools | `oml studio consumers <Module>`, `oml studio uses <Element>`, `oml studio search "<text>"` | 0 | ok (R21, R23; `uses` not run) |
| Application dependencies / API | MCP read tools | `oml studio deps <App>`, `oml studio api <App>` | 0 | ok (`deps` run once on a Dev app; not in the script) |
| Get a module's model (published) | MCP `getDataModel`, `getServerAction`, `getScreen`, ... | `oml studio pull <Module> --version published --out <file.oml>` | 0 | ok (R20) |
| Read entities, actions, screens, roles | MCP `get*` tools | `oml inspect <file> --own [--only ...]`, `oml describe <file> <Element>`, `oml find`, `oml query <file> "<ModelQL>"`, `oml tree` | 0 | ok (R07-R11) |
| Validate a module | MCP `getValidationMessages` | `oml validate <file>`, `oml check <file>` | 0 | ok (R06, R12) |
| Change a module (staged file) | MCP `applyModelApiCode` + edit session | `oml spec check <spec> --module <src>`, `oml apply <src> <spec> <staged>` | 0 | ok (R04, R05) |
| Compare before / after | MCP read + manual | `oml check --diff <before> <after>`, `oml review <before> <after>` | 0 or 1 (1 = a finding introduced) | ok (R13, R14) |
| Put the staged file in place | `omlMerge` | `oml install <staged> <target>` (automatic after the review is APPROVED) | not run | not run: forbidden for this task (install). The developer opens the file and merges |
| Publish | `omlPublish` | none for Claude: the user publishes in Service Studio (`oml publish` is refused while Studio's own MCP is off) | n/a | by design |
| Open a module from the server in Studio | navigator `open_module` | `oml studio open <Module>` | 0 | ok (needs Studio's MCP on and the developer's approval of the `oml-cli` dialog) |
| Save the open copy of a module | MCP tool | `oml pull <Module> --out <file>` | 0 | ok (MCP on) |
| Live query of the open module | MCP `runQuery` | `oml query <Module> "<ModelQL>" --live` | 0 | ok (MCP on) |
| TrueChange messages of the open module | MCP `getValidationMessages` | `oml studio check <Module>` | 0 | ok (MCP on; 0 errors, 21 warnings on SandboxMP1) |
| Refresh references | `omlRefreshReferences` | `oml references <Module>` | 0 | ok (MCP on). It leaves the tab **unsaved**; no `--list` option |
| Close a module tab | navigator `close_module` | `oml studio close <Module>` | 2 when unsaved | ok: refuses with unsaved changes, as expected. **Gap:** no way to discard (`--discard`) without the denied `omlReset` |
| Read a module offline on Service Studio 11.55.102.15 (observed 2026-12-22) | MCP read tools | `oml inspect`, `describe`, `query <file>` (and, by the same self-test, `apply`, `validate`, `check`) | 1 | **gap**: the self-test fails (`REST openapi`: `MissingMethodException`, constructor of `ServiceStudio.Plugin.REST.Parser.SwaggerParser20` not found), so every command that loads a model offline stops. Workaround that worked: `oml studio start`, `oml studio open <Module>`, then `oml query <file.oml> "<ModelQL>" --live` (and `oml studio pull`, `oml studio close`). Fields and types: `oml query ... --live --fields <Type>`; Reactive screens and blocks are under `MobileFlows` (`Nodes`), not `WebFlows` |
| Merge a staged copy into the open module | `omlMerge` | none in 2.6.0 (`oml studio merge` does not exist) | 2 | **gap** (R24) |
| Studio messages after a merge | MCP `getValidationMessages` | none in 2.6.0 (`oml studio messages` does not exist) | 2 | **gap** (R25) |
| Close discarding changes | MCP `omlReset` | none in 2.6.0 (`oml studio close --discard`) | 2 | **gap** (R26) |
| Start / permit Studio | manual | `oml studio start` (needs the developer's `oml studio permit`) | 0 | ok (started on this machine; sign-in done by the user) |
| Visual checks of the deployed app | Playwright (`tools/browser`) | unchanged: not a route to the model | n/a | kept: drives the deployed app, not Service Studio |

## Retired routes (history)
Retired in this change (the Studio MCP stays only as the last resort above; the navigator is not needed, `oml studio` covers it): the `servicestudio` MCP (`.mcp.json`, port 41820, tools `createSessionToken`, `listOpenModules`, `get*`, `applyModelApiCode`,
`startOmlEditSession`, `omlMerge`, `omlRefreshReferences`, `omlPublish`, `omlReset`), the `os-module-navigator` MCP (`get_service_studio_status`,
`get_open_modules`, `search_modules`, `open_module`) and the `servicestudio-mcp-oml` skill. `oml` itself still calls Service Studio's own MCP for
`open`, `pull`, `query --live`, `references`, `close`: that is oml's internal use, switched off here, hence the gaps above.

## Search exceptions
When searching the project for old routes, the word "navigator" in element names of the apps (for example `*NavigatorItem`,
`*Navigators` block flows, section navigators in the knowledge base and in `team-conventions.md`) is an app element,
not the retired `os-module-navigator` MCP. It is always an exception. Old route hits that count: `mcp__servicestudio`,
`os-module-navigator`, port `41820` outside this file, and the MCP tool names listed above.

## Gaps in oml (changes to ask the maintainer)
1. Merge a staged copy into an open module without Studio's own MCP, with a report of Studio's messages.
2. Close a tab discarding changes (`close --discard`) and a way to list references (`references --list`).
3. `oml studio open|pull|close|check`, `oml query --live` and `oml references` need Studio's own MCP (port 41820) and a dialog approval; they should work through the add-on (port 48720).
4. Bare `oml studio` should exit 0 when the add-on is ready and Studio's own MCP is off.
5. Self-test on Service Studio 11.55.102.15 fails on the REST parser constructor (`SwaggerParser20`), which blocks every offline model command (inspect, describe, apply, validate, check). Update oml for this Studio build, and make the self-test fail only the features it covers (a REST problem should not stop reads).
