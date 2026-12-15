WITH PR AS (SELECT * FROM (VALUES
 ('p01 none',CAST('1753-01-01' AS DATETIME),CAST('9999-12-31' AS DATETIME)),
 ('p02 from 2025-09-01',CAST('2025-09-01' AS DATETIME),CAST('9999-12-31' AS DATETIME)),
 ('p03 sep2025',CAST('2025-09-01' AS DATETIME),CAST('2025-09-30 23:59:59.997' AS DATETIME)),
 ('p05 to 2023-12-31',CAST('1753-01-01' AS DATETIME),CAST('2023-12-31 23:59:59.997' AS DATETIME)),
 ('p06 day 2026-12-09',CAST('2026-12-09' AS DATETIME),CAST('2026-12-09 23:59:59.997' AS DATETIME)),
 ('p11 2024-01-01..2025-08-31',CAST('2024-01-01' AS DATETIME),CAST('2025-08-31 23:59:59.997' AS DATETIME)),
 ('p12 from 2026-12-10',CAST('2026-12-10' AS DATETIME),CAST('9999-12-31' AS DATETIME)),
 ('p13 from 2026-12-01',CAST('2026-12-01' AS DATETIME),CAST('9999-12-31' AS DATETIME))
) v(Pname,F,T)),
SW AS (SELECT * FROM (VALUES (0,0),(0,1),(1,0),(1,1)) s(Sf,Act)),
LNK AS ( -- QA control: analysis -> session links with the session status (independent formulation: NOT EXISTS, no GROUP BY/MIN)
  SELECT TRY_CAST(CASE WHEN ISJSON(ed.[Data])=1 THEN JSON_VALUE(ed.[Data],'$.BenefitId') END AS BIGINT) AS BAId, es.[SessionStatus] AS St, ed.[ExerciseSessionId] AS SessId
  FROM {ExerciseData} ed INNER JOIN {ExerciseSession} es ON es.[Id]=ed.[ExerciseSessionId] WHERE ed.[Label]='BenefitId'
),
SF AS (
  SELECT DISTINCT TRY_CAST(CASE WHEN ISJSON(ed.[Data])=1 THEN JSON_VALUE(ed.[Data],'$.BenefitId') END AS BIGINT) AS BAId
  FROM {ExerciseData} ed INNER JOIN {ProfileSalesforce} ps ON ps.[Id]=ed.[ExerciseSessionId]
  WHERE ed.[Label]='BenefitId' AND (ps.[OpportunityProfileId] IS NOT NULL OR ps.[AccountProfileId] IS NOT NULL)
),
EXCL AS ( -- analyses with at least one automation session, minus analyses with at least one other session (set formulation)
  SELECT BAId FROM LNK WHERE St IN (10,11)
  EXCEPT
  SELECT BAId FROM LNK WHERE St IS NULL OR St NOT IN (10,11)
),
BA AS (
  SELECT b.[Id] AS Id, COALESCE(NULLIF(b.[UpdatedOn],'19000101'),b.[CreatedOn]) AS Ref FROM {BenefitAnalysis} b
  WHERE b.[Id] NOT IN (SELECT BAId FROM EXCL WHERE BAId IS NOT NULL)
),
U AS (
  SELECT PR.Pname, SW.Sf, SW.Act, bac.[CalculatorId] AS CalcId, COUNT(DISTINCT bac.[BenefitAnalysiId]) AS Uses
  FROM PR CROSS JOIN SW
  INNER JOIN BA ON BA.Ref BETWEEN PR.F AND PR.T
  INNER JOIN {BenefitAnalysisCalculator} bac ON bac.[BenefitAnalysiId]=BA.Id
  INNER JOIN {Calculator} c ON c.[Id]=bac.[CalculatorId]
  WHERE (SW.Act=0 OR (c.[Is_Active]=1 AND bac.[IsActive]=1)) AND (SW.Sf=0 OR EXISTS (SELECT 1 FROM SF WHERE SF.BAId=BA.Id))
  GROUP BY PR.Pname, SW.Sf, SW.Act, bac.[CalculatorId]
)
SELECT Pname, Sf, Act, COUNT(*) AS NCalc, SUM(CAST(Uses AS BIGINT)) AS SumUsed, STRING_AGG(CAST(CAST(CalcId AS VARCHAR(12)) + ':' + CAST(Uses AS VARCHAR(12)) AS VARCHAR(MAX)), ',') WITHIN GROUP (ORDER BY CalcId) AS Pairs FROM U WHERE (Pname='p01 none') OR (Pname='p03 sep2025' AND Sf=0 AND Act=0) GROUP BY Pname, Sf, Act ORDER BY Pname, Sf, Act
