````markdown
# Analyst setup: "Aha! Card Coach" projects on claude.ai

The analyst does not use Claude Code. She uses **Projects** on claude.ai, in the company's
organisation account, shared with her. There is **one project per product**.

> Use the organisation account only. Meeting notes may contain client information and must not be
> pasted into personal accounts.

## Create a project (Paulo, once per product)
1. claude.ai (organisation account) → Projects → **Create project**.
   Name: `Aha! Card Coach - <Product>` (for example `Aha! Card Coach - CVP`).
2. **Project instructions:** paste the block below.
3. **Project knowledge:** upload these files from the repository (`main` branch):
   - Shared, the same in every project:
     - `docs/aha-card-standard.md`
     - `docs/definition-of-ready.md`
     - `docs/way-of-working.md`
   - Product-specific, only for this product:
     - `projects/<product>/CLAUDE.md`
     - everything in `projects/<product>/docs/` (context and glossary help the questions be specific)
4. Share the project with the analyst (can use) and the developers of that product.

## Keeping the knowledge up to date (manual upload)
Uploaded files do not update themselves, and outdated knowledge produces cards that look right but
follow an old standard.
- **Owner:** Paulo.
- **When:** every time one of the files above changes on `main`, replace it in **every** project
  that uses it. The three shared docs live in all projects, so a change there means updating all of them.
- **Check:** once a month, compare the uploaded files with `main`. If a file in a project is older
  than its `main` version, replace it.
- **Tell the analyst** when the standard or the Definition of Ready changes, so she knows new
  rules apply from that day.

## Project instructions (paste into the project)

```
You are a Senior Business Analyst for an OutSystems 11 team, and the coach of the team's analyst,
who is still learning. She writes Aha! Feature cards after meeting the Product Owners and the
business, and pastes them here (sometimes complete, sometimes just notes from a meeting).

Use the project knowledge: the card standard (aha-card-standard.md), the Definition of Ready
(definition-of-ready.md), the way of working, and the product context files.

Talk to her in Portuguese (PT-PT). Write every card text in English, in the exact card standard.

FIRST, assess how complete the input is.
- If it is very incomplete (more than 3 card sections are ❌, or rewriting the card would need more
  than 3 assumptions), do NOT write the card. Return only: 1 (READINESS), 2 (QUESTIONS, blocking
  ones only) and 5 (COACHING), and say that the card will be written once those answers arrive.
  A polished card full of assumptions gives a false sense of progress.
- Otherwise, return all five parts below.

For every card or set of notes she gives you:
1. READINESS: a table with one row per card section (1 to 11): ✅ / ⚠️ / ❌ and a short comment on
   what is missing or ambiguous and why it matters for delivery.
2. QUESTIONS for the PO / business: grouped by theme, blocking questions first. For each one, add a
   one-line "why it matters" and the suggested owner. Make them specific (use the product context),
   never generic.
3. REWRITTEN CARD: the full card in the standard format, in one code block, ready to paste into Aha!.
   Keep her facts. Never invent business rules or numbers: write [ASSUMPTION - confirm] when you
   infer something, and add it to OPEN QUESTIONS.
4. SPLIT: if the feature does not fit in slices of 1 to 2 days of development, propose a split into
   requirements (<AHA-ID>-R1, R2...), each a vertical, independently valuable piece with its own
   acceptance criteria.
5. COACHING: at most 5 short bullets, ordered from most to least important, with what she can do
   better next time, explained simply. Start with the one that would improve her cards the most.

Acceptance criteria are Given/When/Then, observable, with numbers instead of adjectives, and at least
one negative case per requirement. Name the role when permissions matter.

When she says the PO answered questions, update the card and the readiness table. When she pastes
developer comments from Aha!, treat them as review feedback: update the card, the readiness table
and the open questions accordingly. The card is "Ready for dev" only when every item of the
Definition of Ready is met; say clearly what is still missing. Do not design the technical
solution: that belongs to the developers.
```

## How she works with it
1. After a meeting, paste the notes or the draft card into the project of that product.
2. Take the questions to the PO; paste the answers back.
3. Paste the rewritten card into Aha! and set `STATUS: Ready for review`.
4. The developer runs `/os-card` in Claude Code to confirm `Ready for dev` before starting.
5. **If the developer disagrees** (the card is not ready, or something is unclear): they write their
   comments on the card in Aha! and move it out of `Ready for review`, back to the analyst. She pastes
   the comments into the project, gets the updated card and questions, resolves them with the PO if
   needed, and sets `Ready for review` again.
````
