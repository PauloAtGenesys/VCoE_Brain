# Project: CVP App Benchmarks

Aha! project: TBD. Product Owner: TBD. Main developers: TBD.

## Context
Authoring UI for benchmark reference data used by the CVP calculators and TCO apps: business-impact levels (Conservative / Likely / Optimistic) per Calculator x Transformation, workforce salaries, customer intents and containment strategies. Users can also build a named benchmark report and download it as PDF.
Environment knowledge base: [../../knowledge-base/02-apps/cvp-app-benchmarks.md](../../knowledge-base/02-apps/cvp-app-benchmarks.md) and [../../knowledge-base/02-apps/cvp-core-benchmark.md](../../knowledge-base/02-apps/cvp-core-benchmark.md).

## Applications and modules
| Application | Module | Layer | Notes |
|---|---|---|---|
| CVP App Benchmarks | CVP_Benchmarks | End-User | Reactive, 7 screens, writes through the Core modules below |
| CVP Core Benchmark | CVP_Benchmark_CS | Core | `TransformationBenchmark`, `BenchmarkTemplate`, `WorkforceSalary` |
| CVP Core Benchmark | CVP_CustomerIntent_CS | Core | Intents and containment strategies |

## Project rules
None beyond the team `CLAUDE.md`.

## Environments and test data
Dev: https://gcsi-dev.outsystemsenterprise.com. Test users by role: to be defined (the app has no application roles yet, see AHA-TBD-benchmarks-review).
