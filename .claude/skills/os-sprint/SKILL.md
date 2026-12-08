---
name: os-sprint
description: Prepare a sprint proposal for the team from Ready-for-dev cards and requirements: capacity, order, dependencies, module overlap between parallel items, risks and questions for the Product Owner. Use when the analyst or a Product Owner wants to plan or prepare a sprint.
argument-hint: [sprint dates and the candidate cards, pasted]
---

# Prepare a sprint

Input: `$ARGUMENTS`. Ask for anything missing: sprint dates and length, who is available and how many days each, the candidate
items in priority order, fixed deadlines. Never invent capacity.

1. Read `docs/estimation-and-sprint.md` and `knowledge-base/README.md`; check the `00-feature.md` status of the features
   in `projects/*/features/` for modules already `In development`.
2. Accept only items that are `Ready for dev`; list the others with what is missing (offer `/os-card`).
3. Run `os-analyst` in **mode D**. Present the proposed sprint table, what did not fit and why, module-overlap warnings,
   risks, and the questions or decisions for the Product Owner. The team decides the final sprint.
4. Write everything in English; talk to the user in their language. Do not create files unless asked. Never touch Aha! itself.
