# AHA-TBD — Fix the Excel import of survey takers

| Field | Value |
|---|---|
| Project | ibd |
| Aha! card | AHA-TBD (to be created; source: UAT-04, UAT-03, UAT-02) |
| Developer (owner) | Paulo Resende |
| Product Owner | TBD |
| Status | **Done in Dev, 2026-12-10, ready for deploy** (Core v196, UI v533). Spec v0.5 approved (developer + PO); design v0.3.1 approved. Only the pull request merge is pending |
| Path | Lite (proposed: a bug fix; condensed spec and design) |

## Touch list (from 02-design.md v0.3.1, approved by the developer; structure `SurveyTakerImportRow` has 3 Text attributes)
| Module | Elements | Change |
|---|---|---|
| CVP_ValueDiscovery | `ImportSurveyTakersList` (changed: new outputs), `ImportSurveyTakerRow` (new, private), `GetSurveyTakersTemplate` (changed) | Read, validate, de-duplicate, save per row, report; generated clean template |
| CVP_ValueDiscovery | structures `SurveyTakerImportRow`, `SurveyTakerImportItem`, `SurveyTakerImportSummary`; static entity `SurveyTakerImportOutcome`; site property `SurveyTakerImportMaxRows` (all new) | Import data and settings |
| CVP_ValueDiscovery | block `SurveyTakersList` (import popup, `ImportSurveyTakers`, `ToggleImportPopup`, list pagination), block `SurveyTakerForm` (`SaveOnClick` handlers) | Persistent result, disabled button, list refresh and pagination; messages for the new CS exceptions |
| CVP_ValueDiscovery_CS | `SurveyTakerSetup` (changed, signature unchanged), `SurveyTaker_Validate`, `SurveyTaker_NormalizeEmail` (new, public), exceptions `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` (new) | BR3 validation, BR4 duplicate rule (covers form and import) |
| (no change) | `CVP_ValueDiscovery_BL`, `IBDSurveyTaker`, `CVPCoreAuthentication_BL` reference the CS; none calls `SurveyTakerSetup` | Not affected |

## Approvals log
| Date | Item | Version | Approved by | Where |
|---|---|---|---|---|
| 2026-12-09 | 01-spec.md | 0.2 | Paulo Resende (developer). **PO: pending** | conversation |
| 2026-12-10 | 01-spec.md | 0.3 | Paulo Resende (developer). **PO: pending** | conversation |
| 2026-12-10 | Spike T0 result: keep the built-in Excel node (decision 1 confirmed); decisions 2 and 3 confirmed | — | Paulo Resende (developer) | conversation |
| 2026-12-10 | 01-spec.md | 0.4 | Paulo Resende (developer). **PO: pending** | conversation |
| 2026-12-10 | 02-design.md (DEF-01: node reads into entity SurveyTaker, ADR-03, diagnostic log removed) | 0.3 | Paulo Resende (developer) | conversation |
| 2026-12-10 | SCR-9 / R10 (review finding R5-1): known limit accepted, spec stays v0.5: text in a non-text matched column (e.g. Business Unit, Access Expiration Date) refuses the whole file with the BR2 message; template-made files are not affected | n/a | Paulo Resende (developer) | conversation |
| 2026-12-10 | 02-design.md (DC-3: Excel node in new private action `ReadSurveyTakersFile`, called from `ImportSurveyTakersList` as `ReadRows`; ADR-03 note) | 0.3.1 | Paulo Resende (developer) | conversation |
| 2026-12-10 | 01-spec.md | 0.5 | Paulo Resende (developer) + Product Owner (name TBD, approval reported by the developer) | conversation |
| 2026-12-10 | 02-design.md | 0.2 | Paulo Resende (developer) | conversation |
| 2026-12-09 | 02-design.md decisions 1-3 (built-in Excel node with limited header tolerance; ADR-02 per-row commit; list pagination) | 0.1 | Paulo Resende (developer), **conditional on spike T0**; final design approval after T0 | conversation |

## Overlap check
2026-12-09: no feature "In development" in the team repo touches these modules. Dev publications of `CVP_ValueDiscovery` v526-528 (2026-12-07) are by Paulo. Other UAT groups (B, C, F) touch the same module: do them in sequence, not in parallel.

## Prod / Pre-prod reads
None.

## Definition of Done
Checked 2026-12-10 for the whole feature (R1 to R7, BR1 to BR6), UI v533 and Core v196 in Dev. Done in Dev except the pull request merge. Review 7 (slice 2) APPROVED WITH COMMENTS, 2026-12-10: no BLOCKER or MAJOR; install gate conditions met (published copy = reviewed s2, 0 changes).

### Spec and design
- [x] `01-spec.md` v0.5 approved by the developer and the PO; v0.5 is the one implemented (known limit R10 accepted, spec unchanged).
- [x] `02-design.md` v0.3.1 approved by the developer, with the touch list.
- [x] ADR-01 (superseded), ADR-02 and ADR-03 in `adr/` (`Accepted — pending team review`).

### Implementation
- [x] Tasks 1.1 to 1.8 and 2.1 of `04-tasks.md` done (slice 2 published as UI v533).
- [x] TrueChange: 0 errors; 25 warnings = baseline of v528 (the two public-action warnings were confirmed by the developer, see `06-implementation.md`).
- [x] Follows `os-standards` and the team conventions; deviations justified in `06-implementation.md` and `07-review.md`.
- [x] Advanced SQL: not applicable.

### Quality
- [x] `os-reviewer`: APPROVED WITH COMMENTS (Review 6 for slice 1, Review 7 for slice 2); no open BLOCKER or MAJOR; accepted finding R5-1 recorded with who and why (`00-feature.md`, approvals log).
- [x] `os-qa-tester`: every acceptance criterion R1 to R7 has at least one passing test with evidence (`05-test-run-slice1-rerun.md`, `05-test-run-slice2.md`). Not run: TC-35 (needs developer build), TC-37 (not verifiable by automation).
- [x] Regression scenarios of the touched modules re-run and passing; new scenarios indexed in `projects/ibd/regression.md`.
- [x] Before/after evidence: UAT-04 run (before) and the re-run (after); personal data only in `evidence/private/`.
- [x] Manual test script for the business written: `manual-test/IBD-import-survey-takers-manual-test-script.xlsx` with 6 test files in `manual-test/files/` (expected texts checked against Dev on 2026-12-10). The developer's own checks (MT-1 to MT-5) stay in `05-test-plan.md` section 4b.

### Delivery
- [x] Changes made with `oml apply` (staged), reviewed by `os-reviewer`, installed after APPROVED; merge and publish in Dev by the developer (Core v196, UI v532, UI v533).
- [x] `aha-card.md` written. Marked ready for deploy for the whole feature, with the deployment notes.
- [x] Follow-ups and risks recorded in `aha-card.md`.
- [ ] Feature folder committed and its pull request merged (PR #21 open).
