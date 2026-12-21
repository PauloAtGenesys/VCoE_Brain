#!/usr/bin/env node
// Extracts the Spark colour tokens (light + dark) from the crawled HTML of spark.genesys.com.
// Usage: node extract-colours.js <crawl-pages-folder> <out-folder>
// Reads only the pages listed in PAGES. Writes colour.json (semantic) and core.json (palette steps).
const fs = require('fs');
const path = require('path');

const [, , pagesDir, outDir] = process.argv;
if (!pagesDir || !outDir) {
  console.error('usage: node extract-colours.js <pages-folder> <out-folder>');
  process.exit(2);
}

const PAGES = [
  ['background', 'foundations__color__palette__background-colors-xR2Bi8IT.html'],
  ['foreground', 'foundations__color__palette__foreground-colors-DJNLLD3h.html'],
  ['border', 'foundations__color__palette__border-colors-3Lmue5sk.html'],
  ['chart', 'spark-data__chart-colors__palette-qhRjvkSi.html'],
];

const clean = (s) => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const camel = (s) => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

function parsePage(kind, file) {
  const html = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  // Walk the document in order: group headers and items.
  const re = /<div class="token-group-header">([\s\S]*?)<\/div>|<h([2-5]) class="heading[^>]*>([\s\S]*?)<a data-copy-url|<div class="item">([\s\S]*?)(?=<div class="item">|<div class="token-group-header">|<h[1-5] class="heading)/g;
  let m;
  let group = null;
  let section = null;
  const out = [];
  while ((m = re.exec(html))) {
    if (m[1] !== undefined) {
      group = clean(m[1]).replace(/\s*\/\s*/g, '/').replace(/\/+$/, '');
      continue;
    }
    if (m[2] !== undefined) {
      section = clean(m[3]);
      if (!/^(Text|High|Mid|Low)/.test(section)) group = group; // group header stays until the next one
      continue;
    }
    const item = m[4];
    const name = clean((item.match(/<div class="name">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const desc = clean((item.match(/<div class="description">([\s\S]*?)<\/div>/) || [, ''])[1]);
    const previews = [...item.matchAll(/<div class="preview[^"]*">([\s\S]*?)<span class="token-value">([\s\S]*?)<\/span>/g)].map((p) => ({
      theme: ((p[1].match(/Applied theme:\s*(\w+)/) || [, 'single'])[1]),
      ref: ((p[1].match(/Referenced token:\s*([^"]+)"/) || [, null])[1] || '').trim() || null,
      value: clean(p[2]),
    }));
    out.push({ kind, group, section, name, desc, previews, file });
  }
  return out;
}

const rows = [];
if (process.env.DUMP) { /* debug */ }
for (const [kind, file] of PAGES) rows.push(...parsePage(kind, file));

const tokens = [];
const problems = [];
const seen = new Map();
for (const r of rows) {
  const single = r.previews.find((p) => p.theme === 'single');
  const light = r.previews.find((p) => p.theme === 'light') || single;
  const dark = r.previews.find((p) => p.theme === 'dark') || single;
  if (r.group === null && r.kind === 'foreground' && /^(high|mid|low)_emphasis$/.test(r.name)) {
    r.group = 'foreground/container'; // documented on the colour Code page: foreground/container/high_emphasis
    r.pathNote = 'group header absent on the page; path from the Code page example';
  }
  if (!r.group || !r.name || (!light && !dark)) {
    problems.push({ file: r.file, group: r.group, name: r.name, reason: 'missing group, name or theme value' });
    continue;
  }
  const tokenPath = r.group;
  const key = `${tokenPath}|${r.section}|${r.name}`;
  const cssName = `--gse-semantic-${[...tokenPath.split('/'), r.name].map((s) => camel(s.replace(/[^A-Za-z0-9_]+/g, '-'))).join('-').replace(/-+/g, '-')}`;
  // The site repeats some groups (feedback pairs, reduced status colours) without printing a group name.
  // They are all kept: the 2nd, 3rd... occurrence get a Variant<n> suffix and are flagged, never merged or guessed.
  const n = (seen.get(key) || 0) + 1;
  seen.set(key, n);
  const ambiguous = n > 1;
  if (ambiguous) problems.push({ file: r.file, group: tokenPath, name: r.name, occurrence: n, reason: 'name repeated on the page without a group label: kept as Variant' + n });
  tokens.push({
    path: tokenPath,
    state: r.name,
    cssName: ambiguous ? cssName + 'Variant' + n : cssName,
    ambiguousName: ambiguous || undefined,
    light: light ? { value: light.value, ref: light.ref } : null,
    dark: dark ? { value: dark.value, ref: dark.ref } : null,
    description: r.desc,
    section: r.section,
    singleValue: !!single || undefined,
    note: r.pathNote,
    source: r.file,
  });
}

// Core palette: every referenced step with the hex it resolves to (light and dark views).
const core = new Map();
for (const t of tokens) {
  for (const mode of ['light', 'dark']) {
    const v = t[mode];
    if (!v || !v.ref) continue;
    const hex = v.value;
    if (!core.has(v.ref)) core.set(v.ref, new Set());
    core.get(v.ref).add(hex);
  }
}
const coreOut = [...core.entries()]
  .map(([ref, hexes]) => ({ ref, values: [...hexes].sort(), consistent: hexes.size === 1 }))
  .sort((a, b) => a.ref.localeCompare(b.ref, 'en', { numeric: true }));

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'colour.json'), JSON.stringify(tokens, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'core.json'), JSON.stringify(coreOut, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'colour-extraction-report.json'), JSON.stringify({ items: rows.length, tokens: tokens.length, corePaletteRefs: coreOut.length, inconsistentRefs: coreOut.filter((c) => !c.consistent).map((c) => c.ref), problems }, null, 2) + '\n');
console.log(JSON.stringify({ items: rows.length, tokens: tokens.length, core: coreOut.length, problems: problems.length }));
