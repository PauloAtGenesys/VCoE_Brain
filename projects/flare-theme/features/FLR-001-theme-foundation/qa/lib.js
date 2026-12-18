'use strict';
// Shared helpers for the FLR-001 S1 QA scripts (no network, no credentials).
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..'); // projects/flare-theme
const colour = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/tokens/colour.json'), 'utf8'));
const byName = Object.fromEntries(colour.map((t) => [t.cssName, t]));

// Parse '#rrggbb', 'rgb(...)', 'rgba(r,g,b,a%)' or 'rgba(r, g, b, 0.5)' into [r,g,b,a].
function parse(s) {
  s = String(s).trim();
  let m = s.match(/^#([0-9a-f]{6})$/i);
  if (m) return [0, 2, 4].map((i) => parseInt(m[1].substr(i, 2), 16)).concat(1);
  m = s.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const p = m[1].split(/[ ,\/]+/).filter(Boolean);
    let a = p[3] === undefined ? 1 : p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3]);
    return [parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]), a];
  }
  throw new Error('cannot parse colour ' + s);
}
const same = (a, b) => { const x = parse(a), y = parse(b); return x.every((v, i) => Math.abs(v - y[i]) < (i === 3 ? 0.01 : 0.5)); };
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (fg, bg) => { const a = lum(parse(fg)), b = lum(parse(bg)); const [hi, lo] = a > b ? [a, b] : [b, a]; return (hi + 0.05) / (lo + 0.05); };
const val = (tok, mode) => (mode === 'dark' ? byName[tok].dark.value : byName[tok].light.value);
const P = '--gse-semantic-';
module.exports = { ROOT, colour, byName, parse, same, lum, ratio, val, P };
