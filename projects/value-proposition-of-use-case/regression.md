# KPI Improvement — Regression index

When a feature touches a module, re-run that module's scenarios.

| Module | Scenario | Feature | Covers |
|---|---|---|---|
| UseCaseValueProposition | features/VAL-64-kpi-improvement-screen-adjustments/visual-scenario.json (session 7977, popup of Summary; replace `<SESSION_KEY>` and `<SESSION_ID>` before running) | VAL-64 | R1, R2, R3, R4, TC-01..04, 06..09, 17 |
| UseCaseValueProposition | S3 checks on the same session 7977 (popup of Summary): computed styles of the 4 channel headers and of the selected KPI, click through the 9 KPIs, the six Improvement cells of the calculators of AHT Voice, AHT Digital, Cost Per Contact; steps in `features/VAL-64-kpi-improvement-screen-adjustments/05-test-plan.md` §5.5 (the one-off scripts were not kept; evidence `s3-after-*` in `evidence/private/`, git-ignored). Report check: manual script in §5.5 | VAL-64 (S3, v0.4, v8568) | R6, R7, BR6, TC-18 (channel groups), TC-19 (selected KPI), TC-20 (Decrease rows without sign), TC-21 (Increase rows; reversed case static), TC-22 (report Target and rows: static PASS, runtime pending) |
