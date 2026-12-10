# Governance of this repository

This repository is the team's central brain: rules, agents, skills, conventions, standards and the
knowledge of every project.

## Who decides what

| Area | Paths | Decided by | Approval in the pull request |
|---|---|---|---|
| Team rules | `CLAUDE.md` | Paulo | **Paulo** (code owner) |
| Agents and skills | `.claude/` | Paulo | **Paulo** |
| Team conventions | `.claude/skills/os-standards/team-conventions.md` | Paulo (Claude proposes `Observed`) | **Paulo** |
| Shared docs, standards, templates | `docs/`, `setup/` | Paulo | **Paulo** |
| Shared tooling | `tools/`, `.github/` | Paulo | **Paulo** |
| Projects: structure, features, specs, designs, tests, evidence | `projects/` | Developer + PO + analyst | None: the developer merges |
| Environment knowledge base | `knowledge-base/` | The developer who changes it (from 2026-12-10) | None: the developer merges |
| Architecture decisions | `adr/` | Any developer (team reviews later) | None: the developer merges |

Paulo is asked for review **only** for team rules, the way of working and structural changes (the governed paths above,
including the folder structure of the repository). Creating a new project is not a structural change. A pull request that
mixes a free area with a governed path still needs Paulo: keep them in separate pull requests.

Who owns what is defined **only** in [`.github/CODEOWNERS`](../.github/CODEOWNERS). To give other
people autonomy later (for example over conventions or rules), add them to that file; nothing else
needs to change.

## GitHub settings (repository → Settings → Rules / Branches, on `main`)
- Require a pull request before merging.
- Required approvals: **0** (so a `projects/`-only pull request can be merged by its author).
- **Require review from Code Owners: on** (so governed paths need Paulo).
- Block force pushes and deletions.
- Paulo, as admin, may bypass the rule for his own pull requests on governed paths (GitHub does not
  let an author approve their own pull request).

## Rules for Claude
- Never commit or push unless the developer asks; never push to `main`.
- Branch names: `feature/<AHA-ID>-<slug>`, `conventions/<date>`, `rules/<topic>`, `adr/<nn>-<slug>`.
- Never commit secrets, `config.env`, `.auth/`, or raw production data with personal data.

## Architecture decision review
ADRs are written when a developer takes an architecture decision (`Accepted — pending team review`).
In the team review, each one becomes `Confirmed` or gets a follow-up. See [../adr/README.md](../adr/README.md).
