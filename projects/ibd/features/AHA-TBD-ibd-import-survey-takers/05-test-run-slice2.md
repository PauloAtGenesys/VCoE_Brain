# AHA-TBD — Fix the Excel import of survey takers — Test Run, Slice 2 (clean template)

Status: Executed in Dev. **Verdict: R1 PASS (TC-40, TC-41, TC-42).**
Date: 2026-12-10. Environment: Dev only. UI `CVP_ValueDiscovery` **v533** (published; the lead verified with `oml review` that the published copy equals the reviewed `s2`: 0 changes). Core `CVP_ValueDiscovery_CS` v196. Review: `07-review.md` Review 7 (APPROVED WITH COMMENTS).
Evidence (git-ignored): `projects/ibd/evidence/private/import-takers/s1/template-s2.xlsx` (the downloaded file).

| Case | AC / rule | Result | Evidence |
|---|---|---|---|
| TC-40 Template content | R1 | **PASS** | Study > Survey Takers > Import > download gives `SurveyTakersTemplate.xlsx` with exactly the headers `Name`, `Email`, `Title`, in that order, and 2 fictional rows: Alex Example / alex.example@example.invalid / Operations Manager; Sam Sample / sam.sample@example.invalid / IT Director. No real person data. File: `template-s2.xlsx` |
| TC-41 Template is the same in every study | R1, BR1 | **PASS (static)** | Review 7: `GetSurveyTakersTemplate` has no query on `SurveyTaker` or any entity; only 2 `ListAppend` and the Excel export. Not run as two downloads (nothing in the flow depends on the study) |
| TC-42 Round trip | R1 | **PASS** | The downloaded template imported unchanged into study 44: `2 created, 0 skipped, 0 rejected`; again: `0 created, 2 skipped, 0 rejected` (Already in this study). Service Center Dev Errors: no import error. The only new entry (18:39:05, "Registered role required") is the QA lead's own unauthenticated attempt with an expired session |

Notes
- Column order depends on the attribute selection of the `RecordListToExcel` node, which oml cannot set (`06-implementation.md` revision 11). It came out as Name, Email, Title: no manual step needed.
- Test data created: 2 survey takers (`alex.example@example.invalid`, `sam.sample@example.invalid`) in study 44. To be cleaned by the developer.
- Still not run in the feature: TC-35 (needs a developer build) and TC-37 (not verifiable by automation).
