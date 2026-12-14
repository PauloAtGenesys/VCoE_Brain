const fs=require('fs');
const rd=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const OLDP="Ref.RefDate < DATEADD(DAY, 1, CAST(@ToDate AS DATE))";
const NEWP="CAST(Ref.RefDate AS DATE) <= CAST(@ToDate AS DATE)";
let ul=rd('ul_v23.sql').replace(/^-- GetCalculatorUsageList\n/,'');
let s1=rd('s1_v23.sql').replace(/^-- SQL1\n/,'');
for(const [n,t] of [['ul',ul],['s1',s1]]){ if(t.split(OLDP).length!==2) throw new Error(n+' predicate count '+t.split(OLDP).length);}
const ulN=ul.replace(OLDP,NEWP), s1N=s1.replace(OLDP,NEWP);
fs.writeFileSync('ul_new.sql',ulN); fs.writeFileSync('s1_new.sql',s1N);
function innerUL(t){const s=t.indexOf('FROM (\n'),e=t.indexOf(') Usage\n');return t.slice(s+'FROM ('.length,e);}
function innerS1(t){return t.replace(/\nORDER BY [^\n]*\n?/,'\n').replace(/OPTION \(RECOMPILE\)\n?/,'');}
const lit=v=>v===null?"CAST(NULL AS DATETIME)":"CAST('"+v+"' AS DATETIME)";
const periods=[
['p01 none NULL',null,null],['p01b none 1900','1900-01-01','1900-01-01'],
['p02 from 2025-09-01 only','2025-09-01',null],['p03 sep2025','2025-09-01','2025-09-30'],
['p04 nov2025','2025-11-01','2025-11-30'],['p05 to 2023-12-31 only',null,'2023-12-31'],['p05b to 2023-12-31 F1900','1900-01-01','2023-12-31'],
['p06 day 2026-12-09','2026-12-09','2026-12-09'],['p07 from 2026-12-09 only','2026-12-09',null],
['p08 2026-11-01..2026-12-31','2026-11-01','2026-12-31'],['p09 from 2026-12-10 only','2026-12-10',null],
['p10 2023','2023-01-01','2023-12-31'],['p11 2024-01-01..2025-08-31','2024-01-01','2025-08-31'],
['p12 time part 2025-09-01 08:00..2025-09-30 13:45','2025-09-01 08:00:00','2025-09-30 13:45:00'],
['p13 to 9999-12-30',null,'9999-12-30'],['p14 to 2999-12-31','2025-09-01','2999-12-31'],
['p15 to 2026-12-31 23:59:59.997',null,'2026-12-31 23:59:59.997'],
];
const big=[['p20 to 9999-12-31 only',null,'9999-12-31'],['p21 from 2025-09-01 to 9999-12-31','2025-09-01','9999-12-31'],['p22 from 2026-12-10 to 9999-12-31','2026-12-10','9999-12-31'],['p23 to 9999-12-31 F1900','1900-01-01','9999-12-31']];
function pr(list,sw){
  const rows=[];
  for(const [n,f,t] of list){ if(sw){for(const [sf,ac] of [[0,0],[1,0],[0,1],[1,1]]) rows.push(`('${n}',${lit(f)},${lit(t)},${sf},${ac})`);} else rows.push(`('${n}',${lit(f)},${lit(t)},0,0)`);}
  return "WITH PR AS (SELECT * FROM (VALUES\n"+rows.join(',\n')+"\n) v(Pname,F,T,Sf,Act))\n";
}
function sub(t){return t.replace(/@FromDate/g,'PR.F').replace(/@ToDate/g,'PR.T').replace(/@OnlyActive/g,'PR.Act').replace(/@OnlySalesforceLinked/g,'PR.Sf');}
function q(inner,list,sw,alias){
  return pr(list,sw)+"SELECT PR.Pname, PR.Sf, PR.Act, A.NCalc, A.SumUsed, A.Chk FROM PR CROSS APPLY (SELECT COUNT(*) AS NCalc, SUM(CAST("+alias+".TimesUsed AS BIGINT)) AS SumUsed, SUM(CAST("+alias+".CalculatorId AS BIGINT)*"+alias+".TimesUsed) AS Chk FROM ("+sub(inner)+") "+alias+") A ORDER BY PR.Pname, PR.Sf, PR.Act\n";
}
const out={
 'c-ul-old':q(innerUL(ul),periods,true,'Usage'),
 'c-ul-new':q(innerUL(ulN),periods,true,'Usage'),
 'c-s1-old':q(innerS1(s1),periods,false,'X'),
 'c-s1-new':q(innerS1(s1N),periods,false,'X'),
 'c-ul-new-big':q(innerUL(ulN),big,true,'Usage'),
 'c-s1-new-big':q(innerS1(s1N),big,false,'X'),
 'c-ul-old-big':q(innerUL(ul),big.slice(0,1),false,'Usage'),
 'c-s1-old-big':q(innerS1(s1),big.slice(0,1),false,'X'),
};
// full statement, new UL, To=9999-12-31, default sort
let full="WITH P AS (SELECT CAST('' AS NVARCHAR(100)) AS SortBy)\n"+ulN.replace(/@FromDate/g,lit(null)).replace(/@ToDate/g,lit('9999-12-31')).replace(/@OnlyActive/g,0).replace(/@OnlySalesforceLinked/g,0).replace(/@SortBy/g,"(SELECT TOP 1 SortBy FROM P)").replace(/@StartIndex/g,0).replace(/@MaxRecords/g,100);
out['c-ul-new-full-9999']=full;
let fullOld="WITH P AS (SELECT CAST('' AS NVARCHAR(100)) AS SortBy)\n"+ul.replace(/@FromDate/g,lit(null)).replace(/@ToDate/g,lit('2026-12-31')).replace(/@OnlyActive/g,0).replace(/@OnlySalesforceLinked/g,0).replace(/@SortBy/g,"(SELECT TOP 1 SortBy FROM P)").replace(/@StartIndex/g,0).replace(/@MaxRecords/g,100);
const fullNew2=full.replace("CAST('9999-12-31' AS DATETIME)","CAST('2026-12-31' AS DATETIME)");
out['c-ul-old-full-2026']=fullOld; out['c-ul-new-full-2026']=fullNew2;
// synthetic boundaries old vs new
const ps=[['P1 Nov 2026 (11-01..11-30)','2026-11-01','2026-11-30'],['P2 one day 11-15','2026-11-15','2026-11-15'],['P3 NULL,NULL',null,null],['P4 1900,1900','1900-01-01','1900-01-01'],['P5 From only 11-20','2026-11-20',null],['P6 To only 11-20 (1900)','1900-01-01','2026-11-20']];
const cs=[['A U=1900 C=11-15','1900-01-01','2026-11-15 10:00:00'],['B U=NULL C=11-15',null,'2026-11-15 10:00:00'],['C U 12-05 wins','2026-12-05 09:00:00','2026-11-15 10:00:00'],['D U 11-30 23:59:59.997','2026-11-30 23:59:59.997','2026-01-01'],['E U 12-01 00:00','2026-12-01 00:00:00','2026-01-01'],['F U 11-01 00:00','2026-11-01 00:00:00','2026-01-01'],['G U 10-31 23:59:59.997','2026-10-31 23:59:59.997','2026-01-01'],['H U 11-15 00:00 (To=11-15 first tick)','2026-11-15 00:00:00','2026-01-01'],['I U 11-15 23:59:59.997','2026-11-15 23:59:59.997','2026-01-01']];
function syn(withBig){
 const P=ps.concat(withBig?[['P7 To 9999-12-31 only',null,'9999-12-31'],['P8 From 11-20 To 9999-12-31','2026-11-20','9999-12-31'],['P9 From 9999-12-31 only','9999-12-31',null]]:[]);
 const pv=P.map(p=>`('${p[0]}',${lit(p[1])},${lit(p[2])})`).join(',\n');
 const cv=cs.map(c=>`('${c[0]}',${lit(c[1])},${lit(c[2])})`).join(',\n');
 const oldE="(p.ToDate IS NULL OR p.ToDate <= '19000101' OR Ref.RefDate < DATEADD(DAY, 1, CAST(p.ToDate AS DATE)))";
 const newE="(p.ToDate IS NULL OR p.ToDate <= '19000101' OR CAST(Ref.RefDate AS DATE) <= CAST(p.ToDate AS DATE))";
 const from="(p.FromDate IS NULL OR p.FromDate <= '19000101' OR Ref.RefDate >= CAST(p.FromDate AS DATE))";
 return `SELECT p.Pname, c.CaseName, Ref.RefDate,\n ${withBig?'':`CASE WHEN ${from} AND ${oldE} THEN 1 ELSE 0 END AS InOld,\n `}CASE WHEN ${from} AND ${newE} THEN 1 ELSE 0 END AS InNew\nFROM (VALUES\n${pv}\n) p(Pname, FromDate, ToDate)\nCROSS JOIN (VALUES\n${cv}\n) c(CaseName, UpdatedOn, CreatedOn)\nCROSS APPLY (SELECT CASE WHEN c.UpdatedOn IS NOT NULL AND c.UpdatedOn > '19000101' THEN c.UpdatedOn ELSE c.CreatedOn END AS RefDate) Ref\nORDER BY p.Pname, c.CaseName\n`;
}
out['c-syn-oldnew']=syn(false); out['c-syn-new-big']=syn(true);
for(const k in out) fs.writeFileSync(k+'.sql',out[k]);
console.log(Object.keys(out).join('\n'));
