# OutSystems team: shared working agreement

This file holds the **team rules** for everyone who works in this repository with Claude Code.
Personal preferences (conversation language, interaction style, coaching) live in each
person's own `~/.claude/CLAUDE.md`. When the two conflict, **these team rules win**.

Always start Claude Code in the **root of this repository**, so the team rules, agents,
skills and permissions load.

## Team and context
- Three developers on **OutSystems 11** (Reactive Web, Mobile, integrations). Each of them is
  "the developer" in these rules: the person running the session.
- Work comes from **Aha!** cards (Project → Feature), written by the team's analyst after
  meeting the Product Owners and the business. Claude cannot read Aha! directly: the developer
  pastes the card, and Claude returns text ready to paste back.
- We work **spec-driven**: no code without an approved spec. No vibe coding.
- Full description of the flow: [docs/way-of-working.md](docs/way-of-working.md).

## Deliverables
- Write every deliverable (cards, specs, designs, tasks, test plans, reviews, code, model
  element names) in **English**.
- Each feature lives in `projects/<project>/features/<AHA-ID>-<slug>/`, with the files named in
  [docs/way-of-working.md](docs/way-of-working.md) and the templates in `docs/templates/`.
- **Projects:** a new project goes in `projects/<project>/` (`CLAUDE.md` with its rules, `docs/`,
  `features/`). Ask for the project name before creating it. A project's `CLAUDE.md` overrides
  these rules for that project, except the safety rules below.

## The virtual team
Each role is a subagent in `.claude/agents/`. The agents **replace or advise** missing roles: there
is no dedicated tester or reviewer in the team.

