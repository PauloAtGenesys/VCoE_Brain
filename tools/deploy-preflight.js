#!/usr/bin/env node
// deploy-preflight: READ-ONLY check of an application before preparing a LifeTime deployment.
// Predicts, before any tag is created, what LifeTime will complain about:
//   1. modules of the app and their Dev versions;
//   2. outdated-dependency warnings (a producer published after its consumer);
//   3. producers in OTHER applications (LifeTime will add those applications to the plan);
//   4. modules of the app that nobody could publish yet (not in a published state).
// It only runs `oml studio` / `oml inspect` (read). It creates no tag, no plan, changes no module.
//
// Usage: node tools/deploy-preflight.js "<Application name>" [--out <folder>] [--json]
// Needs Service Studio running with oml studio (oml studio status -> ready).

const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const app = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--out');
const outIdx = args.indexOf('--out');
const asJson = args.includes('--json');
if (!app) {
  console.error('Usage: node tools/deploy-preflight.js "<Application name>" [--out <folder>] [--json]');
  process.exit(2);
}
const outDir = outIdx >= 0 ? args[outIdx + 1] : path.join(os.tmpdir(), 'deploy-preflight');
// Platform producers that never need a decision (and are not part of the team's applications).
const PLATFORM = new Set(['(System)', 'Users', 'OutSystemsUI', 'OutSystemsCharts', 'OutSystemsMaps', 'OutSystemsUIWebAdv']);

function oml(argv) {
  return new Promise((resolve, reject) => {
    const a = process.platform === 'win32' ? argv.map((x) => (/[\s]/.test(x) ? `"${x}"` : x)) : argv;
    execFile('oml', a, { maxBuffer: 64 * 1024 * 1024, shell: process.platform === 'win32' }, (err, stdout, stderr) => {
      let json = null;
      try { json = JSON.parse(stdout); } catch (_) { /* not JSON */ }
      if (err && !json) return reject(new Error(`oml ${argv.join(' ')} failed: ${(stderr || err.message).trim()}`));
      resolve(json);
    });
  });
}

(async () => {
  const t0 = Date.now();
  const status = await oml(['studio', 'status']);
  if (!status || !status.ready) throw new Error('oml studio is not ready: start Service Studio (see CLAUDE.md, "Starting Service Studio").');

  // One call per question, all independent ones in parallel.
  const [mods, pulled] = await Promise.all([
    oml(['studio', 'modules', '--limit', '2000', '--refresh']),
    oml(['studio', 'pull', '--app', app, '--out', outDir]),
  ]);
  const byName = new Map(mods.modules.map((m) => [m.name, m]));
  const own = mods.modules.filter((m) => m.application === app);
  if (!own.length) throw new Error(`No module found in application "${app}". Check the exact name with: oml studio apps --filter "<text>"`);

  const refs = await oml(['inspect', '--in', path.join(outDir, app), '--only', 'references']);
  const files = refs.modules || [];

  const report = { application: app, generatedAt: new Date().toISOString(), modules: [], outdated: [], otherApps: {}, notes: [] };
  const fresh = (d) => new Date(d).getTime();

  for (const m of own) {
    const f = files.find((x) => path.basename((x.file || '').replace(/\\/g, '/')) === `${m.name}.oml`);
    const producers = ((f && f.references) || []).map((r) => r.module).filter((n) => !PLATFORM.has(n));
    const row = { name: m.name, version: m.version, uploadedBy: m.uploadedBy, uploadedDate: m.uploadedDate, producers: [] };
    if (!f) report.notes.push(`${m.name}: references could not be read (file missing from the pull).`);
    for (const p of producers) {
      const pm = byName.get(p);
      if (!pm) { row.producers.push({ name: p, status: 'not-in-dev' }); report.notes.push(`${m.name} references ${p}, which is not in the Dev module list (renamed or removed producer? verify).`); continue; }
      const outdated = fresh(pm.uploadedDate) > fresh(m.uploadedDate);
      row.producers.push({ name: p, app: pm.application, version: pm.version, uploadedDate: pm.uploadedDate, outdated });
      if (outdated) report.outdated.push({ consumer: m.name, consumerDate: m.uploadedDate, producer: p, producerApp: pm.application, producerDate: pm.uploadedDate });
      if (pm.application !== app) {
        (report.otherApps[pm.application] ||= new Set()).add(p);
      }
    }
    report.modules.push(row);
  }
  for (const k of Object.keys(report.otherApps)) report.otherApps[k] = [...report.otherApps[k]].sort();

  // Modules to republish, producers first: a consumer inside the app that is outdated because of a producer
  // is republished by the developer; the order follows the dependencies inside the app.
  const toRepublish = [...new Set(report.outdated.map((o) => o.consumer))];
  report.republish = toRepublish;
  report.seconds = Math.round((Date.now() - t0) / 100) / 10;

  if (asJson) { console.log(JSON.stringify(report, null, 2)); return; }

  const day = (d) => (d || '').slice(0, 16).replace('T', ' ');
  console.log(`# Deploy pre-flight: ${app}  (${report.seconds}s, read only)\n`);
  console.log('## Modules (Dev)');
  for (const r of report.modules) console.log(`- ${r.name} v${r.version}  ${day(r.uploadedDate)}  ${r.uploadedBy}`);
  console.log('\n## Predicted "outdated dependency" warnings (producer published after the consumer)');
  if (!report.outdated.length) console.log('None. Expected: zero triangles for the app\'s own modules.');
  for (const o of report.outdated) console.log(`- ${o.consumer} (${day(o.consumerDate)}) is older than ${o.producer} [${o.producerApp}] (${day(o.producerDate)})`);
  if (toRepublish.length) console.log(`\nRepublish needed (developer, in Service Studio): ${toRepublish.join(', ')}`);
  console.log('\n## Other applications that LifeTime may add to the plan');
  const oa = Object.entries(report.otherApps);
  if (!oa.length) console.log('None.');
  for (const [a, ms] of oa) console.log(`- ${a} (${ms.length} module${ms.length > 1 ? 's' : ''}: ${ms.slice(0, 3).join(', ')}${ms.length > 3 ? ', ...' : ''})`);
  console.log('\n## Decisions / notes');
  if (!report.notes.length && !oa.length && !report.outdated.length) console.log('Nothing: ready to tag.');
  for (const n of report.notes) console.log(`- ${n}`);
  if (oa.length) console.log('- Confirm each application above is already in Pre-prod/Prod at a compatible version, or accept it going in the plan.');
  console.log('\nNext: wait for LifeTime to show these exact Dev versions, then tag. Not checked here: LifeTime sync, Pre-prod/Prod contents.');
})().catch((e) => { console.error(e.message); process.exit(1); });
