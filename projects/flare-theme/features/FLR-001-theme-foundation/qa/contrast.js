'use strict';
// AX-01: WCAG contrast of foreground/background token pairs, from the data (light and dark).
// Usage: node contrast.js   (prints JSON; exit 0 always, findings are INFO per BR1)
const { byName, ratio, val, P } = require('./lib');
const T = (s) => P + s;
const pairs = [];
const add = (fg, bg, min, note) => pairs.push({ fg: T(fg), bg: T(bg), min, note });
const pg = 'background-container-page-default';
for (const e of ['highEmphasis', 'midEmphasis', 'lowEmphasis'])
  for (const b of ['page-default', 'page-tonalSubtle', 'page-tonalMedium', 'page-tonalHigh', 'elevated-default'])
    add(`foreground-container-${e}`, `background-container-${b}`, 4.5, 'text');
for (const s of ['default', 'hover', 'active', 'visited']) add(`foreground-interactive-link-${s}`, pg, 4.5, 'link text');
for (const s of ['default', 'hover', 'active']) {
  add(`foreground-interactive-primary-${s}`, `background-interactive-primary-${s}`, 4.5, 'button text');
  add(`foreground-interactive-secondary-${s}`, `background-interactive-secondary-${s}`, 4.5, 'button text');
  add(`foreground-interactive-danger-${s}`, `background-interactive-danger-${s}`, 4.5, 'button text');
  add(`foreground-interactive-subtle-${s}`, `background-interactive-subtle-${s}`, 4.5, 'button text');
}
add('foreground-interactive-tertiary-default', pg, 4.5, 'button text (transparent bg)');
add('foreground-interactive-tertiary-hover', 'background-interactive-tertiary-hover', 4.5, 'button text');
add('foreground-interactive-tertiary-active', 'background-interactive-tertiary-active', 4.5, 'button text');
add('foreground-interactive-ghost-default', pg, 4.5, 'button text (transparent bg)');
add('foreground-interactive-ghost-hover', 'background-interactive-ghost-hover', 4.5, 'button text');
add('foreground-interactive-ghost-active', 'background-interactive-ghost-active', 4.5, 'button text');
add('foreground-formControl-textInput-placeholder', 'background-formControl-textInput-track', 4.5, 'placeholder');
add('foreground-formControl-textInput-populated', 'background-formControl-textInput-track', 4.5, 'input text');
add('foreground-formControl-label-default', pg, 4.5, 'label');
add('foreground-formControl-label-requiredAccent', pg, 4.5, 'label');
add('foreground-formControl-helpText-default', pg, 4.5, 'help text');
add('foreground-formControl-helpText-error', pg, 4.5, 'error text');
for (const k of ['info', 'success', 'warning', 'error']) add(`foreground-system-${k}-accent`, pg, 4.5, 'status text');
for (const e of ['highEmphasis', 'midEmphasis', 'lowEmphasis'])
  add(`foreground-container-highContrast-${e}`, 'background-container-highConstrast-default', 4.5, 'text on inverse surface');
add('foreground-container-highContrast-brand', 'background-container-highConstrast-default', 3, 'brand on inverse (large/non-text)');
// non-text (3:1)
add('border-formControl-textInput-default', pg, 3, 'non-text: input boundary');
add('border-formControl-textInput-default', 'background-formControl-textInput-track', 3, 'non-text: input boundary on track');
add('foreground-formControl-clickInput-enabled', pg, 3, 'non-text: checkbox/radio');
add('foreground-formControl-clickInput-selected', pg, 3, 'non-text: checkbox/radio');
add('foreground-interactive-indicator-default', pg, 3, 'non-text: indicator');
add('border-container-edges-default', pg, 3, 'non-text: container edge (decorative separator, informative only)');
add('border-container-edges-enabled', pg, 3, 'non-text');
add('border-container-edges-error', pg, 3, 'non-text: error edge');

const out = { checked: 0, below: [] };
for (const p of pairs) for (const mode of ['light', 'dark']) {
  if (!byName[p.fg] || !byName[p.bg]) { out.below.push({ ...p, mode, error: 'token missing' }); continue; }
  out.checked++;
  const r = ratio(val(p.fg, mode), val(p.bg, mode));
  if (r < p.min) out.below.push({ mode, fg: p.fg.replace(P, ''), bg: p.bg.replace(P, ''), fgHex: val(p.fg, mode), bgHex: val(p.bg, mode), ratio: +r.toFixed(2), min: p.min, note: p.note });
}
out.known = {
  highEmphasisOnPage: ['light', 'dark'].map((m) => +ratio(val(T('foreground-container-highEmphasis'), m) || '', val(T(pg), m)).toFixed(2)),
};
console.log(JSON.stringify(out, null, 1));
