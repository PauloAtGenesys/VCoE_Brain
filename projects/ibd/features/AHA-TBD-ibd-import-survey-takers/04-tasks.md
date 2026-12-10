# AHA-TBD — Fix the Excel import of survey takers — Tasks

Status: Draft (spec v0.5 and design v0.2 approved by the developer; **PO approval of the spec pending**). Do not start development before it is recorded in `00-feature.md`.
Based on: 01-spec.md v0.5, 02-design.md v0.2. Author: os-analyst, 2026-12-10.

Order of publication: `CVP_ValueDiscovery_CS` first, then `CVP_ValueDiscovery` straight after (the UI handles the two new exceptions). Do the work in this order and in one go; other UAT groups touch `CVP_ValueDiscovery` too: do not run them in parallel.

## Slice 1 — Reliable import (R2, R3, R4, R5, R6, R7)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 1.1 | Add `SurveyTaker_NormalizeEmail` and `SurveyTaker_Validate` (BR3, BR4 key), with descriptions | CVP_ValueDiscovery_CS | new public actions in `SurveyTakerAPIs`, exceptions `SurveyTakerInvalid`, `SurveyTakerEmailAlreadyExists` | `oml check --diff` clean; unit-level test of valid and invalid rows (AC R3) | To do |
| 1.2 | `SurveyTakerSetup`: trim, validate, duplicate rule on study + e-mail (active and inactive), raise the two exceptions; signature unchanged | CVP_ValueDiscovery_CS | `SurveyTakerSetup` | Same e-mail twice in a study is refused; a different study accepts it (AC R4) | To do |
| 1.3 | Structures, static entity and site property `SurveyTakerImportMaxRows` = 200 | CVP_ValueDiscovery | `SurveyTakerImportRow` (Name, Email, Title as Text), `SurveyTakerImportItem`, `SurveyTakerImportSummary`, `SurveyTakerImportOutcome`, site property | TrueChange clean | To do |
| 1.4 | `ImportSurveyTakerRow` (save one row, `CommitTransaction`, handlers with Abort Transaction = Yes, no PII in logs) | CVP_ValueDiscovery | new private action | Forced error on one row leaves the others created (test build, see test plan) | To do |
| 1.5 | `ImportSurveyTakersList`: default-template check first (BR6), read the file, trim, drop empty rows, file-level messages (R2), row cap, validate and de-duplicate before any save, build the result | CVP_ValueDiscovery | `ImportSurveyTakersList` | AC R2, R3, R4, R6, R7; verify the base of `CurrentRowNumber` and fix the constant | To do |
| 1.6 | Popup result, persistent; Import and Close disabled while `IsImporting` (reset on failure); list refresh; list pagination (50 per page) | CVP_ValueDiscovery | `SurveyTakersList` (import popup, `ImportSurveyTakers`, `ToggleImportPopup`) | AC R5 | To do |
| 1.7 | `SurveyTakerForm.SaveOnClick`: handlers for the two new exceptions, message shown inside the popup | CVP_ValueDiscovery | `SurveyTakerForm` | Adding a duplicate e-mail with the form shows a clear message and keeps the popup open | To do |

## Slice 2 — Clean template (R1)
| # | Task | Module | Elements | Done when | Status |
|---|---|---|---|---|---|
| 2.1 | `GetSurveyTakersTemplate`: generated list with 2 fictional rows on `example.invalid`, only Name, Email, Title, no query on `SurveyTaker` | CVP_ValueDiscovery | `GetSurveyTakersTemplate` | The downloaded file has 3 headers, 2 fictional rows, no data of any existing survey taker (AC R1) | To do |

## After each slice
`oml review` and `oml check --diff` -> `os-reviewer` (APPROVED) -> `oml install` (automatic, then the developer opens the file) -> the developer reviews the Compare-and-Merge, merges and publishes -> `os-qa-tester` runs `05-test-plan.md` (to be written from the spec and the test ideas in the design, section "Test ideas") -> update the KB files of `CVP_ValueDiscovery` and `CVP_ValueDiscovery_CS` in the same feature (new actions, exceptions, structures and site property).
