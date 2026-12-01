'use strict';
// Desktop-only tabs. Uses the invoke-only bridge exposed by preload.js (window.agency).
(function () {
  let A, h;
  const st = { tools: null, divisions: null, keys: null, settings: {}, log: [], running: false, install: { tool: 'claude-code', scope: 'user', division: '', dest: '', dry: true, result: null, err: null },
    skill: { q: '', sel: null, out: '', busy: false }, env: null, keyMsg: '' };
  const rerender = () => A.rerender();
  const FREE_NOTE = 'Free tiers have rate limits and weaker models than paid plans. The pipeline gates (tests, security scan, design review) still apply, and it falls back to the next provider automatically when one runs out.';

  async function boot() {
    [st.tools, st.divisions, st.keys, st.settings, st.env] = await Promise.all([window.agency.listTools(), window.agency.divisions(), window.agency.keysStatus(), window.agency.settingsGet(), window.agency.env()]);
    window.agency.onLog((l) => { st.log.push(l); if (st.log.length > 1500) st.log.shift(); const el = document.getElementById('runlog'); if (el) { el.textContent = st.log.join('\n'); el.scrollTop = el.scrollHeight; } });
    window.agency.onRunEnd((c) => { st.running = false; st.log.push('--- run finished (exit ' + c + ') ---'); A.refresh(); rerender(); });
  }

  function installTab() {
    const i = st.install, tools = st.tools || {}, t = tools[i.tool] || {};
    if (!t[i.scope]) i.scope = t.user ? 'user' : 'project';
    const sel = (opts, val, on, label) => h('select', { 'aria-label': label, onchange: (e) => on(e.target.value) }, opts.map(([v, l]) => h('option', { value: v, selected: v === val }, l)));
    return h('div', { class: 'card' }, h('h2', {}, 'Install agents into your AI tool'),
      h('p', { class: 'muted' }, '746 agents as native subagents/rules. Pick a tool, a scope and which divisions. Start with a dry run.'),
      h('div', { class: 'toolbar' },
        sel(Object.entries(tools).map(([k, v]) => [k, v.label + ' [' + v.status + ']']), i.tool, (v) => { i.tool = v; i.result = null; rerender(); }, 'Tool'),
        sel([['user', 'User-level (home folder)'], ['project', 'Project folder']].filter(([k]) => t[k]), i.scope, (v) => { i.scope = v; rerender(); }, 'Scope'),
        sel([['', 'All divisions']].concat(Object.entries(st.divisions || {}).map(([k, v]) => [k, v.label + ' (' + v.agents + ')'])), i.division, (v) => { i.division = v; }, 'Division')),
      i.scope === 'project' ? h('div', { class: 'toolbar' }, h('button', { class: 'ghost', type: 'button', onclick: async () => { const f = await window.agency.pickFolder(); if (f) { i.dest = f; rerender(); } } }, 'Choose project folder'), h('span', { class: 'muted' }, i.dest || 'none selected')) : null,
      t.maxAgents ? h('p', { class: 'warn' }, t.label + ' registers about ' + t.maxAgents + ' agents; pick a single division.') : null,
      h('div', { class: 'toolbar' }, h('label', {}, h('input', { type: 'checkbox', checked: i.dry, onchange: (e) => { i.dry = e.target.checked; } }), ' Dry run (show what would be written)'),
        h('button', { type: 'button', onclick: async () => { i.err = null; try { i.result = await window.agency.install({ tool: i.tool, scope: i.scope, dest: i.dest, divisions: i.division ? [i.division] : [], dryRun: i.dry }); } catch (e) { i.err = String(e.message || e).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); i.result = null; } rerender(); } }, i.dry ? 'Preview' : 'Install')),
      i.err ? h('p', { class: 'bad' }, i.err) : null,
      i.result ? h('div', {}, h('p', { class: 'ok' }, (i.dry ? 'Would write ' : 'Wrote ') + i.result.count + ' files for ' + i.result.agents + ' agents'), h('pre', {}, i.result.sample.join('\n'))) : null);
  }

  function runTab() {
    const o = st.runOpts = st.runOpts || { backend: 'auto', publish: 'none', scouts: 3, maxCost: 15, force: true };
    const field = (label, el) => h('label', { style: 'display:flex;flex-direction:column;gap:2px' }, h('span', { class: 'muted' }, label), el);
    const connected = Object.entries(st.keys || {}).filter(([k, v]) => k[0] !== '_' && v.set).map(([k, v]) => v.label);
    return h('div', {}, h('div', { class: 'card' }, h('h2', {}, 'Run the daily pipeline now'),
      !st.env || !st.env.python ? h('p', { class: 'bad' }, 'Python 3 was not found on your PATH. Install Python 3.9+ to run the pipeline (browsing, installing and skills still work for the non-Python parts).') : h('p', { class: 'muted' }, st.env.python + ' | working folder: ' + st.env.home),
      h('p', {}, 'Connected providers: ', connected.length ? connected.join(', ') : 'none (use Mock for a free offline demo, or add a free key in AI Providers)'),
      h('div', { class: 'toolbar' },
        field('Backend', h('select', { onchange: (e) => { o.backend = e.target.value; } }, [['auto', 'Auto (failover across providers)'], ['claude', 'Claude only'], ['mock', 'Mock (offline demo)']].map(([v, l]) => h('option', { value: v, selected: o.backend === v }, l)))),
        field('Publish', h('select', { onchange: (e) => { o.publish = e.target.value; } }, [['none', 'Do not publish'], ['folder', 'Into projects/ folder'], ['repo', 'New public GitHub repo (needs PUBLISH_TOKEN)']].map(([v, l]) => h('option', { value: v, selected: o.publish === v }, l)))),
        field('Scouts', h('input', { type: 'number', min: 1, max: 4, value: o.scouts, style: 'width:70px', onchange: (e) => { o.scouts = +e.target.value; } })),
        field('Max cost USD', h('input', { type: 'number', min: 0, max: 100, value: o.maxCost, style: 'width:90px', onchange: (e) => { o.maxCost = +e.target.value; } })),
        st.running ? h('button', { type: 'button', onclick: () => window.agency.runStop() }, 'Stop') : h('button', { type: 'button', onclick: async () => { st.log = []; try { await window.agency.runStart(o); st.running = true; } catch (e) { st.log.push('Error: ' + e.message); } rerender(); } }, 'Start run'),
        h('button', { class: 'ghost', type: 'button', onclick: () => window.agency.revealData() }, 'Open data folder')),
      o.publish === 'repo' ? h('p', { class: 'warn' }, 'This publishes a public repository under the account tied to your token. The security gate and secret scan run first.') : null),
      h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', {}, 'Live log (keys are redacted)'), h('pre', { id: 'runlog', style: 'max-height:380px' }, st.log.join('\n') || 'No run yet.')));
  }

  function providersTab() {
    const keys = st.keys || {}, s = st.settings;
    const names = Object.keys(keys).filter((k) => k[0] !== '_');
    const order = (s.order && s.order.length ? s.order : ['anthropic', 'gemini', 'openrouter', 'groq', 'mistral', 'cerebras', 'github']).filter((x) => keys[x] || x === 'ollama');
    if (!order.includes('ollama')) order.push('ollama');
    const save = async (patch) => { st.settings = await window.agency.settingsSet(Object.assign({}, st.settings, patch)); rerender(); };
    const move = (n, d) => { const o = order.slice(); const i = o.indexOf(n), j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; save({ order: o }); };
    return h('div', {},
      h('div', { class: 'card' }, h('h2', {}, 'AI providers and automatic failover'),
        h('p', {}, 'No paid subscription needed. Add one or more free keys. When a provider runs out of quota or tokens mid-task, the same task continues on the next connected provider in your order.'),
        h('p', { class: 'muted' }, FREE_NOTE),
        keys._secure === false ? h('p', { class: 'bad' }, 'No OS keychain is available on this machine, so keys cannot be stored here. Set them as environment variables (e.g. GEMINI_API_KEY) before launching the app.') : h('p', { class: 'ok' }, 'Keys are encrypted with your OS keychain and never written in plain text.'),
        st.keyMsg ? h('p', { class: st.keyMsg.startsWith('Error') ? 'bad' : 'ok' }, st.keyMsg) : null,
        h('div', { class: 'toolbar' }, h('label', {}, 'Strategy ', h('select', { 'aria-label': 'Strategy', onchange: (e) => save({ strategy: e.target.value }) }, [['best-first', 'Best-first (strongest model first)'], ['free-first', 'Free-first (save paid tokens for hard stages)']].map(([v, l]) => h('option', { value: v, selected: (s.strategy || 'best-first') === v }, l)))))),
      h('div', { class: 'grid g3', style: 'margin-top:14px' }, order.map((n, idx) => {
        const k = keys[n] || { label: 'Ollama (local, unlimited)', free: true, set: false, url: 'https://ollama.com/download' };
        const input = h('input', { type: 'password', placeholder: n === 'ollama' ? 'No key needed' : 'Paste API key', autocomplete: 'off', 'aria-label': k.label + ' key', disabled: n === 'ollama' });
        return h('div', { class: 'card' }, h('h3', {}, (idx + 1) + '. ' + k.label), h('span', { class: 'pill ' + (k.set || n === 'ollama' ? 'ok' : '') }, n === 'ollama' ? 'auto-detected if running' : k.set ? 'key saved' : 'not connected'), k.free ? h('span', { class: 'pill' }, 'free') : h('span', { class: 'pill' }, 'paid'),
          n === 'ollama' ? h('p', { class: 'muted' }, 'Install Ollama and run a model (e.g. "ollama pull llama3.1"). Unlimited and private, but slower.') : h('div', { class: 'toolbar', style: 'margin-top:8px' }, input,
            h('button', { type: 'button', onclick: async () => { try { await window.agency.keySet(n, input.value); input.value = ''; st.keys = await window.agency.keysStatus(); st.keyMsg = 'Saved key for ' + k.label; } catch (e) { st.keyMsg = 'Error: ' + String(e.message).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); } rerender(); } }, 'Save'),
            k.set ? h('button', { class: 'ghost', type: 'button', onclick: async () => { await window.agency.keyDelete(n); st.keys = await window.agency.keysStatus(); rerender(); } }, 'Remove') : null),
          h('div', { class: 'toolbar' }, h('button', { class: 'ghost', type: 'button', onclick: () => move(n, -1) }, 'Move up'), h('button', { class: 'ghost', type: 'button', onclick: () => move(n, 1) }, 'Move down'),
            k.url ? h('button', { class: 'ghost', type: 'button', onclick: () => window.agency.openExternal(k.url) }, 'Get a key') : null));
      })));
  }

  function skillRunnerTab() {
    const k = st.skill, all = A.state.data.skills || [];
    const q = k.q.toLowerCase(), words = q.split(/\s+/).filter(Boolean);
    const list = words.length ? all.filter((s) => words.every((w) => (s.id + ' ' + s.title + ' ' + s.tags.join(' ')).toLowerCase().includes(w))).slice(0, 60) : all.filter((s) => s.kind !== 'agent').slice(0, 40);
    const sel = k.sel && all.find((s) => s.id === k.sel);
    const ta = h('textarea', { rows: 5, 'aria-label': 'Skill input', placeholder: sel ? sel.inputs : '', style: 'width:100%', oninput: (e) => { k.text = e.target.value; } }); ta.value = k.text || '';
    const args = h('input', { 'aria-label': 'Arguments', placeholder: 'optional args: key=value, key2=value2', style: 'width:100%' });
    return h('div', { class: 'grid g2' },
      h('div', { class: 'card' }, h('h2', {}, 'Skill runner'), h('input', { type: 'search', 'aria-label': 'Search skills to run', placeholder: 'Search ' + all.length + ' skills...', value: k.q, style: 'width:100%', oninput: (e) => { k.q = e.target.value; rerender(); setTimeout(() => { const el = document.querySelector('[aria-label="Search skills to run"]'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 0); } }),
        h('div', { class: 'list', style: 'margin-top:8px' }, list.map((s) => h('div', { class: 'row', role: 'button', tabindex: 0, 'aria-selected': s.id === k.sel, onclick: () => { k.sel = s.id; k.out = ''; k.text = ''; rerender(); } }, h('b', {}, s.title), h('div', { class: 'muted' }, s.id))))),
      h('div', { class: 'card' }, sel ? [h('h3', {}, sel.title), h('p', { class: 'muted' }, sel.description), h('p', { class: 'muted' }, 'Input: ' + sel.inputs + (sel.kind === 'agent' ? ' | uses your connected AI providers' : ' | runs locally, no AI')), ta, args,
        h('div', { class: 'toolbar', style: 'margin-top:8px' }, h('button', { type: 'button', disabled: k.busy, onclick: async () => { k.busy = true; k.out = 'running...'; rerender(); const a = {}; args.value.split(',').forEach((p) => { const [x, ...r] = p.split('='); if (x && x.trim() && r.length) a[x.trim()] = r.join('=').trim(); }); try { k.out = await window.agency.skillsRun({ id: sel.id, text: ta.value, args: a }); } catch (e) { k.out = 'Error: ' + String(e.message).replace(/^Error invoking remote method '[^']+': (Error: )?/, ''); } k.busy = false; rerender(); } }, 'Run')),
        h('pre', {}, k.out || '')] : h('p', { class: 'muted' }, 'Pick a skill on the left.')));
  }

  (function () { const pf = navigator.platform || ''; if (/Mac/.test(pf)) document.documentElement.classList.add('mac', 'desk'); else if (/Win/.test(pf)) document.documentElement.classList.add('desk'); if (new URLSearchParams(location.search).has('opaque')) document.documentElement.classList.add('opaque'); })();
  window.AgencyExtra = {
    register(app) {
      A = app; h = app.h;
      boot().then(() => {
        A.addTab('install', 'Install', installTab); A.addTab('run', 'Run', runTab); A.addTab('providers', 'Providers', providersTab); A.addTab('skillrunner', 'Runner', skillRunnerTab);
        rerender();
      });
    },
    agentActions(sel) {
      return h('div', { style: 'margin-top:10px' }, h('button', { type: 'button', onclick: () => { st.install.err = null; document.querySelectorAll('#tabs button').forEach((b) => { if (b.textContent === 'Install') b.click(); }); } }, 'Install this role...'),
        h('button', { class: 'ghost', type: 'button', style: 'margin-left:8px', onclick: async () => { const t = await window.agency.readAgent(sel.id); const pre = document.getElementById('agent-md'); if (pre) pre.textContent = t; } }, 'View definition'), h('pre', { id: 'agent-md' }, ''));
    },
  };
})();
