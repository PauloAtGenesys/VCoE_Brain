---
name: os-conventions
description: Scan one or more OutSystems 11 modules of the Dev environment (pulled with `oml`) to discover the team's naming and structural conventions, and merge them into os-standards/team-conventions.md. Also used to list, confirm or reject conventions. Use when the user asks to learn, extract, show, confirm or reject the team's conventions.
argument-hint: [module names | "show" | "confirm TC-xx ..." | "reject TC-xx ..."]
disable-model-invocation: true
---

# Team Conventions

Arguments: `$ARGUMENTS`. The file is `.claude/skills/os-standards/team-conventions.md`.

## show
Present the conventions grouped by status. Show the **Observed** items awaiting
confirmation first, then Conflicts and Inconsistencies.

## confirm / reject `TC-...`
Only **Paulo** (code owner of the conventions) confirms or rejects. If the developer running the
session is not Paulo, record the proposal and tell them it is decided in the `conventions/<date>`
pull request review. Update the status of those IDs. If the user gives a correction ("confirm, but it's
`Get` not `Fetch`"), update the convention text and mark it Confirmed.

## Scan (default)
1. Target: the modules in the arguments (ask if more than ~5). Pull each with
   `oml studio pull <Module> --version published --out <file.oml>`.
2. For a representative sample, use `oml inspect <file.oml> --own` (entities, actions, screens, blocks,
   structures, roles, exceptions, timers, REST, site properties), `oml describe` (signatures) and
   `oml describe <file.oml> <Theme> --css` (CSS class names). Note module names and suffixes from
   `oml studio apps` / `oml studio modules`.
   For big modules, sample. Don't read every element body.
3. Infer patterns per area. For each one: rule, examples, evidence (n/total), and
   consistency. Use ≥3 occurrences and ~70% as the bar. Below that, it's an inconsistency.
4. Compare with the existing file and the baseline (`SKILL.md`). Classify each as
   New / Matches TC-xx / Contradicts TC-xx / Conflicts with baseline §1/§6.
5. Merge into the file (rules in the team `CLAUDE.md`, "Learning the team's conventions").
6. Report to the user: what was added or changed, the top inconsistencies worth
   standardising, and any conflicts. Ask for confirmation of the new Observed items.
7. Changes to `team-conventions.md` go to `main` only through a `conventions/<date>` pull request
   approved by Paulo. Commit/push only when the developer asks.
