#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S5 round 1: screen Actions (buttons, links, text fields, text area, labels, help and validation text).
// Usage: node make-showcase-actions.js -> spec-showcase-actions.json
'use strict';
const fs = require('fs'); const path = require('path');
const P = process.env.FLARE_PREFIX || 'gse';
const t = (n) => `var(--${P}-semantic-${n})`;
const q = (s) => JSON.stringify(String(s));
const css = `
.flare-comp-page { padding: ${t('container-lg-padding')}; }
.flare-comp-title { font-family: ${t('heading-lg-bold-fontFamily')}, system-ui, sans-serif; font-size: ${t('heading-lg-bold-fontSize')}; line-height: ${t('heading-lg-bold-lineHeight')}; font-weight: ${t('heading-lg-bold-fontWeight')}; color: ${t('foreground-container-highEmphasis')}; margin-bottom: ${t('container-lg-gap')}; }
.flare-comp-section { font-family: ${t('heading-sm-bold-fontFamily')}, system-ui, sans-serif; font-size: ${t('heading-sm-bold-fontSize')}; line-height: ${t('heading-sm-bold-lineHeight')}; font-weight: ${t('heading-sm-bold-fontWeight')}; color: ${t('foreground-container-highEmphasis')}; margin: ${t('container-xl-gap')} 0 ${t('container-md-gap')}; }
.flare-comp-row { display: flex; align-items: center; flex-wrap: wrap; gap: ${t('container-md-gap')}; margin-bottom: ${t('container-md-gap')}; }
.flare-comp-label { min-width: 120px; font-size: ${t('body-sm-regular-fontSize')}; color: ${t('foreground-container-midEmphasis')}; }
.flare-comp-field { width: 320px; max-width: 100%; margin-bottom: ${t('container-md-gap')}; }
.flare-comp-surface { padding: ${t('container-lg-padding')}; background-color: ${t('background-container-elevated-default')}; border-radius: ${t('radius-container-md')}; }
`.trim();
const noop = 'Noop';
const btn = (name, cls, label, extra = {}) => ({ type: 'Button', name, style: q(cls), onClick: noop, children: [{ type: 'Text', text: label }], ...extra });
const variants = [['Primary', 'btn btn-primary'], ['Secondary', 'btn'], ['Tertiary', 'btn btn-cancel'], ['Danger', 'btn btn-error'], ['Ghost', 'btn btn-ghost'], ['Subtle', 'btn btn-subtle']];
const rows = variants.map(([v, c]) => ({ type: 'Container', name: 'Row' + v, style: '"flare-comp-row"', children: [
  { type: 'Expression', name: 'Label' + v, value: q(v), style: '"flare-comp-label"' },
  btn(v + 'Small', c + ' btn-small', 'Small'), btn(v + 'Medium', c, 'Medium'), btn(v + 'Large', c + ' btn-large', 'Large'),
  btn(v + 'Disabled', c, 'Disabled', { enabled: 'False' }),
] }));
const field = (name, label, widget, extra = []) => ({ type: 'Container', name: 'Field' + name, style: '"flare-comp-field"', children: [
  { type: 'Label', name: 'Lbl' + name, targetWidget: name, children: [{ type: 'Text', text: label }] }, widget, ...extra] });
const input = (name, variable, extra = {}) => ({ type: 'Input', name, variable, ...extra });
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode', 'FlareIcon'] }],
  edits: [{ op: 'setAccess', screen: 'Actions', anonymous: true, registered: false }],
  screens: [{
    name: 'Actions', title: '"Actions and text fields"', styleSheet: css,
    locals: [{ name: 'Empty', type: 'Text' }, { name: 'Filled', type: 'Text', default: '"Populated value"' }, { name: 'Error', type: 'Text', default: '"Wrong value"' }, { name: 'Off', type: 'Text', default: '"Disabled value"' }, { name: 'Long', type: 'Text', default: '"A longer text for the text area, to show wrapping and the field size."' }],
    actions: [{ name: 'Noop', flow: [] },
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Actions and text fields (S5, round 1)"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', { onClick: 'UseLight' }), btn('DarkBtn', 'btn btn-subtle', 'Dark', { onClick: 'UseDark' })] },
      { type: 'Expression', name: 'SecButtons', value: '"Buttons: variants by size, and disabled"', style: '"flare-comp-section"' },
      ...rows,
      { type: 'Expression', name: 'SecLinks', value: '"Links"', style: '"flare-comp-section"' },
      { type: 'Container', name: 'RowIconButtons', style: '"flare-comp-row"', children: [
        { type: 'Link', name: 'LinkAsButton', style: '"btn btn-primary"', onClick: noop, children: [{ type: 'Text', text: 'Link styled as button' }] },
        { type: 'Button', name: 'IconButton', style: '"btn btn-ghost"', onClick: noop, attributes: { 'aria-label': '"Search"' }, children: [{ type: 'BlockInstance', name: 'IconSearch', sourceBlock: 'FlareIcon', args: { Name: '"search"' } }] } ] },
      { type: 'Container', name: 'RowLinks', style: '"flare-comp-row"', children: [
        { type: 'Link', name: 'LinkDefault', onClick: noop, children: [{ type: 'Text', text: 'Link' }] },
        { type: 'Link', name: 'LinkInText', onClick: noop, children: [{ type: 'Text', text: 'Link in a sentence' }] } ] },
      { type: 'Expression', name: 'SecFields', value: '"Text fields"', style: '"flare-comp-section"' },
      { type: 'Container', name: 'Surface', style: '"flare-comp-surface"', children: [
        field('InDefault', 'Default (with placeholder)', input('InDefault', 'Empty', { prompt: q('Placeholder text') }), [{ type: 'Expression', name: 'HelpDefault', value: '"Help text below the field"', style: '"flare-help-text"' }]),
        field('InFilled', 'Populated', input('InFilled', 'Filled')),
        field('InError', 'Error', input('InError', 'Error', { style: '"form-control not-valid"' }), [{ type: 'Expression', name: 'MsgError', value: '"This value is not valid"', style: '"validation-message"' }]),
        field('InSmall', 'Small', input('InSmall', 'Filled', { style: '"form-control input-small"' })),
        field('InLarge', 'Large', input('InLarge', 'Filled', { style: '"form-control input-large"' })),
        field('InDisabled', 'Disabled', input('InDisabled', 'Off', { enabled: 'False' })),
        field('Area', 'Text area', { type: 'TextArea', name: 'Area', variable: 'Long' }),
        field('AreaError', 'Text area, error', { type: 'TextArea', name: 'AreaError', variable: 'Error', style: '"form-control not-valid"' }, [{ type: 'Expression', name: 'MsgArea', value: '"This value is not valid"', style: '"validation-message"' }]),
        field('AreaOff', 'Text area, disabled', { type: 'TextArea', name: 'AreaOff', variable: 'Off', enabled: 'False' }),
      ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-actions.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
