# CVP_Benchmarks — data model

Source: Dev (gcsi-dev) `.oml` read only with `oml`, 2026-12-07, os-architect (Wave 3). App: CVP App Benchmarks ([../02-apps/cvp-app-benchmarks.md](../02-apps/cvp-app-benchmarks.md)).
Purpose: UI navigation only. Business data is owned by `CVP_Benchmark_CS` ([CVP_Benchmark_CS.md](CVP_Benchmark_CS.md)) and `CVP_CustomerIntent_CS` (described in [../02-apps/cvp-core-benchmark.md](../02-apps/cvp-core-benchmark.md)).

| Entity | Kind | Public | Attributes | Records |
|---|---|---|---|---|
| BenchmarkBackofficeNavigatorItem | Static | Yes | `Id` Integer, `Label` Text(50) mandatory, `Order` Integer mandatory, `Is_Active` Boolean mandatory (Label / Order By / Is Active attributes set) | CustomerIntent "Customer Intent" 1, BusinessImpact "Business Impact" 2, RealizedValue "Realized Value" 3, TotalCost "Total Cost" 4, WorkforceSalary "Workforce Salary" 5 (all active) |

Structure: `BenchmarkStructure` (private): whole records of Calculator, CalculatorPerformanceMetric, CalculatorStatus, CalculatorTransformation, Capability, CapabilityCalculator, EngagementChannel, PerformanceMetric, Transformation, TransformationBenchmark + `IsSelected`; input of the unused `CreateBenchmarkReport` (Excel).

```mermaid
erDiagram
  BenchmarkBackofficeNavigatorItem {
    int Id PK
    text Label
    int Order
    bool Is_Active
  }
```
