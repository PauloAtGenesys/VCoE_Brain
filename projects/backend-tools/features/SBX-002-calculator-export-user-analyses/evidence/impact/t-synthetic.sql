-- Synthetic edge cases for the BR1 predicate (same shape as the AutomationOnly derived table; VALUES replace ExerciseData x ExerciseSession).
-- Analyses (A) and their linked sessions (L): analysis, session, status (10 Lead-generated, 11 Automated, 1 In Progress, NULL no status). Expected: 1 = counted, 0 = excluded.
WITH A AS (SELECT * FROM (VALUES
  (1,'1 no linked session',1),
  (2,'2 one session, In Progress',1),
  (3,'3 one session, NULL status',1),
  (4,'4 one session, Lead-generated',0),
  (5,'5 one session, Automated',0),
  (6,'6 two sessions, both Lead-generated',0),
  (7,'7 two sessions, Lead-generated + Automated',0),
  (8,'8 two sessions, Lead-generated + In Progress (mixed)',1),
  (9,'9 two sessions, Automated + NULL (mixed)',1),
  (10,'10 three sessions, all Automated, one session linked twice (duplicate ExerciseData row)',0),
  (11,'11 two sessions, In Progress + In Progress',1)
) v(Id, Name, Expected)),
L AS (SELECT * FROM (VALUES
  (2,200,1),(3,300,NULL),(4,400,10),(5,500,11),(6,601,10),(6,602,10),(7,701,10),(7,702,11),
  (8,801,10),(8,802,1),(9,901,11),(9,902,NULL),(10,1001,11),(10,1002,11),(10,1002,11),(10,1003,11),(11,1101,1),(11,1102,1)
) v(BAId, SessionId, SessionStatus)),
Auto AS (
  SELECT Link.BAId FROM (
    SELECT L.BAId, CASE WHEN L.SessionStatus IN (10, 11) THEN 1 ELSE 0 END AS IsAutomation FROM L
  ) Link GROUP BY Link.BAId HAVING MIN(Link.IsAutomation) = 1
)
SELECT A.Id, A.Name, A.Expected,
       CASE WHEN Auto.BAId IS NULL THEN 1 ELSE 0 END AS Counted,
       CASE WHEN A.Expected = CASE WHEN Auto.BAId IS NULL THEN 1 ELSE 0 END THEN 'OK' ELSE 'FAIL' END AS Result
FROM A LEFT JOIN Auto ON Auto.BAId = A.Id
ORDER BY A.Id
