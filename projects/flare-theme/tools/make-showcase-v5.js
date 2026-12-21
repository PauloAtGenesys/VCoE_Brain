#!/usr/bin/env node
// FLR-001 tasks 8.5 and 8.6 (spec v0.5): the showcase rebuilt consistently.
//   spec-showcase-v5-delete.json : removes the 10 showcase screens and the block ShowcaseMenu (apply with --user-approved; developer yes 2026-12-17)
//   spec-showcase-v5.json        : layout block LayoutShowcase + the 10 screens, all in the same page header / section pattern
// The content of Colours, Typography, Foundations, Icons, Actions, Forms, Navigation and Feedback is taken from the specs that the earlier
// generators wrote (make-showcase-spec.js, -foundations, -icons, -actions, -forms, -nav, -feedback; run them first if the specs are missing),
// re-wrapped here: widget names inside the content are kept, the page chrome (title, mode bar, menu, shared classes) is new.
// Usage: node make-showcase-v5.js
'use strict';
const fs = require('fs'); const path = require('path');
const P = process.env.FLARE_PREFIX || 'gse';
const t = (n) => `var(--${P}-semantic-${n})`;
const q = (s) => JSON.stringify(String(s));
const load = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, `spec-showcase-${f}.json`), 'utf8'));
const SCREENS = ['Index', 'Colours', 'Typography', 'Foundations', 'Shell', 'Icons', 'Actions', 'Forms', 'Navigation', 'Feedback'];

// ---------------------------------------------------------------- shared style sheet (layout block)
const font = (k) => `font-family: ${t(k + '-fontFamily')}, system-ui, sans-serif; font-size: ${t(k + '-fontSize')}; line-height: ${t(k + '-lineHeight')}; font-weight: ${t(k + '-fontWeight')};`;
const layoutCss = `
/* Showcase page pattern: .flare-sc-page > .flare-sc-header (title, lead) + .flare-sc-section (heading, content). Tokens only. */
.flare-sc-page { box-sizing: border-box; display: flex; flex-direction: column; gap: ${t('container-lg-gap')}; width: 100%; max-width: 1280px; padding-inline: ${t('grid-desktop-margin')}; }
.flare-sc-header { display: flex; flex-direction: column; gap: ${t('container-xs-gap')}; }
.flare-sc-title { display: block; ${font('heading-lg-bold')} color: ${t('foreground-container-highEmphasis')}; }
.flare-sc-lead { display: block; ${font('body-lg-regular')} color: ${t('foreground-container-midEmphasis')}; }
.flare-sc-section { box-sizing: border-box; display: flex; flex-direction: column; gap: ${t('container-md-gap')}; min-width: 0; overflow-x: auto; padding: ${t('container-lg-padding')}; background-color: ${t('background-container-elevated-default')}; border: ${t('borderWidth-container-edges')} solid ${t('border-container-edges-default')}; border-radius: ${t('radius-container-md')}; color: ${t('foreground-container-highEmphasis')}; }
.flare-sc-heading { display: block; ${font('heading-sm-bold')} color: ${t('foreground-container-highEmphasis')}; }
.flare-sc-text { display: block; max-width: 80ch; ${font('body-md-regular')} color: ${t('foreground-container-midEmphasis')}; }
.flare-sc-row { display: flex; align-items: center; flex-wrap: wrap; gap: ${t('container-md-gap')}; }
.flare-sc-stack { display: flex; flex-direction: column; gap: ${t('container-md-gap')}; }
.flare-sc-field { width: 320px; max-width: 100%; }
.flare-sc-label { min-width: 120px; font-size: ${t('body-sm-regular-fontSize')}; color: ${t('foreground-container-midEmphasis')}; }
.flare-sc-choice { display: flex; align-items: center; gap: ${t('container-sm-gap')}; color: ${t('foreground-container-highEmphasis')}; font-size: ${t('body-md-regular-fontSize')}; }
.flare-sc-cell { font-size: ${t('body-sm-regular-fontSize')}; line-height: ${t('body-sm-regular-lineHeight')}; color: ${t('foreground-container-midEmphasis')}; overflow-wrap: anywhere; }
.flare-sc-frame { position: relative; box-sizing: border-box; overflow: hidden; padding: ${t('container-md-padding')}; background-color: ${t('background-container-page-tonalSubtle')}; border: ${t('borderWidth-container-edges')} solid ${t('border-container-edges-default')}; border-radius: ${t('radius-container-sm')}; } /* contains overlay demos so nothing leaves the page */
.flare-sc-section .flare-grid { padding-inline: 0; }
.flare-sc-section.flare-sc-reading { max-width: calc(80ch + 2 * ${t('container-lg-padding')}); font-size: ${t('body-md-regular-fontSize')}; } /* Index: cards as wide as the text measure (80ch) */
/* App bar buttons: one quiet outlined look for the four, the current colour mode shown as selected (from the page attribute flare-mode, no model state) */
.flare-appbar .btn.btn-subtle { border-color: ${t('border-interactive-tertiary-divider')}; }
html:not([flare-mode="dark"]) .flare-appbar .btn.flare-sc-mode-light, html[flare-mode="dark"] .flare-appbar .btn.flare-sc-mode-dark,
html:not([flare-mode="dark"]) .flare-appbar .btn.flare-sc-mode-light:hover, html[flare-mode="dark"] .flare-appbar .btn.flare-sc-mode-dark:hover { background-color: ${t('background-interactive-primary-default')}; border-color: ${t('background-interactive-primary-default')}; color: ${t('foreground-interactive-primary-default')}; }
@media (max-width: 743px) {
  .flare-sc-page { padding-inline: ${t('grid-mobile-margin')}; }
  .btn.flare-sc-hide-narrow { display: none; }
}
`.trim();

