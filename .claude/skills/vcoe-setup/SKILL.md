---
name: vcoe-setup
description: Run the VCoE setup on this machine for a team role, so this Claude works exactly like the team's (spec-driven, Aha! card standard, English deliverables). Use when the user says "run VCoE development setup", "run VCoE business setup", "run VCoE setup", "install the VCoE setup" or types /vcoe-setup. Roles: development (developers), business (analyst and Product Owners).
argument-hint: [development | business]
---

# VCoE setup

Role: `$ARGUMENTS`, or taken from the user's words ("run VCoE development setup" = `development`). The analyst and the
Product Owners share one role: `business` (accept `analyst` and `product-owner` as the same thing). If no role is clear, ask.

## Roles
| Role | Who | Procedure | Installer flag |
|---|---|---|---|
| `development` | the developers | `setup/developer-setup-prompt.md` | `-Role development` / `--role development` |
| `business` | analyst, Product Owners | `setup/business-setup-prompt.md` | `-Role business` / `--role business` |

## Steps
1. Check you are in the root of the team repository (`CLAUDE.md` and `setup/install.ps1` exist). If not, tell the user to
   clone `PauloAtGenesys/VCoE_Brain` (see `setup/README.md`) and open Claude Code in that folder; stop.
2. Read the procedure file of the role and follow it from its first phase to its final report, exactly: one phase at a time,
   the user's "ok" before anything is installed, dry run (`-Check` / `--check`) before the real run.
3. Ask the user's language first and use it for the conversation. Every file you write is in English.
4. Never read or print credentials, never turn on Service Studio's MCP, never publish, never commit unless asked.
