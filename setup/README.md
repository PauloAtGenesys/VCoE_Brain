# Installing the team setup

For every VCoE member (Windows or macOS). The installer makes your Claude Code work **exactly like the team's**:
the rules (spec-driven, Aha! card standard, English deliverables, oml first, before/after tests) live in this repository and
are loaded because you always start Claude Code in its root. Only your conversation language is personal.

## 1. Get the repository
1. Install Git, GitHub CLI and **PowerShell 7** (the installer and the checks need it), and run `gh auth login`.
   - Windows: `winget install --id Git.Git -e`, `winget install --id GitHub.cli -e` and `winget install --id Microsoft.PowerShell -e`.
     Then open a **new** terminal (the one where you type `pwsh`).
   - macOS: `brew install git gh` and `brew install --cask powershell`.
   - Claude Code itself must be installed too (https://claude.com/claude-code).
2. `gh repo clone PauloAtGenesys/VCoE_Brain` (private: if you have no access, ask Paulo).

## 2. Ask Claude to run it (simplest)
Open Claude Code **in the repository folder** and type:

```
/vcoe-setup development      (developers)
/vcoe-setup business         (analyst and Product Owners: the same setup)
```

or say **"run VCoE development setup"** / **"run VCoE business setup"**. Claude asks your language, shows a dry run, and installs after your "ok".
The business role installs only Git and GitHub CLI, blocks `oml` and Service Studio, and adds `/os-card`, `/os-refine` and `/os-sprint`
(see [../docs/estimation-and-sprint.md](../docs/estimation-and-sprint.md)).

## 2b. Or run the installer yourself (from the repository root)
| System | Dry run (changes nothing) | Install |
|---|---|---|
| Windows | `setup\install.cmd -Role <role> -Check` | `setup\install.cmd -Role <role>` |
| macOS | `sh setup/install.sh --role <role> --check` | `sh setup/install.sh --role <role>` |

`<role>` is `development` (default) or `business`.

Windows needs PowerShell 7; `install.cmd` installs it with winget if missing. Options: Windows `-Language "<language>"`, `-Yes`;
macOS `--language "<language>"`, `--yes`.

It installs prerequisites (asking first), pins `oml` to the version in [oml-setup.md](oml-setup.md) (SHA-256 checked),
writes your personal preferences, prepares the browser tests (Playwright) and runs the checks.
It never reads or prints credentials, never turns on Service Studio's MCP and never publishes.

## 3. What you do yourself
`gh auth login`; fill your own credentials in `~/.claude/tools/browser/config.env`; sign in to Service Studio when Claude
starts it. Windows only: `oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com` first, in your own terminal (macOS needs no permit).

## 4. Check at any time
`pwsh tools/check-setup.ps1` (macOS: `sh tools/check-setup.sh`) proves the setup is the team's. Run it after every `git pull`.
Then open Claude Code **in the repository folder** and ask: "Which rules are you following, and in what language are the deliverables?"

## Change your language
Edit the line `Talk to me in **<language>**` in `~/.claude/CLAUDE.md`. Deliverables stay in English.

## Known limits
oml 2.6.0 has no macOS build: on a Mac the installer stops at that step and says so. macOS support is untested.
