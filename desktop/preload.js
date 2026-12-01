'use strict';
// The ONLY bridge between the sandboxed page and the main process. Invoke-only; no Node access in the page.
const { contextBridge, ipcRenderer } = require('electron');
const inv = (ch) => (...a) => ipcRenderer.invoke(ch, ...a);
contextBridge.exposeInMainWorld('agency', {
  readData: inv('data:read'),
  listTools: inv('tools:list'),
  divisions: inv('org:divisions'),
  readAgent: inv('agent:read'),
  pickFolder: inv('dialog:folder'),
  install: inv('agents:install'),
  presets: inv('agents:presets'),
  keysStatus: inv('keys:status'),
  keySet: inv('keys:set'),
  keyDelete: inv('keys:delete'),
  settingsGet: inv('settings:get'),
  settingsSet: inv('settings:set'),
  runStart: inv('run:start'),
  runStop: inv('run:stop'),
  skillsRun: inv('skills:run'),
  openExternal: inv('shell:external'),
  revealData: inv('shell:reveal'),
  env: inv('env:info'),
  onLog: (cb) => { const h = (_e, line) => cb(line); ipcRenderer.on('run:log', h); return () => ipcRenderer.removeListener('run:log', h); },
  onRunEnd: (cb) => { const h = (_e, code) => cb(code); ipcRenderer.on('run:end', h); return () => ipcRenderer.removeListener('run:end', h); },
});
