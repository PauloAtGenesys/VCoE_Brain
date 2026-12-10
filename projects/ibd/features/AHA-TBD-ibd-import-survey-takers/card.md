# AHA-TBD — Fix the Excel import of survey takers (card, from UAT)

Source: `projects/ibd/docs/01-uat-defects-triage.md` (UAT-04, and the import part of UAT-03 and UAT-02), Dev test run [04-uat-04-import-test-run.md](../../docs/04-uat-04-import-test-run.md). Written by os-analyst from the UAT list, 2026-12-09. **Not yet an Aha! card:** the Aha! ID is TBD.

**Problem:** analysts importing survey takers from Excel get no result message, duplicates when they import twice, whole-file failures for long values, rejected files for headers that differ from the template, and survey takers without questions when the study has no default template.
**Business value:** executives and customers receive one correct survey each, and analysts can trust the import for ~30 survey takers per study.
