#!/usr/bin/env node
// Summarise an OutSystems "Record List To Excel" file: rows, and sum / non-zero count of one numeric column.
// Usage: node xlsxsummary.js <file.xlsx> <ColumnLetter> [--csv out.csv]
const { execFileSync } = require('child_process');
const fs = require('fs');
const [file, col] = process.argv.slice(2);
const csvOut = process.argv.includes('--csv') ? process.argv[process.argv.indexOf('--csv') + 1] : null;
const sheet = execFileSync('unzip', ['-p', file, 'xl/worksheets/sheet1.xml']).toString();
const ss = execFileSync('unzip', ['-p', file, 'xl/sharedStrings.xml']).toString();
const strings = [...ss.matchAll(/<si>(.*?)<\/si>/gs)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'));
const rows = [...sheet.matchAll(/<row[^>]*>(.*?)<\/row>/gs)].map(r => {
  const out = {};
  for (const c of r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
    const v = (c[3] || '').match(/<v>(.*?)<\/v>/)?.[1] ?? (c[3] || '').match(/<t[^>]*>(.*?)<\/t>/)?.[1] ?? '';
    out[c[1]] = /t="s"/.test(c[2]) ? strings[+v] : v;
  }
  return out;
});
const data = rows.slice(1);
const nums = data.map(r => +(r[col] || 0));
console.log(JSON.stringify({ header: rows[0], dataRows: data.length, sum: nums.reduce((a, b) => a + b, 0), nonZero: nums.filter(n => n > 0).length }));
if (csvOut) {
  const cols = Object.keys(rows[0]);
  fs.writeFileSync(csvOut, rows.map(r => cols.map(k => { const v = r[k] ?? ''; return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }).join(',')).join('\n') + '\n');
}
