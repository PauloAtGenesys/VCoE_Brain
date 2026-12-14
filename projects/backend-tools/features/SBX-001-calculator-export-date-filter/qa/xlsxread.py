# Reads sheet1 of an .xlsx (OutSystems RecordListToExcel) and prints rows as JSON. Usage: python -I xlsxread.py <file.xlsx>
import sys, zipfile, re, json
z = zipfile.ZipFile(sys.argv[1])
sheet = z.read('xl/worksheets/sheet1.xml').decode('utf8')
try:
    ss = z.read('xl/sharedStrings.xml').decode('utf8')
    strings = [re.sub(r'<[^>]+>', '', m).replace('&amp;', '&') for m in re.findall(r'<si>(.*?)</si>', ss, re.S)]
except KeyError:
    strings = []
rows = []
for r in re.findall(r'<row[^>]*>(.*?)</row>', sheet, re.S):
    out = {}
    for c in re.finditer(r'<c r="([A-Z]+)\d+"([^>]*?)(?:/>|>(.*?)</c>)', r, re.S):
        body = c.group(3) or ''
        v = re.search(r'<v>(.*?)</v>', body)
        t = re.search(r'<t[^>]*>(.*?)</t>', body)
        val = v.group(1) if v else (t.group(1) if t else '')
        if 't="s"' in c.group(2) and val != '':
            val = strings[int(val)]
        out[c.group(1)] = val
    rows.append(out)
print(json.dumps(rows))
