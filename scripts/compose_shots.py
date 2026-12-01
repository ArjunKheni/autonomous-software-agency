#!/usr/bin/env python3
"""Place real app captures inside a clean window frame on a soft wallpaper.
   python3 scripts/compose_shots.py /tmp/shots   (raw captures from: AGENCY_SHOTS=/tmp/shots, see desktop/main.js)"""
import subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
raw = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/shots").resolve()
out = ROOT / "docs" / "assets" / "screens"; out.mkdir(parents=True, exist_ok=True)
tmp = Path("/tmp/compose"); tmp.mkdir(exist_ok=True)
CSS = """*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1200px;overflow:hidden}
body{background:
 radial-gradient(900px 600px at 12% 8%,rgba(124,108,255,.65),transparent 60%),
 radial-gradient(800px 640px at 92% 18%,rgba(34,211,238,.45),transparent 62%),
 radial-gradient(900px 700px at 70% 105%,rgba(255,95,168,.42),transparent 60%),
 radial-gradient(700px 500px at 5% 95%,rgba(76,92,255,.4),transparent 60%),#090a18;display:grid;place-items:center}
.win{position:relative;width:1600px;border-radius:18px;overflow:hidden;background:#06070d;
 box-shadow:0 70px 140px rgba(2,3,20,.65),0 28px 60px rgba(2,3,20,.5),0 0 0 1px rgba(255,255,255,.16),inset 0 1px 0 rgba(255,255,255,.25)}
.win img{display:block;width:100%;height:auto}.lights{position:absolute;left:22px;top:25px;display:flex;gap:9px}
.lights i{width:13px;height:13px;border-radius:50%;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.25)}
.lights i:nth-child(1){background:#ff5f57}.lights i:nth-child(2){background:#febc2e}.lights i:nth-child(3){background:#28c840}
.glare{position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.07),transparent 35%)}"""
names = [p.stem for p in sorted(raw.glob("*.png"))]
jobs = []
for n in names:
    html = tmp / (n + ".html")
    html.write_text('<!doctype html><meta charset="utf-8"><style>%s</style><div class="win"><img src="file://%s"><div class="lights"><i></i><i></i><i></i></div><div class="glare"></div></div>' % (CSS, raw / (n + ".png")))
    jobs.append((html, out / (n + ".jpg")))
r = ROOT / "desktop"
for html, dst in jobs:
    res = subprocess.run([str(r / "node_modules/.bin/electron"), "scripts/render-assets.js", "--", str(html), str(dst), "1920", "1200", "1800"], cwd=str(r), capture_output=True, text=True)
    print("ok" if dst.exists() else "FAILED", dst.name)
