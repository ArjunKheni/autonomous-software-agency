#!/usr/bin/env node
'use strict';
// Put the agents to work in YOUR project.
//   node scripts/install.js --list presets
//   node scripts/install.js --tool claude-code --team web-app,security-review --dest ~/code/myapp --guide
//   node scripts/install.js --tool cursor --dest ~/code/myapp --division qa,sec --dry-run
//   node scripts/install.js --tool claude-code --team web-app --dest ~/code/myapp --guide --uninstall
const path = require('path');
const lib = require('../lib/agents');
const root = path.resolve(__dirname, '..');

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const k = argv[i].slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    o[k] = v;
  }
  return o;
}
const csv = (v) => (typeof v === 'string' ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);
const a = args(process.argv.slice(2));
const org = lib.loadOrg(root);
const fail = (m) => { console.error('Error: ' + m); process.exit(2); };

if (a.list) {
  if (a.list === 'divisions') {
    for (const [code, d] of Object.entries(org.divisions)) console.log(code.padEnd(5), String(d.agents).padStart(4), d.label);
  } else if (a.list === 'presets' || a.list === 'teams') {
    for (const [k, p] of Object.entries(lib.presets(root))) console.log(k.padEnd(16), String(p.agents.length).padStart(3), 'agents  ', p.description);
  } else if (a.list === 'tools') {
    for (const [k, t] of Object.entries(lib.TOOLS)) console.log(k.padEnd(12), t.label.padEnd(24), 'user:', (t.user || '-').padEnd(34), 'project:', t.project || '-', '[' + t.status + ']');
  } else {
    for (const x of org.agents) console.log(x.id.padEnd(48), x.title);
  }
  process.exit(0);
}
if (!a.tool) fail('Missing --tool (see --list tools)');
const T = lib.TOOLS[a.tool];
if (!T) fail('unknown tool: ' + a.tool);
if (!a.team && !a.division && !a.agent) fail('Choose what to install: --team <preset> (see --list presets), --division <codes> or --agent <ids>. Installing all ' + org.total_agents + ' is rarely what you want.');
let sel;
try { sel = lib.select(org, { divisions: csv(a.division), agents: csv(a.agent), teams: csv(a.team), root }); } catch (e) { fail(e.message); }
if (!sel.length) fail('No agents matched. Use --list presets / divisions / agents.');
const scope = a.scope || (T.project && a.dest ? 'project' : (T.user ? 'user' : 'project'));
const dest = typeof a.dest === 'string' ? path.resolve(a.dest) : undefined;
if (scope === 'project' && !dest) console.log('Note: no --dest given, using the current folder: ' + process.cwd());
const dry = !!a['dry-run'];
const preset = csv(a.team).length === 1 ? lib.presets(root)[csv(a.team)[0]] : null;

try {
  if (a.uninstall) {
    const r = lib.uninstall({ root, tool: a.tool, ids: sel.map((x) => x.id), dest, scope, dryRun: dry, guide: !!a.guide });
    console.log((dry ? 'Would remove ' : 'Removed ') + r.removed.length + ' files' + (r.kept.length ? '; kept ' + r.kept.length + ' you have edited' : ''));
    process.exit(0);
  }
  const res = lib.install({ root, tool: a.tool, ids: sel.map((x) => x.id), dest, scope, dryRun: dry });
  console.log((dry ? 'Would write ' : 'Wrote ') + res.written.length + ' files for ' + sel.length + ' agents (' + T.label + ', ' + scope + ' scope)');
  if (dry) res.written.slice(0, 8).forEach((f) => console.log('  ' + f));
  if (a.guide && scope === 'project' && !lib.AGGREGATE_TOOLS.has(a.tool)) {
    const g = lib.writeGuide({ root, tool: a.tool, dest, agents: sel, preset, dryRun: dry });
    console.log((dry ? 'Would add' : 'Added') + ' the team guide to ' + g);
  }
  if (!dry) {
    const lead = sel.find((x) => x.level === 3) || sel[0];
    console.log('\nNext: open the project in ' + T.label + ' and try:\n  "Use the ' + lead.id + ' agent to plan the work for <your task>, then hand tasks to the right specialists."');
    if (preset && preset.prompts) console.log('\nMore ideas:\n' + preset.prompts.map((p) => '  - ' + p).join('\n'));
    console.log('\nUndo any time with the same command plus --uninstall.');
  }
} catch (e) { fail(e.message); }
