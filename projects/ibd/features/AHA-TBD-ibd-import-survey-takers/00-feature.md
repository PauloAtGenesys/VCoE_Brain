# AHA-TBD — Fix the Excel import of survey takers

| Field | Value |
|---|---|
| Project | ibd |
| Aha! card | AHA-TBD (to be created; source: UAT-04, UAT-03, UAT-02) |
| Developer (owner) | Paulo Resende |
| Product Owner | TBD |
| Status | Spec v0.5 approved (developer + PO); design v0.2 approved. Ready for development after the developer's explicit OK to modify |
| Path | Lite (proposed: a bug fix; condensed spec and design) |

## Touch list (from 02-design.md v0.2, Draft, pending the developer's approval; structure `SurveyTakerImportRow` now has 3 Text attributes)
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
To be filled in at the end from docs/definition-of-done.md.
