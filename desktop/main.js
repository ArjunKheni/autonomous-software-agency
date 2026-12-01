'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, safeStorage, session, Menu, nativeTheme } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn, execFile } = require('child_process');

const DEV_ROOT = path.resolve(__dirname, '..');
const RES_ROOT = path.join(process.resourcesPath || '', 'agency');
const SRC_ROOT = app.isPackaged ? RES_ROOT : DEV_ROOT;      // read-only bundled copy (or the repo in dev)
let HOME = DEV_ROOT;                                          // writable working copy
const PROVIDERS = {
  anthropic: { label: 'Claude (Anthropic)', env: 'ANTHROPIC_API_KEY', free: false, url: 'https://console.anthropic.com/settings/keys' },
  gemini: { label: 'Google Gemini (free tier)', env: 'GEMINI_API_KEY', free: true, url: 'https://aistudio.google.com/apikey' },
  openrouter: { label: 'OpenRouter (free models)', env: 'OPENROUTER_API_KEY', free: true, url: 'https://openrouter.ai/keys' },
  groq: { label: 'Groq (free tier)', env: 'GROQ_API_KEY', free: true, url: 'https://console.groq.com/keys' },
  mistral: { label: 'Mistral (free tier)', env: 'MISTRAL_API_KEY', free: true, url: 'https://console.mistral.ai/api-keys' },
  cerebras: { label: 'Cerebras (free tier)', env: 'CEREBRAS_API_KEY', free: true, url: 'https://cloud.cerebras.ai/' },
  github: { label: 'GitHub Models (free)', env: 'GITHUB_MODELS_TOKEN', free: true, url: 'https://github.com/settings/personal-access-tokens' },
};
const DATA_FILES = { 'state.json': 'data/state.json', 'tasks.json': 'data/tasks.json', 'projects.json': 'data/projects.json', 'org.json': 'data/org.json',
  'events.jsonl': 'data/events.jsonl', 'providers.json': 'data/providers.json', 'performance.json': 'data/performance.json', 'formulas.json': 'design/formulas.json', 'skills-index.json': 'skills/index.json' };

let win = null, child = null;
const userFile = (n) => path.join(app.getPath('userData'), n);

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (e.name === '__pycache__' || e.name === 'node_modules') continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) copyDir(a, b); else fs.copyFileSync(a, b);
  }
}
function syncHome() {
  if (!app.isPackaged) return;
  HOME = path.join(app.getPath('userData'), 'agency-home');
  for (const d of ['.claude/agents', 'agency', 'design', 'skills', 'lib', 'orchestrator', 'strategy']) copyDir(path.join(RES_ROOT, d), path.join(HOME, d));
  fs.mkdirSync(path.join(HOME, 'data'), { recursive: true });
  fs.copyFileSync(path.join(RES_ROOT, 'divisions.json'), path.join(HOME, 'divisions.json'));
  const always = new Set(['org.json', 'public-apis.json']);
  for (const f of fs.readdirSync(path.join(RES_ROOT, 'data'))) {
    const t = path.join(HOME, 'data', f);
    if (always.has(f) || !fs.existsSync(t)) fs.copyFileSync(path.join(RES_ROOT, 'data', f), t);
  }
  fs.mkdirSync(path.join(HOME, 'projects'), { recursive: true });
}
const lib = () => require(path.join(HOME, 'lib', 'agents.js'));

