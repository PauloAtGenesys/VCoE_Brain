-- Synthetic test of the EXACT AutomationOnly derived table of stmt-GetCalculatorUsageList-new.sql (XD/XS stand for ExerciseData/ExerciseSession).
WITH A AS (SELECT * FROM (VALUES
 (1,'1 no linked session',1),(2,'2 one session In Progress',1),(3,'3 one session NULL status',1),(4,'4 one session Lead-generated',0),
 (5,'5 one session Automated',0),(6,'6 two sessions both Lead-generated',0),(7,'7 two sessions Lead-gen + Automated',0),
 (8,'8 mixed Lead-gen + In Progress',1),(9,'9 mixed Automated + NULL',1),(10,'10 three sessions all Automated, one linked twice',0),
 (11,'11 two sessions both In Progress',1),(12,'12 only non-BenefitId label row (Lead-generated session)',1),(13,'13 invalid JSON row only',1),
 (14,'14 Lead-generated session + invalid-JSON row on user session',0),(15,'15 status 4 Completed only',1)) v(Id,Name,Expected)),
XS AS (SELECT * FROM (VALUES (200,1),(300,CAST(NULL AS INT)),(400,10),(500,11),(601,10),(602,10),(701,10),(702,11),(801,10),(802,1),(901,11),(902,CAST(NULL AS INT)),
 (1001,11),(1002,11),(1003,11),(1101,1),(1102,1),(1201,10),(1301,1),(1401,10),(1402,1),(1501,4)) v(Id,SessionStatus)),
XD AS (SELECT * FROM (VALUES
 ('BenefitId','{"BenefitId":2}',200),('BenefitId','{"BenefitId":3}',300),('BenefitId','{"BenefitId":4}',400),('BenefitId','{"BenefitId":5}',500),
 ('BenefitId','{"BenefitId":6}',601),('BenefitId','{"BenefitId":6}',602),('BenefitId','{"BenefitId":7}',701),('BenefitId','{"BenefitId":7}',702),
 ('BenefitId','{"BenefitId":8}',801),('BenefitId','{"BenefitId":8}',802),('BenefitId','{"BenefitId":9}',901),('BenefitId','{"BenefitId":9}',902),
 ('BenefitId','{"BenefitId":10}',1001),('BenefitId','{"BenefitId":10}',1002),('BenefitId','{"BenefitId":10}',1002),('BenefitId','{"BenefitId":10}',1003),
 ('BenefitId','{"BenefitId":11}',1101),('BenefitId','{"BenefitId":11}',1102),('Other','{"BenefitId":12}',1201),('BenefitId','not json',1301),
 ('BenefitId','{"BenefitId":14}',1401),('BenefitId','garbage',1402),('BenefitId','{"BenefitId":15}',1501)) v(Label,Data,ExerciseSessionId))
SELECT A.Id, A.Name, A.Expected, CASE WHEN AutomationOnly.BenefitAnalysisId IS NULL THEN 1 ELSE 0 END AS Counted,
       CASE WHEN A.Expected = CASE WHEN AutomationOnly.BenefitAnalysisId IS NULL THEN 1 ELSE 0 END THEN 'OK' ELSE 'FAIL' END AS Result
FROM A LEFT JOIN (
        -- SBX-002 (BR1): analyses created only by the automation = at least one linked session and ALL linked sessions Lead-generated or Automated.
        -- One row per analysis (GROUP BY), so the join never multiplies rows. A session with NULL status counts as a user session. No linked session: no row here.
        SELECT Link.BenefitAnalysisId
        FROM (
            SELECT TRY_CAST(CASE WHEN ISJSON(XD.[Data]) = 1
                                 THEN JSON_VALUE(XD.[Data], '$.BenefitId') END AS BIGINT) AS BenefitAnalysisId,
                   CASE WHEN XS.[SessionStatus] IN (10, 11) THEN 1 ELSE 0 END AS IsAutomation
            FROM XD
            INNER JOIN XS ON XS.[Id] = XD.[ExerciseSessionId]
            WHERE XD.[Label] = 'BenefitId'
        ) Link
        GROUP BY Link.BenefitAnalysisId
        HAVING MIN(Link.IsAutomation) = 1
    ) AutomationOnly ON AutomationOnly.BenefitAnalysisId = A.Id
ORDER BY A.Id
