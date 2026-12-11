SELECT p.Pname, c.CaseName, c.UpdatedOn, c.CreatedOn, Ref.RefDate,
  CASE WHEN (p.FromDate IS NULL OR p.FromDate <= '19000101'
             OR Ref.RefDate >= CAST(p.FromDate AS DATE))
        AND (p.ToDate IS NULL OR p.ToDate <= '19000101'
             OR Ref.RefDate < DATEADD(DAY, 1, CAST(p.ToDate AS DATE)))
       THEN 1 ELSE 0 END AS InPeriod
FROM (VALUES
  ('P1 Nov 2026 (11-01..11-30)', CAST('2026-11-01' AS DATETIME), CAST('2026-11-30' AS DATETIME)),
  ('P2 one day 11-15 (From=To)', CAST('2026-11-15' AS DATETIME), CAST('2026-11-15' AS DATETIME)),
  ('P3 no period (NULL, NULL)', CAST(NULL AS DATETIME), CAST(NULL AS DATETIME)),
  ('P4 no period (1900, 1900)', CAST('1900-01-01' AS DATETIME), CAST('1900-01-01' AS DATETIME)),
  ('P5 From only 11-20', CAST('2026-11-20' AS DATETIME), CAST(NULL AS DATETIME)),
  ('P6 To only 11-20 (1900 as null)', CAST('1900-01-01' AS DATETIME), CAST('2026-11-20' AS DATETIME))
) p(Pname, FromDate, ToDate)
CROSS JOIN (VALUES
  ('A UpdatedOn=1900-01-01, CreatedOn 11-15', CAST('1900-01-01' AS DATETIME), CAST('2026-11-15 10:00:00' AS DATETIME)),
  ('B UpdatedOn=NULL, CreatedOn 11-15', CAST(NULL AS DATETIME), CAST('2026-11-15 10:00:00' AS DATETIME)),
  ('C UpdatedOn 12-05 wins over CreatedOn 11-15', CAST('2026-12-05 09:00:00' AS DATETIME), CAST('2026-11-15 10:00:00' AS DATETIME)),
  ('D UpdatedOn 11-30 23:59:59.997 (last tick of To)', CAST('2026-11-30 23:59:59.997' AS DATETIME), CAST('2026-01-01' AS DATETIME)),
  ('E UpdatedOn 12-01 00:00:00 (first tick after To)', CAST('2026-12-01 00:00:00' AS DATETIME), CAST('2026-01-01' AS DATETIME)),
  ('F UpdatedOn 11-01 00:00:00 (first tick of From)', CAST('2026-11-01 00:00:00' AS DATETIME), CAST('2026-01-01' AS DATETIME)),
  ('G UpdatedOn 10-31 23:59:59.997 (before From)', CAST('2026-10-31 23:59:59.997' AS DATETIME), CAST('2026-01-01' AS DATETIME))
) c(CaseName, UpdatedOn, CreatedOn)
CROSS APPLY (
    SELECT CASE WHEN c.UpdatedOn IS NOT NULL
                 AND c.UpdatedOn > '19000101'
                THEN c.UpdatedOn
                ELSE c.CreatedOn END AS RefDate
) Ref
ORDER BY p.Pname, c.CaseName
