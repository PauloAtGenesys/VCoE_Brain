#!/usr/bin/env node
// S8: adds the Light/Dark mode switch to the four showcase screens that lack it (Typography, Foundations, Shell, Icons). Usage: node make-showcase-modebars.js -> spec-showcase-modebars.json
'use strict';
const fs = require('fs'); const path = require('path');
const bar = () => ({ type: 'Container', name: 'ModeBar', style: '"flare-comp-row"', children: [
  { type: 'Button', name: 'LightBtn', style: '"btn btn-subtle"', onClick: 'UseLight', children: [{ type: 'Text', text: 'Light' }] },
  { type: 'Button', name: 'DarkBtn', style: '"btn btn-subtle"', onClick: 'UseDark', children: [{ type: 'Text', text: 'Dark' }] }] });
const actions = [
  { name: 'UseLight', flow: [{ kind: 'execute', name: 'SetLight', action: 'SetColourMode', args: { Mode: '"light"', TargetId: '""' } }] },
  { name: 'UseDark', flow: [{ kind: 'execute', name: 'SetDark', action: 'SetColourMode', args: { Mode: '"dark"', TargetId: '""' } }] }];
const screens = ['Typography', 'Foundations', 'Shell', 'Icons'];
const spec = {
  references: [{ producer: 'Flare_LIB.published.oml', elements: ['SetColourMode'] }],
  screens: screens.map((name) => ({ name, actions })),
  edits: screens.flatMap((s) => [
    { op: 'addWidgets', screen: s, parent: s === 'Shell' ? 'WebBlockInstance[0]/MainContent' : 'Page', index: s === 'Shell' ? 0 : 1, widgets: [bar()] },
  ]),
};
fs.writeFileSync(path.join(__dirname, 'spec-showcase-modebars.json'), JSON.stringify(spec, null, 1) + '\n');
console.log('ok');
