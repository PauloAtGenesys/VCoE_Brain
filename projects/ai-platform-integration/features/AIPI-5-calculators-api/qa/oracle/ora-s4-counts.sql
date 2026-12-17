-- ora-s4-counts: S4 data survey: Q5 filter count (log count F39), natural edge cases among ALL benchmark rows (read only)
SELECT 'total rows' AS K, COUNT(*) AS V FROM OSUSR_mxi_TransformationBenchmark
UNION ALL SELECT 'active rows', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1
UNION ALL SELECT 'Q5 filter (active, both FK set)', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND CalculatorId IS NOT NULL AND TransformationId IS NOT NULL
UNION ALL SELECT 'active with empty FK', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (CalculatorId IS NULL OR TransformationId IS NULL)
UNION ALL SELECT 'inactive rows', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 0
UNION ALL SELECT 'active rows with a zero value', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (Conservative = 0 OR Likely = 0 OR Optimistic = 0)
UNION ALL SELECT 'active rows with a NULL decimal', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (Conservative IS NULL OR Likely IS NULL OR Optimistic IS NULL)
UNION ALL SELECT 'active rows with a negative value', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND (Conservative < 0 OR Likely < 0 OR Optimistic < 0)
UNION ALL SELECT 'pairs with >1 active row', COUNT(*) FROM (SELECT CalculatorId, TransformationId FROM OSUSR_mxi_TransformationBenchmark WHERE Is_Active = 1 AND CalculatorId IS NOT NULL AND TransformationId IS NOT NULL GROUP BY CalculatorId, TransformationId HAVING COUNT(*) > 1) x
UNION ALL SELECT 'inactive rows of an active link', COUNT(*) FROM OSUSR_mxi_TransformationBenchmark b WHERE b.Is_Active = 0 AND EXISTS (SELECT 1 FROM OSUSR_cs4_CalculatorTransformation1 ct JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId AND ct.Is_Active = 1 AND t.Is_Active = 1)
UNION ALL SELECT 'active links (CalculatorTransformation)', COUNT(*) FROM OSUSR_cs4_CalculatorTransformation1 WHERE Is_Active = 1
UNION ALL SELECT 'inactive links', COUNT(*) FROM OSUSR_cs4_CalculatorTransformation1 WHERE Is_Active = 0;
