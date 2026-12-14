-- SBX-002 analysis-level profile of the links analysis -> session (read-only). Counts analyses (BenefitAnalysis), not uses.
WITH Link AS (
    SELECT DISTINCT
           TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BAId,
           S.ID AS SessionId, S.SESSIONSTATUS AS St
    FROM {ExerciseData}
    INNER JOIN OSUSR_25G_VALUEPROPOSITIONSESSION S ON S.ID = {ExerciseData}.[ExerciseSessionId]
    WHERE {ExerciseData}.[Label] = 'BenefitId'
),
Per AS (
    SELECT BAId, COUNT(*) AS nSess,
           SUM(CASE WHEN St IN (10, 11) THEN 1 ELSE 0 END) AS nExcl,
           SUM(CASE WHEN St IS NULL THEN 1 ELSE 0 END) AS nNullSt
    FROM Link WHERE BAId IS NOT NULL GROUP BY BAId
)
SELECT 'analyses total' AS Metric, COUNT(*) AS N FROM {BenefitAnalysis}
UNION ALL SELECT 'analyses with no linked session', COUNT(*) FROM {BenefitAnalysis} WHERE {BenefitAnalysis}.[Id] NOT IN (SELECT BAId FROM Per)
UNION ALL SELECT 'analyses with >=1 linked session', COUNT(*) FROM Per
UNION ALL SELECT 'analyses with >1 linked session', COUNT(*) FROM Per WHERE nSess > 1
UNION ALL SELECT 'analyses MIXED (some sessions excluded, some not)', COUNT(*) FROM Per WHERE nExcl > 0 AND nExcl < nSess
UNION ALL SELECT 'analyses with a session whose status is NULL', COUNT(*) FROM Per WHERE nNullSt > 0
UNION ALL SELECT 'analyses all sessions excluded (BR1)', COUNT(*) FROM Per WHERE nExcl = nSess
UNION ALL SELECT 'ExerciseData BenefitId rows (all)', COUNT(*) FROM {ExerciseData} WHERE {ExerciseData}.[Label] = 'BenefitId'
UNION ALL SELECT 'ExerciseData BenefitId rows with no matching session (orphans)', COUNT(*) FROM {ExerciseData} WHERE {ExerciseData}.[Label] = 'BenefitId' AND {ExerciseData}.[ExerciseSessionId] NOT IN (SELECT ID FROM OSUSR_25G_VALUEPROPOSITIONSESSION)
UNION ALL SELECT 'ExerciseData BenefitId rows with non-JSON/unparsable Data', COUNT(*) FROM {ExerciseData} WHERE {ExerciseData}.[Label] = 'BenefitId' AND TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) IS NULL
UNION ALL SELECT 'ExerciseData rows with Label BenefitId, total in table', COUNT(*) FROM {ExerciseData}
