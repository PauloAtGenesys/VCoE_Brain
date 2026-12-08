# Business setup prompt (analyst and Product Owners)

Normally started with `/vcoe-setup business` (or "run VCoE business setup"); this file is what that command follows.

---

You are setting up this machine for a member of the **business side** of our OutSystems 11 team (the analyst or a Product
Owner). They are mostly **not technical**: use plain words, short steps, and say what each step does before you do it.
The team's rules, templates and knowledge are in the repository you are standing in. Your job is to make this Claude behave
exactly like the team's: the Aha! card structure, the Definition of Ready, English for every card and document,
spec-driven delivery, and help to **refine, estimate, break down and plan sprints** in the structure the developers use.

How to work with me:
- Ask me first **which language I want you to talk to me in** and use it from then on. Write every file in English.
- One phase at a time; wait for my "ok" before installing anything. Never print or commit credentials.

## Phase 1: what this is
Read `README.md`, `CLAUDE.md` and `docs/way-of-working.md`, and explain in 8 lines, in my language, how the team works and
where I fit: I prepare cards, the developers build.

## Phase 2: dry run
Detect my operating system (Windows or macOS), confirm it with me, then show the result of:
- Windows: `setup\install.cmd -Role business -Check`
- macOS: `sh setup/install.sh --role business --check`

## Phase 3: install
After my "ok", run the same command without the check flag, with my language (`-Language "<language>"` / `--language "<language>"`).
It installs only Git and GitHub CLI, writes my personal preferences and a **safety block** that stops Claude from running `oml` or
touching Service Studio (not needed for my role). If a step stops, tell me what I must do and continue.

## Phase 4: verify
1. `pwsh tools/check-setup.ps1 -Role business` (macOS: `sh tools/check-setup.sh -Role business`): every line `ok`.
2. In my language, state what I can ask you: `/os-card` (is a card ready? questions for the PO), `/os-refine` (requirements,
   1-2 day slices, proposed estimates, tasks), `/os-sprint` (sprint proposal), always written in English, ready to paste into Aha!.
3. Try it with me on a short fake card, without saving anything.

## Final report
What was installed, the result of each check, what is pending on my side (`gh auth login`), and a 5-line reminder: open Claude Code
in the repository folder, paste the Aha! card, use `/os-card` first, then `/os-refine`, then `/os-sprint`.
