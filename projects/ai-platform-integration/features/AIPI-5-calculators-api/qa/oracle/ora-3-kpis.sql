-- ora-3: KPIs (PerformanceMetric) per calculator (BR2, BR7, Q16 distinct, BR3)
SELECT DISTINCT cp.CalculatorId, m.Id, m.Name
FROM OSUSR_yke_CalculatorPerformanceMetric cp
JOIN OSUSR_9c0_PerformanceMetric m ON m.Id = cp.PerformanceMetricId
WHERE cp.Is_Active = 1 AND m.Is_Active = 1
ORDER BY cp.CalculatorId, m.Name, m.Id;
