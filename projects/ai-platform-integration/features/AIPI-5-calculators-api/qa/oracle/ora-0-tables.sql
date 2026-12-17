-- ora-0: physical tables of the entities used by the Calculators API (read only)
SELECT t.name AS TableName
FROM sys.tables t
WHERE t.name LIKE 'OSUSR[_]%[_]Calculator'
   OR t.name LIKE 'OSUSR[_]%[_]CalculatorStatus'
   OR t.name LIKE 'OSUSR[_]%[_]Capability'
   OR t.name LIKE 'OSUSR[_]%[_]CapabilityCalculator'
   OR t.name LIKE 'OSUSR[_]%[_]PerformanceMetric'
   OR t.name LIKE 'OSUSR[_]%[_]CalculatorPerformanceMetric'
   OR t.name LIKE 'OSUSR[_]%[_]Transformation'
   OR t.name LIKE 'OSUSR[_]%[_]CalculatorTransformation'
   OR t.name LIKE 'OSUSR[_]%[_]TransformationBenchmark'
   OR t.name LIKE 'OSUSR[_]%[_]NumberFormat'
ORDER BY t.name;
