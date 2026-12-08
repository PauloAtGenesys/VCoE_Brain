# OutSystems team brain

The central brain of the team's AI-assisted delivery on **OutSystems 11**: shared rules, the virtual
team of Claude Code agents, skills, OutSystems standards, team conventions, and the knowledge of
every project. Everyone works with the same rules and conventions; personal preferences and
credentials stay on each machine.

## How we work (in one minute)
- Work comes from **Aha!** cards (Project → Feature), written by the analyst in a
  [standard format](docs/aha-card-standard.md).
- **Spec-driven:** card meets the [Definition of Ready](docs/definition-of-ready.md) → spec approved
  by developer + PO → design approved by the developer → small vertical slices → mandatory AI review
  → merge and publish in Dev by the developer → AI test execution → [Definition of Done](docs/definition-of-done.md).
- Agents fill the missing roles: `os-qa-tester` is the tester, `os-reviewer` is the code reviewer,
  `os-architect` advises, `os-analyst` coaches the analyst.
- Full flow: [docs/way-of-working.md](docs/way-of-working.md). Rules Claude enforces: [CLAUDE.md](CLAUDE.md).

## Structure
| Path | What it is | Changes approved by |
|---|---|---|
| `CLAUDE.md` | Team rules for Claude Code | Paulo |
| `.claude/agents/` | `os-analyst`, `os-architect`, `os-ux-designer`, `os-developer`, `os-qa-tester`, `os-reviewer` | Paulo |
| `.claude/skills/` | `os-standards` (+ `team-conventions.md`), `os-card`, `os-feature`, `os-review`, `os-conventions`, `os-visual-check`, `os-refine`, `os-sprint`, `vcoe-setup` (`/vcoe-setup development|business`), `vcoe-start` (`/vcoe-start`) | Paulo |
| `setup/` | **Installer** (`install.cmd` / `install.ps1` for Windows, `install.sh` for macOS), oml pin, personal template: start at [setup/README.md](setup/README.md) | Paulo |
| `.claude/settings.json` | Shared permissions (`oml` commands) | Paulo |
| `docs/` | Way of working, card standard, DoR, DoD, governance, templates | Paulo |
| `tools/browser/` | Playwright scripts for testing in Dev (credentials are personal, outside the repo) | Paulo |
| `projects/` | One folder per Aha! project: context, features, specs, tests, evidence | Developer + PO + analyst |
| `adr/` | Architecture decisions, reviewed by the team afterwards | Developers |

Governance and GitHub settings: [docs/governance.md](docs/governance.md), [setup/github-settings.md](setup/github-settings.md).

## Getting started
- **Developer (Windows or macOS):** open a new Claude Code session and paste
  [setup/developer-setup-prompt.md](setup/developer-setup-prompt.md). Always open Claude Code in this
  repository's root folder afterwards.
- **Analyst:** use the claude.ai project described in [setup/analyst-project.md](setup/analyst-project.md).

## Daily use (developer)
| I want to… | Do |
|---|---|
| Check if a card is ready, or improve it | `/os-card` + paste the card |
| Deliver a feature | `/os-feature <AHA-ID>` + paste the card |
| Resume a feature | `/os-feature projects/<project>/features/<AHA-ID>-<slug>` |
| Review a module | `/os-review <module>` |
| Learn / show / propose conventions | `/os-conventions` |

## Never in this repository
Credentials (`config.env`, `.auth/`), raw production data or exports with personal data (use
`evidence/private/`, which is ignored), personal preferences.
