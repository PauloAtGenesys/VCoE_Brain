# Follow-up card (proposal): Owner check when adding or removing benchmarks of a report

Source: BENBK-I-2 review finding 5 (07-review.md, Review 2) and review F4 of the earlier benchmarks review. Draft for the analyst; paste into Aha! once the project/feature is chosen.

### 1. Context
On the Dashboard, a user ticks benchmarks to add them to a report or unticks them to remove them (`BenchmarkReportBlock/ToggleBenchmarkToReport`). The action sends the report id and the link id held by the browser to `BenchmarkTemplateTrBenchmark_CreateOrUpdate` and `BenchmarkTemplateTransformationBenchmark_Delete` in `CVP_Benchmark_CS`. BENBK-I-2 made reading a report owner-only, but nothing is known to check who owns the report when it is changed (not verified in the Core wrappers).

### 2. Goal and business value
A user can change only their own reports. Measured by: a request with another user's report id or link id changes nothing and is refused.

### 3. Users and roles
Registered user: changes own reports only. Anonymous: nothing.

### 4. Scope
In scope: owner check on the server for adding and removing benchmarks of a report; clear message when refused; check first whether the Core wrappers already do it.
Out of scope: application roles for editing benchmark and salary data (F2); inline styles (F8); the read side (done in BENBK-I-2).

### 5. Requirements
**R1 — Only the owner changes a report**
- Given I own report A, when I add or remove a benchmark, then it works as today.
- Given report B belongs to another user, when I send its id (or one of its link ids) to add or remove a benchmark, then nothing changes and I see "This report is not available."
- Given an id that does not exist, when I try to change it, then the same refusal.
- Given I am not logged in, when I call the action, then I am refused.

### 6. Business rules
- BR1 — The server compares `BenchmarkTemplate.CreatedBy` with the session user for every write; ids from the client are never enough.
- BR2 — A refusal looks the same for "not mine" and "does not exist".

### 7. Data and integrations
`BenchmarkTemplate`, `BenchmarkTemplateTransformationBenchmark` in `CVP_Benchmark_CS`; consumer `CVP_Benchmarks` (only consumer found; `oml map impact` to confirm). Change in the `_CS` wrappers affects every caller: check consumers before.

### 8. UI / UX
No new screen. Refusal message in the existing feedback pattern.

### 9. Non-functional
Security: closes a write IDOR. Tests: another user's report and link ids, unknown id, anonymous. No data migration.

### 10. Open questions
Does any other app call these wrappers? Is the message wording right (same as BENBK-I-2 R1)?

### 11. Attachments and links
[07-review.md](07-review.md) finding 5; KB 05-open-questions Q40.

Suggested size: 1 slice, lite path, 1 day.
