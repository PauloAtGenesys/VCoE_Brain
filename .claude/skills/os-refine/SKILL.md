---
name: os-refine
description: Refine an Aha! card that meets the Definition of Ready into vertical requirements, 1-2 day slices with a proposed estimate, tasks in the team's 04-tasks format, and text ready to paste into Aha!. Use when the analyst or a Product Owner wants to refine, split, estimate or prepare tasks for a card.
argument-hint: <pasted Aha! card text>
---

# Refine and estimate

Card: `$ARGUMENTS` (if empty, ask the user to paste the whole card).

1. Read `docs/aha-card-standard.md`, `docs/definition-of-ready.md`, `docs/estimation-and-sprint.md`, `knowledge-base/README.md`
   and, if the card names a project with a folder in `projects/`, its `CLAUDE.md` and `docs/`.
2. If the card does not meet the DoR, run `/os-card` instead and stop: do not refine a card that is not ready.
3. Run `os-analyst` in **mode C**. Present: the requirements, the slices with size, confidence and reason, the tasks in the
   `04-tasks.md` format, the risks and questions, and one text block per requirement ready to paste into Aha!.
4. Estimates are proposals for the developers. Write everything in English; talk to the user in their language.
5. Save files only if the user asks (feature folder `projects/<project>/features/<AHA-ID>-<slug>/`). Never touch Aha! itself.
