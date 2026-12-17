-- ora-0c: column names of the physical tables used by the oracle (read only)
SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH AS Len, NUMERIC_PRECISION AS Prec, NUMERIC_SCALE AS Scale, COLLATION_NAME
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_NAME IN ('OSUSR_r39_Calculator','OSUSR_r39_CalculatorStatus1','OSUSR_09f_ProductCapability1','OSUSR_yke_CapabilityCalculator','OSUSR_9c0_PerformanceMetric','OSUSR_yke_CalculatorPerformanceMetric','OSUSR_y8h_Transformation','OSUSR_cs4_CalculatorTransformation1','OSUSR_sqz_NumberFormat','OSUSR_mxi_TransformationBenchmark')
ORDER BY TABLE_NAME, ORDINAL_POSITION;
