# SBX-003: builds the SQL Sandbox test statements (SELECT/WITH only) from the statement texts in this folder.
# The sandbox cannot take parameters: periods and switches come from a VALUES table (PR), the two status inputs are the
# literals 10 / 11 (ExerciseStatus.LeadGenerated / Automated). Everything else is the proposed statement text.
import re, sys
PERIODS = [
 ('p01 none', None, None),
 ('p02 from 2025-09-01', '2025-09-01', None),
 ('p03 sep2025', '2025-09-01', '2025-09-30'),
 ('p05 to 2023-12-31', None, '2023-12-31'),
 ('p06 day 2026-12-09', '2026-12-09', '2026-12-09'),
 ('p11 2024-01-01..2025-08-31', '2024-01-01', '2025-08-31'),
]
def lit(d, kind='DATETIME'): return "CAST(NULL AS %s)" % kind if d is None else "CAST('%s' AS %s)" % (d, kind)
def body(path):
    t = open(path, encoding='utf-8').read().replace('\r\n', '\n')
    t = '\n'.join(l for l in t.split('\n') if not l.strip().startswith('--'))
    t = t[:t.index('\nORDER BY')]           # drop outer ORDER BY / OFFSET / OPTION
    return t.replace('@LeadGeneratedStatusId', '10').replace('@AutomatedStatusId', '11')
def table_wrapper(stmt, out, has_n):
    t = body(stmt)
    for p, q in (('@OnlyActive', 'PR.Act'), ('@OnlySalesforceLinked', 'PR.Sf'), ('@FromDate', 'PR.F'), ('@ToDate', 'PR.T')): t = t.replace(p, q)
    rows = []
    for n, f, to in PERIODS:
        for sf in (0, 1):
            for act in (0, 1): rows.append("('%s',%s,%s,%d,%d)" % (n, lit(f), lit(to), sf, act))
    ncols = ", MIN(U.AnalysesInPeriod) AS NMin, MAX(U.AnalysesInPeriod) AS NMax" if has_n else ""
    sql = "WITH PR AS (SELECT * FROM (VALUES\n" + ",\n".join(rows) + "\n) v(Pname,F,T,Sf,Act))\n"
    sql += "SELECT PR.Pname, PR.Sf, PR.Act, A.NCalc, A.SumUsed" + (", A.NMin, A.NMax" if has_n else "") + " FROM PR CROSS APPLY (SELECT COUNT(*) AS NCalc, SUM(CAST(U.TimesUsed AS BIGINT)) AS SumUsed" + ncols + " FROM (\n" + t + "\n) U) A"
    open(out, 'w', encoding='utf-8').write(sql + "\n")
def export_wrapper(stmt, f, to, out):
    t = body(stmt)
    t = t.replace('@FromDate', lit(f)).replace('@ToDate', lit(to))
    sql = "SELECT COUNT(*) AS NRows, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed, MIN(X.AnalysesInPeriod) AS NMin, MAX(X.AnalysesInPeriod) AS NMax FROM (\n" + t + "\n) X\n"
    open(out, 'w', encoding='utf-8').write(sql)
