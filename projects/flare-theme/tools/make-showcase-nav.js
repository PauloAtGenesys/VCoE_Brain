#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S6: screen Navigation (tabs, breadcrumbs, menu, pagination, table, card, tag, badge, avatar, accordion, side panel). OutSystems UI classes; since spec v0.5.2 the tabs, submenu, pagination and accordion are interactive (screen variables and actions, no href "#").
// Usage: node make-showcase-nav.js -> spec-showcase-nav.json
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
.flare-comp-surface { padding: ${t('container-lg-padding')}; background-color: ${t('background-container-page-tonalSubtle')}; border-radius: ${t('radius-container-md')}; color: ${t('foreground-container-highEmphasis')}; }
.flare-comp-menu-demo { position: relative; min-height: 160px; }
.flare-comp-menu-demo .submenu-items { position: absolute; top: 100%; left: 0; opacity: 1; transform: none; min-width: 200px; display: flex; flex-direction: column; }
.flare-comp-panel-demo .sidebar { position: static; transform: none; height: auto; max-width: 100%; }
`.trim();
const noop = 'Noop';
const btn = (name, cls, label, extra = {}) => ({ type: 'Button', name, style: q(cls), onClick: noop, children: [{ type: 'Text', text: label }], ...extra });
const h = (tag, name, cls, children = [], attrs = {}) => ({ type: 'AdvancedHtml', name, tag, attributes: { ...(cls ? { class: q(cls) } : {}), ...attrs }, children });
const tx = (s) => ({ type: 'Text', text: s });
const sec = (n, text) => ({ type: 'Expression', name: 'Sec' + n, value: q(text), style: '"flare-comp-section"' });
// Real Link widgets (class expression, onClick action): no href "#", the Reactive router never sees the anchor. args bind the action input.
const link = (name, clsExpr, label, onClick, args = {}, attrs = {}) => ({ type: 'Link', name, ...(clsExpr ? { style: clsExpr } : {}), onClick, ...(Object.keys(args).length ? { args } : {}), ...(Object.keys(attrs).length ? { attributes: attrs } : {}), children: [tx(label)] });
const when = (cond, cls) => `If(${cond}, ${q(cls)}, "")`; // class suffix when the condition holds
const TAB_LABELS = ['Overview', 'Details', 'History'];
const tabLink = (name, v, i) => link(name + 'T' + i, `"tabs-header-tab" + ${when(`${v} = ${i}`, ' active')}`, TAB_LABELS[i - 1], 'Select' + v, { Index: String(i) }, { role: '"tab"', 'aria-selected': `If(${v} = ${i}, "true", "false")`, 'aria-controls': `${name}Pane.Id` }); // all tabs stay in the natural Tab order (a roving tabindex would need arrow keys)
const tabs = (name, vertical, v, extra = '') => h('div', name, 'tabs' + (vertical ? ' tabs-vertical' : '') + extra, [
  h('div', name + 'Head', 'tabs-header', [h('div', name + 'List', 'list', [1, 2, 3].map((i) => tabLink(name, v, i)), { role: '"tablist"' })]),
  h('div', name + 'Content', 'tabs-content', [h('div', name + 'Pane', 'tabs-content-tab open', [
    { type: 'Expression', name: name + 'Text', value: `If(${v} = 1, "Overview content", If(${v} = 2, "Details content", "History content"))` }], { role: '"tabpanel"', 'aria-labelledby': `If(${v} = 1, ${name}T1.Id, If(${v} = 2, ${name}T2.Id, ${name}T3.Id))` })])]);
const th = (name, label, cls = '') => h('th', name, cls, [tx(label)]);
const td = (name, label) => h('td', name, '', [tx(label)]);
const tr = (name, cells, cls = 'table-row') => h('tr', name, cls, cells.map((c, i) => td(name + 'C' + i, c)));
const table = (name, extra = '') => h('table', name, 'table' + extra, [
  h('thead', name + 'Head', 'table-header', [h('tr', name + 'HR', '', [th(name + 'H1', 'Name'), th(name + 'H2', 'Status', 'sortable sorted'), th(name + 'H3', 'Owner')])]),
  h('tbody', name + 'Body', '', [tr(name + 'R1', ['Report', 'Active', 'Ana']), tr(name + 'R2', ['Export', 'Pending', 'Rui'], 'table-row table-row-selected'), tr(name + 'R3', ['Import', 'Done', 'Eva'])])]);
const chip = (name, tag, cls, label) => h(tag, name, cls, [h('span', name + 'S', '', [tx(label)])]);
const PAG_TEXT = 'IntegerToText((CurrentPage - 1) * 10 + 1) + "-" + IntegerToText(CurrentPage * 10) + " of 42"'; // pages 1..3 show 1-10, 11-20, 21-30 of 42
const pagBtn = (name, clsExpr, label, onClick, args, enabled, aria) => ({ type: 'Button', name, style: clsExpr, onClick, ...(Object.keys(args).length ? { args } : {}), ...(enabled === 'True' ? {} : { enabled }), attributes: { 'aria-label': q(aria) }, children: [tx(label)] });
// Accordion item as in OutSystems UI: title (icon + text) toggles is--open; the content is expanded or collapsed with it
const accItem = (name, v, label, onClick) => {
  const content = h('div', name + 'C', '', [tx(label + ' content')]); content.attributes.class = `"section-expandable-content" + If(${v}, " is--expanded", " is--collapsed")`;
  const item = h('div', name, '', [
    { type: 'Link', name: name + 'T', style: '"section-expandable-title"', onClick, attributes: { role: '"button"', 'aria-expanded': `If(${v}, "true", "false")` },
      children: [h('span', name + 'Tx', '', [tx(label)]), h('span', name + 'I', 'section-expandable-icon', [], { 'aria-hidden': '"true"' })] }, content]);
  item.attributes.class = `"section-expandable" + ${when(v, ' is--open')}`; return item;
};
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  edits: [{ op: 'setAccess', screen: 'Navigation', anonymous: true, registered: false }],
  screens: [{
    name: 'Navigation', title: '"Navigation and data display"', styleSheet: css,
    locals: [...['TabH', 'TabV', 'TabR', 'SubSel', 'CurrentPage'].map((n) => ({ name: n, type: 'Integer', default: '1' })), { name: 'OpenA', type: 'Boolean', default: 'True' }, { name: 'OpenB', type: 'Boolean', default: 'False' }],
    actions: [
      { name: 'Noop', flow: [] },
      ...['TabH', 'TabV', 'TabR', 'SubSel'].map((v) => ({ name: v === 'SubSel' ? 'SelectSub' : 'Select' + v, inputs: [{ name: 'Index', type: 'Integer' }], flow: [{ kind: 'assign', name: 'Set' + v, assign: { [v]: 'Index' } }] })),
      { name: 'GoPage', inputs: [{ name: 'Index', type: 'Integer' }], flow: [{ kind: 'assign', name: 'SetPage', assign: { CurrentPage: 'Index' } }] },
      { name: 'PrevPage', flow: [{ kind: 'assign', name: 'SetPrev', assign: { CurrentPage: 'If(CurrentPage > 1, CurrentPage - 1, 1)' } }] },
      { name: 'NextPage', flow: [{ kind: 'assign', name: 'SetNext', assign: { CurrentPage: 'If(CurrentPage < 3, CurrentPage + 1, 3)' } }] },
      { name: 'ToggleAccA', flow: [{ kind: 'assign', name: 'SetAccA', assign: { OpenA: 'not OpenA' } }] },
      { name: 'ToggleAccB', flow: [{ kind: 'assign', name: 'SetAccB', assign: { OpenB: 'not OpenB' } }] },
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Navigation and data display (S6)"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', { onClick: 'UseLight' }), btn('DarkBtn', 'btn btn-subtle', 'Dark', { onClick: 'UseDark' })] },
      { type: 'Container', name: 'Surface', style: '"flare-comp-surface"', children: [
        sec('Tabs', 'Tabs (horizontal and vertical)'), tabs('TabsH', false, 'TabH'), tabs('TabsV', true, 'TabV'), tabs('TabsR', true, 'TabR', ' tabs-header-right'),
        sec('Bc', 'Breadcrumbs'),
        h('nav', 'Bc', 'breadcrumbs-content', [
          h('div', 'BcI1', 'breadcrumbs-item', [link('BcL1', '', 'Home', 'Noop'), h('span', 'BcSep1', 'icon', [tx('/')])]),
          h('div', 'BcI2', 'breadcrumbs-item', [link('BcL2', '', 'Reports', 'Noop'), h('span', 'BcSep2', 'icon', [tx('/')])]),
          h('div', 'BcI3', 'breadcrumbs-item', [tx('Current page')])]),
        sec('Menu', 'Menu with submenu open'),
        h('div', 'MenuDemo', 'flare-comp-menu-demo', [h('div', 'Sub', 'submenu open active', [
          h('div', 'SubHead', 'submenu-header', [h('span', 'SubItem', 'submenu-item', [tx('Reports')])]),
          h('div', 'SubItems', 'submenu-items', ['Monthly', 'Quarterly', 'Yearly'].map((l, i) => link('SubA' + (i + 1), when(`SubSel = ${i + 1}`, 'active'), l, 'SelectSub', { Index: String(i + 1) })))])]),
        sec('Pag', 'Pagination'),
        h('nav', 'Pag', 'pagination', [h('div', 'PagCount', 'pagination-counter', [{ type: 'Expression', name: 'PagCountText', value: PAG_TEXT }]), h('div', 'PagBox', 'pagination-container', [
          pagBtn('PagPrev', '"pagination-button"', '<', 'PrevPage', {}, 'CurrentPage > 1', 'Previous page'),
          ...[1, 2, 3].map((i) => pagBtn('Pag' + i, `"pagination-button" + ${when(`CurrentPage = ${i}`, ' is--active')}`, String(i), 'GoPage', { Index: String(i) }, 'True', 'Page ' + i)),
          pagBtn('PagNext', '"pagination-button"', '>', 'NextPage', {}, 'CurrentPage < 3', 'Next page')])]),
        sec('Table', 'Table (header, rows, selected row)'), table('Tbl'),
        sec('Card', 'Card'), h('div', 'Card', 'card', [h('div', 'CardT', 'card-title', [tx('Card title')]), h('p', 'CardP', '', [tx('Card content with a border and radius 8.')])]),
        sec('Chips', 'Tag, badge and avatar'),
        { type: 'Container', name: 'RowChips', style: '"flare-comp-row"', children: [
          chip('TagS', 'span', 'tag tag-small background-primary', 'Small'), chip('TagD', 'span', 'tag background-primary', 'Default'), chip('TagM', 'span', 'tag tag-medium background-primary', 'Medium'),
          chip('BdgS', 'span', 'badge badge-small background-primary', '3'), chip('BdgM', 'span', 'badge badge-medium background-primary', '12'),
          chip('TagE', 'span', 'tag background-red', 'Error'), chip('TagN', 'span', 'tag background-neutral-3', 'Neutral 3'), chip('TagN1', 'span', 'tag background-neutral-1', 'Neutral 1'), chip('TagN5', 'span', 'tag background-neutral-5', 'Neutral 5'), chip('TagN9', 'span', 'tag background-neutral-9', 'Neutral 9'), chip('TagI', 'span', 'tag background-info', 'Info'), chip('TagX', 'span', 'tag background-warning', 'Warning'), chip('TagS2', 'span', 'tag background-success', 'Success'), chip('TagT', 'span', 'tag background-transparent', 'Transparent'),
          chip('AvS', 'span', 'avatar avatar-small background-primary', 'AB'), chip('AvD', 'span', 'avatar background-primary', 'CD'), chip('AvM', 'span', 'avatar avatar-medium background-primary', 'EF')] },
        sec('Acc', 'Accordion'),
        h('div', 'Acc1', '', [accItem('AccA', 'OpenA', 'Open item', 'ToggleAccA'), accItem('AccB', 'OpenB', 'Closed item', 'ToggleAccB')]),
        sec('Panel', 'Side panel (demo, static)'),
        h('div', 'PanelDemo', 'flare-comp-panel-demo', [h('div', 'Panel', 'sidebar sidebar-open', [h('div', 'PanelH', 'sidebar-header', [tx('Panel title')]), h('div', 'PanelC', 'sidebar-content', [tx('Panel content, 400px wide')])])]),
      ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-nav.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
