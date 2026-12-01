'use strict';
// Public dashboard + desktop UI. All text from data files is inserted with textContent (never innerHTML).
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
    for (const k of kids.flat(Infinity)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  const S = { tabs: [], cur: 'overview', data: {}, filter: { q: '', div: '' }, sel: null, timer: null, seen: {} };
  const ago = (iso) => { if (!iso) return ''; const s = (Date.now() - Date.parse(iso)) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; };
  const nf = (n) => Number(n).toLocaleString('en-US');
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function fetchJSON(url, text) { const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return text ? r.text() : r.json(); }
  async function load(name, text) {
    if (window.agency && window.agency.readData) { try { return await window.agency.readData(name); } catch (e) { return null; } }
    const m = location.hostname.match(/^(.+)\.github\.io$/), repo = location.pathname.split('/')[1];
    const raw = m && repo ? 'https://raw.githubusercontent.com/' + m[1] + '/' + repo + '/main/' : null;
    const special = { 'formulas.json': ['data/formulas.json', '../design/formulas.json'], 'skills-index.json': ['data/skills-index.json', '../skills/index.json'] };
    const tries = special[name] || (raw ? [raw + 'data/' + name] : []).concat(['data/' + name, '../data/' + name]);
    for (const u of tries) { try { return await fetchJSON(u, text); } catch (e) { /* next */ } }
    return null;
  }
  async function refresh() {
    const [state, tasks, projects, org, events, formulas, providers, skillsIdx, perf] = await Promise.all([load('state.json'), load('tasks.json'), load('projects.json'), load('org.json'), load('events.jsonl', true), load('formulas.json'), load('providers.json'), load('skills-index.json'), load('performance.json')]);
    S.data = { perf, providers, state, org, skills: (skillsIdx && skillsIdx.skills) || [], skillTotal: skillsIdx ? skillsIdx.total : 0, tasks: (tasks && tasks.tasks) || [], projects: (projects && projects.projects) || [], formulas: (formulas && formulas.formulas) || [],
      events: (events || '').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean) };
    const on = state && state.status === 'running';
    $('#updated').textContent = ''; $('#live').title = state ? 'updated ' + ago(state.updated) : '';
    $('#live').className = 'live' + (on ? ' on' : ''); $('#live-t').textContent = on ? 'running: ' + (state.stage || '') : (state && state.status) || 'idle';
    const b = $('#banner');
    if (state && state.demo) { b.hidden = false; b.textContent = 'Demo data. This is an example dataset so you can see every screen; the first real run replaces it.'; } else b.hidden = true;
    render(false, true);
  }

  // ---------- motion helpers
  function countUp(el, to, dur = 1300) {
    if (reduce()) { el.textContent = nf(to); return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = nf(Math.round(to * e)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function enhance(root) {
    root.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 8)));
    observeFigures(root);
    root.querySelectorAll('[data-count]').forEach((el) => countUp(el, +el.dataset.count));
    requestAnimationFrame(() => root.querySelectorAll('[data-w]').forEach((el) => { el.style.width = el.dataset.w; }));
  }
  function placeIndicator(animate) {
    const sel = $('#tabs button[aria-selected="true"]'), ind = $('#ind'); if (!sel || !ind) return;
    if (!animate) { ind.style.transition = 'none'; }
    ind.style.width = sel.offsetWidth + 'px'; ind.style.transform = 'translateX(' + sel.offsetLeft + 'px)';
    if (!animate) { void ind.offsetWidth; ind.style.transition = ''; }
  }
  let pmEv = null, pmRaf = 0;
  document.addEventListener('pointermove', (e) => { pmEv = e; if (pmRaf) return; pmRaf = requestAnimationFrame(() => { pmRaf = 0; const c = pmEv.target.closest && pmEv.target.closest('.card.lift, .hero'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (pmEv.clientX - r.left) + 'px'); c.style.setProperty('--my', (pmEv.clientY - r.top) + 'px'); }); }, { passive: true });
  // Animated images only run while on screen (keeps the Guide tab smooth).
  let figObs = null, ioFired = false;
  function observeFigures(root) {
    const imgs = [...root.querySelectorAll('img[data-src]')]; if (!imgs.length) return;
    const load = (i) => { if (!i.getAttribute('src')) i.src = i.dataset.src; };
    if (!figObs) figObs = new IntersectionObserver((es) => { ioFired = true; es.forEach((en) => { const i = en.target; if (en.isIntersecting) load(i); else if (i.getAttribute('src')) i.removeAttribute('src'); }); }, { rootMargin: '120px' });
    // Never depend on the observer alone: anything already on screen loads now, and if the observer is silent (hidden window) load everything.
    imgs.forEach((i) => { figObs.observe(i); const r = i.getBoundingClientRect(); if (r.top < innerHeight + 120 && r.bottom > -120) load(i); });
    setTimeout(() => { if (!ioFired) imgs.forEach(load); }, 700);
  }
  // ---------- components
  const stat = (n, label, pct) => h('div', { class: 'card stat reveal' }, h('b', { 'data-count': String(n) }, '0'), h('span', {}, label), pct != null ? h('div', { class: 'bar2' }, h('i', { 'data-w': Math.max(4, Math.min(100, pct)) + '%' })) : null);
  const STAGE_NAMES = ['discover', 'rank', 'decide', 'plan', 'design', 'build', 'api-check', 'design-review', 'test', 'security', 'marketing', 'publish', 'team-review'];
  function tracker(st) {
    const by = {}; ((st && st.stages) || []).forEach((s) => { by[s.name] = s; });
    const done = STAGE_NAMES.filter((n) => by[n] && by[n].status === 'done').length;
    const run = STAGE_NAMES.findIndex((n) => by[n] && by[n].status === 'running');
    const prog = run >= 0 ? run : done;
    const el = h('div', { class: 'track' }, h('i', { class: 'fill', 'data-w': 'calc(' + (prog / (STAGE_NAMES.length - 1) * 100) + '% - ' + (prog / (STAGE_NAMES.length - 1) * 80) + 'px)' }),
      STAGE_NAMES.map((n) => { const s = by[n]; return h('div', { class: 'step ' + (s ? s.status : '') }, h('div', { class: 'dot' }), h('b', {}, n), s && s.owner ? h('span', { title: s.owner }, s.owner.replace(/^(c-|[a-z]+-)/, '').replace(/-/g, ' ')) : h('span', {}, 'pending')); }));
    return el;
  }
  function providersPanel(p) {
    if (!p) return h('div', { class: 'card reveal' }, h('h2', {}, 'AI providers'), h('p', { class: 'muted' }, 'No provider data yet.'));
    const mx = Math.max(1, ...p.providers.map((x) => x.calls));
    return h('div', { class: 'card reveal' }, h('h2', {}, 'AI providers'), h('p', { class: 'muted', style: 'margin:-6px 0 8px' }, 'Auto-failover (' + p.strategy + '). A provider that runs out of quota hands the task to the next.'),
      p.providers.map((x) => h('div', { class: 'prov ' + x.status }, h('i', { class: 'st' }), h('span', { class: 'nm' }, x.label), x.calls ? h('span', { class: 'tag' }, x.calls + ' calls') : null, h('span', { class: 'pill ' + (x.status === 'active' ? 'ok' : x.status === 'exhausted' || x.status === 'dead' ? 'bad' : x.status === 'cooldown' ? 'warn' : '') }, x.status))));
  }
  const HRL = { fired: ['Fired', 'bad'], hired: ['Hired', 'ok'], probation: ['Probation', 'warn'], 'needs-human': ['Human decision', 'warn'], cleared: ['Back on track', 'ok'], deferred: ['Queued', 'warn'] };
  function hrPanel(perf) {
    const cards = perf ? Object.entries(perf.agents) : [], hist = perf ? perf.history.slice(-6).reverse() : [];
    const n = (st) => cards.filter(([, c]) => c.status === st).length;
    const worst = cards.filter(([, c]) => c.status !== 'fired').sort((a, b) => a[1].score - b[1].score).slice(0, 3);
    return h('div', { class: 'card reveal' }, h('h2', { style: 'margin-bottom:4px' }, 'Team accountability'),
      h('p', { class: 'muted', style: 'margin:0 0 12px' }, 'Every agent has a scorecard. Mistakes put an agent on probation; three bad runs in a row, or one critical failure, and it is fired and replaced by a new hire who inherits the lessons.'),
      h('div', { class: 'hrstats' }, [['On the job', n('active')], ['Probation', n('probation')], ['Fired and replaced', n('fired')]].map(([l, v]) => h('div', { class: 'hrstat' }, h('b', {}, String(v)), h('span', {}, l)))),
      worst.length ? h('div', { style: 'margin:12px 0 4px' }, h('span', { class: 'muted', style: 'font-size:.78rem;letter-spacing:.08em;text-transform:uppercase' }, 'Watch list'), worst.map(([id, c]) => h('div', { class: 'prov' }, h('i', { class: 'st', style: 'background:' + (c.score >= 85 ? 'var(--ok)' : c.score >= 60 ? 'var(--warn)' : 'var(--bad)') }), h('span', { class: 'nm' }, c.title), h('span', { class: 'tag' }, 'score ' + c.score), h('span', { class: 'pill ' + (c.status === 'probation' ? 'warn' : 'ok') }, c.status)))) : null,
      hist.length ? h('div', { style: 'margin-top:12px' }, h('span', { class: 'muted', style: 'font-size:.78rem;letter-spacing:.08em;text-transform:uppercase' }, 'Recent changes'), hist.map((e) => { const [lab, cls] = HRL[e.type] || [e.type, '']; return h('div', { class: 'prov' }, h('span', { class: 'pill ' + cls }, lab), h('span', { class: 'nm' }, e.title + (e.replacement ? ' → ' + e.replacement.replace(/^.*-(g\d+)$/, '$1') : '')), h('span', { class: 'tag' }, e.reason || '')); })) : h('p', { class: 'muted' }, 'No changes yet. Everyone is performing.'));
  }
  function projectCard(p, i) {
    const sec = p.security || {}, c = sec.counts || {}, F = Object.fromEntries((S.data.formulas || []).map((f) => [f.id, f]));
    return h('div', { class: 'card lift reveal' }, h('div', { style: 'display:flex;justify-content:space-between;gap:10px' }, h('h3', {}, p.name), p.demo ? h('span', { class: 'pill' }, 'demo') : h('span', { class: 'pill ok' }, p.status)),
      h('p', { class: 'muted', style: 'margin:6px 0 12px' }, p.pitch),
      h('div', { style: 'margin-bottom:10px' }, (p.design || []).map((id) => F[id] ? [h('span', { class: 'swatch', title: F[id].name, style: 'background:' + F[id].light.primary }), h('span', { class: 'swatch', style: 'background:' + F[id].light.bg })] : null)),
      h('div', {}, h('span', { class: 'pill' }, p.category), h('span', { class: 'pill' }, 'score ' + p.score), h('span', { class: 'pill ' + (p.tests && p.tests.passed ? 'ok' : 'bad') }, p.tests && p.tests.passed ? 'tests passed' : 'tests failing'),
        h('span', { class: 'pill ' + (sec.passed ? 'ok' : 'bad') }, sec.passed ? 'security gate passed' : 'security blocked'), (p.apis || []).map((x) => h('span', { class: 'pill' }, 'api: ' + x))),
      h('div', { class: 'muted', style: 'font-size:.8rem;margin-top:6px' }, 'findings: ' + (Object.entries(c).map(([k, v]) => k + ' ' + v).join(', ') || 'none') + ' · ' + ago(p.finished || p.date)),
      p.repo_url ? h('p', {}, h('a', { href: /^https:\/\/github\.com\//.test(p.repo_url) ? p.repo_url : '#', rel: 'noopener noreferrer' }, 'Open repository')) : null);
  }

  // ---------- tabs
  const T = {};
  T.overview = () => {
    const d = S.data, st = d.state || {}, org = d.org || { total_agents: 0, total_teams: 0, divisions: {} };
    const done = d.tasks.filter((t) => t.status === 'done').length, last = d.projects[0];
    return h('div', { class: 'grid' },
      h('div', { class: 'card hero reveal' }, h('img', { class: 'hero-art', src: 'assets/hero-graph.svg', alt: '', onerror: (e) => { if (!e.target.dataset.f) { e.target.dataset.f = 1; e.target.src = '../docs/assets/hero-graph.svg'; } } }), h('h2', {}, h('em', {}, nf(org.total_agents) + ' specialists.'), ' One project, shipped every day.'),
        h('p', {}, 'Scouts find the idea, designers shape it, engineers build it, testers and a self-hacking security team try to break it, and only then does it publish. Watch every step, live.'),
        h('div', { class: 'chips' }, h('span', { class: 'pill' }, nf(org.total_teams) + ' teams'), h('span', { class: 'pill' }, Object.keys(org.divisions).length + ' divisions'), h('span', { class: 'pill' }, 'free-AI failover'), h('span', { class: 'pill' }, 'no keys in the repo'))),
      h('div', { class: 'grid g4' }, stat(org.total_agents, 'agents on the roster', 100), stat(d.skillTotal, 'self-tested skills', 100), stat(d.projects.length, d.projects[0] && d.projects[0].demo ? 'demo projects shown' : 'projects shipped', Math.min(100, d.projects.length * 14)),
        stat(done, 'tasks done · ' + d.tasks.length + ' in this run', d.tasks.length ? done / d.tasks.length * 100 : 0)),
      h('div', { class: 'card reveal' }, h('h2', {}, 'Today\'s pipeline'), tracker(st)),
      h('div', { class: 'grid g2' }, providersPanel(d.providers),
        h('div', { class: 'card reveal' }, h('h2', {}, 'Latest activity'), h('div', { class: 'feed', style: 'padding:0;max-height:300px' }, d.events.slice(-7).reverse().map((e, i) => h('div', { style: '--i:' + i }, h('span', { class: 'muted' }, (e.t || '').slice(11, 19) + ' '), h('b', { class: e.level === 'warn' ? 'warn' : e.level === 'error' ? 'bad' : '' }, e.agent), ' ' + e.msg))))),
      hrPanel(d.perf),
      last ? h('div', {}, h('h2', { style: 'margin:8px 4px 12px' }, 'Latest project'), projectCard(last)) : null);
  };
  const FIGH = { 'performance-loop': 520, architecture: 600, 'agent-delegation': 560, 'agent-anatomy': 640, pipeline: 360, 'skill-lifecycle': 470, 'skills-library': 562, failover: 330, 'design-formulas': 560, 'public-apis': 470, 'security-flow': 520, 'workflow-jobs': 400, 'dashboard-data': 380 };
  const FIGS = [['performance-loop', 'The core idea: hire and fire', 'Every agent is scored. Repeat offenders are fired and replaced by a new hire who inherits fixed lessons.'], ['architecture', 'The whole system', 'Inputs, orchestrator, workforce, gates and outputs.'], ['agent-delegation', 'How a task flows through the agents', 'The CEO sets the mission; leads split work by role; specialists hand results back up.'],
    ['agent-anatomy', 'What is inside an agent', 'Identity, mission, workflow, safety rules and a hand-off format, with least-privilege tools.'], ['pipeline', 'The daily pipeline', 'Twelve gated stages; if a gate fails, nothing ships.'],
    ['skill-lifecycle', 'How a skill works', 'Search, pick, run, prove. No self-test means it cannot be registered.'], ['skills-library', 'The skill library', 'Every family, every one self-tested.'],
    ['failover', 'Free-AI failover', 'When a provider runs out of quota mid-task, the same task continues on the next.'], ['design-formulas', 'Design formulas', 'Principles from leading products turned into original, accessibility-checked tokens.'],
    ['public-apis', 'Public APIs', 'Static apps only use APIs that need no key and allow browsers.'], ['security-flow', 'How keys stay private', 'Scrubbed environments, no shell for agents, redaction and a secret scan.'],
    ['workflow-jobs', 'Daily workflow', 'Secrets and write access never meet in the same job.'], ['dashboard-data', 'How you see it', 'Every stage writes redacted data this app reads.']];
  const REPO = 'https://github.com/ArjunKheni/autonomous-software-agency';
  const DOCS = [['Hire and fire (core idea)', 'HIRE-AND-FIRE'], ['Use agents in your project', 'USE-IN-YOUR-PROJECT'], ['Getting started', 'GETTING-STARTED'], ['Architecture', 'ARCHITECTURE'], ['Agents', 'AGENTS'], ['Skills', 'SKILLS'], ['Daily pipeline', 'PIPELINE'], ['AI providers', 'PROVIDERS'], ['Design formulas', 'DESIGN-FORMULAS'], ['Public APIs', 'PUBLIC-APIS'], ['Desktop app', 'DESKTOP-APP'], ['Dashboard', 'DASHBOARD'], ['GitHub Actions', 'GITHUB-ACTIONS'], ['Store release', 'STORE-RELEASE'], ['Security model', 'SECURITY-MODEL'], ['FAQ', 'FAQ'], ['Troubleshooting', 'TROUBLESHOOTING']];
  function openGuide(i) {
    let idx = i, prevFocus = document.activeElement;
    const img = h('img', { alt: '' }), title = h('h3', {}), cap = h('p', {}), count = h('span', { class: 'count' });
    const show = (n) => { idx = (n + FIGS.length) % FIGS.length; const f = FIGS[idx]; title.textContent = f[1]; cap.textContent = f[2]; count.textContent = (idx + 1) + ' / ' + FIGS.length; img.alt = f[1]; img.dataset.f = ''; img.onerror = () => { if (!img.dataset.f) { img.dataset.f = 1; img.src = '../docs/assets/' + f[0] + '.svg'; } }; img.src = 'assets/' + f[0] + '.svg'; };
    const close = () => { document.removeEventListener('keydown', key, true); lb.remove(); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); } };
    const closeBtn = h('button', { class: 'ghost', type: 'button', 'aria-label': 'Close guide', onclick: close }, 'Close');
    const lb = h('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Guide', onclick: (e) => { if (e.target === lb) close(); } },
      h('div', { class: 'panel' }, h('div', { class: 'top2' }, h('div', {}, title, cap), h('div', { class: 'ctl' }, count, h('button', { class: 'ghost', type: 'button', 'aria-label': 'Previous guide', onclick: () => show(idx - 1) }, '\u2190'), h('button', { class: 'ghost', type: 'button', 'aria-label': 'Next guide', onclick: () => show(idx + 1) }, '\u2192'), closeBtn)), img));
    document.body.append(lb); document.addEventListener('keydown', key, true); show(idx); closeBtn.focus();
  }
  T.how = () => h('div', { class: 'grid' },
    h('div', { class: 'card reveal' }, h('h2', { style: 'margin-bottom:2px' }, 'Read the guides'), h('p', { class: 'muted', style: 'margin:0' }, 'Written documentation lives in the repository. Click a guide to read it in your browser.'),
      h('div', { class: 'docs' }, DOCS.map(([t, f]) => h('a', { href: REPO + '/blob/main/docs/' + f + '.md', target: '_blank', rel: 'noopener noreferrer' }, t)))),
    h('div', { class: 'grid g2' }, FIGS.map(([n, t, c], i) => h('figure', { class: 'card figure lift reveal', style: 'margin:0', tabindex: 0, role: 'button', 'aria-label': 'Open guide: ' + t, onclick: () => openGuide(i), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGuide(i); } } }, h('span', { class: 'open' }, 'Open full size'), h('h3', {}, t),
      h('img', { 'data-src': 'assets/' + n + '.svg', alt: t, style: '--ar:1280 / ' + (FIGH[n] || 480), onerror: (e) => { if (!e.target.dataset.f) { e.target.dataset.f = 1; e.target.dataset.src = '../docs/assets/' + n + '.svg'; e.target.src = e.target.dataset.src; } } }), h('figcaption', {}, c)))));
  T.agents = () => {
    const org = S.data.org; if (!org) return h('p', { class: 'muted' }, 'Org data not available.');
    const q = S.filter.q.toLowerCase(), dv = S.filter.div;
    const list = org.agents.filter((a) => (!dv || a.division === dv) && (!q || (a.id + ' ' + a.title + ' ' + a.focus + ' ' + a.team).toLowerCase().includes(q)));
    const sel = S.sel && org.agents.find((a) => a.id === S.sel), byId = Object.fromEntries(org.agents.map((a) => [a.id, a]));
    const chain = []; let c = sel; while (c && c.reports_to) { c = byId[c.reports_to]; if (c) chain.unshift(c); }
    const reports = sel ? org.agents.filter((a) => a.reports_to === sel.id) : [];
    return h('div', {}, h('div', { class: 'toolbar' }, h('input', { type: 'search', placeholder: 'Search ' + nf(org.total_agents) + ' agents', 'aria-label': 'Search agents', value: S.filter.q, oninput: (e) => { S.filter.q = e.target.value; render(true); } }),
      h('select', { 'aria-label': 'Division', onchange: (e) => { S.filter.div = e.target.value; render(true); } }, h('option', { value: '' }, 'All divisions'), Object.entries(org.divisions).map(([k, v]) => h('option', { value: k, selected: k === dv }, v.label + ' (' + v.agents + ')')))),
      h('div', { class: 'grid g2' }, h('div', { class: 'card list reveal' }, h('div', { class: 'muted', style: 'padding:4px 12px' }, nf(list.length) + ' match'), list.slice(0, 300).map((a) => h('div', { class: 'row', role: 'button', tabindex: 0, 'aria-selected': a.id === S.sel, onclick: () => { S.sel = a.id; render(true); }, onkeydown: (e) => { if (e.key === 'Enter') { S.sel = a.id; render(true); } } }, h('b', {}, a.title), ' ', h('span', { class: 'muted' }, a.team + ' · L' + a.level)))),
        h('div', { class: 'card reveal' }, sel ? [h('h2', { style: 'margin-bottom:4px' }, sel.title), h('code', { class: 'muted' }, sel.id), h('p', {}, 'Responsible for: ' + sel.focus),
          h('p', { class: 'muted' }, org.divisions[sel.division].label + ' · ' + sel.team + ' · model ' + sel.model + ' · tools ' + sel.tools),
          (() => { const c = S.data.perf && S.data.perf.agents[sel.id]; return c ? h('div', { style: 'margin:6px 0 10px' }, h('span', { class: 'pill ' + (c.status === 'probation' ? 'warn' : 'ok') }, c.status), h('span', { class: 'pill' }, 'score ' + c.score), h('span', { class: 'pill' }, c.ok_runs + '/' + c.runs + ' clean runs'), c.gen > 1 ? h('span', { class: 'pill' }, 'generation ' + c.gen) : null) : null; })(),
          h('h3', {}, 'Chain of command'), h('div', { class: 'chain' }, chain.concat([sel]).map((x, i, a) => [h('span', { class: 'pill' + (x === sel ? ' ok' : '') }, x.title), i < a.length - 1 ? h('span', { class: 'arrow' }, '›') : null])),
          reports.length ? [h('h3', {}, 'Leads ' + reports.length), h('div', { style: 'margin-top:8px' }, reports.slice(0, 40).map((r) => h('span', { class: 'pill' }, r.title)))] : null,
          window.AgencyExtra && window.AgencyExtra.agentActions ? window.AgencyExtra.agentActions(sel) : null] : h('p', { class: 'muted' }, 'Pick an agent to see its role and chain of command.'))));
  };
  T.skills = () => {
    const all = S.data.skills; if (!all.length) return h('p', { class: 'muted' }, 'Skill index not available.');
    const q = (S.filter.sq || '').toLowerCase(), cat = S.filter.sc || '', cats = {}; all.forEach((s) => { cats[s.category] = (cats[s.category] || 0) + 1; });
    const list = all.filter((s) => (!cat || s.category === cat) && (!q || q.split(/\s+/).every((w) => (s.id + ' ' + s.title + ' ' + s.tags.join(' ')).toLowerCase().includes(w))));
    return h('div', {}, h('p', { class: 'muted' }, nf(all.length) + ' skills, each with a self-test that CI runs. Run any with  python3 -m skills run <id> "<input>"'),
      h('div', { class: 'toolbar' }, h('input', { type: 'search', 'aria-label': 'Search skills', placeholder: 'Search skills: convert, sast python, dockerfile…', value: S.filter.sq || '', oninput: (e) => { S.filter.sq = e.target.value; render(true); } }),
        h('select', { 'aria-label': 'Skill category', onchange: (e) => { S.filter.sc = e.target.value; render(true); } }, h('option', { value: '' }, 'All families'), Object.entries(cats).sort().map(([k, v]) => h('option', { value: k, selected: k === cat }, k + ' (' + v + ')')))),
      h('div', { class: 'card list reveal' }, h('div', { class: 'muted', style: 'padding:4px 12px' }, nf(list.length) + ' match'), list.slice(0, 200).map((s) => h('div', { class: 'row' }, h('b', {}, s.title), ' ', h('code', { class: 'muted' }, s.id), h('div', { class: 'muted', style: 'font-size:.84rem' }, s.description)))));
  };
  T.design = () => {
    const f = S.data.formulas; if (!f.length) return h('p', { class: 'muted' }, 'Design formulas not available.');
    return h('div', {}, h('p', { class: 'muted' }, 'Original distillations of publicly documented design principles. No logos, brand fonts or copied assets. Every token pair passes WCAG AA.'),
      h('div', { class: 'grid g3' }, f.map((x) => h('div', { class: 'card lift reveal' }, h('h3', {}, x.name), h('div', { class: 'muted', style: 'font-size:.82rem;margin:2px 0 10px' }, 'Inspired by ' + x.inspired_by),
        h('div', { style: 'margin-bottom:10px' }, ['light', 'dark'].map((m) => h('div', { style: 'margin-bottom:4px' }, ['bg', 'surface', 'text', 'muted', 'primary', 'link'].map((k) => h('span', { class: 'swatch', title: m + ' ' + k, style: 'background:' + /^#[0-9a-f]{6}$/i.exec(x[m][k])[0] })), h('span', { class: 'muted', style: 'font-size:.72rem;margin-left:4px' }, m)))),
        h('ul', { style: 'margin:0 0 10px;padding-left:18px;color:var(--mut);font-size:.88rem' }, x.principles.slice(0, 3).map((p) => h('li', {}, p))), x.best_for.map((b) => h('span', { class: 'pill' }, b))))));
  };
  T.projects = () => h('div', { class: 'grid g2' }, S.data.projects.length ? S.data.projects.map(projectCard) : h('p', { class: 'muted' }, 'No projects yet.'));
  T.tasks = () => {
    const cols = { todo: 'To do', doing: 'In progress', blocked: 'Blocked', done: 'Done' }, tasks = S.data.tasks.filter((t) => !t.parent), kids = {};
    S.data.tasks.filter((t) => t.parent).forEach((t) => { (kids[t.parent] = kids[t.parent] || []).push(t); });
    return h('div', { class: 'cols' }, Object.entries(cols).map(([k, label]) => h('div', { class: 'col' }, h('h3', {}, h('span', {}, label), h('span', {}, tasks.filter((t) => t.status === k).length)),
      tasks.filter((t) => t.status === k).map((t, i) => h('div', { class: 'task', style: '--i:' + i }, h('b', {}, t.title), h('div', { class: 'muted', style: 'font-size:.78rem' }, t.assignee + ' · ' + t.division), (kids[t.id] || []).map((s) => h('div', { class: 'muted' }, '– ' + s.title)))))));
  };
  const feedEl = () => h('div', { class: 'feed', style: 'padding:0' }, S.data.events.slice(-120).reverse().map((e, i) => h('div', { style: '--i:' + Math.min(i, 30) }, h('span', { class: 'muted' }, (e.t || '').slice(11, 19) + ' '), h('b', { class: e.level === 'error' ? 'bad' : e.level === 'warn' ? 'warn' : '' }, e.agent), ' [' + e.stage + '] ' + e.msg)));

  T.live = () => h('div', { class: 'grid live' }, h('div', { class: 'card reveal' }, h('h2', {}, 'Tasks'), T.tasks()), h('div', { class: 'card reveal' }, h('h2', {}, 'Activity'), feedEl()));
  const BASE = [['overview', 'Overview'], ['how', 'Guide'], ['agents', 'Agents'], ['skills', 'Skills'], ['design', 'Design'], ['projects', 'Projects'], ['live', 'Live']];
  function render(keepFocus, fromData) {
    const nav = $('#tabs'), ind = $('#ind');
    nav.replaceChildren(ind, ...S.tabs.map((t) => h('button', { role: 'tab', 'aria-selected': t.id === S.cur, onclick: () => { if (S.cur !== t.id) { S.cur = t.id; S.fresh = true; render(); } } }, t.label)));
    placeIndicator(!!S.indReady); S.indReady = true;
    const t = S.tabs.find((x) => x.id === S.cur) || S.tabs[0], v = $('#view');
    const active = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('aria-label');
    const prevScroll = keepFocus || fromData ? window.scrollY : 0;
    const node = t.render(); v.replaceChildren(node);
    const animate = !(keepFocus || fromData) || S.fresh;
    if (!animate) node.querySelectorAll('.card, .task, .feed div').forEach((el) => { el.style.animation = 'none'; });
    if (!fromData || S.fresh) enhance(v); else v.querySelectorAll('[data-count]').forEach((el) => { el.textContent = nf(+el.dataset.count); }), v.querySelectorAll('[data-w]').forEach((el) => { el.style.transition = 'none'; el.style.width = el.dataset.w; });
    S.fresh = false;
    if (keepFocus || fromData) window.scrollTo(0, prevScroll); else window.scrollTo({ top: 0 });
    if (keepFocus && active) { const el = v.querySelector('[aria-label="' + active.replace(/"/g, '') + '"]'); if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); } }
  }
  window.addEventListener('resize', () => placeIndicator(false));
  window.AgencyApp = {
    h, load, state: S, refresh, rerender() { render(true); },
    addTab(id, label, rend) { S.tabs.push({ id, label, render: rend }); },
    start() {
      BASE.forEach(([id, label]) => S.tabs.push({ id, label, render: T[id] }));
      if (window.AgencyExtra && window.AgencyExtra.register) window.AgencyExtra.register(window.AgencyApp);
      S.fresh = true; $('#refresh').addEventListener('click', () => { S.fresh = true; refresh(); });
      refresh(); S.timer = setInterval(refresh, 30000);
    },
  };
})();
