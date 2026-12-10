import sys, os, datetime, random
from openpyxl import Workbook
from openpyxl.styles import PatternFill
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
H = ['Name','Email','Title']
def mk(fid, rows, headers=H, pre=None):
    wb = Workbook(); ws = wb.active
    if pre:
        for r in pre: ws.append(r)
    if headers is not None: ws.append(headers)
    for r in rows: ws.append(r)
    wb.save(f'{out}/{fid}.xlsx'); return ws
def v(fid, n, title='Operations Manager'):
    return [f'QA Import {fid} {n}', f'qa.{fid.lower().replace("-","")}.{n}@example.invalid', title]
F='F01'
mk('F-01',[v('F01',i) for i in (1,2,3)])
mk('F-02',[v('F02',i) for i in (1,2)],headers=['name','email','title'])
mk('F-03',[v('F03',i) for i in (1,2)],headers=['NAME','EMAIL','TITLE'])
mk('F-04',[v('F04',i) for i in (1,2)],headers=['Name','email','Title'])
mk('F-05',[v('F05',1)],pre=[['Survey takers for the study']])
mk('F-06',[v('F06',1)],pre=[[None,None,None]])
mk('F-07',[[f'QA Import F07 {i}'] for i in (1,2,3)],headers=['Name'])
mk('F-08',[[f'QA Import F08 {i}',None,'Manager'] for i in (1,2,3)])
mk('F-09',[])
ws=mk('F-10',[[None,None,None],[None,None,None],['   ','   ','   '],['   ','   ','   ']])
fill=PatternFill('solid',fgColor='DDDDDD')
for r in (2,3):
    for c in (1,2,3): ws.cell(r,c).fill=fill
ws.parent.save(f'{out}/F-10.xlsx')
mk('F-11',[[*v('F11',i),'Bank',1,'note'] for i in (1,2,3)],headers=H+['Business Unit','Role Level','Notes'])
# F-12: 10 rows per spec, rows 4,5,7 bad
def f12(email4):
    rows=[v('F12',i) for i in range(1,11)]
    rows[3][1]=email4
    rows[4][0]=None
    rows[6][2]='T'*60
    return rows
mk('F-12',f12('not-an-email')); mk('F-12b',f12(None))
# F-13 e-mails
def longmail(total,tag):
    local='.'.join([tag+'l'*(59-len(tag)),'m'*60,'n'*60])
    base=len(local)+1+len('.example.invalid')
    k=total-base
    return f'{local}@{"d"*k}.example.invalid'
e250=longmail(250,'f13a'); e251=longmail(251,'f13b')
assert len(e250)==250 and len(e251)==251
mk('F-13',[['QA Import F13 1',e250,'T'],['QA Import F13 2',e251,'T'],['QA Import F13 3',None,'T'],['QA Import F13 4','not-an-email','T'],['QA Import F13 5','a@b','T'],['QA Import F13 6','x@@example.invalid','T'],['QA Import F13 7','qa.f13.7@example.invalid','T']])
mk('F-14',[['N'*256,'qa.f14.1@example.invalid','T'],['N'*257,'qa.f14.2@example.invalid','T'],['Y','qa.f14.3@example.invalid','T'*50],['QA Import F14 4','qa.f14.4@example.invalid','T'*51],['QA Import F14 5','qa.f14.5@example.invalid',None],['Z','qa.f14.6@example.invalid',None]])
mk('F-15',[[None,'bad','T'*51]])
mk('F-16',[['  QA Import F16 1  ','  qa.f16.1@example.invalid  ','  Manager  '],['   ','   ','   '],[None,None,None],v('F16',4),[None,'qa.f16.5@example.invalid','Manager'],v('F16',6)])
wb=Workbook();ws=wb.active;ws.append(H)
ws.append([777,'qa.f17.1@example.invalid',12345])
ws.append(['QA Import F17 2','qa.f17.2@example.invalid',datetime.datetime(2026,12,9)])
ws.append(['QA Import F17 3','qa.f17.3@example.invalid',3.5])
ws.append(['QA Import F17 4',4242,'x'])
ws.append(['QA Import F17 5','qa.f17.5@example.invalid','00123'])
wb.save(f'{out}/F-17.xlsx')
mk('F-18',[v('F18',i) for i in range(1,7)])
mk('F-19',[['QA Import F19 1','qa.dup@example.invalid','Mgr'],['QA Import F19 2','  QA.DUP@Example.Invalid  ','Mgr'],v('F19',3)])
mk('F-20',[['QA Import F20 1','qa.inactive.1@example.invalid','Mgr']])
mk('F-21',[v('F21',i) for i in range(1,201)])
mk('F-22',[v('F22',i) for i in (1,2,3)])
open(f'{out}/F-23.xlsx','w').write('This is not an Excel file. QA text file renamed.\n')
open(f'{out}/F-24.xlsx','wb').close()
open(f'{out}/F-25.xlsx','wb').write(b'PK\x03\x04'+bytes(random.Random(1).randrange(256) for _ in range(500)))
open(f'{out}/F-26.xlsx','w').write('Name,Email,Title\nQA Import F26 1,qa.f26.1@example.invalid,Mgr\n')
mk('F-28',[v('F28',i) for i in range(1,202)])
rows=[v('F29',i) for i in range(1,199)]
rows[50:50]=[[None,None,None]]*1; rows[100:100]=[[None,None,None]]; rows[150:150]=[[None,None,None]]
mk('F-29',rows)
mk('F-31',[['Jos\u00e9 N\u00fa\u00f1ez','qa.f31.1@example.invalid','Dir']],headers=['Name','Email','T\u00edtulo'])
print(sorted(os.listdir(out)))