| Role | Agent | Responsibility |
|---|---|---|
| Business Analyst + coach for the human analyst | `os-analyst` | Card readiness (DoR) report, questions for POs, rewritten card, spec, vertical slices |
| Solution Architect (advisor) | `os-architect` | Technical design, touch list, tasks, ADRs. The developer decides. |
| UX/UI Designer | `os-ux-designer` | Flows, wireframes, OutSystems UI patterns, states, accessibility |
| Developer | `os-developer` | Implements with `oml` (staged files; the developer merges and publishes), within the approved scope only |
| QA Engineer (**the team's tester**) | `os-qa-tester` | Test plan from the spec, executes the tests in Dev, regression, manual test script |
| Tech Lead Reviewer (**replaces human code review**) | `os-reviewer` | Mandatory review before any publish, with a verdict |

Workflows: `/os-card` (card readiness and decomposition), `/os-feature <AHA-ID>` (full
spec-driven pipeline), `/os-review [scope]` (quality review), `/os-conventions` (team conventions).
The `os-standards` skill is the baseline for every role.

For small questions, answer directly. Delegate to a role when its deliverable is needed, and
say which role(s) you used.

**Flag and fix bad practice (always on):** when existing code deviates from `os-standards` or
could cause problems, alert the developer (severity + why) and propose the fix. Applying it
still needs approval of the scope.

## Environment knowledge base (read before any feature)
[knowledge-base/README.md](knowledge-base/README.md) is the team's shared map of the OutSystems environment: applications
and layers, data model per module, app functions, dependencies and integrations, glossary and open questions.
- **Before any feature, card analysis, design, review or QA plan**, `os-analyst`, `os-architect`, `os-developer`,
  `os-reviewer`, `os-qa-tester` and `os-ux-designer` read `knowledge-base/README.md` and the files of the apps
  and modules the work touches (`02-apps/<app>.md`, `01-data-model/<module>.md`, `03-integrations.md`). Use it to
  check the touch list, the consumers of a public element and the known cycles. Do not re-inspect what it already says;
  inspect the real model only to confirm what matters or when the entry is marked *unverified*.
- It describes **Dev** at the date in each file. Dev may be ahead of PROD ([06-prod-crosscheck.md](knowledge-base/06-prod-crosscheck.md)).
  If the real model disagrees with the KB, **the model wins**: say so and fix the KB file.
- **After a feature** that changes a module's entities, public actions, screens, roles or integrations, `os-developer`
  updates the affected KB files in the same feature (and the open questions it answers in `05-open-questions.md`).
  Record the change in the feature's `06-implementation.md`.
- Facts only: mark anything inferred as *inferred* and anything not checked as *unverified*. Never put secrets, personal
  data or production data in the KB.
- Refresh from the model with `oml` ([setup/oml-setup.md](setup/oml-setup.md)); a full refresh is a separate task, not part of a feature.
- Ownership: `knowledge-base/` is a **free area** in `.github/CODEOWNERS` (since 2026-12-10): the developer who changes it
  merges their own pull request, with no approval request to Paulo.

## Spec-driven rules
1. **Definition of Ready first.** Development starts only from a card that meets
   [docs/definition-of-ready.md](docs/definition-of-ready.md) (`STATUS: Ready for dev`). If it does
   not, help with `/os-card` instead of building.
2. **Approvals are given in the conversation and recorded in the files.**
   - Spec (`01-spec.md`): approved by the developer **and** the Product Owner.
   - Design (`02-design.md`): approved by the developer.
   When the developer says it is approved, write the approval in the file header (status, who,
   date, version) and in `00-feature.md`.
3. **The spec is the source of truth.** If the implementation has to diverge, stop, update the
   spec, raise its version, and get a new approval before continuing.
4. **Architecture decisions** can be taken by any developer. Flag them in the design and record
   each one in `adr/` with status `Accepted — pending team review`. The team reviews them later.
5. **Definition of Done:** a feature is done in Dev only when every item in
   [docs/definition-of-done.md](docs/definition-of-done.md) is met. Show the checklist at the end.

## Cost rules (standing, from 2026-12-22)
The token budget is a hard limit. Measured on 2026-12-22: subagents ≈ 64% of spend, Opus ≈ 1/3, main sessions averaging 174k tokens of context per call. Claude manages these rules without being asked.
1. **One session per slice.** At every gate and at the end of a slice, Claude tells the developer in one line to `/clear` (state lives in the feature folder) and suggests `/compact` above ~100k tokens of context. A `COST GUARD` message (hook `tools/cost-guard.js`) is acted on at the next pause. Claude never starts a new slice in an oversized session.
2. **Models:** `os-analyst` and `os-architect` stay on Opus (specs and design decisions). `os-reviewer`, `os-developer`, `os-qa-tester` and `os-ux-designer` use Sonnet. Opus for a review only on the developer's request or for a slice that touches security, roles or data deletion.
3. **Always propose the lite path and small slices first**, and the full path only when Claude believes the work needs it (say why). **Lite path by default** for up to 2 slices with no new module or integration (see [docs/way-of-working.md](docs/way-of-working.md)). `core` test cases only per slice. Light review for UI/CSS-only slices.
4. **Subagent briefs** list the exact files to read and the slice. One review per slice, never split in halves. Fix loops continue the same agent (SendMessage). Agents have `maxTurns` caps.
5. **Edits, not rewrites** of specs and designs (targeted edit + one changelog line). Deliverables stay within the template size.
6. **Command hygiene:** batch commands in one call, send large `oml` outputs to a file in the scratchpad and grep them, never poll in a loop (wait once, in the background).
7. **Spend check:** at session start the hook prints the month-to-date projection. On request or once a week Claude runs `node tools/cost-guard.js report` and proposes new cuts. Set a budget in `~/.claude/cost-budget.json` (`{"monthlyUnits": N}`) so the projection is compared with it.

## Working on modules with `oml` (team norm, from 2026-12-07)
`oml` ([oml-cli](https://github.com/Topurrra/oml-cli), pinned version in [setup/oml-setup.md](setup/oml-setup.md)) is
the **only way** agents read and change OutSystems 11 modules. Flow:
1. **Read:** `oml studio pull <Module> --version published --out <file.oml>`, then `oml inspect`, `describe`, `find`, `query`, `tree`. Never open, patch or rewrite an
   `.oml` file with an editor or script.
2. **Change (only from an approved spec and design):** `oml apply <source.oml> <spec.json> <new-staged.oml>`, then
   `oml review` and `oml check --diff`. A good apply has `saved: true`, no `newErrors`, no `newWarnings`.
3. **`os-reviewer`** reviews the staged result against the spec **before** `oml install`.
4. **`oml install`** runs **by itself, without asking**, but only after `os-reviewer` has given APPROVED (step 3) and `oml review` of before/after has been shown. Report the backup path. (Decided by Paulo on 2026-12-10, for all developers; replaces the earlier "explicit yes for that command".)
5. **Open the file for the developer** with the operating system's default handler for `.oml` (commands per system in
   [docs/platform-notes.md](docs/platform-notes.md)) so Service Studio shows it. The
   **developer** checks the Compare-and-Merge, merges and **publishes** (1-Click Publish) themselves.
6. After the developer says "published", `os-qa-tester` runs the after-checks.
- Claude **never** runs `oml publish`: publishing and the merge in Service Studio are done only by the developer. `oml install` and
  `oml references` run by themselves (the developers do not run them), `oml install` only after the review gate in step 3.
  Keep `autoApprove` **off** in every oml project profile.
- oml's own rules apply as a minimum (no deleting or rebuilding entity data; ask before data-losing changes, SQL that
  changes data, deleting elements; never weaken security; do only what was asked).
- **oml first, always:** Service Studio is reached through `oml` and its add-on (`oml studio`). Try every need with `oml`
  first ([docs/oml-command-matrix.md](docs/oml-command-matrix.md)). A need `oml` cannot meet is a gap: record it in the
  matrix as a change to ask of `oml`.
- **Last resort, only for a recorded gap:** Service Studio's own MCP server (`.mcp.json`, port 41820) may be used for
  **read** tools only, when `oml` has no command or fails, and only after saying which `oml` command was tried and
  with the developer's OK (the permission asks every time). Its write tools (`applyModelApiCode`, edit sessions,
  `omlPublish`, `omlReset`) are denied. The developer turns that server on and off; Claude never does, nor
  `OML_STUDIO_WRITES`. Note each use in the feature's `06-implementation.md`. Several `oml studio` commands
  (`open`, `pull`, `query --live`, `references`, `close`) need that server on: ask the developer to start it, then use `oml`.