// ---- secrets: OS keychain only (safeStorage). Never plain text on disk.
function loadKeys() { try { return JSON.parse(fs.readFileSync(userFile('keys.bin.json'), 'utf8')); } catch (e) { return {}; } }
function saveKeys(o) { fs.writeFileSync(userFile('keys.bin.json'), JSON.stringify(o), { mode: 0o600 }); }
function getKey(name) {
  const o = loadKeys();
  if (!o[name] || !safeStorage.isEncryptionAvailable()) return null;
  try { return safeStorage.decryptString(Buffer.from(o[name], 'base64')); } catch (e) { return null; }
}
function settings() { try { return JSON.parse(fs.readFileSync(userFile('settings.json'), 'utf8')); } catch (e) { return {}; } }
function providerEnv() {
  const env = {};
  for (const [n, p] of Object.entries(PROVIDERS)) { const k = getKey(n); if (k) env[p.env] = k; }
  const s = settings();
  if (s.strategy) env.AGENCY_STRATEGY = s.strategy;
  if (Array.isArray(s.order) && s.order.length) env.AGENCY_PROVIDER_ORDER = s.order.join(',');
  return env;
}
function baseEnv(extra) {
  const e = { PATH: process.env.PATH, HOME: process.env.HOME || process.env.USERPROFILE || '', LANG: 'en_US.UTF-8', PYTHONIOENCODING: 'utf-8', PYTHONDONTWRITEBYTECODE: '1' };
  if (process.platform === 'win32') Object.assign(e, { SystemRoot: process.env.SystemRoot, USERPROFILE: process.env.USERPROFILE, TEMP: process.env.TEMP });
  return Object.assign(e, extra || {});
}
function redact(line, env) {
  let s = String(line);
  for (const v of Object.values(env)) if (v && v.length >= 8) s = s.split(v).join('[REDACTED]');
  return s.replace(/sk-ant-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,}|gsk_[A-Za-z0-9]{20,}/g, '[REDACTED]');
}
const PY = process.platform === 'win32' ? 'python' : 'python3';

function createWindow() {
  const mac = process.platform === 'darwin', winos = process.platform === 'win32', capture = !!(process.env.AGENCY_SHOTS || process.env.AGENCY_SMOKE);
  if (process.env.AGENCY_SHOTS) nativeTheme.themeSource = 'dark';
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 980, minHeight: 640, title: 'Autonomous Software Agency', show: true,
    // Native translucent window materials (real glass) on macOS and Windows 11; opaque elsewhere.
    titleBarStyle: mac ? 'hiddenInset' : 'default', trafficLightPosition: mac ? { x: 20, y: 22 } : undefined,
    vibrancy: mac && !capture ? 'under-window' : undefined, visualEffectState: 'active',
    backgroundMaterial: winos && !capture ? 'acrylic' : undefined,
    backgroundColor: (mac || winos) && !capture ? '#00000000' : '#06070d',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true, spellcheck: false, backgroundThrottling: !(process.env.AGENCY_PERF || process.env.AGENCY_PROFILE || process.env.AGENCY_SHOTS || process.env.AGENCY_GUIDE) },
  });
  if (process.env.AGENCY_PERF || process.env.AGENCY_PROFILE || process.env.AGENCY_SHOTS || process.env.AGENCY_GUIDE) { win.once('ready-to-show', () => { app.focus({ steal: true }); win.focus(); }); }
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) e.preventDefault(); });
  if (process.env.AGENCY_SMOKE) win.webContents.on('console-message', (_e, level, message, line, src) => console.log('CONSOLE[' + level + '] ' + message + ' (' + String(src).split('/').pop() + ':' + line + ')'));
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  if (process.env.AGENCY_SMOKE) win.webContents.on('did-finish-load', () => setTimeout(smoke, 2500));
  if (process.env.AGENCY_SHOTS) win.webContents.on('did-finish-load', () => setTimeout(shots, 4200));
  if (process.env.AGENCY_PERF) win.webContents.on('did-finish-load', () => setTimeout(perf, 3500));
  if (process.env.AGENCY_PROFILE) win.webContents.on('did-finish-load', () => setTimeout(profile, 3500));
  if (process.env.AGENCY_GUIDE) win.webContents.on('did-finish-load', () => setTimeout(guideCheck, 3000));
}