def independent(out):
    rows = []
    for n, f, to in PERIODS:
        for sf in (0, 1):
            for act in (0, 1): rows.append("('%s',%s,%s,%d,%d)" % (n, lit(f, 'DATE'), lit(to, 'DATE'), sf, act))
    sql = """-- SBX-003 independent count (read-only). Different formulation from the statement under test: per-analysis counts, no window function, no MIN flag.
WITH Link AS (
    SELECT DISTINCT TRY_CAST(CASE WHEN ISJSON({ExerciseData}.[Data]) = 1 THEN JSON_VALUE({ExerciseData}.[Data], '$.BenefitId') END AS BIGINT) AS BAId,
           {ExerciseSession}.[Id] AS SessionId,
           {ExerciseSession}.[SessionStatus] AS St,
           CASE WHEN {ProfileSalesforce}.[Id] IS NOT NULL AND ({ProfileSalesforce}.[OpportunityProfileId] IS NOT NULL OR {ProfileSalesforce}.[AccountProfileId] IS NOT NULL) THEN 1 ELSE 0 END AS IsSF
    FROM {ExerciseData}
    INNER JOIN {ExerciseSession} ON {ExerciseSession}.[Id] = {ExerciseData}.[ExerciseSessionId]
    LEFT JOIN {ProfileSalesforce} ON {ProfileSalesforce}.[Id] = {ExerciseSession}.[Id]
    WHERE {ExerciseData}.[Label] = 'BenefitId'
),
Per AS (
    SELECT BAId, COUNT(*) AS nSess, SUM(CASE WHEN St IN (10, 11) THEN 1 ELSE 0 END) AS nExcl, SUM(IsSF) AS nSF
    FROM Link WHERE BAId IS NOT NULL GROUP BY BAId
),
Ana AS (
    SELECT {BenefitAnalysis}.[Id] AS BAId,
           CAST(ISNULL(NULLIF({BenefitAnalysis}.[UpdatedOn], '19000101'), {BenefitAnalysis}.[CreatedOn]) AS DATE) AS RefD,
           MAX(CASE WHEN {Calculator}.[Is_Active] = 1 AND {BenefitAnalysisCalculator}.[IsActive] = 1 THEN 1 ELSE 0 END) AS HasActive
    FROM {BenefitAnalysis}
    INNER JOIN {BenefitAnalysisCalculator} ON {BenefitAnalysisCalculator}.[BenefitAnalysiId] = {BenefitAnalysis}.[Id]
    INNER JOIN {Calculator} ON {Calculator}.[Id] = {BenefitAnalysisCalculator}.[CalculatorId]
    GROUP BY {BenefitAnalysis}.[Id], {BenefitAnalysis}.[UpdatedOn], {BenefitAnalysis}.[CreatedOn]
),
PR AS (SELECT * FROM (VALUES
""" + ",\n".join(rows) + """
) v(Pname,F,T,Sf,Act))
SELECT PR.Pname, PR.Sf, PR.Act,
       (SELECT COUNT(*) FROM Ana A LEFT JOIN Per P ON P.BAId = A.BAId
        WHERE (PR.F IS NULL OR A.RefD >= PR.F) AND (PR.T IS NULL OR A.RefD <= PR.T)
          AND (PR.Act = 0 OR A.HasActive = 1)
          AND (PR.Sf = 0 OR ISNULL(P.nSF, 0) > 0)
          AND NOT (ISNULL(P.nSess, 0) > 0 AND P.nExcl = P.nSess)) AS NIndependent
FROM PR
"""
    open(out, 'w', encoding='utf-8').write(sql)
table_wrapper('stmt-GetCalculatorUsageList-v27.sql', 'n0-table-v27.sql', False)
table_wrapper('stmt-GetCalculatorUsageList-new.sql', 'n1-table-new.sql', True)
independent('n3-independent.sql')
for i, (n, f, to) in enumerate(PERIODS):
    export_wrapper('stmt-SQL1-new.sql', f, to, 'n2-export-%s.sql' % n.split()[0])
    export_wrapper('stmt-SQL1-v27.sql', f, to, 'n2-export-%s-v27.sql' % n.split()[0]) if False else None
# final run: also the v27 export text for every period (row/sum comparison)
for i, (n, f, to) in enumerate(PERIODS):
    t = body('stmt-SQL1-v27.sql').replace('@FromDate', lit(f)).replace('@ToDate', lit(to))
    open('n4-export-%s-v27.sql' % n.split()[0], 'w', encoding='utf-8').write("SELECT COUNT(*) AS NRows, SUM(CAST(X.TimesUsed AS BIGINT)) AS SumUsed FROM (\n" + t + "\n) X\n")
