'use strict';
// Shared agent library: used by scripts/install.js (CLI) and the desktop app.
const fs = require('fs');
const path = require('path');
const os = require('os');

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n/, '').replace('<!-- generated:agency -->\n', '');
}
const desc = (a) => a.title + ' (' + a.team + '). Responsible for: ' + a.focus + '.';
const q = (s) => JSON.stringify(s);
const skill = (a, raw) => '---\nname: ' + a.id + '\ndescription: ' + q(desc(a)) + '\n---\n' + stripFrontmatter(raw);
const mdWithFm = (a, raw) => ({ rel: a.id + '.md', content: raw });

/**
 * Each tool: user = dir under $HOME (or null), project = dir under project root (or null),
 * files(agent, raw) -> [{rel, content}] relative to that dir,
 * aggregate(agents, raws) -> [{rel, content}] for single-file tools.
 * status: 'native' (format is the tool's own) | 'best-effort' (verify against the tool's docs).
 */
const TOOLS = {
  'claude-code': { label: 'Claude Code', user: '.claude/agents', project: '.claude/agents', status: 'native', files: (a, r) => [mdWithFm(a, r)] },
  copilot: {
    label: 'GitHub Copilot', user: '.github/agents', project: '.github/agents', extraUser: ['.copilot/agents'], status: 'native',
    files: (a, r) => [mdWithFm(a, r)],
  },
  antigravity: { label: 'Antigravity', user: '.gemini/config/skills', project: null, status: 'best-effort', files: (a, r) => [{ rel: a.id + '/SKILL.md', content: skill(a, r) }] },
  'gemini-cli': { label: 'Gemini CLI', user: '.gemini/agents', project: '.gemini/agents', status: 'native', files: (a, r) => [mdWithFm(a, r)] },
  opencode: {
    label: 'OpenCode', user: null, project: '.opencode/agents', status: 'native', maxAgents: 100,
    files: (a, r) => [{ rel: a.id + '.md', content: '---\ndescription: ' + q(desc(a)) + '\nmode: subagent\n---\n' + stripFrontmatter(r) }],
  },
  cursor: {
    label: 'Cursor', user: null, project: '.cursor/rules', status: 'native',
    files: (a, r) => [{ rel: a.id + '.mdc', content: '---\ndescription: ' + q(desc(a)) + '\nalwaysApply: false\n---\n' + stripFrontmatter(r) }],
  },
  aider: {
    label: 'Aider', user: null, project: '.', status: 'native',
    aggregate: (agents) => [{ rel: 'CONVENTIONS.md', content: '# Agency roster\nWhen asked to act as one of these roles, follow its focus. Full definitions: .claude/agents/<id>.md\n\n' + agents.map((a) => '- **' + a.title + '** (`' + a.id + '`): ' + a.focus).join('\n') + '\n' }],
  },
  windsurf: {
    label: 'Windsurf', user: null, project: '.', status: 'native',
    aggregate: (agents, raws) => [{ rel: '.windsurfrules', content: agents.map((a) => '## ' + a.title + ' (' + a.id + ')\n' + stripFrontmatter(raws[a.id])).join('\n\n') }],
  },
  openclaw: {
    label: 'OpenClaw', user: '.openclaw/agency-agents', project: null, status: 'best-effort',
    files: (a, r) => {
      const body = stripFrontmatter(r);
      return [
        { rel: a.id + '/SOUL.md', content: '# Soul: ' + a.title + '\n\n' + body },
        { rel: a.id + '/AGENTS.md', content: '# ' + a.title + '\nReports to: ' + (a.reports_to || 'owner') + '\nTeam: ' + a.team + '\n\n' + a.focus + '\n' },
        { rel: a.id + '/IDENTITY.md', content: '# Identity\nName: ' + a.title + '\nId: ' + a.id + '\nDivision: ' + a.division + '\n' },
      ];
    },
  },
  qwen: { label: 'Qwen Code', user: '.qwen/agents', project: '.qwen/agents', status: 'native', files: (a, r) => [mdWithFm(a, r)] },
  kimi: {
    label: 'Kimi Code', user: '.config/kimi/agents', project: null, status: 'best-effort',
    files: (a, r) => [{ rel: a.id + '.yaml', content: 'name: ' + a.id + '\ndescription: ' + q(desc(a)) + '\nsystem_prompt: |\n' + stripFrontmatter(r).split('\n').map((l) => '  ' + l).join('\n') + '\n' }],
  },
  codex: {
    label: 'Codex', user: '.codex/agents', project: '.codex/agents', status: 'best-effort',
    files: (a, r) => [{ rel: a.id + '.toml', content: 'name = ' + q(a.id) + '\ndescription = ' + q(desc(a)) + "\ndeveloper_instructions = '''\n" + stripFrontmatter(r).replace(/'''/g, "' ' '") + "\n'''\n" }],
  },
  osaurus: { label: 'Osaurus', user: '.osaurus/skills', project: null, status: 'best-effort', files: (a, r) => [{ rel: a.id + '/SKILL.md', content: skill(a, r) }] },
  hermes: {
    label: 'Hermes (lazy router)', user: '.hermes/plugins/agency-agents', project: null, status: 'best-effort',
    aggregate: (agents, raws) => [
      { rel: 'plugin.json', content: JSON.stringify({ name: 'agency-agents', description: 'Lazy-loaded agency roster', index: 'index.json' }, null, 2) + '\n' },
      { rel: 'index.json', content: JSON.stringify(agents.map((a) => ({ id: a.id, title: a.title, division: a.division, focus: a.focus, file: 'agents/' + a.id + '.md' })), null, 1) + '\n' },
      ...agents.map((a) => ({ rel: 'agents/' + a.id + '.md', content: stripFrontmatter(raws[a.id]) })),
    ],
  },
  dsh: { label: 'DeepSeek Harness', user: '.dsh/skills', project: '.dsh/skills', status: 'best-effort', files: (a, r) => [{ rel: a.id + '/SKILL.md', content: skill(a, r) }] },
  markdown: { label: 'Plain Markdown export', user: null, project: '.', status: 'native', files: (a, r) => [{ rel: a.id + '.md', content: r }] },
};

function loadOrg(root) { return JSON.parse(fs.readFileSync(path.join(root, 'data', 'org.json'), 'utf8')); }
function readAgentFile(root, id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error('bad agent id');
  return fs.readFileSync(path.join(root, '.claude', 'agents', id + '.md'), 'utf8');
}

function select(org, { divisions = [], agents = [], levels = [] } = {}) {
  let list = org.agents;
  if (divisions.length) list = list.filter((a) => divisions.includes(a.division));
  if (agents.length) {
    const want = new Set(agents.map((s) => s.toLowerCase()));
    list = list.filter((a) => want.has(a.id) || want.has(a.title.toLowerCase()));
  }
  if (levels.length) list = list.filter((a) => levels.includes(a.level));
  return list;
}

function safeJoin(base, rel) {
  const b = path.resolve(base), p = path.resolve(b, rel);
  if (p !== b && !p.startsWith(b + path.sep)) throw new Error('path escapes destination');
  return p;
}

/** Resolve the directories a tool writes into. scope: 'user' | 'project'. */
function targetDirs(tool, scope, dest) {
  const t = TOOLS[tool];
  if (!t) throw new Error('unknown tool: ' + tool);
  if (scope === 'user') {
    if (!t.user) throw new Error(t.label + ' has no user-level location; use scope "project"');
    return [t.user, ...(t.extraUser || [])].map((d) => path.join(os.homedir(), d));
  }
  if (!t.project) throw new Error(t.label + ' has no project-level location; use scope "user"');
  return [path.join(path.resolve(dest || process.cwd()), t.project)];
}

function install({ root, tool, ids, dest, scope = 'project', dryRun = false }) {
  const t = TOOLS[tool];
  if (!t) throw new Error('unknown tool: ' + tool);
  const org = loadOrg(root);
  const byId = new Map(org.agents.map((a) => [a.id, a]));
  const agents = ids.map((i) => byId.get(i)).filter(Boolean);
  if (t.maxAgents && agents.length > t.maxAgents) throw new Error(t.label + ' registers about ' + t.maxAgents + ' agents; select fewer (by division).');
  const raws = {};
  agents.forEach((a) => { raws[a.id] = readAgentFile(root, a.id); });
  const written = [];
  for (const dir of targetDirs(tool, scope, dest)) {
    const outs = t.aggregate ? t.aggregate(agents, raws) : agents.flatMap((a) => t.files(a, raws[a.id]));
    for (const o of outs) {
      const target = safeJoin(dir, o.rel);
      written.push(target);
      if (!dryRun) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, o.content); }
    }
  }
  return { written };
}

module.exports = { TOOLS, loadOrg, readAgentFile, stripFrontmatter, select, install, targetDirs };
