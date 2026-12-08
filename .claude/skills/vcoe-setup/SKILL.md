---
name: vcoe-setup
description: Run the VCoE setup on this machine for a team role, so this Claude works exactly like the team's (spec-driven, Aha! card standard, English deliverables, oml first, before/after tests). Use when the user says "run VCoE development setup", "run VCoE setup", "install the VCoE setup" or types /vcoe-setup. Role "development" is available; "analyst" and "product-owner" are not written yet.
argument-hint: [development | analyst | product-owner]
---

# VCoE setup

Role: `$ARGUMENTS` (empty or "development" = the development setup). Take the role from the user's words too
("run VCoE development setup" = `development`).

## Roles
| Role | Status | Procedure |
|---|---|---|
| `development` | available | `setup/developer-setup-prompt.md` |
| `analyst`, `product-owner` | **not written yet** | Say so, point to `setup/analyst-setup-aha-card-coach.md` for the analyst, and stop. Do not improvise a setup. |

## development
1. Check you are in the root of the team repository (`CLAUDE.md` and `setup/install.ps1` exist). If not, tell the user to
   clone `PauloAtGenesys/VCoE_Brain` (see `setup/README.md`) and open Claude Code in that folder; stop.
2. Read `setup/developer-setup-prompt.md` and follow it from "Phase 1" to the final report, exactly: one phase at a time,
   the user's "ok" before anything is installed, dry run (`-Check` / `--check`) before the real run.
3. Ask the user's language first and use it for the conversation. Every file you write is in English.
4. Never read or print credentials, never turn on Service Studio's MCP, never publish, never commit unless asked.
