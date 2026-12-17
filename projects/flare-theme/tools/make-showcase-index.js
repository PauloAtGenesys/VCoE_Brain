#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S8: screen Index (links to every showcase screen, with the mode switch).
// Usage: node make-showcase-index.js -> spec-showcase-index.json
'use strict';
const fs = require('fs'); const path = require('path');
const P = process.env.FLARE_PREFIX || 'gse';
const t = (n) => `var(--${P}-semantic-${n})`;
const q = (s) => JSON.stringify(String(s));
const css = `
.flare-comp-page { padding: ${t('container-lg-padding')}; }
.flare-comp-title { font-family: ${t('heading-lg-bold-fontFamily')}, system-ui, sans-serif; font-size: ${t('heading-lg-bold-fontSize')}; line-height: ${t('heading-lg-bold-lineHeight')}; font-weight: ${t('heading-lg-bold-fontWeight')}; color: ${t('foreground-container-highEmphasis')}; margin-bottom: ${t('container-lg-gap')}; }
.flare-comp-section { font-family: ${t('heading-sm-bold-fontFamily')}, system-ui, sans-serif; font-size: ${t('heading-sm-bold-fontSize')}; line-height: ${t('heading-sm-bold-lineHeight')}; font-weight: ${t('heading-sm-bold-fontWeight')}; color: ${t('foreground-container-highEmphasis')}; margin: ${t('container-lg-padding')} 0 ${t('container-md-gap')}; }
.flare-comp-row { display: flex; align-items: center; flex-wrap: wrap; gap: ${t('container-md-gap')}; margin-bottom: ${t('container-md-gap')}; }
.flare-comp-list { display: flex; flex-direction: column; gap: ${t('container-sm-gap')}; color: ${t('foreground-container-highEmphasis')}; }
`.trim();
const groups = [
  ['Tokens', [['Colours', 'Colour tokens, light and dark'], ['Typography', 'Type styles and fonts'], ['Foundations', 'Spacing, size, radius, border, elevation, grid']]],
  ['Layout and icons', [['Shell', 'App bar and side navigation'], ['Icons', 'Icon font, sizes and names']]],
  ['Components', [['Actions', 'Buttons, links, text fields, text area'], ['Forms', 'Checkbox, radio, switch, dropdown, segmented control, upload, form footer'], ['Navigation', 'Tabs, breadcrumbs, menu, pagination, table, card, tag, badge, avatar, accordion, side panel'], ['Feedback', 'Alerts, blank state, modal, popover, tooltip, toast, spinner']]],
];
const btn = (name, cls, label, onClick) => ({ type: 'Button', name, style: q(cls), onClick, children: [{ type: 'Text', text: label }] });
const kids = [];
groups.forEach(([g, items]) => {
  kids.push({ type: 'Expression', name: 'Sec' + g.replace(/\W/g, ''), value: q(g), style: '"flare-comp-section"' });
  items.forEach(([s, d]) => kids.push({ type: 'Container', name: 'Row' + s, style: '"flare-comp-row"', children: [
    { type: 'Link', name: 'Link' + s, onClick: { destination: s }, children: [{ type: 'Text', text: s }] },
    { type: 'Expression', name: 'Desc' + s, value: q(d) }] }));
});
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  edits: [{ op: 'setAccess', screen: 'Index', anonymous: true, registered: false }],
  screens: [{
    name: 'Index', title: '"Flare Theme showcase"', styleSheet: css,
    actions: [
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Flare Theme showcase"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', 'UseLight'), btn('DarkBtn', 'btn btn-subtle', 'Dark', 'UseDark')] },
      { type: 'Container', name: 'List', style: '"flare-comp-list"', children: kids },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-index.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
