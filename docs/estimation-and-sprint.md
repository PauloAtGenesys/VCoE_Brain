# Refinement, estimation and sprint preparation

How the analyst and the Product Owners prepare the team's sprints. Used by `/os-refine` and `/os-sprint`
(agent `os-analyst`, modes C and D). The output always follows the structure the developers use:
the Aha! card standard ([aha-card-standard.md](aha-card-standard.md)), the Definition of Ready
([definition-of-ready.md](definition-of-ready.md)) and the slices in `04-tasks.md`
([templates/04-tasks.md](templates/04-tasks.md)).

> Status: the **estimation scale is confirmed** (Paulo, 2026-12-08). The sprint buffer (20%) is still **proposed** until the team confirms it.

## Refinement (card -> ready requirements)
1. The card meets the DoR (`/os-card`). If not, refine nothing: answer the blocking questions first.
2. Split into vertical requirements `<AHA-ID>-R<n>`, each independently valuable with its own Given/When/Then, at least one negative case.
3. Per requirement: slices of 1-2 days (data + logic + UI), expected modules (from `knowledge-base/`), dependencies, risks.
4. Nothing technical is decided here: the developer owns the design (`os-architect`).

## Estimation (confirmed scale)
Estimate each **slice** in working days of one developer, never a whole feature:

| Size | Days | Meaning |
|---|---|---|
| S | up to 0.5 | One element or a small, known change |
| M | 1 | One vertical piece, known pattern |
| L | 2 | Vertical piece with some unknowns or two modules |
| XL | more than 2 | **Not allowed**: split it |

Always give: the size, a confidence (High / Medium / Low), and **why** (what drives it). Low confidence means a question or
a spike goes first. Estimates are a proposal for the developers; they confirm or change them. Never present an estimate as a commitment.

## Sprint preparation
Inputs come from the user, never invented: sprint dates and length, who is available and how many days each (holidays, absences),
the candidate cards/requirements in priority order, fixed deadlines. If an input is missing, ask.
1. Total capacity = sum of available developer-days; keep a buffer for review, QA and fixes (ask the team for the percentage; propose 20% until confirmed).
2. Fill by priority and dependencies; never include a requirement that is not `Ready for dev`.
3. Check **module overlap** between items planned in parallel (`knowledge-base/`, the touch lists of features `In development`) and prefer slices on different modules for different developers.
4. Output: the proposed sprint table (item, slices, sizes, total, dependencies, risks), what did not fit and why, open questions, decisions for the PO.
The team decides the final sprint.

## Aha! output
Everything is written in English, as text ready to paste into Aha! (cards, requirements, comments). Claude cannot read or write Aha! directly:
the user pastes cards in and pastes results out. Claude never creates, edits or moves anything in Aha! itself.
