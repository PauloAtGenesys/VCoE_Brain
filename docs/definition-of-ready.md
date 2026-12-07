# Definition of Ready (DoR)

A Feature card can enter development when every item is met. Checked by `os-analyst`
(`/os-card`, or the claude.ai *Aha! Card Coach* for the analyst).

- [ ] The card follows [aha-card-standard.md](aha-card-standard.md): all 11 sections filled or "N/A — reason".
- [ ] `STATUS: Ready for dev`, agreed with the Product Owner.
- [ ] Context and business value are clear (who, what problem, why now, how we measure it).
- [ ] Scope has explicit "in" and "out".
- [ ] Every requirement has a user story and **at least one Given/When/Then acceptance
      criterion**, including at least one negative case.
- [ ] Business rules are numbered (`BR1`…) and unambiguous (numbers, not adjectives).
- [ ] Roles and permissions are defined.
- [ ] **No blocking open question.** Non-blocking ones have an owner.
- [ ] UI changes have a mockup, screenshot or reference.
- [ ] The feature fits in slices of 1–2 days, or has been split into such requirements.

## Readiness report format (what `os-analyst` returns)
| Section | Status | Comment |
|---|---|---|
| 1. Context | ✅ / ⚠️ / ❌ | what is missing or ambiguous, and why it matters |

Followed by: questions for the PO/business (grouped, blocking first, each with *why it matters*),
and the rewritten card in the standard format, ready to paste into Aha!.
