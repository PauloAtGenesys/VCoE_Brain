#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S1 (colour page) from tokens/colour.json.
// Usage: node make-showcase-spec.js   -> writes spec-showcase-colours.json (apply with oml apply)
'use strict';
const fs = require('fs');
const path = require('path');
const PREFIX = process.env.FLARE_PREFIX || 'gse';
const colour = JSON.parse(fs.readFileSync(path.join(__dirname, 'tokens/colour.json'), 'utf8'));
const q = (s) => JSON.stringify(String(s)); // OutSystems text expression literal

const records = colour.map((t, i) => {
  const n = String(i + 1).padStart(3, '0');
  const short = `${t.path.replace(/\//g, '.')}.${t.state}${t.ambiguousName ? ' (repeated name)' : ''}`;
  return {
    identifier: `T${n}`,
    label: `T${n}`,
    order: i + 1,
    values: {
      Group: q(t.path.split('/').slice(0, 2).join('/')),
      Token: q(t.cssName.replace('--gse-', `--${PREFIX}-`)),
      Name: q(short),
      Light: q(t.light ? t.light.value : ''),
      Dark: q(t.dark ? t.dark.value : ''),
      SwatchClass: q(`flare-sw-${n}`),
    },
  };
});

// One class per token: var() only, no literal colour (the page shows the live token).
const swatchCss = colour.map((t, i) => `.flare-sw-${String(i + 1).padStart(3, '0')} { background-color: var(${t.cssName.replace('--gse-', `--${PREFIX}-`)}); }`).join('\n');
const v = (name) => `var(--${PREFIX}-semantic-${name})`;
const pageCss = `
.flare-showcase { padding: ${v('container-lg-padding')}; max-width: 1200px; }
.flare-showcase-title { font-family: ${v('heading-lg-bold-fontFamily')}, sans-serif; font-size: ${v('heading-lg-bold-fontSize')}; line-height: ${v('heading-lg-bold-lineHeight')}; font-weight: ${v('heading-lg-bold-fontWeight')}; color: ${v('foreground-container-highEmphasis')}; margin-bottom: ${v('container-md-gap')}; }
.flare-showcase-bar { display: flex; gap: ${v('container-sm-gap')}; margin-bottom: ${v('container-lg-gap')}; }
.flare-row-cell { font-size: ${v('body-sm-regular-fontSize')}; line-height: ${v('body-sm-regular-lineHeight')}; color: ${v('foreground-container-midEmphasis')}; }
.flare-sw { display: block; width: 56px; height: 24px; border: ${v('borderWidth-container-edges')} solid ${v('border-container-edges-default')}; border-radius: ${v('radius-container-sm')}; }
.flare-sw-dark { display: block; }
${swatchCss}
`.trim();

const cell = (expr, extra = {}) => ({ type: 'Expression', value: expr, ...extra });
const spec = {
  module: { description: 'Flare Theme showcase: Dev-only sandbox with the screens used to review and test the theme. Never deployed.', defaultTheme: 'Flare' },
  references: [
    { producer: 'Flare_TH.published.oml', elements: ['Flare'] },
    { producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] },
  ],
  staticEntities: [{
    name: 'ColourToken',
    description: 'Colour tokens shown on the showcase colour page, generated from tools/tokens/colour.json. Record identifiers T001..T207 are positional (document order of the Spark pages); Name holds the token path.',
    attributes: [
      { name: 'Group', length: 80 }, { name: 'Token', length: 160 }, { name: 'Name', length: 160 },
      { name: 'Light', length: 40 }, { name: 'Dark', length: 40 }, { name: 'SwatchClass', length: 40 },
    ],
    records,
  }],
  edits: [{ op: 'setAccess', screen: 'Colours', anonymous: true, registered: false }], // Dev-only sandbox, shows design tokens only, never deployed
  screens: [{
    name: 'Colours',
    title: '"Colour tokens"',
    isDefault: true,
    styleSheet: pageCss,
    aggregates: [{ name: 'GetTokens', sources: ['ColourToken'], sorts: [{ attribute: 'ColourToken.Order' }], maxRecords: 500 }],
    actions: [
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] },
    ],
    widgets: [{
      type: 'Container', name: 'Page', style: '"flare-showcase"',
      children: [
        { type: 'Expression', name: 'Title', value: '"Colour tokens (Spark: Flare 4.0)"', style: '"flare-showcase-title"' },
        { type: 'Container', name: 'Bar', style: '"flare-showcase-bar"', children: [
          { type: 'Button', name: 'LightButton', onClick: 'UseLight', children: [{ type: 'Expression', value: '"Light"' }] },
          { type: 'Button', name: 'DarkButton', onClick: 'UseDark', children: [{ type: 'Expression', value: '"Dark"' }] },
        ] },
        { type: 'TableRecords', name: 'TokenTable', source: 'GetTokens.List',
          headerRow: ['Token', 'Light', 'Dark', 'Light value', 'Dark value'].map((h, i) => ({ type: 'HeaderCell', name: 'Head' + i, children: [{ type: 'Expression', value: q(h) }] })),
          row: [
            { type: 'RowCell', name: 'CellToken', children: [cell('GetTokens.List.Current.ColourToken.Token', { name: 'TokenName', style: '"flare-row-cell"' })] },
            { type: 'RowCell', name: 'CellLight', children: [{ type: 'Container', name: 'LightSwatch', style: '"flare-sw " + GetTokens.List.Current.ColourToken.SwatchClass', attributes: { title: '"Light: " + GetTokens.List.Current.ColourToken.Light' } }] },
            { type: 'RowCell', name: 'CellDark', children: [{ type: 'Container', name: 'DarkScope', style: '"flare-sw-dark"', attributes: { 'flare-mode': '"dark"', title: '"Dark: " + GetTokens.List.Current.ColourToken.Dark' }, children: [
              { type: 'Container', name: 'DarkSwatch', style: '"flare-sw " + GetTokens.List.Current.ColourToken.SwatchClass' } ] }] },
            { type: 'RowCell', name: 'CellLightValue', children: [cell('GetTokens.List.Current.ColourToken.Light', { name: 'LightValue', style: '"flare-row-cell"' })] },
            { type: 'RowCell', name: 'CellDarkValue', children: [cell('GetTokens.List.Current.ColourToken.Dark', { name: 'DarkValue', style: '"flare-row-cell"' })] },
          ] },
      ],
    }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-colours.json'), JSON.stringify(spec, null, 1) + '\n');
console.log(JSON.stringify({ tokens: records.length, cssBytes: pageCss.length }));
