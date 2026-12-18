#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S5 round 2: screen Forms (checkbox, radio, switch, dropdown, segmented control, upload, form with validation).
// Usage: node make-showcase-forms.js -> spec-showcase-forms.json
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
.flare-comp-field { width: 320px; max-width: 100%; margin-bottom: ${t('container-md-gap')}; }
.flare-comp-surface { padding: ${t('container-lg-padding')}; background-color: ${t('background-container-elevated-default')}; border-radius: ${t('radius-container-md')}; color: ${t('foreground-container-highEmphasis')}; }
.flare-comp-choice { display: flex; align-items: center; gap: ${t('container-sm-gap')}; color: ${t('foreground-container-highEmphasis')}; font-size: ${t('body-md-regular-fontSize')}; }
`.trim();
const noop = 'Noop';
const btn = (name, cls, label, extra = {}) => ({ type: 'Button', name, style: q(cls), onClick: noop, children: [{ type: 'Text', text: label }], ...extra });
const html = (tag, name, attrs, children = []) => ({ type: 'AdvancedHtml', name, tag, attributes: attrs, children });
const choice = (name, widget, label) => (widget.attributes = { ...(widget.attributes || {}), 'aria-label': q(label) }, { type: 'Container', name: 'Ch' + name, style: '"flare-comp-choice"', children: [widget, { type: 'Expression', name: 'Tx' + name, value: q(label) }] });
const sec = (n, text) => ({ type: 'Expression', name: 'Sec' + n, value: q(text), style: '"flare-comp-section"' });
const radio = (name, group, checked, extra = {}) => html('input', name, { type: '"radio"', name: q(group), class: '"radio-button"', ...(checked ? { checked: '"checked"' } : {}), ...extra });
const opts = (p, list) => list.map((o, i) => html('option', p + i, { value: q(o) }, [{ type: 'Text', text: o }]));
const select = (name, extra = {}, wrapExtra = {}, label) => html('div', name + 'Wrap', { 'data-dropdown': '""', class: q('dropdown-container' + (wrapExtra.cls || '')) }, [
  html('select', name, { class: q('dropdown-display' + (extra.cls || '')), ...(extra.disabled ? { disabled: '"disabled"' } : {}), 'aria-label': q(label || name) }, opts(name + 'Opt', ['Option one', 'Option two', 'Option three']))]);
// Segmented control (OutSystems UI button group): real Button widgets, one local per control (1-based) and one action with Index; natural Tab order (no tabindex), aria-checked
const seg = (name, v, group) => html('div', name, { class: '"button-group"', role: '"radiogroup"', 'aria-label': q('Segmented control ' + name) }, ['One', 'Two', 'Three'].map((l, i) => ({ type: 'Button', name: name + i, style: `"button-group-item" + If(${v} = ${i + 1}, " button-group-selected-item", "")`, onClick: 'Select' + name, args: { Index: String(i + 1) }, attributes: { role: '"radio"', 'aria-checked': `If(${v} = ${i + 1}, "true", "false")` }, children: [{ type: 'Text', text: l }] })));
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  edits: [{ op: 'setAccess', screen: 'Forms', anonymous: true, registered: false }],
  screens: [{
    name: 'Forms', title: '"Choice controls and forms"', styleSheet: css,
    locals: [{ name: 'On', type: 'Boolean', default: 'True' }, { name: 'Off', type: 'Boolean', default: 'False' }, { name: 'Name', type: 'Text' }, { name: 'FileData', type: 'Binary Data' }, { name: 'FileName', type: 'Text' }, { name: 'SegOneSel', type: 'Integer', default: '1' }, { name: 'SegTwoSel', type: 'Integer', default: '3' }],
    actions: [{ name: 'Noop', flow: [] },
      ...['SegOne', 'SegTwo'].map((n) => ({ name: 'Select' + n, inputs: [{ name: 'Index', type: 'Integer' }], flow: [{ kind: 'assign', name: 'Set' + n, assign: { [n + 'Sel']: 'Index' } }] })),
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Choice controls and forms (S5, round 2)"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', { onClick: 'UseLight' }), btn('DarkBtn', 'btn btn-subtle', 'Dark', { onClick: 'UseDark' })] },
      { type: 'Container', name: 'Surface', style: '"flare-comp-surface"', children: [
        sec('Check', 'Checkbox'),
        choice('CbOff', { type: 'Checkbox', name: 'CbOff', variable: 'Off' }, 'Unchecked'),
        choice('CbOn', { type: 'Checkbox', name: 'CbOn', variable: 'On' }, 'Checked'),
        choice('CbDis', { type: 'Checkbox', name: 'CbDis', variable: 'Off', enabled: 'False' }, 'Disabled'),
        choice('CbDisOn', { type: 'Checkbox', name: 'CbDisOn', variable: 'On', enabled: 'False' }, 'Disabled, checked'),
        choice('CbErr', { type: 'Checkbox', name: 'CbErr', variable: 'Off', style: '"not-valid"' }, 'Error'),
        sec('Radio', 'Radio'),
        choice('RaOff', radio('RaOff', 'g1', false), 'Unselected'),
        choice('RaOn', radio('RaOn', 'g1', true), 'Selected'),
        choice('RaDis', radio('RaDis', 'g2', false, { disabled: '"disabled"' }), 'Disabled'),
        sec('Switch', 'Switch'),
        choice('SwOff', { type: 'Switch', name: 'SwOff', variable: 'Off' }, 'Off'),
        choice('SwOn', { type: 'Switch', name: 'SwOn', variable: 'On' }, 'On'),
        choice('SwDis', { type: 'Switch', name: 'SwDis', variable: 'Off', enabled: 'False' }, 'Disabled'),
        sec('Drop', 'Dropdown (native select)'),
        { type: 'Container', name: 'FieldDrop', style: '"flare-comp-field"', children: [select('SelDefault', {}, {}, 'Dropdown, enabled'), ] },
        { type: 'Container', name: 'FieldDropDis', style: '"flare-comp-field"', children: [select('SelDisabled', { disabled: true, cls: ' dropdown-disabled' }, {}, 'Dropdown, disabled')] },
        sec('Seg', 'Segmented control'),
        { type: 'Container', name: 'RowSeg', style: '"flare-comp-row"', children: [seg('SegOne', 'SegOneSel'), seg('SegTwo', 'SegTwoSel')] },
        sec('Up', 'File upload'),
        { type: 'Container', name: 'FieldUp', style: '"flare-comp-field"', children: [{ type: 'Upload', name: 'UpFile', fileContent: 'FileData', fileName: 'FileName', onChange: noop }] },
        sec('Frm', 'Form with validation message and footer'),
        { type: 'Form', name: 'DemoForm', children: [
          { type: 'Container', name: 'FieldName', style: '"flare-comp-field"', children: [
            { type: 'Label', name: 'LblName', targetWidget: 'InName', children: [{ type: 'Text', text: 'Name' }] },
            { type: 'Input', name: 'InName', variable: 'Name', mandatory: 'True' },
            { type: 'Expression', name: 'MsgName', value: '"Name is required"', style: '"validation-message"' }] },
          { type: 'Container', name: 'Footer', style: '"flare-form-footer"', children: [btn('FtPrimary', 'btn btn-primary', 'Save'), btn('FtSecondary', 'btn', 'Save draft'), btn('FtDismiss', 'btn btn-cancel', 'Cancel')] },
        ] },
      ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-forms.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