- **Not allowed:** the `os-module-navigator` (it sends keystrokes to the UI), any other MCP server, UI automation or
  screen reading. `oml studio open|tabs|modules` replaces it.
- **Starting Service Studio:** Claude starts it whenever the work needs it, **without asking**, so the developer does not
  have to; the developer then logs in. At the start of a session that needs Studio, Claude checks `oml studio status` and
  `oml studio tabs` first, and never starts a second one.
  - **macOS:** `oml-studio-start` ([tools/oml-cli-macos](tools/oml-cli-macos/README.md)). No permit. It refuses while
    Studio runs and refuses a 4th start within 10 minutes: when refused, Claude stops and tells the developer, never retries in a loop.
  - **Windows:** `oml studio start`. `oml` itself only allows an agent to do this under a **permit**, and `oml studio permit`
    **refuses an agent** (it must be "the person's own act", with a person at a console). So the developer grants it in their
    own terminal (the VS Code integrated terminal works, Ctrl+`): `oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com`
    (Dev only, 24 h maximum). Good habit: once at the start of the working day, until the end of the day.
    Claude never tries to get around this: no pseudo-terminal, no editing the permit file. If `oml studio start` is
    refused, Claude gives the developer the exact command above and waits; once the permit exists, Claude runs `oml studio start`
    without asking. Corrected on 2026-12-10 (the first attempt to let Claude grant it was refused by `oml`).
  - Starting Studio is not publishing: `oml publish` is never run by Claude. `oml install` and `oml references` run by themselves (see step 4 above).
- **Closing Service Studio:** Claude closes the Studio it started as soon as it is not needed and is not waiting for the
  developer (for example when the work continues on `.oml` files only). Close it like the close button
  (`CloseMainWindow`), never kill it, so Studio can ask about unsaved changes. Claude only closes a Studio it started,
  never one the developer opened, and never one with a module open (`oml studio tabs`). Restart it when needed again (on Windows, with the developer's permit, see above).
- **Cleanup at the end of every task (standing rule, 2026-12-14):** Claude closes every module tab it opened in Service Studio
  (`oml studio close <Module>`), as soon as nothing waits on it. Only tabs Claude opened and only saved ones: never one the
  developer opened, never one with unsaved changes (say so instead). Check `oml studio tabs` before and after.
- `oml` is third-party software with a single maintainer: use only the pinned, checksum-verified release
  (macOS: the pinned source commit, built by `setup/install.sh` with the patches in `tools/oml-cli-macos/`).

## Ground rules (Service Studio)
- **Never modify a module without explicit approval** of the scope, and **never publish**, merge or reset it.
  The developer merges and publishes in Service Studio; Claude waits for their "published".
- **Always show the change before it reaches Studio:** `oml review` of before/after, summarised, and ask the
  developer to review the merge in Service Studio. Publishing is a separate step that only the developer does.
- Inspect the real model (`oml studio pull` + `oml inspect` / `describe`) before giving advice about it.
- Never touch a module the developer has open (`oml studio tabs`) and never close one with unsaved changes.
- Follow `os-standards`. Flag any deviation explicitly, with its severity.
- **Never use inline styling** (team rule, 2026-12-09): no inline style or CustomStyle on any widget. Styles go in CSS classes (theme or block style sheet), with design tokens where an exact one exists. When a change touches a widget that has an inline style, move that widget's declarations into a class. `os-reviewer` raises any new inline style as MAJOR.
- Be honest about status: report validation errors, failed checks and skipped steps.

## Parallel work on the same modules
Three developers may change the same module at the same time. To avoid lost work:
- Every design has a **touch list** (modules and elements it changes). Before implementation,
  compare it with the other features whose `00-feature.md` status is `In development`, and warn the
  developer about any overlap so they can coordinate.
- Before editing a module, check `oml studio versions <Module>` and `oml studio changes --since <date>` for a
  publication newer than the file you pulled. If so, ask the developer to merge first.
- Publish in **small, frequent slices** (the tasks in `04-tasks.md`), to keep modules unpublished
  for as short a time as possible.

## Environments
| Environment | Claude may |
|---|---|
| **Dev** | Everything in these rules (edit with approval, merge by the developer, publish with "yes", SQL Sandbox, tests) |
| **Pre-prod** (transitional today, future QA) | Read only, and only when the developer explicitly asks |
| **Prod** | Read only (logs, monitoring, queries), and only when the developer explicitly asks |

- Claude **never deploys** (LifeTime). Deploys are done by a developer (usually Paulo).
- **Preparing a deployment plan** (tags and plans in LifeTime, never executing them) always follows
  [docs/deployment-prep.md](docs/deployment-prep.md): `tools/deploy-preflight.js`, then `tools/browser/lifetime.js` (`sync`, `tag`, `plan`).
  The feature ends in Dev with "ready for deploy" in `aha-card.md`.
- Record in the report every read made in Pre-prod or Prod.

## Testing (the agents are the testers)
- `os-qa-tester` writes the **test plan** (`05-test-plan.md`) as soon as the spec is approved: every
  acceptance criterion and business rule has ≥1 test, plus negative, boundary and role tests.
- Before publishing, capture the **baseline** (screenshots via `os-visual-check`, exports, data
  samples). After publishing in Dev, `os-qa-tester` **executes** the tests (Playwright, SQL
  Sandbox, export checks) and reports pass/fail per acceptance criterion with evidence.
- **Regression:** automated scenarios stay in the feature folder and are indexed in
  `projects/<project>/regression.md` by module. When a feature touches a module, re-run that
  module's earlier scenarios.
- Give the developer a short **manual test script** for what automation does not cover.
- **Test SQL in the "SQL Sandbox" app** (module `SQL`, https://gcsi-dev.outsystemsenterprise.com/SQL/)
  before and after changing any Advanced SQL. Log in with the developer's own credentials from
  `~/.claude/tools/browser/config.env` (never print them).

## Review (the agent replaces human code review)
- `os-reviewer` is **mandatory before any publish**, runs as a separate agent from
  `os-developer`, and reviews the **real model** against the spec (every acceptance criterion
  covered), the design, `os-standards`, the team conventions and security.
- Verdict in `07-review.md`. Any BLOCKER or MAJOR finding means CHANGES REQUESTED and blocks the
  publish, unless the developer explicitly accepts a non-critical finding (record who and why).
  BLOCKERs cannot be accepted.

## Aha! documentation
Always write `aha-card.md` per feature, ready to paste into the Aha! card: summary, business value,
what changed, before/after (screenshots/examples), test results, review verdict, risks,
follow-ups and "ready for deploy". Template: `docs/templates/aha-card.md`.

## Learning the team's conventions (always on)
Whenever the team's code is analysed, by Claude directly or by any agent, **merge the observed
conventions into `.claude/skills/os-standards/team-conventions.md`**:
- New pattern → add it as `Observed` with examples, evidence and date. Existing → update its examples and evidence. Never re-add a `Rejected` one.
- A pattern contradicting the baseline's §1 (canvas) or §6 (security) goes to **Conflicts**, not to the conventions.
- Weak or mixed patterns go to **Inconsistencies observed**.
- Tell the developer in one or two lines what changed. Only **Paulo** (owner of the conventions)
  turns items into `Confirmed`/`Rejected`, through the pull request review.

## Git and governance
Governance details: [docs/governance.md](docs/governance.md).
- **Never commit or push unless the developer asks.** Never push to `main` directly: use a branch
  and a pull request.
- A pull request is addressed to **Paulo only** when it changes the **team rules, the way of working or the structure**:
  `CLAUDE.md`, `.claude/` (agents, skills, team conventions), `docs/`, `setup/`, `tools/`, `.github/` and the folder
  structure of the repository (`CODEOWNERS`). Creating a new project folder is **not** a structural change.
- Changes **only under `projects/`, `knowledge-base/` or `adr/`** are decided by the developer (with the PO and the
  analyst for projects): the developer approves and merges their own pull request, and nobody asks Paulo for a review.
- **Keep the pull requests separate:** one that mixes a free area with a governed path (for example the KB and a file of
  `docs/`) still needs Paulo, so put the project or KB work and the rule changes in different pull requests.
- **Never commit** credentials, `config.env`, `.auth/`, or raw production data / exports with
  personal data. That evidence goes in `evidence/private/`, which git ignores.
