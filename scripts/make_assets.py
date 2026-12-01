#!/usr/bin/env python3
"""Generate the repository's animated SVG artwork (original, no third-party assets).

    python3 scripts/make_assets.py          # writes docs/assets/*.svg
PNGs (icon, social preview, screenshots) are rendered by desktop/scripts/render-assets.js
"""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "assets"
OUT.mkdir(parents=True, exist_ok=True)
sys_path = __import__('sys').path
sys_path.insert(0, str(ROOT))
from skills import catalog_security as _sec
N_RULES = len(_sec.R)
ORG = json.loads((ROOT / "data" / "org.json").read_text())
SK = json.loads((ROOT / "skills" / "index.json").read_text())["total"]
N_AGENTS, N_TEAMS, N_DIV = ORG["total_agents"], ORG["total_teams"], len(ORG["divisions"])
FONT = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
DEFS = """<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a0b18"/><stop offset="1" stop-color="#181046"/></linearGradient>
<radialGradient id="rg1"><stop offset="0" stop-color="#6d5dfc" stop-opacity=".6"/><stop offset="1" stop-color="#6d5dfc" stop-opacity="0"/></radialGradient>
<radialGradient id="rg2"><stop offset="0" stop-color="#22d3ee" stop-opacity=".4"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
<radialGradient id="rg3"><stop offset="0" stop-color="#ff5fa2" stop-opacity=".3"/><stop offset="1" stop-color="#ff5fa2" stop-opacity="0"/></radialGradient>
<linearGradient id="ac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa0ff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
<linearGradient id="ac2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c6cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="38"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>"""


def svg(w, h, body, label):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" role="img" aria-label="%s">\n%s\n%s\n</svg>\n'
            % (w, h, w, h, label, DEFS, body))


