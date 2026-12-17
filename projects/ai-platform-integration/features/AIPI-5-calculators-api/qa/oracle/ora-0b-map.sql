-- ora-0b: map physical tables to module and entity through the platform metadata (read only)
SELECT e.Physical_Table_Name, e.Name AS Entity, s.Name AS Module
FROM ossys_Entity e JOIN ossys_Espace s ON s.Id = e.Espace_Id
WHERE s.Name IN ('CVP_VF_Calculator_CS','CVP_VF_Capability_CS','CVP_VF_BusinessPerformance_CS','CVP_VF_Transformation_CS','CVP_VF_Relationships_CS','CVP_System_CS','CVP_Benchmark_CS')
  AND e.Name IN ('Calculator','CalculatorStatus','Capability','CapabilityCalculator','PerformanceMetric','CalculatorPerformanceMetric','Transformation','CalculatorTransformation','TransformationBenchmark','NumberFormat')
ORDER BY s.Name, e.Name;
