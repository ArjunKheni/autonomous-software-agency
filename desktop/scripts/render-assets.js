// Render SVG -> PNG with Electron (so no extra tooling is needed).  usage: electron scripts/render-assets.js in.svg out.png W H [waitMs]
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const [inp, out, W, H, wait] = process.argv.slice(process.argv.indexOf('--') + 1 > 0 && process.argv.includes('--') ? process.argv.indexOf('--') + 1 : 2);
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = +W, h = +H;
  const isHtml = inp.endsWith('.html');
  const html = isHtml ? path.resolve(inp) : path.join(path.dirname(path.resolve(inp)), '.render.html');
  if (!isHtml) fs.writeFileSync(html, `<!doctype html><meta charset=utf-8><body style="margin:0;background:transparent"><img src="${path.basename(inp)}" style="width:${w}px;height:${h}px;display:block">`);
  const win = new BrowserWindow({ width: w, height: h, show: false, useContentSize: true, frame: false, transparent: false, backgroundColor: '#0a0b18', webPreferences: { offscreen: false } });
  await win.loadFile(html);
  await new Promise((r) => setTimeout(r, +(wait || 2500)));
  const img = await win.webContents.capturePage({ x: 0, y: 0, width: w, height: h });
  const fin = img.getSize().width === w ? img : img.resize({ width: w, height: h, quality: 'best' });
  fs.writeFileSync(path.resolve(out), out.endsWith('.jpg') ? fin.toJPEG(90) : fin.toPNG());
  if (!isHtml) fs.unlinkSync(html);
  console.log('rendered', out, fin.getSize());
  app.quit();
});
