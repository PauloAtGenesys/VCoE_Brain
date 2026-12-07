---
name: os-card
description: Check an Aha! feature card against the team's Definition of Ready and the card standard — readiness report, questions for the PO/business with why they matter, a rewritten card ready to paste into Aha!, coaching notes for the analyst, and a split into vertical requirements when the feature is too big. Use when someone pastes an Aha! card, asks if a card is ready, or wants to improve or split a card.
argument-hint: <pasted Aha! card text>
---

# Aha! card readiness and decomposition

Card: `$ARGUMENTS` (if empty, ask the developer to paste the whole card).

1. Read `docs/aha-card-standard.md` and `docs/definition-of-ready.md`. If the card names a project
   with a folder in `projects/`, read its `CLAUDE.md` and `docs/` for context and glossary.
2. Run `os-analyst` in **mode A (card coaching)** with the card and those paths.
3. Present to the developer:
   - the readiness verdict (Ready for dev / Not ready) and the report table;
   - the questions for the PO/business, blocking first, each with why it matters;
   - the rewritten card in a single code block, ready to paste into Aha!;
   - the coaching notes for the analyst;
   - the proposed split into requirements, if the feature is too big.
4. Do not create files unless the developer asks. If they do and the card is `Ready for dev`, offer
   to start `/os-feature` with it.
