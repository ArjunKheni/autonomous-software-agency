'use strict';
// Public dashboard. All text from data files is inserted with textContent (never innerHTML).
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'string') { v.split(';').forEach((d) => { const i = d.indexOf(':'); if (i > 0) e.style.setProperty(d.slice(0, i).trim(), d.slice(i + 1).trim()); }); }
      else if (k.startsWith('aria-')) e.setAttribute(k, String(v));
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  const S = { tabs: [], cur: 'overview', data: {}, filter: { q: '', div: '' }, sel: null, timer: null };
  const ago = (iso) => { if (!iso) return ''; const s = (Date.now() - Date.parse(iso)) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };

  async function fetchJSON(url, text) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return text ? r.text() : r.json();
  }
  async function load(name, text) {
    if (window.agency && window.agency.readData) { try { return await window.agency.readData(name); } catch (e) { return null; } }
    const rawBase = (() => { const m = location.hostname.match(/^(.+)\.github\.io$/); const repo = location.pathname.split('/')[1]; return m && repo ? 'https://raw.githubusercontent.com/' + m[1] + '/' + repo + '/main/' : null; })();
    const file = name === 'formulas.json' ? ['data/formulas.json', '../design/formulas.json'] : name === 'skills-index.json' ? ['data/skills-index.json', '../skills/index.json'] : ['data/' + name, '../data/' + name];
    const tries = rawBase && name !== 'formulas.json' && name !== 'skills-index.json' ? [rawBase + 'data/' + name, ...file] : file;
    for (const u of tries) { try { return await fetchJSON(u, text); } catch (e) { /* next */ } }
    return null;
  }
  async function refresh() {
    const [state, tasks, projects, org, events, formulas, providers, skillsIdx] = await Promise.all([load('state.json'), load('tasks.json'), load('projects.json'), load('org.json'), load('events.jsonl', true), load('formulas.json'), load('providers.json'), load('skills-index.json')]);
    S.data = { providers, skills: (skillsIdx && skillsIdx.skills) || [], skillTotal: skillsIdx ? skillsIdx.total : 0, state, tasks: (tasks && tasks.tasks) || [], projects: (projects && projects.projects) || [], org, formulas: (formulas && formulas.formulas) || [],
      events: (events || '').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) };
    $('#updated').textContent = state ? 'updated ' + ago(state.updated) : 'no data yet';
    $('#live-dot').className = 'dot' + (state && state.status === 'running' ? ' live' : '');
    const b = $('#banner');
    if (state && state.demo) { b.hidden = false; b.textContent = 'DEMO DATA: produced by the offline mock backend, not by real AI agents. Real runs replace it.'; } else b.hidden = true;
    render();
  }
  function stat(n, label, cls) { return h('div', { class: 'card stat' }, h('b', { class: cls || '' }, n), h('span', {}, label)); }

  const T = {};
  T.overview = () => {
    const d = S.data, st = d.state || {}, org = d.org || { total_agents: 0, total_teams: 0, divisions: {} };
    const done = d.tasks.filter((t) => t.status === 'done').length;
    const pub = d.projects.filter((p) => !p.demo).length;
    const last = d.projects[0];
    return h('div', {},
      h('div', { class: 'grid g4' }, stat(org.total_agents, 'agents in ' + org.total_teams + ' teams'), stat(Object.keys(org.divisions).length, 'divisions'),
        stat(done + '/' + d.tasks.length, 'tasks done (latest run)'), stat(d.projects.length, d.projects.length && d.projects[0].demo ? 'demo projects' : 'projects shipped'),
        stat((st.status || 'idle'), 'status: ' + (st.stage || 'waiting'), st.status === 'running' ? 'ok' : ''), stat('$' + (st.cost_usd || 0).toFixed(2), 'model spend (latest run)'), stat(d.skillTotal || 0, 'self-tested skills')),
      providersPanel(d.providers),
      h('h2', { style: 'margin-top:20px' }, 'Pipeline'), stages(st),
      last ? h('div', {}, h('h2', { style: 'margin-top:20px' }, 'Latest project'), projectCard(last)) : h('p', { class: 'muted' }, 'No projects yet.'));
  };
  function providersPanel(p) {
    if (!p) return null;
    return h('div', { style: 'margin-top:16px' }, h('h2', {}, 'AI providers (auto-failover, ' + p.strategy + ')'),
      h('div', {}, p.providers.map((x) => h('span', { class: 'pill ' + (x.status === 'active' ? 'ok' : x.status === 'exhausted' || x.status === 'dead' ? 'bad' : x.status === 'cooldown' ? 'warn' : ''), title: x.last_error || '' },
        x.label + ': ' + x.status + (x.calls ? ' (' + x.calls + ' calls)' : '')))),
      h('p', { class: 'muted' }, 'When one provider runs out of quota mid-task, the same task continues on the next connected provider. Free tiers and local Ollama work without any paid plan.'));
  }
  function stages(st) {
    const names = ['discover', 'rank', 'decide', 'plan', 'design', 'build', 'api-check', 'design-review', 'test', 'security', 'marketing', 'publish'];
    const by = {}; (st.stages || []).forEach((s) => { by[s.name] = s; });
    return h('div', { class: 'stages' }, names.map((n) => { const s = by[n]; return h('div', { class: 'stage ' + (s ? s.status : '') }, h('b', {}, n), h('div', { class: 'muted' }, s ? s.status + (s.owner ? ' - ' + s.owner : '') : 'pending')); }));
  }
  function projectCard(p) {
    const sec = p.security || {}; const c = sec.counts || {};
    return h('div', { class: 'card' },
      h('h3', {}, p.name, p.demo ? h('span', { class: 'pill' }, 'demo') : null), h('p', {}, p.pitch),
      h('div', {}, h('span', { class: 'pill' }, p.category), h('span', { class: 'pill' }, 'score ' + p.score), h('span', { class: 'pill ' + (p.tests && p.tests.passed ? 'ok' : 'bad') }, p.tests && p.tests.passed ? 'tests passed' : 'tests failing'),
        h('span', { class: 'pill ' + (sec.passed ? 'ok' : 'bad') }, sec.passed ? 'security gate passed' : 'security blocked'),
        (p.design || []).map((x) => h('span', { class: 'pill' }, 'design: ' + x)), (p.apis || []).map((x) => h('span', { class: 'pill' }, 'api: ' + x))),
      h('div', { class: 'muted' }, 'Findings: ' + (Object.entries(c).map(([k, v]) => k + ' ' + v).join(', ') || 'none') + ' | cost $' + (p.cost_usd || 0)),
      p.repo_url ? h('p', {}, h('a', { href: /^https:\/\/github\.com\//.test(p.repo_url) ? p.repo_url : '#', rel: 'noopener noreferrer' }, 'Open repository')) : (p.path ? h('p', { class: 'muted' }, 'In this repo: ' + p.path) : null));
  }
  T.tasks = () => {
    const cols = { todo: 'To do', doing: 'In progress', blocked: 'Blocked', done: 'Done' };
    const tasks = S.data.tasks.filter((t) => !t.parent);
    const kids = {}; S.data.tasks.filter((t) => t.parent).forEach((t) => { (kids[t.parent] = kids[t.parent] || []).push(t); });
    return h('div', { class: 'cols' }, Object.entries(cols).map(([k, label]) => h('div', { class: 'col' }, h('h3', {}, label + ' (' + tasks.filter((t) => t.status === k).length + ')'),
      tasks.filter((t) => t.status === k).map((t) => h('div', { class: 'task' }, h('b', {}, t.title), h('div', { class: 'muted' }, t.assignee + ' / ' + t.division),
        (kids[t.id] || []).map((s) => h('div', { class: 'muted' }, '- ' + s.title)))))));
  };
  T.activity = () => h('div', { class: 'card feed' }, S.data.events.slice(-250).reverse().map((e) => h('div', {}, h('span', { class: 'muted' }, (e.t || '').slice(11, 19) + ' '), h('b', { class: e.level === 'error' ? 'bad' : e.level === 'warn' ? 'warn' : '' }, e.agent), ' [' + e.stage + '] ' + e.msg)));
  T.projects = () => h('div', { class: 'grid g2' }, S.data.projects.length ? S.data.projects.map(projectCard) : h('p', { class: 'muted' }, 'No projects yet.'));
  T.agents = () => {
    const org = S.data.org; if (!org) return h('p', { class: 'muted' }, 'Org data not available.');
    const q = S.filter.q.toLowerCase(), dv = S.filter.div;
    const list = org.agents.filter((a) => (!dv || a.division === dv) && (!q || (a.id + ' ' + a.title + ' ' + a.focus + ' ' + a.team).toLowerCase().includes(q)));
    const sel = S.sel && org.agents.find((a) => a.id === S.sel);
    const byId = Object.fromEntries(org.agents.map((a) => [a.id, a]));
    const chain = []; let c = sel; while (c && c.reports_to) { c = byId[c.reports_to]; if (c) chain.push(c); }
    const reports = sel ? org.agents.filter((a) => a.reports_to === sel.id) : [];
    return h('div', {},
      h('div', { class: 'toolbar' }, h('input', { type: 'search', placeholder: 'Search ' + org.total_agents + ' agents', 'aria-label': 'Search agents', value: S.filter.q, oninput: (e) => { S.filter.q = e.target.value; render(true); } }),
        (() => { const s = h('select', { 'aria-label': 'Division', onchange: (e) => { S.filter.div = e.target.value; render(true); } }, h('option', { value: '' }, 'All divisions'), Object.entries(org.divisions).map(([k, v]) => h('option', { value: k, selected: k === dv }, v.label + ' (' + v.agents + ')'))); return s; })()),
      h('div', { class: 'grid g2' },
        h('div', { class: 'card list' }, h('div', { class: 'muted' }, list.length + ' match'), list.slice(0, 300).map((a) => h('div', { class: 'row', role: 'button', tabindex: 0, 'aria-selected': a.id === S.sel, onclick: () => { S.sel = a.id; render(true); }, onkeydown: (e) => { if (e.key === 'Enter') { S.sel = a.id; render(true); } } }, h('b', {}, a.title), ' ', h('span', { class: 'muted' }, a.team + ' / L' + a.level)))),
        h('div', { class: 'card' }, sel ? [h('h2', {}, sel.title), h('p', {}, h('code', {}, sel.id)), h('p', {}, 'Responsible for: ' + sel.focus),
          h('p', { class: 'muted' }, 'Division: ' + org.divisions[sel.division].label + ' | Team: ' + sel.team + ' | Model: ' + sel.model + ' | Tools: ' + sel.tools),
          h('h3', {}, 'Chain of command'), h('p', {}, [sel].concat([]).concat(chain).map((x) => x.title).join('  >  ')),
          reports.length ? [h('h3', {}, 'Direct reports (' + reports.length + ')'), reports.slice(0, 40).map((r) => h('span', { class: 'pill' }, r.title))] : null,
          window.AgencyExtra && window.AgencyExtra.agentActions ? window.AgencyExtra.agentActions(sel) : null] : h('p', { class: 'muted' }, 'Select an agent to see its role and chain of command.'))));
  };
  T.design = () => {
    const f = S.data.formulas; if (!f.length) return h('p', { class: 'muted' }, 'Design formulas not available.');
    return h('div', {}, h('p', { class: 'muted' }, 'Original distillations of publicly documented design principles. No logos, brand fonts or copied assets. Every token pair passes WCAG AA.'),
      h('div', { class: 'grid g3' }, f.map((x) => h('div', { class: 'card' }, h('h3', {}, x.name), h('div', { class: 'muted' }, 'Inspired by: ' + x.inspired_by),
        h('div', { style: 'margin:8px 0' }, ['light', 'dark'].map((m) => h('div', {}, ['bg', 'surface', 'text', 'muted', 'primary', 'link'].map((k) => h('span', { class: 'swatch', title: m + ' ' + k, style: 'background:' + /^#[0-9a-f]{6}$/i.exec(x[m][k])[0] })), ' ' + m))),
        h('ul', {}, x.principles.slice(0, 3).map((p) => h('li', {}, p))), x.best_for.map((b) => h('span', { class: 'pill' }, b))))));
  };
  T.skills = () => {
    const all = S.data.skills; if (!all.length) return h('p', { class: 'muted' }, 'Skill index not available.');
    const q = (S.filter.sq || '').toLowerCase(), cat = S.filter.sc || '';
    const cats = {}; all.forEach((s) => { cats[s.category] = (cats[s.category] || 0) + 1; });
    const list = all.filter((s) => (!cat || s.category === cat) && (!q || (s.id + ' ' + s.title + ' ' + s.tags.join(' ')).toLowerCase().includes(q)));
    return h('div', {}, h('p', { class: 'muted' }, all.length + ' skills. Each one has a self-test that runs in CI. Run any with: python3 -m skills run <id> "<input>"'),
      h('div', { class: 'toolbar' }, h('input', { type: 'search', 'aria-label': 'Search skills', placeholder: 'Search skills (e.g. convert, sast python, dockerfile)', value: S.filter.sq || '', oninput: (e) => { S.filter.sq = e.target.value; render(true); } }),
        h('select', { 'aria-label': 'Skill category', onchange: (e) => { S.filter.sc = e.target.value; render(true); } }, h('option', { value: '' }, 'All categories'), Object.entries(cats).sort().map(([k, v]) => h('option', { value: k, selected: k === cat }, k + ' (' + v + ')')))),
      h('div', { class: 'card list' }, h('div', { class: 'muted' }, list.length + ' match'), list.slice(0, 200).map((s) => h('div', { class: 'row' }, h('b', {}, s.title), ' ', h('code', {}, s.id), h('div', { class: 'muted' }, s.description)))));
  };
  const BASE = [['overview', 'Overview'], ['tasks', 'Tasks'], ['activity', 'Activity'], ['projects', 'Projects'], ['agents', 'Agents'], ['skills', 'Skills'], ['design', 'Design Library']];
  function render(keepFocus) {
    const nav = $('#tabs'); nav.replaceChildren(...S.tabs.map((t) => h('button', { role: 'tab', 'aria-selected': t.id === S.cur, onclick: () => { S.cur = t.id; render(); } }, t.label)));
    const t = S.tabs.find((x) => x.id === S.cur) || S.tabs[0];
    const active = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('aria-label');
    const v = $('#view'); v.replaceChildren(t.render());
    if (keepFocus && active) { const el = v.querySelector('[aria-label="' + active.replace(/"/g, '') + '"]'); if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); } }
  }
  window.AgencyApp = {
    h, load, state: S, refresh,
    addTab(id, label, render) { S.tabs.push({ id, label, render }); },
    start() {
      BASE.forEach(([id, label]) => S.tabs.push({ id, label, render: T[id] }));
      if (window.AgencyExtra && window.AgencyExtra.register) window.AgencyExtra.register(window.AgencyApp);
      $('#refresh').addEventListener('click', refresh);
      refresh(); S.timer = setInterval(refresh, 30000);
    },
  };
})();