// ---------------------------------------------------------------- layout block
const appBtn = (name, label, onClick, extra = '') => ({ type: 'Button', name, style: q('btn btn-subtle' + extra), onClick, children: [{ type: 'Text', text: label }] });
const modeBtn = (name, label, onClick, mode) => Object.assign(appBtn(name, label, onClick, ' flare-sc-mode-btn flare-sc-mode-' + mode), { attributes: { 'aria-pressed': q(mode === 'light' ? 'true' : 'false') } });
const layoutBlock = {
  name: 'LayoutShowcase',
  description: 'Page layout of the Flare showcase: the Flare app bar (Menu toggle, Light and Dark buttons, Two levels toggle) and the Flare side navigation with one entry per showcase screen, around a Content placeholder. Wraps Flare_TH.LayoutApp. Dev only.',
  inputs: [{ name: 'Active', type: 'Text', default: '""', description: 'Name of the screen that is open; its side navigation entry is highlighted.' }],
  locals: [{ name: 'MenuOpen', type: 'Boolean', default: 'True' }, { name: 'MenuWide', type: 'Boolean', default: 'False' }],
  onInitialize: 'InitMenu',
  onReady: 'SyncMode',
  styleSheet: layoutCss,
  actions: [
    { name: 'InitMenu', flow: [ // below 744px the open side navigation covers the page: start closed there
      { kind: 'javaScript', name: 'Measure', javaScript: "$parameters.IsNarrow = window.matchMedia('(max-width: 743px)').matches;", outputs: [{ name: 'IsNarrow', type: 'Boolean' }] },
      { kind: 'assign', assign: { MenuOpen: 'not Measure.IsNarrow' } }] },
    { name: 'ToggleMenu', flow: [{ kind: 'assign', assign: { MenuOpen: 'not MenuOpen' } }] },
    { name: 'ToggleWide', flow: [{ kind: 'assign', assign: { MenuWide: 'not MenuWide' } }] },
    { name: 'SyncMode', flow: [ // aria-pressed of the Light/Dark pair follows the page attribute flare-mode (the look is CSS only)
      { kind: 'javaScript', name: 'Sync', javaScript: "var dark = document.documentElement.getAttribute('flare-mode') === 'dark'; document.querySelectorAll('.flare-sc-mode-light').forEach(function (b) { b.setAttribute('aria-pressed', String(!dark)); }); document.querySelectorAll('.flare-sc-mode-dark').forEach(function (b) { b.setAttribute('aria-pressed', String(dark)); });" }] },
    { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }, { kind: 'execute', name: 'SyncLight', action: 'SyncMode' }] },
    { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }, { kind: 'execute', name: 'SyncDark', action: 'SyncMode' }] },
    ...SCREENS.map((s) => ({ name: 'Go' + s, flow: [{ kind: 'destination', screen: s }] })),
  ],
  widgets: [{
    type: 'BlockInstance', name: 'App', sourceBlock: 'LayoutApp',
    args: { AppName: q('Flare Showcase'), MenuOpen: 'MenuOpen', MenuWide: 'MenuWide' },
    placeholders: {
      AppBarStart: [appBtn('MenuButton', 'Menu', 'ToggleMenu')],
      AppBarActions: [modeBtn('LightBtn', 'Light', 'UseLight', 'light'), modeBtn('DarkBtn', 'Dark', 'UseDark', 'dark'), appBtn('WideButton', 'Two levels', 'ToggleWide', ' flare-sc-hide-narrow')],
      SideNavItems: SCREENS.map((s) => ({ type: 'BlockInstance', name: 'Nav' + s, sourceBlock: 'SideNavItem', args: { Label: q(s), IsActive: `Active = ${q(s)}` }, events: { OnClick: 'Go' + s } })),
      MainContent: [{ type: 'Placeholder', name: 'Content' }],
    },
  }],
};

