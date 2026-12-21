#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S7: screen Feedback (alerts, feedback messages, blank state, modal, popover, tooltip, toast, spinner). Static HTML with the OutSystems UI classes.
// Usage: node make-showcase-feedback.js -> spec-showcase-feedback.json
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
.flare-comp-stack { display: flex; flex-direction: column; gap: ${t('container-md-gap')}; }
.flare-comp-surface { padding: ${t('container-lg-padding')}; background-color: ${t('background-container-page-tonalSubtle')}; border-radius: ${t('radius-container-md')}; color: ${t('foreground-container-highEmphasis')}; }
.flare-comp-demo .feedback-message { position: static; left: auto; max-width: none; min-width: 0; }
.flare-comp-demo .popup-dialog { position: static; margin: 0; }
.flare-comp-demo .notification { position: static; transform: none; }
.flare-comp-demo .tooltip-wrapper { position: static; transform: none; display: inline-block; }
.flare-comp-demo [data-popover] > .popover-bottom { position: static; display: block; transform: none; }
`.trim();
const btn = (name, cls, label, onClick) => ({ type: 'Button', name, style: q(cls), onClick, children: [{ type: 'Text', text: label }] });
const h = (tag, name, cls, children = [], attrs = {}) => ({ type: 'AdvancedHtml', name, tag, attributes: { ...(cls ? { class: q(cls) } : {}), ...attrs }, children });
const tx = (s) => ({ type: 'Text', text: s });
const sec = (n, text) => ({ type: 'Expression', name: 'Sec' + n, value: q(text), style: '"flare-comp-section"' });
const kinds = [['Info', 'info'], ['Success', 'success'], ['Warning', 'warning'], ['Error', 'error']];
const alert = ([K, k]) => h('div', 'Alert' + K, 'alert alert-' + k, [h('span', 'AlertIcon' + K, 'alert-icon', [tx('●')], { 'aria-hidden': '"true"' }), h('div', 'AlertMsg' + K, 'alert-message', [tx(K + ' alert message')])], { role: k === 'error' ? '"alert"' : '"status"' });
const fm = ([K, k]) => h('div', 'Fm' + K, 'feedback-message feedback-message-' + k, [h('i', 'FmIcon' + K, '', [tx('●')], { 'aria-hidden': '"true"' }), h('span', 'FmText' + K, 'feedback-message-text', [tx(K + ' feedback message')])], { role: '"status"' });
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  edits: [{ op: 'setAccess', screen: 'Feedback', anonymous: true, registered: false }],
  screens: [{
    name: 'Feedback', title: '"Feedback"', styleSheet: css,
    actions: [
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Feedback (S7)"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', 'UseLight'), btn('DarkBtn', 'btn btn-subtle', 'Dark', 'UseDark')] },
      { type: 'Container', name: 'Surface', style: '"flare-comp-surface flare-comp-demo"', children: [
        sec('Alert', 'Inline alerts'), { type: 'Container', name: 'AlertStack', style: '"flare-comp-stack"', children: kinds.map(alert) },
        sec('Fm', 'Feedback messages'), { type: 'Container', name: 'FmStack', style: '"flare-comp-stack"', children: kinds.map(fm) },
        sec('Blank', 'Blank state'),
        h('div', 'Blank', 'blank-slate', [h('div', 'BlankIcon', 'blank-slate-icon', [tx('○')], { 'aria-hidden': '"true"' }), h('div', 'BlankDesc', 'blank-slate-description', [tx('Nothing here yet. Create the first item to get started.')]), h('div', 'BlankAct', 'blank-slate-actions', [btn('BlankBtn', 'btn btn-primary', 'Create item', 'UseLight')])]),
        sec('Modal', 'Modal dialog (static demo)'),
        h('div', 'Dialog', 'popup-dialog', [h('h2', 'DialogTitle', '', [tx('Dialog title')]), h('p', 'DialogText', '', [tx('Dialog content on the elevated surface.')]), { type: 'Container', name: 'DialogFoot', style: '"flare-comp-row"', children: [btn('DlgOk', 'btn btn-primary', 'Confirm', 'UseLight'), btn('DlgCancel', 'btn btn-cancel', 'Cancel', 'UseLight')] }], { role: '"dialog"', 'aria-label': '"Dialog title"' }),
        sec('Popover', 'Popover (static demo)'),
        h('div', 'PopWrap', '', [h('div', 'PopBox', '', [h('div', 'PopTop', 'popover-top', [tx('Trigger')]), h('div', 'PopBody', 'popover-bottom', [tx('Popover content')])], { 'data-popover': '""' })]),
        sec('Tooltip', 'Tooltip (static demo)'),
        h('div', 'TipWrap', 'tooltip', [h('div', 'Tip', 'tooltip-wrapper', [tx('Tooltip text')], { role: '"tooltip"' })]),
        sec('Toast', 'Toast (static demo)'),
        h('div', 'Toast', 'notification notification--visible', [h('div', 'ToastC', 'notification-content', [tx('Saved successfully')])], { role: '"status"' }),
        sec('Spin', 'Spinner'),
        h('div', 'SpinRow', '', [h('span', 'Spin', 'spinner', [tx('◌')], { role: '"status"', 'aria-label': '"Loading"' })]),
      ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-feedback.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
