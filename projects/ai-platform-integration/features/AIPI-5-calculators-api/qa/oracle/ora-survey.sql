-- ora-survey: counts and edge cases (one row per metric) for TC-B-05 / TC-B-07
SELECT 'Calculator total' AS Metric, COUNT(*) AS N FROM OSUSR_r39_Calculator
UNION ALL SELECT 'Calculator active', COUNT(*) FROM OSUSR_r39_Calculator WHERE Is_Active = 1
UNION ALL SELECT 'Calculator inactive', COUNT(*) FROM OSUSR_r39_Calculator WHERE Is_Active = 0
UNION ALL SELECT 'Calculator without status (NULL)', COUNT(*) FROM OSUSR_r39_Calculator WHERE CalculatorStatusId IS NULL
UNION ALL SELECT 'Calculator status id not in CalculatorStatus', COUNT(*) FROM OSUSR_r39_Calculator c WHERE c.CalculatorStatusId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM OSUSR_r39_CalculatorStatus1 s WHERE s.Id = c.CalculatorStatusId)
UNION ALL SELECT 'Calculator empty description (NULL or blank)', COUNT(*) FROM OSUSR_r39_Calculator WHERE Description IS NULL OR LTRIM(RTRIM(Description)) = ''
UNION ALL SELECT 'Calculator whitespace-only description (non-empty)', COUNT(*) FROM OSUSR_r39_Calculator WHERE Description <> '' AND LTRIM(RTRIM(Description)) = ''
UNION ALL SELECT 'Calculator empty name', COUNT(*) FROM OSUSR_r39_Calculator WHERE Name IS NULL OR LTRIM(RTRIM(Name)) = ''
UNION ALL SELECT 'Calculator max len name', MAX(LEN(Name)) FROM OSUSR_r39_Calculator
UNION ALL SELECT 'Calculator max len description', MAX(LEN(Description)) FROM OSUSR_r39_Calculator
UNION ALL SELECT 'Calculator names containing a double quote', COUNT(*) FROM OSUSR_r39_Calculator WHERE Name LIKE '%"%' OR Description LIKE '%"%'
UNION ALL SELECT 'Calculator names with non-ASCII chars', COUNT(*) FROM OSUSR_r39_Calculator WHERE Name <> CONVERT(varchar(500), Name) OR Description <> CONVERT(varchar(1024), Description)
UNION ALL SELECT 'Calculator ties on Order (Order values shared by >1)', COUNT(*) FROM (SELECT [Order] FROM OSUSR_r39_Calculator GROUP BY [Order] HAVING COUNT(*) > 1) x
UNION ALL SELECT 'Calculator ties on Order+Name (case-insensitive)', COUNT(*) FROM (SELECT [Order], Name FROM OSUSR_r39_Calculator GROUP BY [Order], Name HAVING COUNT(*) > 1) x
UNION ALL SELECT 'CapabilityCalculator total', COUNT(*) FROM OSUSR_yke_CapabilityCalculator
UNION ALL SELECT 'CapabilityCalculator active', COUNT(*) FROM OSUSR_yke_CapabilityCalculator WHERE Is_Active = 1
UNION ALL SELECT 'CapabilityCalculator duplicate active pairs', COUNT(*) FROM (SELECT CalculatorId, CapabilityId FROM OSUSR_yke_CapabilityCalculator WHERE Is_Active = 1 GROUP BY CalculatorId, CapabilityId HAVING COUNT(*) > 1) x
UNION ALL SELECT 'CapabilityCalculator pairs with active and inactive rows', COUNT(*) FROM (SELECT CalculatorId, CapabilityId FROM OSUSR_yke_CapabilityCalculator GROUP BY CalculatorId, CapabilityId HAVING MIN(CAST(Is_Active AS int)) = 0 AND MAX(CAST(Is_Active AS int)) = 1) x
UNION ALL SELECT 'Capability total', COUNT(*) FROM OSUSR_09f_ProductCapability1
UNION ALL SELECT 'Capability inactive', COUNT(*) FROM OSUSR_09f_ProductCapability1 WHERE Is_Active = 0
UNION ALL SELECT 'Capability empty name', COUNT(*) FROM OSUSR_09f_ProductCapability1 WHERE Name IS NULL OR LTRIM(RTRIM(Name)) = ''
UNION ALL SELECT 'Capability active links to inactive capability', COUNT(*) FROM OSUSR_yke_CapabilityCalculator cc JOIN OSUSR_09f_ProductCapability1 k ON k.Id = cc.CapabilityId WHERE cc.Is_Active = 1 AND k.Is_Active = 0
UNION ALL SELECT 'CalculatorPerformanceMetric total', COUNT(*) FROM OSUSR_yke_CalculatorPerformanceMetric
UNION ALL SELECT 'CalculatorPerformanceMetric active', COUNT(*) FROM OSUSR_yke_CalculatorPerformanceMetric WHERE Is_Active = 1
UNION ALL SELECT 'CalculatorPerformanceMetric duplicate active pairs', COUNT(*) FROM (SELECT CalculatorId, PerformanceMetricId FROM OSUSR_yke_CalculatorPerformanceMetric WHERE Is_Active = 1 GROUP BY CalculatorId, PerformanceMetricId HAVING COUNT(*) > 1) x
UNION ALL SELECT 'PerformanceMetric total', COUNT(*) FROM OSUSR_9c0_PerformanceMetric
UNION ALL SELECT 'PerformanceMetric inactive', COUNT(*) FROM OSUSR_9c0_PerformanceMetric WHERE Is_Active = 0
UNION ALL SELECT 'PerformanceMetric empty name', COUNT(*) FROM OSUSR_9c0_PerformanceMetric WHERE Name IS NULL OR LTRIM(RTRIM(Name)) = ''
UNION ALL SELECT 'CalculatorTransformation total', COUNT(*) FROM OSUSR_cs4_CalculatorTransformation1
UNION ALL SELECT 'CalculatorTransformation active', COUNT(*) FROM OSUSR_cs4_CalculatorTransformation1 WHERE Is_Active = 1
UNION ALL SELECT 'CalculatorTransformation duplicate active pairs', COUNT(*) FROM (SELECT CalculatorId, TransformationId FROM OSUSR_cs4_CalculatorTransformation1 WHERE Is_Active = 1 GROUP BY CalculatorId, TransformationId HAVING COUNT(*) > 1) x
UNION ALL SELECT 'Transformation total', COUNT(*) FROM OSUSR_y8h_Transformation
UNION ALL SELECT 'Transformation inactive', COUNT(*) FROM OSUSR_y8h_Transformation WHERE Is_Active = 0
UNION ALL SELECT 'Transformation empty Tag', COUNT(*) FROM OSUSR_y8h_Transformation WHERE Tag IS NULL OR Tag = ''
UNION ALL SELECT 'Transformation empty description', COUNT(*) FROM OSUSR_y8h_Transformation WHERE Description IS NULL OR Description = ''
UNION ALL SELECT 'Benchmark total', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark
UNION ALL SELECT 'Benchmark active', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1
UNION ALL SELECT 'Benchmark null CalculatorId', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE CalculatorId IS NULL
UNION ALL SELECT 'Benchmark null TransformationId', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE TransformationId IS NULL
UNION ALL SELECT 'Benchmark active returned (ora-5 rule)', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark b WHERE b.Is_Active = 1 AND b.CalculatorId IS NOT NULL AND b.TransformationId IS NOT NULL AND EXISTS (SELECT 1 FROM OSUSR_cs4_CalculatorTransformation1 ct JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId AND ct.Is_Active = 1 AND t.Is_Active = 1)
UNION ALL SELECT 'Benchmark active but pair not an active link', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark b WHERE b.Is_Active = 1 AND b.CalculatorId IS NOT NULL AND b.TransformationId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM OSUSR_cs4_CalculatorTransformation1 ct JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId AND ct.Is_Active = 1 AND t.Is_Active = 1)
UNION ALL SELECT 'Benchmark pairs with several active rows', COUNT(*) FROM (SELECT CalculatorId, TransformationId FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 GROUP BY CalculatorId, TransformationId HAVING COUNT(*) > 1) x
UNION ALL SELECT 'Benchmark active rows with all three values 0', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND Conservative = 0 AND Likely = 0 AND Optimistic = 0
UNION ALL SELECT 'Benchmark active rows with a NULL value', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (Conservative IS NULL OR Likely IS NULL OR Optimistic IS NULL)
UNION ALL SELECT 'Benchmark active rows with a negative value', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (Conservative < 0 OR Likely < 0 OR Optimistic < 0)
UNION ALL SELECT 'MaxUpdatedOn Calculator (epoch seconds)', DATEDIFF(SECOND, '1970-01-01', MAX(UpdatedOn)) FROM OSUSR_r39_Calculator
UNION ALL SELECT 'MaxUpdatedOn CapabilityCalculator', DATEDIFF(SECOND, '1970-01-01', MAX(UpdatedOn)) FROM OSUSR_yke_CapabilityCalculator
UNION ALL SELECT 'MaxUpdatedOn Benchmark', DATEDIFF(SECOND, '1970-01-01', MAX(UpdatedOn)) FROM OSUSR_mxi_TransformationBenchmark;