async function guideCheck() {
  const js = (c) => win.webContents.executeJavaScript(c);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  win.webContents.on('console-message', (_e, l, m) => console.log('CONSOLE[' + l + '] ' + m.slice(0, 200)));
  const r = {};
  await js(`[...document.querySelectorAll('#tabs button')].find(b => b.textContent === 'Guide').click()`); await wait(2200);
  r.open = await js(`(() => { const imgs = [...document.querySelectorAll('#view img')]; return { figures: document.querySelectorAll('.figure').length, loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length, docLinks: document.querySelectorAll('.docs a').length, firstDoc: document.querySelector('.docs a').href }; })()`);
  // real input events: click the 2nd figure like a user would
  const pos = await js(`(() => { const b = document.querySelectorAll('.figure')[1].getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + 40) }; })()`);
  win.webContents.sendInputEvent({ type: 'mouseMove', x: pos.x, y: pos.y }); win.webContents.sendInputEvent({ type: 'mouseDown', x: pos.x, y: pos.y, button: 'left', clickCount: 1 }); win.webContents.sendInputEvent({ type: 'mouseUp', x: pos.x, y: pos.y, button: 'left', clickCount: 1 }); await wait(900);
  r.lightbox = await js(`(() => { const lb = document.querySelector('.lb'); return lb ? { title: lb.querySelector('h3').textContent, imgLoaded: lb.querySelector('img').complete && lb.querySelector('img').naturalWidth > 0, count: lb.querySelector('.count').textContent } : null; })()`);
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Right' }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Right' }); await wait(600);
  r.next = await js(`document.querySelector('.lb') && document.querySelector('.lb .count').textContent`);
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Escape' }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Escape' }); await wait(500);
  r.closed = await js(`!document.querySelector('.lb')`);
  // real mouse click on the "Skills" tab
  const sp = await js(`(() => { const b = [...document.querySelectorAll('#tabs button')].find(x => x.textContent === 'Skills').getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }; })()`);
  win.webContents.sendInputEvent({ type: 'mouseDown', x: sp.x, y: sp.y, button: 'left', clickCount: 1 }); win.webContents.sendInputEvent({ type: 'mouseUp', x: sp.x, y: sp.y, button: 'left', clickCount: 1 }); await wait(700);
  r.tabAfterRealClick = await js(`document.querySelector('#tabs button[aria-selected=true]').textContent`);
  console.log('GUIDE ' + JSON.stringify(r));
  app.exit(0);
}

async function profile() {
  const js = (c) => win.webContents.executeJavaScript(c);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = await js(`(async () => { const r = {}; const click = (n) => [...document.querySelectorAll('#tabs button')].find(b => b.textContent === n).click();
    for (const n of ['Skills', 'Projects', 'Live', 'Overview']) { const t = performance.now(); click(n); r[n + '_click_ms'] = Math.round(performance.now() - t); await new Promise(r2 => requestAnimationFrame(() => requestAnimationFrame(r2))); r[n + '_to_2frames_ms'] = Math.round(performance.now() - t); await new Promise(r3 => setTimeout(r3, 600)); }
    const t = performance.now(); await window.AgencyApp.refresh(); r.refresh_ms = Math.round(performance.now() - t);
    const t2 = performance.now(); await new Promise(r2 => requestAnimationFrame(() => requestAnimationFrame(r2))); r.after_refresh_2frames_ms = Math.round(performance.now() - t2);
    r.cards = document.querySelectorAll('.card').length; r.nodes = document.querySelectorAll('*').length; return r; })()`);
  console.log('PROFILE ' + JSON.stringify(out));
  app.exit(0);
}

async function perf() {
  const js = (c) => win.webContents.executeJavaScript(c);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const fps = (ms) => js(`new Promise((res) => { let n = 0, worst = 0, last = performance.now(); const t0 = last; const f = (t) => { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < ${ms}) requestAnimationFrame(f); else res({ fps: Math.round(n / ((t - t0) / 1000)), worstFrameMs: Math.round(worst) }); }; requestAnimationFrame(f); })`);
  const out = {};
  for (const name of ['Overview', 'Guide', 'Design', 'Agents', 'Skills', 'Projects', 'Live']) {
    await js(`[...document.querySelectorAll('#tabs button')].find(b => b.textContent === ${JSON.stringify(name)}).click()`); await wait(1800);
    out[name] = await fps(2500);
  }
  if (process.env.AGENCY_PERF === 'scroll') { await js(`[...document.querySelectorAll('#tabs button')].find(b => b.textContent === 'Guide').click()`); await wait(1500); out.GuideScroll = await js(`new Promise((res) => { let n = 0, worst = 0, last = performance.now(); const t0 = last; const f = (t) => { n++; worst = Math.max(worst, t - last); last = t; window.scrollTo(0, (t - t0) * 1.2); if (t - t0 < 3000) requestAnimationFrame(f); else res({ fps: Math.round(n / ((t - t0) / 1000)), worstFrameMs: Math.round(worst) }); }; requestAnimationFrame(f); })`); }
  console.log('PERF ' + JSON.stringify(out));
  app.exit(0);
}