def graph(cx, top, spread=1.0, delay=0.0, flow=False):
    """Animated org-chart network: root -> 3 -> 6 -> 12 nodes."""
    root = (cx, top)
    l2 = [(cx - 120 * spread, top + 82), (cx, top + 82), (cx + 120 * spread, top + 82)]
    l3 = [(cx + dx * spread, top + 168) for dx in (-170, -102, -34, 34, 102, 170)]
    l4 = [(x + d * spread, top + 250) for x, _ in l3 for d in (-24, 24)]
    edges = [(root, p) for p in l2] + [(l2[i // 2], l3[i]) for i in range(6)] + [(l3[i // 2], l4[i]) for i in range(12)]
    out = []
    for i, (a, b) in enumerate(edges):
        out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="url(#ac)" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="3 7">%s</line>' % (a[0], a[1], b[0], b[1], '<animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.6s" repeatCount="indefinite"/>' if flow else ''))
    for lvl, (pts, r, col) in enumerate([([root], 13, "#ffffff"), (l2, 9, "#9aa0ff"), (l3, 7, "#67b7ff"), (l4, 4.2, "#22d3ee")]):
        for i, (x, y) in enumerate(pts):
            d = delay + lvl * 0.5 + i * 0.13
            out.append('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" opacity=".16"/>' % (x, y, r * 2.3, col))
            out.append('<circle cx="%.1f" cy="%.1f" r="%s" fill="%s"><animate attributeName="r" values="%s;%s;%s" dur="3.2s" begin="%.2fs" repeatCount="indefinite"/></circle>' % (x, y, r, col, r, r * 1.3, r, d))
    return "\n".join(out)


def logo_mark(x, y, s):
    """Rounded-square gradient icon with a 3-node network glyph, drawn at (x,y) size s."""
    k = s / 100.0
    return ('<g transform="translate(%.1f %.1f) scale(%.3f)"><rect width="100" height="100" rx="24" fill="url(#ac2)"/>'
            '<g stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".95"><line x1="50" y1="30" x2="28" y2="68"/><line x1="50" y1="30" x2="72" y2="68"/><line x1="28" y1="68" x2="72" y2="68"/></g>'
            '<g fill="#fff"><circle cx="50" cy="30" r="9"/><circle cx="28" cy="68" r="8"/><circle cx="72" cy="68" r="8"/></g></g>' % (x, y, k))


def chips(x, y, items):
    out, cx = [], x
    for i, (big, small) in enumerate(items):
        w = 26 + 12.4 * (len(big) + len(small) + 1)
        out.append('<g opacity="0"><animate attributeName="opacity" from="0" to="1" dur=".6s" begin="%.1fs" fill="freeze"/>'
                   '<rect x="%.1f" y="%.1f" width="%.1f" height="40" rx="20" fill="#ffffff" fill-opacity=".07" stroke="#ffffff" stroke-opacity=".18"/>'
                   '<text x="%.1f" y="%.1f" font-family="%s" font-size="20" fill="#fff"><tspan font-weight="800" fill="url(#ac)">%s</tspan> <tspan fill="#c4c8e6">%s</tspan></text></g>'
                   % (0.8 + i * 0.25, cx, y, w, cx + 18, y + 27, FONT, big, small))
        cx += w + 12
    return "\n".join(out)


def blobs(w, h):
    return ('<rect width="%d" height="%d" fill="url(#bg)"/>'
            '<circle cx="180" cy="90" r="330" fill="url(#rg1)"><animate attributeName="cx" values="180;300;180" dur="16s" repeatCount="indefinite"/></circle>'
            '<circle cx="%d" cy="%d" r="340" fill="url(#rg2)"><animate attributeName="cx" values="%d;%d;%d" dur="20s" repeatCount="indefinite"/></circle>'
            '<circle cx="%d" cy="20" r="260" fill="url(#rg3)"/>'
            % (w, h, w - 200, h - 40, w - 200, w - 330, w - 200, w // 2))


# ---------------------------------------------------------------- banner
W, H = 1280, 400
body = blobs(W, H) + logo_mark(64, 52, 84)
body += ('<text x="168" y="92" font-family="%s" font-size="19" font-weight="700" letter-spacing="3" fill="#9aa0ff">OPEN &#183; PUBLIC &#183; AUTONOMOUS</text>'
         '<text x="168" y="128" font-family="%s" font-size="19" fill="#c4c8e6">an AI agency you can watch work, live</text>' % (FONT, FONT))
body += ('<text x="64" y="218" font-family="%s" font-size="62" font-weight="800" fill="#ffffff">Autonomous <tspan fill="url(#ac)">Software</tspan></text>'
         '<text x="64" y="284" font-family="%s" font-size="62" font-weight="800" fill="#ffffff">Agency</text>' % (FONT, FONT))
body += ('<text x="64" y="330" font-family="%s" font-size="22" fill="#d6d9f2">Three strikes and you&#8217;re fired. Ships one secure project a day.</text>' % FONT)
body += chips(64, 350, [("{:,}".format(N_AGENTS), "agents"), ("{:,}".format(SK), "skills"), (str(N_RULES), "security rules"), ("3", "strikes")])
body += graph(1030, 54)
open(OUT / "banner.svg", "w").write(svg(W, H, body, "Autonomous Software Agency: %d AI agents, %s self-tested skills" % (N_AGENTS, "{:,}".format(SK))))

# ---------------------------------------------------------------- logo
open(OUT / "logo.svg", "w").write(svg(100, 100, logo_mark(0, 0, 100), "Autonomous Software Agency logo"))

# ---------------------------------------------------------------- social preview 1280x640
W, H = 1280, 640
body = blobs(W, H) + logo_mark(80, 70, 96)
body += ('<text x="196" y="112" font-family="%s" font-size="22" font-weight="700" letter-spacing="4" fill="#9aa0ff">OPEN SOURCE &#183; MIT</text>' % FONT)
body += ('<text x="80" y="290" font-family="%s" font-size="84" font-weight="800" fill="#fff">Autonomous</text>'
         '<text x="80" y="380" font-family="%s" font-size="84" font-weight="800" fill="url(#ac)">Software Agency</text>' % (FONT, FONT))
body += ('<text x="80" y="440" font-family="%s" font-size="30" fill="#d6d9f2">%d AI specialists. Bad ones get fired.</text>' % (FONT, N_AGENTS))
body += ('<text x="80" y="482" font-family="%s" font-size="30" fill="#d6d9f2">Ships a secure project every day, in public.</text>' % FONT)
body += chips(80, 520, [("{:,}".format(N_AGENTS), "agents"), ("{:,}".format(SK), "skills"), (str(N_RULES), "security rules"), ("3", "strikes"), ("0", "keys")])
body += ('<text x="80" y="610" font-family="%s" font-size="22" fill="#8c91b8">github.com/ArjunKheni/autonomous-software-agency</text>' % MONO)
body += graph(1000, 100, 1.15)
open(OUT / "social-preview.svg", "w").write(svg(W, H, body, "Autonomous Software Agency"))

# ---------------------------------------------------------------- pipeline
STAGES = ["discover", "rank", "decide", "plan", "design", "build", "api-check", "design-review", "test", "security", "marketing", "publish", "team-review"]
OWN = ["scouts", "ranking panel", "CEO", "task dispatch", "UI design", "engineering", "integration", "finish gate", "QA", "AppSec + self-hack", "content", "release", "hire / fire"]
W, H = 1280, 360
cx = [100 + i * 180 for i in range(7)]
pos = [(cx[i], 110) for i in range(7)] + [(cx[6 - i], 260) for i in range(6)]
body = '<rect width="%d" height="%d" rx="18" fill="url(#bg)"/>' % (W, H)
path = "M%d,110 H%d C%d,110 %d,260 %d,260 H%d" % (cx[0], cx[6], cx[6] + 100, cx[6] + 100, cx[6], cx[1])
body += '<path d="%s" fill="none" stroke="url(#ac)" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 8"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1.4s" repeatCount="indefinite"/></path>' % path
for i, (x, y) in enumerate(pos):
    body += ('<g><rect x="%d" y="%d" width="158" height="70" rx="14" fill="#14162b" stroke="#8a8dff" stroke-width="2" stroke-opacity=".25">'
             '<animate attributeName="stroke-opacity" dur="13s" begin="%ds" repeatCount="indefinite" keyTimes="0;0.02;0.08;0.11;1" values=".25;1;1;.25;.25"/></rect>'
             '<text x="%d" y="%d" font-family="%s" font-size="12" fill="#8c91b8" text-anchor="middle">%02d</text>'
             '<text x="%d" y="%d" font-family="%s" font-size="19" font-weight="700" fill="#fff" text-anchor="middle">%s</text>'
             '<text x="%d" y="%d" font-family="%s" font-size="13" fill="#9aa0ff" text-anchor="middle">%s</text></g>'
             % (x - 79, y - 35, i, x, y - 14, MONO, i + 1, x, y + 8, FONT, STAGES[i], x, y + 26, FONT, OWN[i]))
body += '<g><circle r="17" fill="#fff" opacity=".22"/><circle r="8" fill="#fff"/><animateMotion dur="13s" repeatCount="indefinite" path="%s"/></g>' % path
body += ('<text x="%d" y="38" font-family="%s" font-size="22" font-weight="800" fill="#fff" text-anchor="middle">One project a day, gated at every step</text>'
         '<text x="%d" y="328" font-family="%s" font-size="14" fill="#8c91b8" text-anchor="middle">tests must pass &#183; no high/critical findings &#183; secret scan clean &#8212; otherwise nothing ships. Then the team is reviewed: repeat offenders are fired and replaced.</text>' % (W // 2, FONT, W // 2, FONT))
open(OUT / "pipeline.svg", "w").write(svg(W, H, body, "Daily pipeline: discover, rank, decide, plan, design, build, api-check, design-review, test, security, marketing, publish"))

# ---------------------------------------------------------------- failover
W, H = 1280, 330
cards = [("Claude", "paid", "#8a8dff"), ("Gemini", "free tier", "#22d3ee"), ("Groq", "free tier", "#4be888"), ("Ollama", "local, unlimited", "#ffc857")]
body = '<rect width="%d" height="%d" rx="18" fill="url(#bg)"/>' % (W, H)
body += '<text x="%d" y="44" font-family="%s" font-size="22" font-weight="800" fill="#fff" text-anchor="middle">Out of quota mid-task? The same task continues on the next provider.</text>' % (W // 2, FONT)
xs = [60 + i * 300 for i in range(4)]
T = 12
drain = {0: (0.0, 0.30), 1: (0.34, 0.64), 2: (0.68, 0.96)}  # fraction of loop in which each card drains
for i, ((name, sub, col), x) in enumerate(zip(cards, xs)):
    body += '<rect x="%d" y="90" width="260" height="170" rx="16" fill="#14162b" stroke="%s" stroke-opacity=".4" stroke-width="2"/>' % (x, col)
    body += '<text x="%d" y="128" font-family="%s" font-size="24" font-weight="800" fill="#fff">%s</text><text x="%d" y="152" font-family="%s" font-size="14" fill="%s">%s</text>' % (x + 20, FONT, name, x + 20, FONT, col, sub)
    body += '<rect x="%d" y="176" width="220" height="12" rx="6" fill="#ffffff" fill-opacity=".08"/>' % (x + 20)
    if i in drain:
        a, b = drain[i]
        body += ('<rect x="%d" y="176" width="220" height="12" rx="6" fill="%s"><animate attributeName="width" dur="%ds" repeatCount="indefinite" keyTimes="0;%.2f;%.2f;0.985;1" values="220;220;0;0;220"/></rect>' % (x + 20, col, T, a, b))
        body += ('<text x="%d" y="226" font-family="%s" font-size="15" font-weight="700" fill="#ff7a7a" opacity="0"><animate attributeName="opacity" dur="%ds" repeatCount="indefinite" keyTimes="0;%.2f;%.2f;0.985;1" values="0;0;1;1;0"/>quota reached &#8594; switching</text>' % (x + 20, FONT, T, b - 0.001, b + 0.01))
    else:
        body += '<rect x="%d" y="176" width="220" height="12" rx="6" fill="%s"/>' % (x + 20, col)
        body += '<text x="%d" y="226" font-family="%s" font-size="15" fill="#c4c8e6">always available</text>' % (x + 20, FONT)
body += ('<g><rect x="%d" y="274" width="170" height="36" rx="18" fill="url(#ac2)"/><text x="%d" y="298" font-family="%s" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">task in progress</text>'
         '<animateTransform attributeName="transform" type="translate" dur="%ds" repeatCount="indefinite" keyTimes="0;0.30;0.34;0.64;0.68;0.96;1" values="0 0;0 0;300 0;300 0;600 0;600 0;0 0" calcMode="spline" keySplines="0 0 1 1;.5 0 .2 1;0 0 1 1;.5 0 .2 1;0 0 1 1;.5 0 .2 1"/></g>'
         % (xs[0] + 45, xs[0] + 130, FONT, T))
open(OUT / "failover.svg", "w").write(svg(W, H, body, "AI provider failover: when one provider runs out of quota the task continues on the next"))
print("wrote", sorted(p.name for p in OUT.glob("*.svg")))

# ---------------------------------------------------------------- hero graph (transparent, used inside the UI)
open(OUT / "hero-graph.svg", "w").write(svg(480, 340, graph(250, 34, 0.86, 0.2), "").replace('<defs>', '<defs>', 1))
