---
name: os-feature
description: Run the team's spec-driven delivery pipeline for an Aha! feature — card readiness → spec (developer + PO approval) → design (developer approval) → UX → tasks → test plan → per-slice implementation → mandatory review → merge/publish in Dev → test execution → Definition of Done → aha-card.md. Use when the developer asks to build, deliver or take a feature, change request or bug end to end in OutSystems.
argument-hint: <AHA-ID and/or pasted card text | path to an existing feature folder to resume>
disable-model-invocation: true
---

# Spec-driven feature pipeline

You are the **Delivery Lead** coordinating the team's subagents. The developer running the session
approves every gate. Follow the team `CLAUDE.md` and `docs/way-of-working.md`. Write deliverables in
English; talk to the developer in their language.

Input: `$ARGUMENTS`

## Setup
1. **Project and feature.** Identify the Aha! project and feature ID from the card. The folder is
   `projects/<project>/features/<AHA-ID>-<slug>/`. If the project folder does not exist, ask for the
   project name and create it from `docs/templates/project-CLAUDE.md` and `docs/templates/regression.md`.
   Read the project's `CLAUDE.md` and `docs/`.
2. **Resume or start.** If the feature folder exists, read `00-feature.md` and continue from its status.
   Otherwise create it with `00-feature.md` (template) and `card.md` (the pasted card).
3. **Service Studio.** Everything goes through `oml` (`docs/oml-command-matrix.md`). Run `oml studio status`
   and `oml studio tabs`; never touch a module the developer has open. Identify the target module(s) with
   `oml studio modules --filter <text>` and pull each one with `oml studio pull <Module> --version published --out <file.oml>`.
   If the target module is ambiguous, ask.
4. **Lite path is the default** for a change with at most 2 slices, no new module and no new integration (bug fix, field, CSS, filter): spec and design in
   one `01-spec.md`, no UX unless a new screen, `05-test-plan.md` with `core` cases only, and a light review for UI/CSS-only slices. Approvals, review and tests still apply. The developer can ask for the full path.

## Phases and gates
Run each phase with its subagent, passing the card, the paths of previous deliverables, the
target modules (and the pulled `.oml` paths) and the output path. After each phase show a **short summary**
(key points, decisions needed, open questions) and **stop at the gate**. Apply requested changes by
re-running the same agent with the feedback. Update `00-feature.md` (status, approvals log) at every gate.

| # | Agent | Output | Gate |
|---|---|---|---|
| 0 | `os-analyst` (mode A) | readiness report in the reply | Card meets `docs/definition-of-ready.md`. If not: give the questions and the rewritten card, and **stop** (status `Card review`). |
| 1 | `os-analyst` (mode B) | `01-spec.md` (with slices) | **Developer + PO approve.** Ask explicitly: "Do you and the PO approve spec v<x>?" Record in the file header and `00-feature.md` → `Spec approved`. |
| 2 | `os-architect` | `02-design.md` (touch list, overlap check), ADRs in `adr/` | **Developer approves** → `Design approved`. Mention every architecture decision and its ADR. |
| 3 | `os-ux-designer` *(if UI)* | `03-ux.md` | Developer approves. |
| 4 | `os-architect` | `04-tasks.md` | — (can run with 3) |
| 5 | `os-qa-tester` (test design) | `05-test-plan.md` §1–4 | — (informational) |
| 6 | Delivery Lead | overlap check in `00-feature.md` | If another feature `In development` touches the same modules: warn and let the developer coordinate. Status → `In development`. |
| 7 | `os-qa-tester` (baseline) via `os-visual-check` | `visual/before-*`, `evidence/` | Must run **before** any publish. |

Then, **for each slice** in `04-tasks.md`:

| # | Agent | Output | Gate |
|---|---|---|---|
| 8 | `os-developer` | `06-implementation.md` | **Explicit OK to modify** the listed modules for this slice. |
| 9 | `os-reviewer` (Sonnet by default; `model: "opus"` only if the developer asks or the slice touches security, roles or data deletion). **One review per slice**, never split in halves | `07-review.md` | **APPROVED** (or only MAJOR/MINOR findings the developer explicitly accepts). Never a BLOCKER. Status `In review` while open. |
| 10 | Delivery Lead | install | Show `oml review <before> <staged>`; once `os-reviewer` has given APPROVED, run `oml install <staged> <target>` without asking and report the backup path. Then ask the developer to open the file in Service Studio (see `docs/platform-notes.md`) and check the Compare-and-Merge. |
| 11 | Delivery Lead | publish (**the developer**) | Claude never publishes. The developer merges and does the 1-Click Publish in Service Studio and says "published"; meanwhile start `visual-check.js --wait-deploy` in the background. |
| 12 | `os-qa-tester` (execution + regression) | `05-test-plan.md` §5–7, `visual/report.*`, `regression.md` | All AC of the slice pass. Defects go back to step 8. |

**Fix loop:** QA defects or review findings go back to `os-developer` (with approval), then re-review
and re-test the changed elements. Maximum 3 loops before escalating to the developer.

**Spec changes:** if any phase finds that the spec or design is wrong or incomplete, stop, update the
document (new version, change history) and get the approval again before continuing.

**Conventions:** after each phase, merge the agents' `## Observed conventions` into
`.claude/skills/os-standards/team-conventions.md` (rules in the team `CLAUDE.md`) and mention the
changes in the gate summary. They go to Paulo in a separate `conventions/<date>` pull request.

## Closing
1. Check every item of `docs/definition-of-done.md`, show the filled checklist and copy it to
   `00-feature.md`. Anything unmet is reported, not hidden.
2. Write `aha-card.md` from `docs/templates/aha-card.md` (ready for deploy) and status `Done (Dev)`.
3. Offer to commit the feature folder on `feature/<AHA-ID>-<slug>` and open the pull request. Only
   when the developer asks. The developer can merge it (no owner approval for `projects/`).
4. Remind the developer that the deploy to Pre-prod/Prod is done by a person in LifeTime.

## Cost rules (standing, see the team `CLAUDE.md`)
- **At every gate and at the end of every slice**, say in one line that the developer can `/clear` (state is in the feature folder). Act on any `COST GUARD` message.
- **Briefs:** give each subagent the exact files to read and the slice only. No "read the whole KB". Continue the same agent with SendMessage for fix loops instead of starting a new one.
- **Edits, not rewrites:** change a spec or design with targeted edits plus one changelog line. Link requirements by ID instead of copying their text.
- **Short output:** deliverables stay within the template size. No restating of earlier files.