async function shots() {
  const dir = path.resolve(process.env.AGENCY_SHOTS); fs.mkdirSync(dir, { recursive: true });
  const js = (c) => win.webContents.executeJavaScript(c);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const tab = async (name) => { await js(`[...document.querySelectorAll('#tabs button')].find(b => b.textContent === ${JSON.stringify(name)}).click()`); await wait(2600); };
  const snap = async (file) => { const img = await win.webContents.capturePage(); fs.writeFileSync(path.join(dir, file + '.png'), img.toPNG()); console.log('shot ' + file); };
  try {
  await snap('overview');
  await js(`(() => { const h = [...document.querySelectorAll('h2')].find(x => x.textContent === 'Team accountability'); if (h) window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 110); })()`); await wait(900); await snap('accountability'); await js('window.scrollTo(0, 0)'); await wait(300);
  await tab('Guide'); await js('window.scrollTo(0, 0)'); await snap('how');
  await tab('Agents'); await js(`(() => { const sel = document.querySelector('[aria-label="Division"]'); sel.value = 'sec'; sel.dispatchEvent(new Event('change')); })()`); await wait(900); await js(`[...document.querySelectorAll('.row')].find(r => r.textContent.includes('Web Pentester')).click()`); await wait(1500); await snap('agents');
  await tab('Skills'); await js(`(() => { const i = document.querySelector('[aria-label="Search skills"]'); i.value = 'convert'; i.dispatchEvent(new Event('input')); })()`); await wait(1500); await snap('skills');
  await tab('Design'); await snap('design');
  await tab('Projects'); await snap('projects');
  await tab('Live'); await snap('live');
  await tab('Install'); await snap('install');
  await tab('Providers'); await snap('providers');
  await tab('Runner');
  const step = async (n, code) => { const r = await js('(() => { try { return (' + code.replace(/;\s*$/, '') + '); } catch (e) { return "ERR " + e.message; } })()'); if (String(r).startsWith('ERR')) console.log('STEP ' + n + ' -> ' + r); return r; };
  await step('search', `(() => { const i = document.querySelector('[aria-label="Search skills to run"]'); if (!i) throw new Error('no search input'); i.value = 'convert-km-to-mi'; i.dispatchEvent(new Event('input')); return 'ok'; })()`); await wait(1200);
  await step('pick', `(() => { const r = document.querySelector('.row'); if (!r) throw new Error('no rows'); r.click(); return 'ok'; })()`); await wait(1200);
  await step('run', `(() => { const t = document.querySelector('[aria-label="Skill input"]'); if (!t) throw new Error('no textarea'); t.value = '42.195'; const b = [...document.querySelectorAll('main button')].find(x => x.textContent === 'Run'); if (!b) throw new Error('no run button'); b.click(); return 'ok'; })()`); await wait(3500); await snap('runner');
  } catch (e) { console.log('SHOTS ERROR ' + e.message); app.exit(1); return; }
  app.exit(0);
}

