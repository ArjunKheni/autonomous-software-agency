#!/usr/bin/env node
'use strict';
// Install agents into your AI coding tool. Examples:
//   node scripts/install.js --list divisions
//   node scripts/install.js --tool claude-code --scope user --division sec,qa --dry-run
//   node scripts/install.js --tool cursor --dest ~/code/myapp --agent sec-web-pentester,des-ui-designer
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

if (a.list) {
  if (a.list === 'divisions' || a.list === 'teams') {
    for (const [code, d] of Object.entries(org.divisions)) console.log(code.padEnd(5), String(d.agents).padStart(4), d.label);
  } else if (a.list === 'tools') {
    for (const [k, t] of Object.entries(lib.TOOLS)) console.log(k.padEnd(12), t.label.padEnd(24), 'user:', (t.user || '-').padEnd(34), 'project:', t.project || '-', '[' + t.status + ']');
  } else {
    for (const x of org.agents) console.log(x.id.padEnd(48), x.title);
  }
  process.exit(0);
}
if (!a.tool) { console.error('Missing --tool (see --list tools)'); process.exit(2); }
const sel = lib.select(org, { divisions: csv(a.division), agents: csv(a.agent) });
if (!sel.length) { console.error('No agents matched. Use --list divisions / --list agents.'); process.exit(2); }
let res;
try { res = lib.install({ root, tool: a.tool, ids: sel.map((x) => x.id), dest: typeof a.dest === 'string' ? path.resolve(a.dest) : undefined, scope: a.scope || (lib.TOOLS[a.tool] && lib.TOOLS[a.tool].user ? 'user' : 'project'), dryRun: !!a['dry-run'] }); } catch (e) { console.error('Error: ' + e.message); process.exit(2); }
console.log((a['dry-run'] ? 'Would write ' : 'Wrote ') + res.written.length + ' files');
if (a['dry-run']) res.written.slice(0, 10).forEach((f) => console.log('  ' + f));
