# FLR-001 — Theme foundation (Spark values)

| Field | Value |
|---|---|
| Project | flare-theme |
| Aha! card | none yet (internal ID FLR-001 until a card exists) |
| Developer (owner) | Paulo Resende |
| Product Owner | Gio |
| Status | Done in Dev, ready for deploy |
| Path | Full |

## Touch list (from 02-design.md)
| Module | Elements | Change |
|---|---|---|
| Flare_LIB | blocks Icon, AppBar, SideNav, SideNavItem; static entity Icon; SetColourMode; JS | New |
| Flare_TH | theme style sheet, LayoutApp, LayoutBlank, font resources | New |
| FlareShowcase | showcase screens (Dev only) | New |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-16 | 01-spec.md | 0.2 | Paulo Resende (developer); PO not named (Q1) | conversation |
| 2026-12-17 | 01-spec.md | 0.3 | Paulo Resende (developer) and Gio (PO, reported by the developer) | conversation |
| 2026-12-17 | 01-spec.md | 0.4 (showcase menu) | Paulo Resende (developer) | conversation |
| 2026-12-22 | 01-spec.md | 0.4, 0.5, 0.5.1, 0.5.2, 0.5.3 | Gio (PO), reported by Paulo Resende (developer): "he approves all the specs" | conversation |
| 2026-12-22 | aha-cards.md | Aha! cards | Paulo Resende (developer): keep as is (internal ID FLR-001, no Aha! card created for now) | conversation |
| 2026-12-16 | 02-design.md | 0.1 | Paulo Resende (developer) | conversation |

## Overlap check
2026-12-15 — new modules only; no overlap with other features expected. To confirm at design.

## Prod / Pre-prod reads
2026-12-15 — none. (Only the public site spark.genesys.com was read; see docs/spark-study.)

## Definition of Done (2026-12-17)
- [x] Spec v0.3 approved by the developer and by the PO (Gio), 2026-12-17.
- [x] Design approved by the developer, with the touch list.
- [x] ADRs 01-04 in `adr/` (Accepted, pending team review).
- [x] Every task in `04-tasks.md` done (S0-S8).
- [x] TrueChange: no new errors or warnings on every apply (`oml check --diff`).
- [x] Follows os-standards; deviations (derived values) registered in `docs/derived-values.md`.
- [x] Advanced SQL: not applicable.
- [x] os-reviewer: Reviews 1-21, last APPROVED WITH COMMENTS; no open BLOCKER or MAJOR.
- [x] os-qa-tester: every acceptance criterion has a passing test (`05-test-plan.md` section 5, `08-qa-s*.md`).
- [x] Regression scripts indexed in `projects/flare-theme/regression.md`; last runs pass.
- [x] Evidence in `evidence/` (no personal data).
- [x] Manual test script handed to the developer: `09-manual-test-script.md` (2026-12-17), to be run by the developer.
- [x] Changes by `oml apply` (staged), reviewed, installed after APPROVED; merged and published in Dev by the developer.
- [x] `aha-card.md` written, ready for deploy.
- [x] Follow-ups and risks recorded.
- [ ] Feature folder committed and PR merged: **nothing committed yet** (developer decides).