async function smoke() {
  const r = await win.webContents.executeJavaScript(`(async () => ({
    hasBridge: typeof window.agency === 'object' && typeof window.agency.install === 'function',
    nodeLeaked: typeof require !== 'undefined' || typeof process !== 'undefined',
    tabs: [...document.querySelectorAll('#tabs button')].map(b => b.textContent),
    agents: ((await window.agency.readData('org.json')) || {}).total_agents,
    skills: ((await window.agency.readData('skills-index.json')) || {}).total,
    tools: Object.keys(await window.agency.listTools()).length,
    keys: Object.keys(await window.agency.keysStatus()).length,
  }))()`);
  if (process.env.AGENCY_DEBUG) console.log('DEBUG ' + JSON.stringify(await win.webContents.executeJavaScript(`(async () => { const o = {extra: typeof window.AgencyExtra}; for (const k of ['listTools','divisions','keysStatus','settingsGet','env']) { try { await Promise.race([window.agency[k](), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))]); o[k] = 'ok'; } catch (e) { o[k] = String(e.message).slice(0, 160); } } return o; })()`)));
  console.log('SMOKE ' + JSON.stringify(r));
  app.exit(r.hasBridge && !r.nodeLeaked && r.agents > 0 && r.tabs.length >= 9 ? 0 : 1);
}

app.whenReady().then(() => {
  syncHome();
  session.defaultSession.webRequest.onHeadersReceived((d, cb) => cb({ responseHeaders: Object.assign({}, d.responseHeaders, { 'Content-Security-Policy': ["default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://raw.githubusercontent.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"] }) }));
  session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  if (process.platform === 'darwin') Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]));
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (child) child.kill(); if (process.platform !== 'darwin') app.quit(); });