// ---------------------------------------------------------------- helpers
const RENAME = [['flare-comp-row', 'flare-sc-row'], ['flare-icons-row', 'flare-sc-row'], ['flare-comp-stack', 'flare-sc-stack'], ['flare-comp-field', 'flare-sc-field'],
  ['flare-comp-label', 'flare-sc-label'], ['flare-comp-choice', 'flare-sc-choice'], ['flare-row-cell', 'flare-sc-cell'], ['flare-icons-cell', 'flare-sc-cell']];
const walk = (w, fn) => { fn(w); for (const k of Object.keys(w)) { const v = w[k]; if (Array.isArray(v)) v.forEach((c) => c && typeof c === 'object' && c.type && walk(c, fn)); } };
const find = (ws, name) => { let r = null; ws.forEach((w) => walk(w, (x) => { if (x.name === name) r = x; })); return r; };
const cleanStyle = (ws) => ws.forEach((w) => walk(w, (x) => {
  if (typeof x.style === 'string') { RENAME.forEach(([a, b]) => { x.style = x.style.split(a).join(b); }); }
  if (x.onClick === 'UseLight' || x.onClick === 'UseDark') x.onClick = 'Noop';
}));
// rules of the old per-screen sheets that the shared sheet now provides
const SHARED = /^\.(flare-showcase(-title|-bar)?|flare-row-cell|flare-comp-(page|title|section|row|stack|surface|field|choice|label|list|demo\b[^{]*)|flare-icons-(page|title|row|cell)|flare-demo-note)\s*(\{|,)/;
const ownCss = (css) => (css || '').split('\n').filter((l) => !SHARED.test(l.trim())).join('\n').trim();
const text = (name, value, cls) => ({ type: 'Expression', name, value: q(value), style: q(cls) });
const header = (title, lead) => ({ type: 'Container', name: 'Header', style: q('flare-sc-header'), children: [text('Title', title, 'flare-sc-title'), text('Lead', lead, 'flare-sc-lead')] });
const section = (name, headingName, heading, children, extra = '') => ({ type: 'Container', name: 'Section' + name, style: q('flare-sc-section' + extra), children: [text(headingName, heading, 'flare-sc-heading'), ...children] });
const page = (children) => ({ type: 'Container', name: 'Page', style: q('flare-sc-page'), children });

// Group a flat widget list into sections: every Expression named Sec* starts one (its heading).
const groupSections = (items) => {
  const out = []; let cur = null;
  items.forEach((w) => {
    if (w.type === 'Expression' && /^Sec/.test(w.name || '')) { cur = section(w.name.slice(3), w.name, JSON.parse(w.value), []); out.push(cur); } else { cur.children.push(w); }
  });
  return out;
};
// the old content of a screen: the Page children without Title, mode bar, nav bar; a Surface container is unwrapped
const oldContent = (screen) => {
  const pg = screen.widgets[0]; const out = [];
  pg.children.forEach((c) => {
    if (c.name === 'Title' || c.name === 'ModeBar' || c.name === 'Bar' || c.name === 'BarT' || c.name === 'BarF') return;
    if (c.name === 'Surface') out.push(...c.children); else out.push(c);
  });
  return out;
};
const base = (src, over) => {
  const s = { name: src.name, title: q(src.name), layout: 'LayoutShowcase', layoutArgs: { Active: q(src.name) }, styleSheet: ownCss(src.styleSheet) };
  if (src.aggregates) s.aggregates = src.aggregates; if (src.locals) s.locals = src.locals;
  s.actions = (src.actions || []).filter((a) => a.name !== 'UseLight' && a.name !== 'UseDark');
  return Object.assign(s, over);
};
const ensureNoop = (s) => { if (JSON.stringify(s.placeholders).includes('"onClick":"Noop"') && !s.actions.some((a) => a.name === 'Noop')) s.actions.push({ name: 'Noop', flow: [] }); return s; };
const withContent = (s, children) => { cleanStyle(children); s.placeholders = { Content: [page(children)] }; return ensureNoop(s); };

const screens = [];
const get = (file, name) => load(file).screens.find((s) => s.name === name);

// ---- Index
screens.push(withContent({ name: 'Index', title: q('Flare Theme showcase'), layout: 'LayoutShowcase', layoutArgs: { Active: q('Index') }, styleSheet: '', actions: [] }, [
  header('Flare Theme showcase', 'A Dev-only sandbox to review the Flare theme (Spark: Flare 4.0): design tokens, the page shell and the components, in light and dark.'),
  section('About', 'HeadAbout', 'What Flare is', [
    text('AboutText', 'Flare is the Genesys design system theme for OutSystems Reactive apps, built from the Spark: Flare 4.0 tokens. The theme module (Flare_TH) holds the style sheet and the page layouts; the library module (Flare_LIB) holds reusable blocks, icons and helper actions. This app only shows them and is never deployed.', 'flare-sc-text')], ' flare-sc-reading'),
  section('Use', 'HeadUse', 'How to use it', [
    text('UseMenu', 'Open a screen from the side menu: tokens (Colours, Typography, Foundations), page shell (Shell, Icons) and components (Actions, Forms, Navigation, Feedback).', 'flare-sc-text'),
    text('UseMode', 'Use Light and Dark in the app bar to switch the colour mode of the page. Check every screen in both modes.', 'flare-sc-text'),
    text('UseBar', 'Menu shows or hides the side menu; Two levels widens it to the width used for two navigation levels.', 'flare-sc-text')], ' flare-sc-reading'),
]));

// ---- Colours
{ const src = get('colours', 'Colours'); const tbl = find(src.widgets, 'TokenTable');
  screens.push(withContent(base(src, {}), [header('Colours', 'Semantic colour tokens of Spark: Flare 4.0 with their light and dark values. Switch the colour mode in the app bar to compare.'),
    section('Tokens', 'HeadTokens', 'Semantic colour tokens', [tbl])])); }

// ---- Typography, Foundations
{ const ty = get('foundations', 'Typography'); const fo = get('foundations', 'Foundations');
  screens.push(withContent(base(ty, {}), [header('Typography', 'Text styles of the theme: family, weight, size and line height, with a sample of each.'), section('Styles', 'HeadStyles', 'Text styles', [find(ty.widgets, 'StyleTable')])]));
  screens.push(withContent(base(fo, {}), [header('Foundations', 'Spacing, size, radius, border, layout and elevation tokens, with a visual where there is one.'), section('Scales', 'HeadScales', 'Scale tokens', [find(fo.widgets, 'ScaleTable')])])); }

// ---- Shell
{ const sh = load('shell').screens[0]; const rows = ['RowTwelve', 'RowThree', 'RowTwo'].map((n) => find(sh.widgets, n));
  rows.forEach((r) => { r.style = q('flare-grid'); });
  screens.push(withContent({ name: 'Shell', title: q('Shell'), layout: 'LayoutShowcase', layoutArgs: { Active: q('Shell') }, styleSheet: ownCss(sh.styleSheet).split('\n').filter((l) => !l.startsWith('.flare-demo-row')).join('\n'), actions: [] }, [
    header('Shell', 'The app bar above and the side menu on the left are the real shell (LayoutApp from Flare_TH, here wrapped by LayoutShowcase); this page is its content area. Try Menu and Two levels in the app bar.'),
    section('Grid', 'HeadGrid', 'Grid: 12 columns, 24px margin, 16px gutter', [
      text('Note', 'Below 744px the grid has 4 columns and a 12px gutter. Wide spans take the full row on mobile.', 'flare-sc-text'), ...rows]),
  ])); }

// ---- Icons
{ const src = get('icons', 'Icons'); const demos = ['DemoSm', 'DemoMd', 'DemoLg', 'DemoSemantic'].map((n) => find(src.widgets, n));
  screens.push(withContent(base(src, {}), [header('Icons', 'Font Awesome 4.6.3, self-hosted in Flare_TH and shown with the FlareIcon block of Flare_LIB.'),
    section('Sizes', 'HeadSizes', 'Sizes and accessibility', demos), section('Set', 'HeadSet', 'Icon set', [find(src.widgets, 'IconTable')])])); }

// ---- Actions, Forms
{ const src = get('actions', 'Actions'); const items = oldContent(src);
  [['InError', 'form-control not-valid'], ['InSmall', 'form-control input-small'], ['InLarge', 'form-control input-large'], ['AreaError', 'form-control not-valid']].forEach(([n, s]) => { find(items, n).style = q(s); }); // spec-showcase-actions-fix.json
  screens.push(withContent(base(src, {}), [header('Actions', 'Buttons in every variant and size, links and text fields.'), ...groupSections(items)])); }
{ const src = get('forms', 'Forms'); const items = oldContent(src);
  screens.push(withContent(base(src, { styleSheet: ownCss(src.styleSheet) + '\n.flare-sc-section .button-group { display: flex; }\n/* OutSystems UI: .form span.validation-message is position absolute at bottom -32px, left 0, width 100% (it expects a positioned wrapper and a reserved 24px under the input); with none it lands on the page edge. Keep it in the flow under the input. */\n.form .flare-sc-field span.validation-message { position: static; width: auto; white-space: normal; }\n.form .flare-sc-field .form-control { margin-bottom: 0; }' }), [header('Forms', 'Checkbox, radio, switch, dropdown, segmented control, file upload and a form with validation message and footer.'), ...groupSections(items)])); }

// ---- Navigation
{ const src = get('nav', 'Navigation'); const items = oldContent(src);
  ['TabsHList', 'TabsVList', 'TabsRList'].forEach((n) => { const w = find(items, n); w.attributes.class = q('list ListRecords'); }); // OutSystems UI lays vertical tabs out through .ListRecords (the real Tabs block renders it)
  const md = find(items, 'MenuDemo'); md.attributes.class = q('flare-sc-frame flare-comp-menu-demo');
  const pd = find(items, 'PanelDemo'); pd.attributes.class = q('flare-sc-frame flare-comp-panel-demo');
  const css = ownCss(src.styleSheet).replace('min-height: 160px', 'min-height: 200px') + `
/* Vertical tabs: the header (flex 0 1 auto) shrinks below its widest tab when the content takes the row, so the active tab text is clipped (right-aligned tabs: 88px text in 82.8px). Do not let it shrink. */
.flare-sc-section .tabs-vertical > .tabs-header { flex: 0 0 auto; }
/* OutSystems UI turns every table into stacked blocks on phone and hides the header; the demo keeps the table (the section scrolls sideways if needed) */
.phone .flare-sc-section .table thead { display: table-header-group; }
.phone .flare-sc-section .table tr { display: table-row; }
.phone .flare-sc-section .table td, .phone .flare-sc-section .table th { display: table-cell; }
/* OutSystems UI .card-title has its own 24px padding on top of the card padding: title and text did not line up */
.flare-sc-section .card .card-title { padding: 0 0 var(--${P}-semantic-container-xs-padding); }
/* Accordion title is a Button (Space and Enter both activate it, spec v0.5.3): reset the browser button look so it reads as the title; font, size, padding and width come from the OutSystems UI / theme rules for .section-expandable-title */
.flare-sc-section button.section-expandable-title { background-color: transparent; border: 0; color: inherit; text-align: start; }
.flare-sc-section .section-expandable-title .section-expandable-icon { margin-left: auto; }`;
  screens.push(withContent(base(src, { styleSheet: css }), [header('Navigation', 'Tabs, breadcrumbs, menu, pagination, table, card, tag, badge, avatar, accordion and side panel.'), ...groupSections(items)])); }

// ---- Feedback: overlay demos in frames, resets for the OutSystems UI positioning
{ const src = get('feedback', 'Feedback'); const items = oldContent(src); const secs = groupSections(items);
  const framed = ['Fm', 'Modal', 'Popover', 'Tooltip', 'Toast', 'Spin'];
  secs.forEach((s) => { if (framed.includes(s.name.slice(7))) { const [h, ...rest] = s.children; s.children = [h, { type: 'Container', name: 'Frame' + s.name.slice(7), style: q('flare-sc-frame'), children: rest }]; } });
  // blank state and spinner: a Flare icon instead of a text glyph (the OutSystems UI icon class is 70px high on a 20px line)
  const icon = (name, icn, size) => ({ type: 'BlockInstance', name, sourceBlock: 'FlareIcon', args: { Name: q(icn), Size: q(size) } });
  secs.forEach((s) => s.children.forEach((c) => walk(c, (x) => {
    if (x.name === 'BlankIcon') x.children = [icon('BlankGlyph', 'inbox', 'lg')];
    if (x.name === 'Spin') x.children = [icon('SpinGlyph', 'spinner', 'lg')];
  })));
  const css = `
.flare-sc-frame .feedback-message, .flare-sc-frame .feedback-message.feedback-message-autoclose, .phone .flare-sc-frame .feedback-message { position: static; left: auto; right: auto; top: auto; transform: none; animation: none; max-width: none; min-width: 0; } /* OutSystems UI slides it in with animation feedbackMessageSlideDown (fill forwards, ends at translateX(-50%)): an animation beats transform: none */
.flare-sc-frame .popup-dialog { position: static; margin: 0; }
.flare-sc-frame .notification { position: static; transform: none; }
.flare-sc-frame .tooltip-wrapper { position: static; transform: none; display: inline-block; }
.flare-sc-frame [data-popover] > .popover-bottom { position: static; display: block; transform: none; }
.flare-sc-frame .spinner { display: inline-block; } /* an inline element cannot rotate */
.flare-sc-section .blank-slate-icon { font-size: inherit; line-height: 1; } /* OutSystems UI sets 70px for a big icon; the Flare icon sizes itself */
`.trim();
  screens.push(withContent(base(src, { styleSheet: css }), [header('Feedback', 'Alerts, feedback messages, blank state, modal, popover, tooltip, toast and spinner. Overlay components are static demos inside frames.'), ...secs])); }

// order as in the menu; Index is the landing screen
const byName = Object.fromEntries(screens.map((s) => [s.name, s]));
const ordered = SCREENS.map((n) => byName[n]);
ordered[0].isDefault = true;

const spec = {
  references: [
    { producer: 'Flare_TH.published.oml', elements: ['LayoutApp'] },
    { producer: 'Flare_LIB.published.oml', elements: ['SideNavItem', 'SetColourMode', 'FlareIcon'] },
  ],
  blocks: [layoutBlock],
  edits: SCREENS.map((s) => ({ op: 'setAccess', screen: s, anonymous: true, registered: false })), // Dev-only sandbox, design demos only, never deployed (as before)
  screens: ordered,
};
// S12 (spec v0.5.2, task 8.8): interactive Navigation demos staged as edits on the published screen (no delete of the screen, the layout destinations stay).
// The edit spec is derived from the same widgets as the full screen above, so regeneration reproduces the model.
{ const nav = byName.Navigation; const formsSrc = byName.Forms; const w = (n) => find(nav.placeholders.Content, n);
  const s12 = { edits: [
    { op: 'addParts', screen: 'Navigation', locals: nav.locals, actions: nav.actions },
    ...['TabsH', 'TabsV', 'TabsR', 'BcI1', 'BcI2', 'SubItems', 'PagCount', 'PagBox', 'Acc1'].map((n) => ({ op: 'replaceWidgets', at: 'Navigation/' + n, widgets: w(n).children })),
    // Forms (developer yes 2026-12-18, segmented controls only): SegOne, SegTwo become real Buttons
    { op: 'addParts', screen: 'Forms', locals: formsSrc.locals.filter((l) => /^Seg/.test(l.name)), actions: formsSrc.actions.filter((a) => /^SelectSeg/.test(a.name)) },
    ...['SegOne', 'SegTwo'].map((n) => ({ op: 'replaceWidgets', at: 'Forms/' + n, widgets: find(byName.Forms.placeholders.Content, n).children })),
    { op: 'set', element: 'Screen:Navigation', properties: { styleSheet: nav.styleSheet } },
  ] };
  fs.writeFileSync(path.join(__dirname, 'spec-showcase-s12-nav.json'), JSON.stringify(s12, null, 1) + '\n'); }
// S13 (spec v0.5.3, task 8.9): delta on the installed s12: the accordion titles become Buttons, plus the style sheet
{ const nav = byName.Navigation;
  fs.writeFileSync(path.join(__dirname, 'spec-showcase-s13-acc.json'), JSON.stringify({ edits: [
    { op: 'replaceWidgets', at: 'Navigation/Acc1', widgets: find(nav.placeholders.Content, 'Acc1').children },
    { op: 'set', element: 'Screen:Navigation', properties: { styleSheet: nav.styleSheet } }] }, null, 1) + '\n'); }
const del = { edits: [...SCREENS.map((s) => ({ op: 'delete', element: s })), { op: 'delete', element: 'LayoutShowcase' }] };
fs.writeFileSync(path.join(__dirname, 'spec-showcase-v5.json'), JSON.stringify(spec, null, 1) + '\n');
fs.writeFileSync(path.join(__dirname, 'spec-showcase-v5-delete.json'), JSON.stringify(del, null, 1) + '\n');
console.log(JSON.stringify({ screens: ordered.length, cssBytes: layoutCss.length }));
