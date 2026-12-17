-- ora-5: benchmarks (BR5 pair calculator x transformation must be an active link of active transformation; BR9 all active rows; Q15 order by row Id)
SELECT b.Id, b.CalculatorId, b.TransformationId, b.Conservative, b.Likely, b.Optimistic
FROM OSUSR_mxi_TransformationBenchmark b
WHERE b.Is_Active = 1 AND b.CalculatorId IS NOT NULL AND b.TransformationId IS NOT NULL
  AND EXISTS (SELECT 1 FROM OSUSR_cs4_CalculatorTransformation1 ct JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId
              WHERE ct.CalculatorId = b.CalculatorId AND ct.TransformationId = b.TransformationId
                AND ct.Is_Active = 1 AND t.Is_Active = 1)
ORDER BY b.CalculatorId, b.TransformationId, b.Id;
