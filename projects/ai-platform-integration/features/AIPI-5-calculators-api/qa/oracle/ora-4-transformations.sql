-- ora-4: transformations per calculator (Q16 distinct, Q17 empty Tag first, ties by Id)
SELECT DISTINCT ct.CalculatorId, t.Id, t.Tag, t.Name, t.Description, nf.Label AS NumberFormat
FROM OSUSR_cs4_CalculatorTransformation1 ct
JOIN OSUSR_y8h_Transformation t ON t.Id = ct.TransformationId
JOIN OSUSR_sqz_NumberFormat nf ON nf.Id = t.NumberFormatId
WHERE ct.Is_Active = 1 AND t.Is_Active = 1
ORDER BY ct.CalculatorId, t.Tag, t.Id;
