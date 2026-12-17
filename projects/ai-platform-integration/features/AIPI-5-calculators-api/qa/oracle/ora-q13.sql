-- ora-q13: percentage scale probe: active benchmark rows of transformations whose NumberFormat is Percentage
SELECT 'Percentage' AS Format, COUNT(*) AS Rows_, MIN(b.Conservative) AS MinC, MAX(b.Conservative) AS MaxC, MIN(b.Likely) AS MinL, MAX(b.Likely) AS MaxL, MIN(b.Optimistic) AS MinO, MAX(b.Optimistic) AS MaxO,
       SUM(CASE WHEN ABS(b.Conservative) > 1 OR ABS(b.Likely) > 1 OR ABS(b.Optimistic) > 1 THEN 1 ELSE 0 END) AS RowsAbove1,
       SUM(CASE WHEN ABS(b.Conservative) <= 1 AND ABS(b.Likely) <= 1 AND ABS(b.Optimistic) <= 1 THEN 1 ELSE 0 END) AS RowsWithin1
FROM OSUSR_mxi_TransformationBenchmark b
JOIN OSUSR_y8h_Transformation t ON t.Id = b.TransformationId
JOIN OSUSR_sqz_NumberFormat nf ON nf.Id = t.NumberFormatId
WHERE b.Is_Active = 1 AND nf.Label = 'Percentage'
UNION ALL
SELECT nf.Label, COUNT(*), MIN(b.Conservative), MAX(b.Conservative), MIN(b.Likely), MAX(b.Likely), MIN(b.Optimistic), MAX(b.Optimistic),
       SUM(CASE WHEN ABS(b.Conservative) > 1 OR ABS(b.Likely) > 1 OR ABS(b.Optimistic) > 1 THEN 1 ELSE 0 END),
       SUM(CASE WHEN ABS(b.Conservative) <= 1 AND ABS(b.Likely) <= 1 AND ABS(b.Optimistic) <= 1 THEN 1 ELSE 0 END)
FROM OSUSR_mxi_TransformationBenchmark b
JOIN OSUSR_y8h_Transformation t ON t.Id = b.TransformationId
JOIN OSUSR_sqz_NumberFormat nf ON nf.Id = t.NumberFormatId
WHERE b.Is_Active = 1 AND nf.Label <> 'Percentage'
GROUP BY nf.Label;
