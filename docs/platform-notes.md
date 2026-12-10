# Platform notes (Windows, macOS, Linux)

Skills, agents and `CLAUDE.md` are written OS-neutral: they name `oml` commands only. Anything that differs by system is here.
Each team member's system is chosen in the install step (`setup/developer-setup-prompt.md`, Phase 2).
Verified: **Windows 11**; **macOS** (Apple Silicon, Service Studio 11.55) for install, `oml studio`, `pull`, `inspect`, `validate`. Linux: **unverified** (and `oml` / Service Studio support per system is `oml`'s own).

| Need | Windows (PowerShell 7) | macOS (zsh) | Linux (bash) |
|---|---|---|---|
| Open a `.oml` with the default handler | `Start-Process "<file.oml>"` | `open "<file.oml>"` | `xdg-open "<file.oml>"` |
| Run the matrix check | `pwsh tools/check-oml-matrix.ps1 [-Studio]` | `sh tools/check-oml-matrix.sh [--studio]` | same as macOS |
| Home / temp folder | `$env:USERPROFILE`, `$env:TEMP` | `$HOME`, `$TMPDIR` | `$HOME`, `/tmp` |
| Path separator | `\` (forward slash also works in most tools) | `/` | `/` |
| Environment variable | `$env:NAME = "x"` | `export NAME=x` | `export NAME=x` |

Rules for instructions: no drive letters, `.exe`, `start ""`, or shell-specific syntax inside skills and agents; give the variants here.
Every launcher script has a PowerShell form (`.ps1`, runs with `pwsh` everywhere) next to a `sh` wrapper.


## Install
| | Windows | macOS |
|---|---|---|
| Installer | `setup\install.cmd` (PowerShell 7 via winget) | `sh setup/install.sh` (Homebrew) |
| oml 2.6.0 | win-x64 build, SHA-256 checked | built from source at the pinned commit + macOS patches ([tools/oml-cli-macos](../tools/oml-cli-macos/README.md)) |
| Start Service Studio with oml | `oml studio start` (agent: needs an `oml studio permit`, granted by Claude itself) | `oml-studio-start` (no permit) |
| Setup check | `pwsh tools/check-setup.ps1` | `sh tools/check-setup.sh` |
| Start the day | `pwsh tools/start-day.ps1` | `sh tools/start-day.sh` |