// ---- IPC
ipcMain.handle('data:read', (_e, name) => {
  const rel = DATA_FILES[name];
  if (!rel) return null;
  for (const root of [HOME, SRC_ROOT]) {
    const f = path.join(root, rel);
    if (fs.existsSync(f)) { const t = fs.readFileSync(f, 'utf8'); return name.endsWith('.jsonl') ? t : JSON.parse(t); }
  }
  return null;
});
ipcMain.handle('tools:list', () => { const t = lib().TOOLS; const o = {}; for (const [k, v] of Object.entries(t)) o[k] = { label: v.label, user: v.user, project: v.project, status: v.status, maxAgents: v.maxAgents || null }; return o; });
ipcMain.handle('org:divisions', () => lib().loadOrg(HOME).divisions);
ipcMain.handle('agent:read', (_e, id) => (/^[a-z0-9-]+$/.test(id) ? lib().readAgentFile(HOME, id) : ''));
ipcMain.handle('dialog:folder', async () => { const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0]; });
ipcMain.handle('agents:presets', () => lib().presets(HOME));
ipcMain.handle('agents:install', (_e, o) => {
  const L = lib(), org = L.loadOrg(HOME);
  const teams = o.teams || [], divisions = o.divisions || [], agents = o.agents || [];
  if (!teams.length && !divisions.length && !agents.length) throw new Error('Choose a team preset or a division first');
  const sel = L.select(org, { divisions, agents, teams, root: HOME });
  if (!sel.length) throw new Error('No agents matched your selection');
  if (o.scope === 'project' && !o.dest) throw new Error('Choose a project folder first');
  const ids = sel.map((x) => x.id);
  if (o.uninstall) {
    const r = L.uninstall({ root: HOME, tool: o.tool, ids, dest: o.dest || undefined, scope: o.scope, dryRun: !!o.dryRun, guide: !!o.guide });
    return { removed: r.removed.length, kept: r.kept.length, sample: r.removed.slice(0, 8) };
  }
  const r = L.install({ root: HOME, tool: o.tool, ids, dest: o.dest || undefined, scope: o.scope, dryRun: !!o.dryRun });
  let guide = null;
  if (o.guide && o.scope === 'project' && !L.AGGREGATE_TOOLS.has(o.tool)) guide = L.writeGuide({ root: HOME, tool: o.tool, dest: o.dest, agents: sel, preset: teams.length === 1 ? L.presets(HOME)[teams[0]] : null, dryRun: !!o.dryRun });
  return { count: r.written.length, agents: sel.length, sample: r.written.slice(0, 8), guide };
});
ipcMain.handle('keys:status', () => { const o = loadKeys(); const r = {}; for (const [n, p] of Object.entries(PROVIDERS)) r[n] = { label: p.label, free: p.free, url: p.url, set: !!o[n] }; r._secure = safeStorage.isEncryptionAvailable(); return r; });
ipcMain.handle('keys:set', (_e, name, value) => {
  if (!PROVIDERS[name]) throw new Error('unknown provider');
  if (!safeStorage.isEncryptionAvailable()) throw new Error('No OS keychain available. Set the key as an environment variable instead; it will not be stored in plain text.');
  if (typeof value !== 'string' || value.trim().length < 8) throw new Error('That does not look like an API key');
  const o = loadKeys(); o[name] = safeStorage.encryptString(value.trim()).toString('base64'); saveKeys(o); return true;
});
ipcMain.handle('keys:delete', (_e, name) => { const o = loadKeys(); delete o[name]; saveKeys(o); return true; });
ipcMain.handle('settings:get', () => settings());
ipcMain.handle('settings:set', (_e, s) => { const clean = { strategy: ['best-first', 'free-first'].includes(s.strategy) ? s.strategy : 'best-first', order: (s.order || []).filter((x) => PROVIDERS[x] || x === 'ollama') }; fs.writeFileSync(userFile('settings.json'), JSON.stringify(clean)); return clean; });
ipcMain.handle('shell:external', (_e, url) => { if (/^https:\/\//.test(url)) return shell.openExternal(url); throw new Error('only https links'); });
ipcMain.handle('shell:reveal', () => shell.openPath(path.join(HOME, 'data')));
ipcMain.handle('env:info', () => new Promise((res) => execFile(PY, ['--version'], { env: baseEnv() }, (err, out, errOut) => res({ python: err ? null : String(out || errOut).trim(), platform: process.platform, home: HOME, packaged: app.isPackaged }))));

ipcMain.handle('run:start', (_e, o) => {
  if (child) throw new Error('A run is already in progress');
  const backend = ['auto', 'claude', 'mock'].includes(o.backend) ? o.backend : 'auto';
  const publish = ['none', 'folder', 'repo'].includes(o.publish) ? o.publish : 'none';
  const args = ['-m', 'orchestrator.run_daily', '--backend', backend, '--publish', publish, '--scouts', String(Math.max(1, Math.min(4, +o.scouts || 3))), '--max-cost', String(Math.max(0, Math.min(100, +o.maxCost || 15)))];
  if (o.force) args.push('--force');
  const penv = backend === 'mock' ? {} : providerEnv();
  const env = baseEnv(Object.assign({ LLM_BACKEND: backend }, penv));
  child = spawn(PY, args, { cwd: HOME, env, shell: false });
  const send = (b) => String(b).split(/\r?\n/).filter(Boolean).forEach((l) => win && !win.isDestroyed() && win.webContents.send('run:log', redact(l, penv)));
  child.stdout.on('data', send); child.stderr.on('data', send);
  child.on('error', (e) => { send('Could not start Python: ' + e.message); child = null; win.webContents.send('run:end', -1); });
  child.on('close', (code) => { child = null; win && !win.isDestroyed() && win.webContents.send('run:end', code); });
  return { pid: child.pid };
});
ipcMain.handle('run:stop', () => { if (child) child.kill(); return true; });

ipcMain.handle('skills:run', (_e, o) => new Promise((resolve, reject) => {
  if (!/^[a-z0-9][a-z0-9.-]*$/.test(o.id)) return reject(new Error('bad skill id'));
  const args = ['-m', 'skills', 'run', o.id];
  for (const [k, v] of Object.entries(o.args || {})) if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) args.push('--arg', k + '=' + String(v));
  args.push('-');
  const penv = o.id.startsWith('as-') ? providerEnv() : {};
  const p = execFile(PY, args, { cwd: HOME, env: baseEnv(penv), timeout: 120000, maxBuffer: 4 * 1024 * 1024 }, (err, out, errOut) => {
    if (err && !out) return reject(new Error(redact(errOut || err.message, penv)));
    resolve(redact(out, penv) + (errOut ? '\n' + redact(errOut, penv) : ''));
  });
  p.stdin.end(String(o.text || ''));
}));
