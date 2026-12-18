#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S2: screens Typography and Foundations, from tokens/scales.json.
// Usage: node make-showcase-foundations.js -> spec-showcase-foundations.json
'use strict';
const fs = require('fs');
const path = require('path');
const PREFIX = process.env.FLARE_PREFIX || 'gse';
const scales = JSON.parse(fs.readFileSync(path.join(__dirname, 'tokens/scales.json'), 'utf8'));
const q = (s) => JSON.stringify(String(s));
const nm = (css) => css.replace('--gse-', `--${PREFIX}-`);
const v = (name) => `var(--${PREFIX}-semantic-${name})`;
const pad = (n) => String(n).padStart(3, '0');

// Text styles
const styles = scales.textStyles;
const styleRecords = styles.map((s, i) => ({
  identifier: `S${pad(i + 1)}`, label: `S${pad(i + 1)}`, order: i + 1,
  values: { Style: q(s.id), Family: q(s.family), Weight: q(String(s.weight)), Size: q(s.size), LineHeight: q(s.lineHeight), ClassName: q(`flare-text-${s.id}`) },
}));

// Scale tokens (groups with a visual)
const groups = { spacing: 'bar', size: 'bar', radius: 'rad', border: 'bw', layout: null, elevation: null };
const tokens = scales.tokens.filter((t) => Object.prototype.hasOwnProperty.call(groups, t.group));
const css = [];
const tokenRecords = tokens.map((t, i) => {
  const n = pad(i + 1);
  const kind = groups[t.group];
  let cls = '';
  if (kind === 'bar') { cls = `flare-bar-${n}`; css.push(`.${cls} { width: var(${nm(t.css)}); }`); }
  if (kind === 'rad') { cls = `flare-rad-${n}`; css.push(`.${cls} { border-radius: var(${nm(t.css)}); }`); }
  if (kind === 'bw') { cls = `flare-bw-${n}`; css.push(`.${cls} { border-width: var(${nm(t.css)}); }`); }
  return { identifier: `K${n}`, label: `K${n}`, order: i + 1,
    values: { Group: q(t.group), Token: q(nm(t.css)), Value: q(t.value), VisualClass: q(cls), Documented: q(t.nameDocumented ? 'name documented' : 'name derived') } };
});

const common = `
.flare-showcase { padding: ${v('container-lg-padding')}; max-width: 1200px; }
.flare-showcase-title { font-family: ${v('heading-lg-bold-fontFamily')}, sans-serif; font-size: ${v('heading-lg-bold-fontSize')}; line-height: ${v('heading-lg-bold-lineHeight')}; font-weight: ${v('heading-lg-bold-fontWeight')}; color: ${v('foreground-container-highEmphasis')}; margin-bottom: ${v('container-md-gap')}; }
.flare-showcase-bar { display: flex; gap: ${v('container-sm-gap')}; margin-bottom: ${v('container-lg-gap')}; }
.flare-row-cell { font-size: ${v('body-sm-regular-fontSize')}; line-height: ${v('body-sm-regular-lineHeight')}; color: ${v('foreground-container-midEmphasis')}; }
`.trim();
const nav = (name) => ({ type: 'Container', name: 'Bar' + name, style: '"flare-showcase-bar"', children: [
  { type: 'Link', name: 'LinkColours', onClick: { destination: 'Colours' }, children: [{ type: 'Expression', value: '"Colours"' }] },
  { type: 'Link', name: 'LinkTypography', onClick: { destination: 'Typography' }, children: [{ type: 'Expression', value: '"Typography"' }] },
  { type: 'Link', name: 'LinkFoundations', onClick: { destination: 'Foundations' }, children: [{ type: 'Expression', value: '"Scales"' }] },
] });
const cell = (expr, name, extra = {}) => ({ type: 'RowCell', name: 'Cell' + name, children: [{ type: 'Expression', value: expr, name, style: '"flare-row-cell"', ...extra }] });
const head = (labels) => labels.map((h, i) => ({ type: 'HeaderCell', name: 'Head' + i, children: [{ type: 'Expression', value: q(h) }] }));

