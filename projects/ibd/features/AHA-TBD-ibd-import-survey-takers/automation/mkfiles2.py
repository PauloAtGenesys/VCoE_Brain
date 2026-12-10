# Extra files for the slice 1 re-run (design DC-2): TC-10b/c/d/e/f. Usage: python -I mkfiles2.py <outdir>
import sys, os, datetime
from openpyxl import Workbook
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
H = ['Name','Email','Title']
def mk(fid, rows, headers):
    wb = Workbook(); ws = wb.active; ws.append(headers)
    for r in rows: ws.append(r)
    wb.save(f'{out}/{fid}.xlsx')
def v(fid, n): return [f'QA Import {fid} {n}', f'qa.{fid.lower().replace("-","")}.{n}@example.invalid', 'Operations Manager']
# TC-10b: columns that match no attribute
mk('F-11b',[v('F11b',i)+['note','Sales'] for i in (1,2,3)],H+['Notes','Department'])
# TC-10c: non-text attributes with a value of the right type
mk('F-11c',[v('F11c',i)+[16,1,datetime.datetime(2027,1,31)] for i in (1,2,3)],H+['Business Unit','Role Level','Access Expiration Date'])
# TC-10e (record only): Access Expiration Date with text
mk('F-11e',[v('F11e',i)+['next week'] for i in (1,2,3)],H+['Access Expiration Date'])
# TC-10f: mass assignment (ids that must NOT be copied; QA study 46 as target of a possible leak, Id of no existing row)
mk('F-11f',[v('F11f',i)+[999990+i,46,3] for i in (1,2,3)],H+['Id','Value Discovery Id','Survey Taker Status Id'])
print(sorted(os.listdir(out)))
# TC-25 (double click) needs a 200-row file whose e-mails were never imported: F-21 was used by the first attempt
mk('F-21b',[v('F21b',i) for i in range(1,201)],H)
# TC-26: small valid file (3 rows) for "start index reset after an import"
mk('F-22b',[v('F22b',i) for i in (1,2,3)],H)
