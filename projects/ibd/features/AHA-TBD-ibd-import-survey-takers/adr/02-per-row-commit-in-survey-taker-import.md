# ADR-02: Commit each imported survey taker (`CommitTransaction` per row) to isolate unexpected errors
Status: Accepted — pending team review
Date: 2026-12-09   Decided by: proposed by os-architect, to be confirmed by the developer (Paulo Resende)   Feature: AHA-TBD ibd-import-survey-takers

## Context
In O11 one request is one database transaction and there are no savepoints. Dev test run UAT-04 H4: a database error on one row (Title of 60 characters) aborted the request and rolled back every row of the file, with a generic toast. Spec R7 asks that an unexpected failure on one row leaves the other valid rows created and lists that row as rejected. os-standards §5 says `CommitTransaction` only in timers/batch chunks, never in UI flows.

## Options considered
| Option | Behaviour | Problem |
|---|---|---|
| 1. Validation only, no handler | Bad rows are rejected before saving; a database error still rolls back the whole file | R7 not met for errors validation did not foresee |
| 2. Per-row handler, Abort Transaction = No | Earlier rows survive | The failing row may leave partial writes (a `SurveyTaker` without `CVPUser`/resource/template): an inconsistent record, and the next import then skips its e-mail as "already in this study" |
| 3. Per-row handler, Abort Transaction = Yes, no commit | Failing row is rolled back | Rolls back every earlier row too, but the result would still count them as created: a false result |
| 4. Per-row action with handler (Abort Transaction = Yes) and `CommitTransaction` after each successful row | A failure rolls back only the current row; committed rows stay | Deviates from §5; mid-request commits (up to 200); a later unhandled error does not undo earlier rows (wanted here) |

## Decision
Option 4, on top of full validation (which makes the handler a safety net, not the normal path). A private server action `ImportSurveyTakerRow` does one row: it calls `SurveyTakerSetup`, then `CommitTransaction`; its handlers (`SurveyTakerEmailAlreadyExists` -> Skipped, All Exceptions -> Rejected "Unexpected error") use Abort Transaction = Yes. The import is a batch (chunk = one row) running in a request, which is the case §5 allows `CommitTransaction` for in spirit.

## Consequences
- Positive: true per-row isolation; the result always matches the database.
- Negative: deviation from §5 (documented here); behaviour of abort-and-continue in this stack is not proven by me: needs the forced-error test in the test plan (temporary Title limit above 50 in a Dev build).
- Not logged: exception messages (a SQL truncation message can contain the value); only the row number and the exception type.