const spec = {
  staticEntities: [
    { name: 'TextStyle', description: 'Spark text styles shown on the Typography screen, generated from tools/tokens/scales.json. Record ids are positional.',
      attributes: [{ name: 'Style', length: 60 }, { name: 'Family', length: 40 }, { name: 'Weight', length: 10 }, { name: 'Size', length: 10 }, { name: 'LineHeight', length: 10 }, { name: 'ClassName', length: 80 }],
      records: styleRecords },
    { name: 'ScaleToken', description: 'Spacing, size, radius, border, layout and elevation tokens shown on the Foundations screen, generated from tools/tokens/scales.json. Record ids are positional.',
      attributes: [{ name: 'Group', length: 20 }, { name: 'Token', length: 160 }, { name: 'Value', length: 20 }, { name: 'VisualClass', length: 40 }, { name: 'Documented', length: 20 }],
      records: tokenRecords },
  ],
  edits: [
    { op: 'setAccess', screen: 'Typography', anonymous: true, registered: false },
    { op: 'setAccess', screen: 'Foundations', anonymous: true, registered: false },
  ],
  screens: [
    { name: 'Typography', title: '"Typography"', styleSheet: common,
      aggregates: [{ name: 'GetStyles', sources: ['TextStyle'], sorts: [{ attribute: 'TextStyle.Order' }], maxRecords: 500 }],
      widgets: [{ type: 'Container', name: 'Page', style: '"flare-showcase"', children: [
        { type: 'Expression', name: 'Title', value: '"Typography (Spark: Flare 4.0)"', style: '"flare-showcase-title"' },
        nav('T'),
        { type: 'TableRecords', name: 'StyleTable', source: 'GetStyles.List',
          headerRow: head(['Style', 'Sample', 'Family', 'Weight', 'Size / line height']),
          row: [
            cell('GetStyles.List.Current.TextStyle.Style', 'StyleName'),
            { type: 'RowCell', name: 'CellSample', children: [{ type: 'Expression', name: 'Sample', value: '"The quick brown fox jumps over the lazy dog"', style: 'GetStyles.List.Current.TextStyle.ClassName' }] },
            cell('GetStyles.List.Current.TextStyle.Family', 'FamilyText'),
            cell('GetStyles.List.Current.TextStyle.Weight', 'WeightText'),
            cell('GetStyles.List.Current.TextStyle.Size + " / " + GetStyles.List.Current.TextStyle.LineHeight', 'SizeText'),
          ] },
      ] }] },
    { name: 'Foundations', title: '"Scales"',
      styleSheet: common + '\n' + [
        '.flare-bar { height: 12px; background-color: var(--' + PREFIX + '-semantic-background-interactive-primary-default); max-width: 100%; }',
        '.flare-box { width: 64px; height: 32px; border: 1px solid var(--' + PREFIX + '-semantic-border-container-edges-default); background-color: var(--' + PREFIX + '-semantic-background-container-elevated-default); }',
        css.join('\n')].join('\n'),
      aggregates: [{ name: 'GetScales', sources: ['ScaleToken'], sorts: [{ attribute: 'ScaleToken.Order' }], maxRecords: 1000 }],
      widgets: [{ type: 'Container', name: 'Page', style: '"flare-showcase"', children: [
        { type: 'Expression', name: 'Title', value: '"Spacing, size, radius, border, layout, elevation"', style: '"flare-showcase-title"' },
        nav('F'),
        { type: 'TableRecords', name: 'ScaleTable', source: 'GetScales.List',
          headerRow: head(['Group', 'Token', 'Value', 'Visual', 'Name']),
          row: [
            cell('GetScales.List.Current.ScaleToken.Group', 'GroupText'),
            cell('GetScales.List.Current.ScaleToken.Token', 'TokenText'),
            cell('GetScales.List.Current.ScaleToken.Value', 'ValueText'),
            { type: 'RowCell', name: 'CellVisual', children: [{ type: 'Container', name: 'Visual',
              style: 'If(GetScales.List.Current.ScaleToken.VisualClass = "", "", If(GetScales.List.Current.ScaleToken.Group = "radius" or GetScales.List.Current.ScaleToken.Group = "border", "flare-box ", "flare-bar ") + GetScales.List.Current.ScaleToken.VisualClass)' }] },
            cell('GetScales.List.Current.ScaleToken.Documented', 'DocText'),
          ] },
      ] }] },
  ],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-foundations.json'), JSON.stringify(spec, null, 1) + '\n');
console.log(JSON.stringify({ textStyles: styleRecords.length, scaleTokens: tokenRecords.length, cssRules: css.length }));
