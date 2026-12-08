---
name: os-review
description: Quality review of an OutSystems 11 module or elements open in Service Studio — architecture, security, performance, maintainability — using the os-reviewer (and optionally os-architect) agents. Use when the user asks to review, audit or assess a module, screen, action or app.
argument-hint: [module or element names] [--architecture] [--gate]
disable-model-invocation: true
---

# OutSystems Review

Scope: `$ARGUMENTS` (if empty: ask which module, after `oml studio tabs`).

1. Resolve the target module(s) with `oml studio modules --filter <text>` and pull each one with
   `oml studio pull <Module> --version published --out <file.oml>`. If ambiguous, ask the user.
2. Launch `os-reviewer` with the scope, the pulled file paths and the output path
   `projects/<project>/reviews/<module>-<YYYY-MM-DD>.md`.
   `os-reviewer` runs on Opus (it replaces human code review).
3. If `--architecture` is given, or the scope is a whole app/several modules, launch
   `os-architect` **in parallel** for an Architecture Assessment at
   `projects/<project>/reviews/<module>-architecture-<YYYY-MM-DD>.md`.
4. Merge the agents' `## Observed conventions` into
   `.claude/skills/os-standards/team-conventions.md` (rules in the team `CLAUDE.md`).
5. Present to the user the new or changed conventions to confirm, and: verdict, BLOCKER/MAJOR findings (element + fix), and the top 3
   improvements. Offer to have `os-developer` fix selected findings. **Never change the
   module without explicit approval.**
