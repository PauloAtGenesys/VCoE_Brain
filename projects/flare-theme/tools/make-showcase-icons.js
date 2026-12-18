#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S4: static entity IconName (all icon names) and screen Icons. Usage: node make-showcase-icons.js
'use strict';
const fs = require('fs'); const path = require('path');
const P = process.env.FLARE_PREFIX || 'gse';
const t = (n) => `var(--${P}-semantic-${n})`;
const icons = JSON.parse(fs.readFileSync(path.join(__dirname, 'tokens/icons.json'), 'utf8'));
const names = Object.keys(icons.icons).sort();
const pad = (n) => String(n).padStart(4, '0');
const q = (s) => JSON.stringify(String(s));
const records = names.map((n, i) => ({ identifier: `N${pad(i + 1)}`, label: `N${pad(i + 1)}`, order: i + 1, values: { Name: q(n), Glyph: q(icons.icons[n]) } }));
const css = `
.flare-icons-page { padding: ${t('container-lg-padding')}; }
.flare-icons-title { font-family: ${t('heading-lg-bold-fontFamily')}, system-ui, sans-serif; font-size: ${t('heading-lg-bold-fontSize')}; line-height: ${t('heading-lg-bold-lineHeight')}; font-weight: ${t('heading-lg-bold-fontWeight')}; color: ${t('foreground-container-highEmphasis')}; margin-bottom: ${t('container-lg-gap')}; }
.flare-icons-row { display: flex; align-items: center; gap: ${t('container-lg-gap')}; margin-bottom: ${t('container-lg-gap')}; color: ${t('foreground-container-highEmphasis')}; }
.flare-icons-cell { color: ${t('foreground-container-highEmphasis')}; font-size: ${t('body-sm-regular-fontSize')}; line-height: ${t('body-sm-regular-lineHeight')}; overflow-wrap: anywhere; }
`.trim();
const demo = (name, size, label) => ({ type: 'Container', name: 'Demo' + name, style: '"flare-icons-row"', children: [
  { type: 'BlockInstance', name: 'Icon' + name, sourceBlock: 'FlareIcon', args: { Name: '"sign-out"', Size: q(size) } },
  { type: 'Expression', name: 'Label' + name, value: q(label) }] });
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['FlareIcon'] }],
  staticEntities: [{ name: 'IconName', description: 'Icon names shown on the Icons screen, generated from tools/tokens/icons.json (Font Awesome 4.6.3). Record ids are positional.',
    attributes: [{ name: 'Name', length: 60 }, { name: 'Glyph', length: 8 }], records }],
  edits: [{ op: 'setAccess', screen: 'Icons', anonymous: true, registered: false }],
  screens: [{
    name: 'Icons', title: '"Icons"', styleSheet: css,
    aggregates: [{ name: 'GetIcons', sources: ['IconName'], sorts: [{ attribute: 'IconName.Order' }], maxRecords: 1000 }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-icons-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Icons (Font Awesome 4.6.3, self-hosted in Flare_TH)"', style: '"flare-icons-title"' },
      demo('Sm', 'sm', 'sm 16px'), demo('Md', 'md', 'md 24px (default)'), demo('Lg', 'lg', 'lg 32px'),
      { type: 'Container', name: 'DemoSemantic', style: '"flare-icons-row"', children: [
        { type: 'BlockInstance', name: 'IconSemantic', sourceBlock: 'FlareIcon', args: { Name: '"search"', Decorative: 'False', ScreenreaderText: '"Search"' } },
        { type: 'Expression', name: 'LabelSemantic', value: '"semantic icon (role img, label Search)"' }] },
      { type: 'TableRecords', name: 'IconTable', source: 'GetIcons.List',
        headerRow: [{ type: 'HeaderCell', name: 'HeadIcon', children: [{ type: 'Expression', value: '"Icon"' }] }, { type: 'HeaderCell', name: 'HeadName', children: [{ type: 'Expression', value: '"Name"' }] }, { type: 'HeaderCell', name: 'HeadGlyph', children: [{ type: 'Expression', value: '"Code point"' }] }],
        row: [
          { type: 'RowCell', name: 'CellIcon', children: [{ type: 'BlockInstance', name: 'IconCell', sourceBlock: 'FlareIcon', args: { Name: 'GetIcons.List.Current.IconName.Name' } }] },
          { type: 'RowCell', name: 'CellName', children: [{ type: 'Expression', name: 'IconLabel', value: 'GetIcons.List.Current.IconName.Name', style: '"flare-icons-cell"' }] },
          { type: 'RowCell', name: 'CellGlyph', children: [{ type: 'Expression', name: 'GlyphText', value: 'GetIcons.List.Current.IconName.Glyph', style: '"flare-icons-cell"' }] },
        ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-icons.json'), JSON.stringify(spec, null, 1) + '\n');
console.log(JSON.stringify({ icons: names.length }));
