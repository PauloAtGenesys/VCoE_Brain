# Definition of Done (DoD), Dev environment

A feature is done in Dev when every item is met. Claude shows this checklist, filled in, at the
end of `/os-feature`, and copies it to `00-feature.md`.

## Spec and design
- [ ] `01-spec.md` approved by the developer and the PO; the approved version is the one implemented.
- [ ] `02-design.md` approved by the developer, with the touch list.
- [ ] Every architecture decision has an ADR in `adr/` (`Accepted — pending team review`).

## Implementation
- [ ] Every task in `04-tasks.md` is done.
- [ ] TrueChange: no errors; warnings justified in `06-implementation.md`.
- [ ] Follows `os-standards` and the team conventions; deviations justified.
- [ ] Advanced SQL tested in the SQL Sandbox before and after (when applicable).

## Quality
- [ ] `os-reviewer`: **APPROVED**, or only non-critical findings explicitly accepted by the
      developer (recorded with who and why). No open BLOCKER.
- [ ] `os-qa-tester`: **every acceptance criterion has ≥1 passing test**, with evidence.
- [ ] Regression scenarios of the touched modules re-run and passing; new scenarios added to
      `projects/<project>/regression.md`.
- [ ] Before/after evidence in `visual/` / `evidence/` (personal data only in `evidence/private/`).
- [ ] Manual test script handed to the developer.

## Delivery
- [ ] Change made with `oml apply` (staged), reviewed by `os-reviewer`, installed by Claude after the review is APPROVED; merge reviewed and published in Dev by the developer in Service Studio.
- [ ] `aha-card.md` written, marked **ready for deploy**.
- [ ] Follow-ups and risks recorded.
- [ ] Feature folder committed and its pull request merged.

Deploying to Pre-prod/Prod is outside this DoD (done by a developer in LifeTime). When Pre-prod
becomes the QA environment, a QA DoD will be added.
