#!/usr/bin/env node
// Generates the FlareShowcase spec for slice S6: screen Navigation (tabs, breadcrumbs, menu, pagination, table, card, tag, badge, avatar, accordion, side panel). Static HTML with the OutSystems UI classes.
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
const link = (name, cls, label, attrs = {}) => h('a', name, cls, [tx(label)], { href: '"#"', ...attrs });
const tabs = (name, vertical, extra = '') => h('div', name, 'tabs' + (vertical ? ' tabs-vertical' : '') + extra, [
  h('div', name + 'Head', 'tabs-header', [h('div', name + 'List', 'list', [
    link(name + 'T1', 'tabs-header-tab active', 'Overview'), link(name + 'T2', 'tabs-header-tab', 'Details'), link(name + 'T3', 'tabs-header-tab', 'History')])]),
  h('div', name + 'Content', 'tabs-content', [h('div', name + 'Pane', 'tabs-content-tab open', [tx('Content of the active tab')])])]);
const th = (name, label, cls = '') => h('th', name, cls, [tx(label)]);
const td = (name, label) => h('td', name, '', [tx(label)]);
const tr = (name, cells, cls = 'table-row') => h('tr', name, cls, cells.map((c, i) => td(name + 'C' + i, c)));
const table = (name, extra = '') => h('table', name, 'table' + extra, [
  h('thead', name + 'Head', 'table-header', [h('tr', name + 'HR', '', [th(name + 'H1', 'Name'), th(name + 'H2', 'Status', 'sortable sorted'), th(name + 'H3', 'Owner')])]),
  h('tbody', name + 'Body', '', [tr(name + 'R1', ['Report', 'Active', 'Ana']), tr(name + 'R2', ['Export', 'Pending', 'Rui'], 'table-row table-row-selected'), tr(name + 'R3', ['Import', 'Done', 'Eva'])])]);
const chip = (name, tag, cls, label) => h(tag, name, cls, [h('span', name + 'S', '', [tx(label)])]);
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  edits: [{ op: 'setAccess', screen: 'Navigation', anonymous: true, registered: false }],
  screens: [{
    name: 'Navigation', title: '"Navigation and data display"', styleSheet: css,
    actions: [
      { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
      { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }],
    widgets: [{ type: 'Container', name: 'Page', style: '"flare-comp-page"', children: [
      { type: 'Expression', name: 'Title', value: '"Navigation and data display (S6)"', style: '"flare-comp-title"' },
      { type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [btn('LightBtn', 'btn btn-subtle', 'Light', { onClick: 'UseLight' }), btn('DarkBtn', 'btn btn-subtle', 'Dark', { onClick: 'UseDark' })] },
      { type: 'Container', name: 'Surface', style: '"flare-comp-surface"', children: [
        sec('Tabs', 'Tabs (horizontal and vertical)'), tabs('TabsH', false), tabs('TabsV', true), tabs('TabsR', true, ' tabs-header-right'),
        sec('Bc', 'Breadcrumbs'),
        h('nav', 'Bc', 'breadcrumbs-content', [
          h('div', 'BcI1', 'breadcrumbs-item', [link('BcL1', '', 'Home'), h('span', 'BcSep1', 'icon', [tx('/')])]),
          h('div', 'BcI2', 'breadcrumbs-item', [link('BcL2', '', 'Reports'), h('span', 'BcSep2', 'icon', [tx('/')])]),
          h('div', 'BcI3', 'breadcrumbs-item', [tx('Current page')])]),
        sec('Menu', 'Menu with submenu open'),
        h('div', 'MenuDemo', 'flare-comp-menu-demo', [h('div', 'Sub', 'submenu open active', [
          h('div', 'SubHead', 'submenu-header', [h('span', 'SubItem', 'submenu-item', [tx('Reports')])]),
          h('div', 'SubItems', 'submenu-items', [link('SubA1', 'active', 'Monthly'), link('SubA2', '', 'Quarterly'), link('SubA3', '', 'Yearly')])])]),
        sec('Pag', 'Pagination'),
        h('nav', 'Pag', 'pagination', [h('div', 'PagCount', 'pagination-counter', [tx('1-10 of 42')]), h('div', 'PagBox', 'pagination-container', [
          h('button', 'PagPrev', 'pagination-button', [tx('<')], { disabled: '"disabled"' }), h('button', 'Pag1', 'pagination-button is--active', [tx('1')]), h('button', 'Pag2', 'pagination-button', [tx('2')]), h('button', 'Pag3', 'pagination-button', [tx('3')]), h('button', 'PagNext', 'pagination-button', [tx('>')])])]),
        sec('Table', 'Table (header, rows, selected row)'), table('Tbl'),
        sec('Card', 'Card'), h('div', 'Card', 'card', [h('div', 'CardT', 'card-title', [tx('Card title')]), h('p', 'CardP', '', [tx('Card content with a border and radius 8.')])]),
        sec('Chips', 'Tag, badge and avatar'),
        { type: 'Container', name: 'RowChips', style: '"flare-comp-row"', children: [
          chip('TagS', 'span', 'tag tag-small background-primary', 'Small'), chip('TagD', 'span', 'tag background-primary', 'Default'), chip('TagM', 'span', 'tag tag-medium background-primary', 'Medium'),
          chip('BdgS', 'span', 'badge badge-small background-primary', '3'), chip('BdgM', 'span', 'badge badge-medium background-primary', '12'),
          chip('TagE', 'span', 'tag background-red', 'Error'), chip('TagN', 'span', 'tag background-neutral-3', 'Neutral 3'), chip('TagN1', 'span', 'tag background-neutral-1', 'Neutral 1'), chip('TagN5', 'span', 'tag background-neutral-5', 'Neutral 5'), chip('TagN9', 'span', 'tag background-neutral-9', 'Neutral 9'), chip('TagI', 'span', 'tag background-info', 'Info'), chip('TagX', 'span', 'tag background-warning', 'Warning'), chip('TagS2', 'span', 'tag background-success', 'Success'), chip('TagT', 'span', 'tag background-transparent', 'Transparent'),
          chip('AvS', 'span', 'avatar avatar-small background-primary', 'AB'), chip('AvD', 'span', 'avatar background-primary', 'CD'), chip('AvM', 'span', 'avatar avatar-medium background-primary', 'EF')] },
        sec('Acc', 'Accordion'),
        h('div', 'Acc1', '', [h('div', 'AccA', 'section-expandable is--open', [h('div', 'AccAT', 'section-expandable-title', [h('span', 'AccATx', '', [tx('Open item')])])]), h('div', 'AccB', 'section-expandable', [h('div', 'AccBT', 'section-expandable-title', [h('span', 'AccBTx', '', [tx('Closed item')])])])]),
        sec('Panel', 'Side panel (demo, static)'),
        h('div', 'PanelDemo', 'flare-comp-panel-demo', [h('div', 'Panel', 'sidebar sidebar-open', [h('div', 'PanelH', 'sidebar-header', [tx('Panel title')]), h('div', 'PanelC', 'sidebar-content', [tx('Panel content, 400px wide')])])]),
      ] },
    ] }],
  }],
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-nav.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
