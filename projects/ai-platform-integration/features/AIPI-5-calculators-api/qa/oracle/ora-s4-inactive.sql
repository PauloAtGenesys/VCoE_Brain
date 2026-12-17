-- ora-s4-inactive: inactive benchmark rows of an active calculator-transformation link, with how many active rows the same pair has (R2-AC3)
SELECT b.Id, b.CalculatorId, b.TransformationId, b.Conservative, b.Likely, b.Optimistic,
  (SELECT COUNT(*) FROM OSUSR_mxi_TransformationBenchmark a WHERE a.Is_Active = 1 AND a.CalculatorId = b.CalculatorId AND a.TransformationId = b.TransformationId) AS ActiveRowsSamePair
FROM OSUSR_mxi_TransformationBenchmark b
WHERE b.Is_Active = 0 AND EXISTS (SELECT 1 FROM OSUSR_cs4_CalculatorTransformation1 ct JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId AND ct.Is_Active = 1 AND t.Is_Active = 1)
ORDER BY b.CalculatorId, b.TransformationId, b.Id;
