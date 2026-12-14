import re,sys,os
IMP=r'C:\Users\presende\Developer\VCoE_Brain\projects\backend-tools\features\SBX-002-calculator-export-user-analyses\evidence\impact'
OUT=r'C:\Users\presende\AppData\Local\Temp\claude\s\733376980924\scratchpad\sbx2\t'
def rd(n): return open(os.path.join(IMP,n),encoding='utf8').read().replace('\r','')
def sub(t,full=True):
    t=t.replace('{ExerciseSession}','OSUSR_25G_VALUEPROPOSITIONSESSION')
    t=t.replace('@LeadGeneratedStatusId','10').replace('@AutomatedStatusId','11')
    return t
ul_new=sub(rd('stmt-GetCalculatorUsageList-new.sql')); ul_old=rd('stmt-GetCalculatorUsageList-v25.sql')
s1_new=sub(rd('stmt-SQL1-new.sql')); s1_old=rd('stmt-SQL1-v25.sql')
assert '{ExerciseSession}' not in ul_new and '@' not in re.sub(r'--.*','',ul_new).replace('@OnlyActive','').replace('@OnlySalesforceLinked','').replace('@FromDate','').replace('@ToDate','').replace('@SortBy','').replace('@StartIndex','').replace('@MaxRecords','')
periods=[('p01 none',None,None),('p02 from 2025-09-01','2025-09-01',None),('p03 sep2025','2025-09-01','2025-09-30'),
 ('p05 to 2023-12-31',None,'2023-12-31'),('p06 day 2026-12-09','2026-12-09','2026-12-09'),('p11 2024-01-01..2025-08-31','2024-01-01','2025-08-31'),
 ('p12 from 2026-12-10 (empty)','2026-12-10',None),('p13 to 9999-12-31',None,'9999-12-31'),('p14 1900 forms','1900-01-01','1900-01-01')]
def dt(x): return "CAST(NULL AS DATETIME)" if x is None else "CAST('%s' AS DATETIME)"%x
rows=[]
for n,f,t in periods:
    for sf in (0,1):
        for act in (0,1): rows.append("('%s',%s,%s,%d,%d)"%(n,dt(f),dt(t),sf,act))
def usage(t):
    i=t.index('FROM (\n')+len('FROM (\n'); j=t.index(') Usage\n')
    inner=t[i:j]
    inner=inner.replace('@OnlyActive','PR.Act').replace('@OnlySalesforceLinked','PR.Sf').replace('@FromDate','PR.F').replace('@ToDate','PR.T')
    return inner
def table_wrap(t):
    return ("WITH PR AS (SELECT * FROM (VALUES\n"+",\n".join(rows)+"\n) v(Pname,F,T,Sf,Act))\n"
     "SELECT PR.Pname, PR.Sf, PR.Act, A.NCalc, A.SumUsed, A.Chk FROM PR CROSS APPLY (SELECT COUNT(*) AS NCalc, SUM(CAST(Usage.TimesUsed AS BIGINT)) AS SumUsed, SUM(CAST(Usage.CalculatorId AS BIGINT)*Usage.TimesUsed) AS Chk FROM (\n"
     +usage(t)+") Usage) A ORDER BY PR.Pname, PR.Sf, PR.Act\n")
def s1_wrap(t,f,to):
    t=t.replace('@FromDate',dt(f)).replace('@ToDate',dt(to))
    t=re.sub(r'ORDER BY \{Calculator\}\.\[Name\]\nOPTION \(RECOMPILE\)\n?','',t)
    return "SELECT COUNT(*) AS NCalc, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed, SUM(CAST(X.CalculatorId AS BIGINT)*X.TimesUsed) AS Chk FROM (\n"+t+"\n) X\n"
def full(t,sort,start,maxr,sf,act):
    t=t.replace('@SortBy',"(SELECT SortBy FROM P)").replace('@StartIndex',str(start)).replace('@MaxRecords',str(maxr))
    t=t.replace('@OnlyActive',str(act)).replace('@OnlySalesforceLinked',str(sf)).replace('@FromDate','CAST(NULL AS DATETIME)').replace('@ToDate','CAST(NULL AS DATETIME)')
    return "WITH P AS (SELECT CAST('%s' AS NVARCHAR(100)) AS SortBy)\n"%sort+t
def w(n,s): open(os.path.join(OUT,n),'w',encoding='utf8',newline='\n').write(s)
w('t-ul-old.sql',table_wrap(ul_old)); w('t-ul-new.sql',table_wrap(ul_new))
w('t2-s1-old.sql',s1_wrap(s1_old,None,None)); w('t2-s1-new.sql',s1_wrap(s1_new,None,None))
# full statements (final shape incl. ORDER BY / paging): new vs old, default sort and two sorts
for nm,sort,start,sf,act in [('f1-default','',0,0,0),('f2-name-desc','CalculatorName DESC',0,0,0),('f3-times-p2','TimesUsed',50,0,0),('f4-sf-active','',0,1,1)]:
    w('%s-new.sql'%nm,full(ul_new,sort,start,100,sf,act)); w('%s-old.sql'%nm,full(ul_old,sort,start,100,sf,act))
