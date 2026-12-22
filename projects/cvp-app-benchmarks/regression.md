# CVP App Benchmarks — Regression index

When a feature touches a module, re-run that module's scenarios.

| Module | Scenario | Feature | Covers |
|---|---|---|---|
| CVP_Benchmarks (Dashboard, ReportAsset, BenchmarkReportBlock) | Owner downloads A/B/C via Dashboard Download, PDF name and rows, stays on Dashboard (`qa/s1-main.js`) | BENBK-I-2 S1 | R1, R2 |
| CVP_Benchmarks (ReportAsset) | Owner direct URL own / not-mine / unknown id (`qa/s1-sec.js`); anonymous URL and replays (`qa/s1-anon.js`, `qa/s1-replay.js`) | BENBK-I-2 S1 | R1 security |
| CVP_Benchmarks (BenchmarkReportBlock) | Report with more than 50 links prints all rows (`qa/s1-e.js`, needs report E) | BENBK-I-2 S1 | R1 K2 |
| CVP_Benchmarks (BenchmarkReportBlock) | New Report popup has no switch; new report IsPublic False (`qa/s1-d.js` + SQL `qa/sql/bl5-templates.sql`) | BENBK-I-2 S1 | R3 |

