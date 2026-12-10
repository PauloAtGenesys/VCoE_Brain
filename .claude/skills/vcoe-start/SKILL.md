---
name: vcoe-start
description: Start the working day on this machine: update the team repository, check the setup, (developers) check oml and Service Studio, and list the features in progress. Use when the user types /vcoe-start or says "start the working day", "começar o dia", "good morning, start", or opens the day's work. Works for the development and business roles.
argument-hint: [development | business]
---

# Start the working day

Role: `$ARGUMENTS`, otherwise detected from the personal file (`My role: business` = business, else development).

1. Check you are in the root of the team repository (`CLAUDE.md` and `tools/start-day.ps1` exist). If not, tell the user to open Claude Code in that folder; stop.
2. Run `pwsh tools/start-day.ps1` (add `-Role business` if the role is business and not detected). It changes nothing except a
   fast-forward `git pull`, and never switches branches or discards changes.
3. Report to the user, in their language and in at most 10 lines: what changed in the repository (and if the **team rules** changed,
   summarise the change from `git log` / `git diff` of those files), the result of the setup check, (developers) oml and Service Studio
   status and the open modules, the features in progress (warn about module overlap), and the TODO list.
4. Do not fix things silently. Propose the next step (for example `/vcoe-setup <role>` if the check failed, or `/os-card` for the business role).
5. Never run `oml studio permit` (it refuses an agent; only the developer runs it, in their own terminal). If the work needs Service Studio and there is no permit, give the developer the command from CLAUDE.md ("Starting Service Studio"). Do not start Service Studio at the start of the day; start it later, without asking, only when the work needs it (CLAUDE.md, "Starting Service Studio").
