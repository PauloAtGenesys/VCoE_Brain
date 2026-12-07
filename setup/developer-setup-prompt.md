# Developer setup prompt

For every developer joining the team (and for Paulo on a new machine). Open a **new** Claude Code
session in your home folder and paste everything below the line.

---

You are setting up Claude Code on this machine for a developer of our OutSystems 11 team. The team's
shared brain (rules, agents, skills, conventions, standards, project knowledge) is a GitHub
repository. Personal preferences and credentials stay on this machine and are never committed.

How to work with me during this setup:
- Ask me first which language I want you to use with me, and use it from then on. Write every file in English.
- Do one phase at a time. Before each phase, say what you will do; wait for my "ok" before you
  install anything, write files outside the folders named here, or change Claude Code settings.
- Never print, read back or commit credentials.
- At the end, report what you did, what you skipped and what you could not verify.

## Phase 0: questions and prerequisites
Ask me:
1. My **operating system**: Windows or macOS. It decides the Module Navigator version.
2. Where to clone the **team repository**, https://github.com/PauloAtGenesys/VCoE-os-development-team-brain
   (private: if I have no access, stop and tell me to ask Paulo). Default folder:
   `~/Developer/os-team-brain`, or `%USERPROFILE%\Developer\os-team-brain` on Windows.

Then check, and tell me what is missing, with the install command for my OS:
- Git (Windows: Git for Windows), Node.js LTS, **uv** (Python tool manager), GitHub CLI `gh` (for
  pull requests), Claude Code CLI `claude`, and **Service Studio 11** with its MCP Server.
- Windows: `winget install --id Git.Git -e`, `winget install --id OpenJS.NodeJS.LTS -e`,
  `winget install --id astral-sh.uv -e`, `winget install --id GitHub.cli -e`.
- macOS: `brew install git node uv gh`.
- Then `gh auth login` (I log in myself in the browser).
If a `git clone` or `git push` fails with HTTP 400: `git config --global http.postBuffer 524288000`.

## Phase 1: clone the team repository
1. Clone it to the folder I chose and show me its top-level structure.
2. Read `README.md`, `CLAUDE.md` and `docs/way-of-working.md`, and give me a 10-line summary of how
   the team works, so I know what the rules are.
3. In `tools/browser`: `npm install` and `npx playwright install chromium`.

## Phase 2: Module Navigator (by operating system)
The navigator is a local MCP server that drives Service Studio to search, open and close modules,
so the official `servicestudio` MCP can work on them. It is installed **per machine**, outside the
team repository, and registered at **user scope** with the name `os-module-navigator` (the team
rules and permissions use that name). It sends keystrokes to Service Studio: read its README and
skim `src/` before the first run, and tell me if anything looks unsafe.

**Windows:** source https://github.com/osman-yasser/OutSystemsServiceStudioNavigator (Python 3.12, uv).
```powershell
cd $env:USERPROFILE\Developer
git clone https://github.com/osman-yasser/OutSystemsServiceStudioNavigator.git
cd OutSystemsServiceStudioNavigator; uv sync
```
Ask me to start Service Studio, sign in, and leave an environment tab open with no dialog showing.
Run `uv run os-nav-diagnose` and show me the result. Then register it:
```powershell
claude mcp add -s user os-module-navigator -- uv --directory "$env:USERPROFILE\Developer\OutSystemsServiceStudioNavigator" run --quiet os-module-navigator
```

**macOS:** the macOS port is private: https://github.com/PauloAtGenesys/os-module-navigator-macos.
If I don't have access, stop this phase and tell me to ask Paulo for it.
```sh
cd ~/Developer
git clone https://github.com/PauloAtGenesys/os-module-navigator-macos.git
cd os-module-navigator-macos && uv sync && uv run pytest
claude mcp add -s user os-module-navigator -- uv run --directory "$HOME/Developer/os-module-navigator-macos" os-module-navigator
```
Tell me to give **Accessibility** and **Screen Recording** permission (System Settings → Privacy &
Security) to the app that runs Claude Code (Terminal or VS Code), then restart it.

Both: to update later, `git pull` and `uv sync` in the navigator folder.

## Phase 3: personal layer
1. **Personal preferences.** Ask me, one question at a time, and suggest the team's usual choice in
   brackets:
   - language for the conversation [Portuguese (PT-PT)];
   - whether to open each task reply with the suggested agent line (`🧭 Agente sugerido: …`) [yes];
   - whether to prefix work with the agent's name (`os-developer: …`) [yes];
   - whether I want short coaching tips on using Claude Code (`💡 Dica:`), at most one per reply [yes];
   - how I like answers: short and direct, or detailed [short];
   - anything else about how I like to work with Claude.
   Then write `~/.claude/CLAUDE.md` from `setup/personal-CLAUDE.template.md` in the team repo, with my
   answers. If the file already exists, back it up first and show me the difference.
   If I want coaching tips, create `~/.claude/coaching-tips.md` with a header and an empty list.
2. **Credentials.** Create `~/.claude/tools/browser/config.env` (Windows:
   `%USERPROFILE%\.claude\tools\browser\config.env`) from `tools/browser/config.env.example`: same keys,
   **empty values**. Restrict it to my user (macOS: `chmod 600`; Windows:
   `icacls "<path>" /inheritance:r /grant:r "$($env:USERNAME):(R,W)"`). Tell me where it is.
   **I fill in my own credentials myself**; every developer uses their own accounts. Never read it back.
3. Do not create memory files; memory builds up as we work.

## Phase 4: verify
1. Start a check from the team repository folder (Claude Code must always be opened there):
   - the 6 agents (`os-analyst`, `os-architect`, `os-ux-designer`, `os-developer`, `os-qa-tester`,
     `os-reviewer`) and the skills (`os-standards`, `os-card`, `os-feature`, `os-review`,
     `os-conventions`, `os-visual-check`, `servicestudio-mcp-oml`) are available;
   - `claude mcp list` shows `servicestudio` (project, from `.mcp.json`; approve it on first use) and
     `os-module-navigator` (user) as connected.
2. Tell me to check the port in the Service Studio **MCP Server** dialog (expected `41820`) and that
   **"allow automatic merge and publish" is OFF**. If the port differs, tell me (do not edit the
   team `.mcp.json`; I will add a personal override).
3. Navigator: call `get_service_studio_status`, then `search_modules` for a module name I give you.
   Open it only after my "ok", then close it again.
4. After I have filled `config.env`: run `os-visual-check` (`tools/browser/shot.js`) on one Dev page I
   choose, to prove that the shared scripts work with my personal credentials.
5. `git status` in the team repository must be clean, and `git check-ignore` must confirm that
   `config.env` would be ignored.

## Final report
What was installed where (team repository / navigator / personal files), the results of each check,
what is pending on my side, and a 5-line reminder of how to start work: open Claude Code in the team
repository, paste the Aha! card, use `/os-card` to check it and `/os-feature` to deliver it.
