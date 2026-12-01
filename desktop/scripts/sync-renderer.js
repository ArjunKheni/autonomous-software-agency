// Copies the shared UI into renderer/ so the desktop app and the website use the same code.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..'), src = path.join(root, 'dashboard'), dst = path.resolve(__dirname, '..', 'renderer');
fs.mkdirSync(path.join(dst, 'assets'), { recursive: true });
for (const f of ['app.js', 'style.css', 'boot.js']) fs.copyFileSync(path.join(src, f), path.join(dst, f));
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8')
  .replace('<script src="tabs-extra.js"></script>', '<script src="desktop.js"></script>')
  .replace('Everything shown is public and redacted. No credentials are ever stored in this repository. Updates every 30 seconds.', 'API keys live only in your system keychain. Nothing here is uploaded.');
fs.writeFileSync(path.join(dst, 'index.html'), html);
const assets = path.join(root, 'docs', 'assets');
if (fs.existsSync(assets)) for (const f of fs.readdirSync(assets)) if (f.endsWith('.svg')) fs.copyFileSync(path.join(assets, f), path.join(dst, 'assets', f));
console.log('synced UI + assets into desktop/renderer');
