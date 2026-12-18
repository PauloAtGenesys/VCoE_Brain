#!/usr/bin/env node
// Checks the generated style sheet against the token data and the team rules.
// Usage: node check-css.js [build/flare-theme.css] [--prefix gse]
// Exit 0 = clean, 1 = problems (listed as JSON).
'use strict';
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const pi = args.indexOf('--prefix');
const PREFIX = pi >= 0 ? args[pi + 1] : 'gse';
const file = path.resolve(__dirname, args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--prefix') || 'build/flare-theme.css');
const css = fs.readFileSync(file, 'utf8');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, p), 'utf8'));
const colour = readJson('tokens/colour.json');
const scales = readJson('tokens/scales.json');
const rename = (c) => c.replace(/^--gse-/, `--${PREFIX}-`);

const problems = [];
const bad = (rule, detail) => problems.push({ rule, detail });

// Split into numbered sections.
const parts = [...css.matchAll(/\/\* === (\d+)\. ([^=]+?) === \*\//g)];
const sections = {};
parts.forEach((m, i) => { sections[+m[1]] = css.slice(m.index + m[0].length, i + 1 < parts.length ? parts[i + 1].index : css.length); });
for (let n = 1; n <= 10; n++) if (!(n in sections)) bad('sections', `section ${n} missing`);
if (parts.map((m) => +m[1]).join() !== '1,2,3,4,5,6,7,8,9,10') bad('sections', 'sections out of order');

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

// R1. Hex / rgb literals only in sections 2, 3, 4 and 10.
for (const n of [1, 5, 6, 7, 8, 9]) {
  const s = stripComments(sections[n] || '');
  const m = s.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g);
  if (m) bad('no-literal-colour', `section ${n}: ${[...new Set(m)].slice(0, 5).join(', ')}`);
}
// R2. No inline style, no !important (outside derived with a justification comment).
if (/\bstyle\s*=/.test(css)) bad('no-inline-style', 'found style= in the CSS');
for (const n of [6, 7, 8, 9]) {
  const s = sections[n] || '';
  s.split(/\r?\n/).forEach((line, i) => { if (/!important/.test(line) && !/justif/i.test(line)) bad('no-important', `section ${n} line ${i + 1}: !important without a justification comment`); });
}
// R3. Every var(--<prefix>-...) used is defined.
const defined = new Set([...css.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map((m) => m[1]));
const used = [...stripComments(css).matchAll(new RegExp(`var\\((--${PREFIX}-[A-Za-z0-9_-]+)`, 'g'))].map((m) => m[1]);
for (const u of new Set(used)) if (!defined.has(u)) bad('unknown-token', u);
// R4. Data equals CSS: every colour token present with the data's value.
const decls = (block) => { const m = {}; for (const d of block.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) m[d[1]] = d[2].trim(); return m; };
const coreDecl = decls(sections[2] || '');
const resolve = (v) => { const m = v.match(/^var\((--[^)]+)\)$/); return m ? (coreDecl[m[1]] || v) : v; };
const light = decls(sections[3] || '');
const dark = decls(sections[4] || '');
for (const t of colour) {
  const name = rename(t.cssName);
  if (t.light) {
    if (!(name in light)) bad('missing-token', `${name} (light)`);
    else if (resolve(light[name]).toLowerCase() !== t.light.value.toLowerCase()) bad('wrong-value', `${name} light: css ${resolve(light[name])} vs data ${t.light.value}`);
  }
  if (t.dark && t.light && t.dark.value.toLowerCase() !== t.light.value.toLowerCase()) {
    if (!(name in dark)) bad('missing-token', `${name} (dark)`);
    else if (resolve(dark[name]).toLowerCase() !== t.dark.value.toLowerCase()) bad('wrong-value', `${name} dark: css ${resolve(dark[name])} vs data ${t.dark.value}`);
  }
}
const sc = decls(sections[5] || '');
for (const t of scales.tokens) {
  const name = rename(t.css);
  if (!(name in sc)) bad('missing-token', name);
  else if (sc[name] !== t.value) bad('wrong-value', `${name}: css ${sc[name]} vs data ${t.value}`);
}
// R6. Every variable the bridge sets exists in OutSystems UI (no assumed names).
if (fs.existsSync(path.join(__dirname, 'tokens/outsystems-ui-variables.json'))) {
  const osui = new Set(readJson('tokens/outsystems-ui-variables.json').map((v) => v.name));
  const own = new RegExp(`^--${PREFIX}-`);
  for (const d of Object.keys(decls(sections[6] || ''))) if (!own.test(d) && !osui.has(d)) bad('unknown-outsystems-ui-variable', d);
}
// R5. Dark block must not define tokens that do not exist in light.
for (const n of Object.keys(dark)) if (!(n in light)) bad('dark-only-token', n);

const result = { file: path.relative(process.cwd(), file), ok: problems.length === 0, colourTokens: colour.length, scaleTokens: scales.tokens.length, problems };
console.log(JSON.stringify(result, null, 1));
process.exit(problems.length ? 1 : 0);
