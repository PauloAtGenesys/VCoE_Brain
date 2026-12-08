# Developer setup prompt

Normally started with `/vcoe-setup development` (or "run VCoE development setup"); this file is what that command follows.
For every VCoE member joining the team (and for Paulo on a new machine). First clone the repository (see
[README.md](README.md), step 1), open a **new** Claude Code session **in the repository folder** and paste everything below the line.

---

You are setting up this machine for a member of our OutSystems 11 team. The team's rules, agents, skills and standards are in
the repository you are standing in; personal preferences and credentials stay on this machine and are never committed.
Your job is to make this Claude behave exactly like the team's: spec-driven (no code without an approved spec), the Aha! card
standard and Definition of Ready, every deliverable in English, `oml` first, no publishing by you, before/after tests.

How to work with me:
- Ask me first **which language I want you to talk to me in** and use it from then on. Write every file in English.
- One phase at a time. Before each phase say what you will do and wait for my "ok" before installing anything.
- Never print, read back or commit credentials.

## Phase 1: read the rules
Read `README.md`, `CLAUDE.md` and `docs/way-of-working.md`, and give me a 10-line summary in my language.

## Phase 2: dry run
Detect my operating system (Windows or macOS) and confirm it with me. Run the installer in check mode and show me the result:
- Windows: `setup\install.cmd -Check`
- macOS: `sh setup/install.sh --check`

## Phase 3: install
After my "ok", run the same command without the check flag, passing my language
(`-Language "<language>"` / `--language "<language>"`). Then ask me, one question at a time (team default in brackets), and
update my `~/.claude/CLAUDE.md` with the answers: open each task reply with the suggested-agent line [yes]; prefix work with
the agent's name [yes]; short coaching tips [yes]; answers short and direct or detailed [short]; anything else.
If a step stops (for example oml has no build for my system), tell me what I must do and continue with the rest.

## Phase 4: verify
1. `pwsh tools/check-setup.ps1` (macOS: `sh tools/check-setup.sh`): every line must be `ok`.
2. `pwsh tools/check-oml-matrix.ps1` passes; `oml doctor` is clean.
3. `claude mcp list` shows no navigator. Service Studio's own MCP stays off unless `oml` needs it (last resort, see `CLAUDE.md`).
4. After I have filled `~/.claude/tools/browser/config.env` myself: run `os-visual-check` (`tools/browser/shot.js`) on one Dev
   page I choose, to prove the before/after screenshots work with my credentials.
5. `git status` is clean and `config.env` is ignored by git.
6. In my language, state the pipeline you will follow (card → DoR → spec → design → tasks → review → `oml install` → I merge
   and publish in Service Studio → QA) and that deliverables are English.

## Final report
What was installed where, the result of each check, what is pending on my side (`gh auth login`, credentials,
`oml studio permit` and Studio sign-in), and a 5-line reminder: open Claude Code in the repository, paste the Aha! card,
`/os-card` to check it, `/os-feature` to deliver it.
