#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S3: screen Shell (LayoutApp, side nav, grid demo). Usage: node make-showcase-shell.js
'use strict';
const fs = require('fs'); const path = require('path');
const P = process.env.FLARE_PREFIX || 'gse';
const t = (n) => `var(--${P}-semantic-${n})`;
const item = (name, label) => ({ type: 'BlockInstance', name: 'Nav' + name, sourceBlock: 'SideNavItem',
  args: { Label: JSON.stringify(label), IsActive: `Active = "${name}"` }, events: { OnClick: 'Select' + name } });
const cells = (n, cls) => Array.from({ length: n }, (_, i) => ({ type: 'Container', name: `${cls.replace(/-/g, '')}C${i + 1}`, style: `"flare-demo-cell ${cls}"`, children: [{ type: 'Text', text: String(i + 1) }] }));
const row = (name, n, cls) => ({ type: 'Container', name, style: '"flare-grid"', children: cells(n, cls) });
const css = `
.flare-demo-cell { min-height: ${t('size-container-xl')}; display: flex; align-items: center; justify-content: center; border: ${t('size-divider-width')} solid ${t('border-container-edges-default')}; background-color: ${t('background-container-elevated-default')}; color: ${t('foreground-container-midEmphasis')}; border-radius: ${t('radius-container-sm')}; }
.flare-demo-row { margin-bottom: ${t('container-lg-gap')}; }
.flare-demo-note { color: ${t('foreground-container-midEmphasis')}; padding-inline: ${t('grid-desktop-margin')}; margin-bottom: ${t('container-lg-gap')}; }
`.trim();
const btn = (name, label, onClick) => ({ type: 'Button', name, style: '"btn"', onClick, children: [{ type: 'Text', text: label }] });
const spec = {
  references: [
    { producer: 'Flare_TH.published.oml', elements: ['LayoutApp'] },
    { producer: 'Flare_LIB.published.oml', elements: ['SideNavItem'] },
  ],
  edits: [{ op: 'setAccess', screen: 'Shell', anonymous: true, registered: false }],
  screens: [{
    name: 'Shell', title: '"Layout shell"', layout: 'LayoutApp', styleSheet: css,
    layoutArgs: { AppName: '"Flare Showcase"', MenuOpen: 'MenuOpen', MenuWide: 'MenuWide' },
    locals: [{ name: 'MenuOpen', type: 'Boolean', default: 'True' }, { name: 'MenuWide', type: 'Boolean', default: 'False' }, { name: 'Active', type: 'Text', default: '"Colours"' }],
    actions: [
      { name: 'ToggleMenu', flow: [{ kind: 'assign', assign: { MenuOpen: 'not MenuOpen' } }] },
      { name: 'ToggleWide', flow: [{ kind: 'assign', assign: { MenuWide: 'not MenuWide' } }] },
      ...['Colours', 'Typography', 'Scales'].map((n) => ({ name: 'Select' + n, flow: [{ kind: 'assign', assign: { Active: JSON.stringify(n) } }] })),
    ],
    placeholders: {
      AppBarStart: [btn('MenuButton', 'Menu', 'ToggleMenu')],
      AppBarActions: [btn('WideButton', 'Two levels', 'ToggleWide')],
      SideNavItems: [item('Colours', 'Colours'), item('Typography', 'Typography'), item('Scales', 'Scales')],
    },
    widgets: [
      { type: 'Expression', name: 'Title', value: '"Layout shell and grid"', style: '"flare-showcase-title flare-demo-note"' },
      { type: 'Expression', name: 'Note', value: '"12 columns, 24px margin, 16px gutter (4 columns, 12px gutter below 744px)."', style: '"flare-demo-note"' },
      { ...row('RowTwelve', 12, 'flare-col-1'), style: '"flare-grid flare-demo-row"' },
      { ...row('RowThree', 3, 'flare-col-4'), style: '"flare-grid flare-demo-row"' },
      { ...row('RowTwo', 2, 'flare-col-6'), style: '"flare-grid flare-demo-row"' },
    ],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-shell.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
