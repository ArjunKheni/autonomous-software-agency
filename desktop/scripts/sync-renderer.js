// Copies the shared dashboard UI into renderer/ so the desktop app and the website use the same code.
const fs = require('fs'), path = require('path');
const src = path.resolve(__dirname, '..', '..', 'dashboard'), dst = path.resolve(__dirname, '..', 'renderer');
fs.mkdirSync(dst, { recursive: true });
for (const f of ['app.js', 'style.css', 'boot.js']) fs.copyFileSync(path.join(src, f), path.join(dst, f));
console.log('synced dashboard UI into desktop/renderer');
