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
  pull requests), Claude Code CLI `claude`, and **Service Studio 11** (its own MCP Server stays off).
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

## Phase 2: oml (by operating system)
`oml` and its Service Studio add-on (`oml studio`) are the **only** route to OutSystems modules and to
Service Studio (CLAUDE.md, `docs/oml-command-matrix.md`). Nothing else is installed for it: no extra MCP server.
1. **Detect my operating system** (Windows / macOS / Linux) and ask me to confirm it. Then follow the matching
   section of `setup/oml-setup.md` (pinned version, checksum, PATH) and `docs/platform-notes.md` (open a file, paths,
   launchers). If `oml` has no build for my system, stop this phase and tell me.
2. Run `oml doctor --selftest` and `oml doctor` and show me the result.
3. Tell me to run, in my own terminal, `oml studio permit --until <HH:mm> --environment <dev host>` (you never grant
   a permit yourself), then run `oml studio start`; I sign in to Service Studio. `oml studio status` must say `ready`.
   Service Studio's own MCP server (Edit > MCP Server) stays **off** by default; I turn it on only when `oml` needs it
   (last resort, see CLAUDE.md). Do not install the Module Navigator.
*(Full per-OS install flow: to be written; this phase only holds the place.)*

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
     `os-conventions`, `os-visual-check`) are available;
   - `claude mcp list` shows `servicestudio` (project, last resort) and no navigator.
2. `pwsh tools/check-oml-matrix.ps1` (or `sh tools/check-oml-matrix.sh`) passes on my machine.
3. `oml studio status` says `ready`; `oml studio tabs` shows what I have open (do not close anything).
4. After I have filled `config.env`: run `os-visual-check` (`tools/browser/shot.js`) on one Dev page I
   choose, to prove that the shared scripts work with my personal credentials.
5. `git status` in the team repository must be clean, and `git check-ignore` must confirm that
   `config.env` would be ignored.

## Final report
What was installed where (team repository / oml / personal files), the results of each check,
what is pending on my side, and a 5-line reminder of how to start work: open Claude Code in the team
repository, paste the Aha! card, use `/os-card` to check it and `/os-feature` to deliver it.
