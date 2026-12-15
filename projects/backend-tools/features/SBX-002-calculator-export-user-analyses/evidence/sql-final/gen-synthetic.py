import re
IMP=r'C:\Users\presende\Developer\VCoE_Brain\projects\backend-tools\features\SBX-002-calculator-export-user-analyses\evidence\impact'
for nm,f in (('ul','stmt-GetCalculatorUsageList-new.sql'),('s1','stmt-SQL1-new.sql')):
    t=open(IMP+'\\'+f,encoding='utf8').read().replace('\r','')
    i=t.index('LEFT JOIN (\n        -- SBX-002'); j=t.index(') AutomationOnly')
    blk=t[i+len('LEFT JOIN '):j+1]   # "( ... )"
    blk=blk.replace('{ExerciseData}','XD').replace('{ExerciseSession}','XS').replace('@LeadGeneratedStatusId','10').replace('@AutomatedStatusId','11')
    sql=f"""-- Synthetic test of the EXACT AutomationOnly derived table of {f} (XD/XS stand for ExerciseData/ExerciseSession).
WITH A AS (SELECT * FROM (VALUES
 (1,'1 no linked session',1),(2,'2 one session In Progress',1),(3,'3 one session NULL status',1),(4,'4 one session Lead-generated',0),
 (5,'5 one session Automated',0),(6,'6 two sessions both Lead-generated',0),(7,'7 two sessions Lead-gen + Automated',0),
 (8,'8 mixed Lead-gen + In Progress',1),(9,'9 mixed Automated + NULL',1),(10,'10 three sessions all Automated, one linked twice',0),
 (11,'11 two sessions both In Progress',1),(12,'12 only non-BenefitId label row (Lead-generated session)',1),(13,'13 invalid JSON row only',1),
 (14,'14 Lead-generated session + invalid-JSON row on user session',0),(15,'15 status 4 Completed only',1)) v(Id,Name,Expected)),
XS AS (SELECT * FROM (VALUES (200,1),(300,CAST(NULL AS INT)),(400,10),(500,11),(601,10),(602,10),(701,10),(702,11),(801,10),(802,1),(901,11),(902,CAST(NULL AS INT)),
 (1001,11),(1002,11),(1003,11),(1101,1),(1102,1),(1201,10),(1301,1),(1401,10),(1402,1),(1501,4)) v(Id,SessionStatus)),
XD AS (SELECT * FROM (VALUES
 ('BenefitId','{{"BenefitId":2}}',200),('BenefitId','{{"BenefitId":3}}',300),('BenefitId','{{"BenefitId":4}}',400),('BenefitId','{{"BenefitId":5}}',500),
 ('BenefitId','{{"BenefitId":6}}',601),('BenefitId','{{"BenefitId":6}}',602),('BenefitId','{{"BenefitId":7}}',701),('BenefitId','{{"BenefitId":7}}',702),
 ('BenefitId','{{"BenefitId":8}}',801),('BenefitId','{{"BenefitId":8}}',802),('BenefitId','{{"BenefitId":9}}',901),('BenefitId','{{"BenefitId":9}}',902),
 ('BenefitId','{{"BenefitId":10}}',1001),('BenefitId','{{"BenefitId":10}}',1002),('BenefitId','{{"BenefitId":10}}',1002),('BenefitId','{{"BenefitId":10}}',1003),
 ('BenefitId','{{"BenefitId":11}}',1101),('BenefitId','{{"BenefitId":11}}',1102),('Other','{{"BenefitId":12}}',1201),('BenefitId','not json',1301),
 ('BenefitId','{{"BenefitId":14}}',1401),('BenefitId','garbage',1402),('BenefitId','{{"BenefitId":15}}',1501)) v(Label,Data,ExerciseSessionId))
SELECT A.Id, A.Name, A.Expected, CASE WHEN AutomationOnly.BenefitAnalysisId IS NULL THEN 1 ELSE 0 END AS Counted,
       CASE WHEN A.Expected = CASE WHEN AutomationOnly.BenefitAnalysisId IS NULL THEN 1 ELSE 0 END THEN 'OK' ELSE 'FAIL' END AS Result
FROM A LEFT JOIN {blk} AutomationOnly ON AutomationOnly.BenefitAnalysisId = A.Id
ORDER BY A.Id
"""
    open(f't/syn-{nm}.sql','w',encoding='utf8',newline='\n').write(sql)
