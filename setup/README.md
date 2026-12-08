# Installing the team setup

For every VCoE member (Windows or macOS). The installer makes your Claude Code work **exactly like the team's**:
the rules (spec-driven, Aha! card standard, English deliverables, oml first, before/after tests) live in this repository and
are loaded because you always start Claude Code in its root. Only your conversation language is personal.

## 1. Get the repository
1. Install Git and GitHub CLI (`winget install --id Git.Git -e` and `winget install --id GitHub.cli -e` on Windows;
   `brew install git gh` on macOS) and run `gh auth login`.
2. `gh repo clone PauloAtGenesys/VCoE_Brain` (private: if you have no access, ask Paulo).

## 2. Ask Claude to run it (simplest)
Open Claude Code **in the repository folder** and type:

```
/vcoe-setup development
```

or just say **"run VCoE development setup"**. Claude asks your language, shows a dry run, and installs after your "ok".
Setups for the analyst and the product owners come later (`/vcoe-setup analyst`, `/vcoe-setup product-owner`).

## 2b. Or run the installer yourself (from the repository root)
| System | Dry run (changes nothing) | Install |
|---|---|---|
| Windows | `setup\install.cmd -Check` | `setup\install.cmd` |
| macOS | `sh setup/install.sh --check` | `sh setup/install.sh` |

Windows needs PowerShell 7; `install.cmd` installs it with winget if missing. Options: Windows `-Language "<language>"`, `-Yes`;
macOS `--language "<language>"`, `--yes`.

It installs prerequisites (asking first), pins `oml` to the version in [oml-setup.md](oml-setup.md) (SHA-256 checked),
writes your personal preferences, prepares the browser tests (Playwright) and runs the checks.
It never reads or prints credentials, never turns on Service Studio's MCP and never publishes.

## 3. What you do yourself
`gh auth login`; fill your own credentials in `~/.claude/tools/browser/config.env`;
`oml studio permit --until <HH:mm> --environment gcsi-dev.outsystemsenterprise.com` and sign in to Service Studio.

## 4. Check at any time
`pwsh tools/check-setup.ps1` (macOS: `sh tools/check-setup.sh`) proves the setup is the team's. Run it after every `git pull`.
Then open Claude Code **in the repository folder** and ask: "Which rules are you following, and in what language are the deliverables?"

## Change your language
Edit the line `Talk to me in **<language>**` in `~/.claude/CLAUDE.md`. Deliverables stay in English.

## Known limits
oml 2.6.0 has no macOS build: on a Mac the installer stops at that step and says so. macOS support is untested.
