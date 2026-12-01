#!/usr/bin/env python3
"""Streak Orchard artwork (original). Generates banner.svg (animated), feature-graphic.svg (Play Store 1024x500) and icon.svg.
PNG renders: node ../../../desktop/... render-assets (see README). Colours and tree shapes match the app's Compose code."""
from pathlib import Path

OUT = Path(__file__).resolve().parent
FONT = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
CANOPY = ["#58CC02", "#1CB0F6", "#FFB020", "#CE82FF"]
SHADE = ["#3F9A00", "#1480B8", "#D48A00", "#9B59D0"]
FRUIT = ["#FF4B4B", "#FF9600", "#8E3BC9", "#FFE15D"]
TRUNK = "#7A4B2A"


def tree(stage, sp):
    """A tree with its base at (0,0), growing upward (negative y). Mirrors OrchardCanvas.kt."""
    c, s, f = CANOPY[sp], SHADE[sp], FRUIT[sp]
    o = ['<ellipse cx="0" cy="2" rx="30" ry="4.5" fill="#000" opacity=".12"/>']
    if stage == 0:
        o += ['<path d="M-14,0 A14,9 0 0 1 14,0 Z" fill="#8B5E3C"/>', '<circle cx="0" cy="-13" r="3.5" fill="%s"/>' % c]
    elif stage == 1:
        o += ['<line x1="0" y1="0" x2="0" y2="-30" stroke="%s" stroke-width="4.5" stroke-linecap="round"/>' % s,
              '<ellipse cx="-10" cy="-30" rx="10" ry="5.5" fill="%s" transform="rotate(-30 0 -30)"/>' % c,
              '<ellipse cx="10" cy="-30" rx="10" ry="5.5" fill="%s" transform="rotate(30 0 -30)"/>' % c]
    elif stage == 2:
        o += ['<rect x="-3" y="-36" width="6" height="36" rx="3" fill="%s"/>' % TRUNK,
              '<circle cx="1.5" cy="-46" r="20" fill="%s"/>' % s, '<circle cx="0" cy="-48" r="19" fill="%s"/>' % c]
    else:
        o += ['<rect x="-5" y="-44" width="10" height="44" rx="5" fill="%s"/>' % TRUNK,
              '<circle cx="-17" cy="-52" r="26" fill="%s"/>' % s, '<circle cx="17" cy="-52" r="26" fill="%s"/>' % s,
              '<circle cx="0" cy="-60" r="30" fill="%s"/>' % c, '<circle cx="-9" cy="-68" r="11" fill="#fff" opacity=".2"/>']
        if stage == 4:
            for dx, dy in [(-16, -56), (12, -66), (20, -46), (-4, -44), (-22, -43)]:
                o += ['<circle cx="%d" cy="%d" r="4.5" fill="%s"/>' % (dx, dy, f), '<circle cx="%d" cy="%d" r="1.6" fill="#fff" opacity=".45"/>' % (dx - 1.2, dy - 1.4)]
    return "".join(o)


def defs():
    return """<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9D6"/><stop offset="1" stop-color="#FFFAF5"/></linearGradient>
<radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFD27D" stop-opacity=".85"/><stop offset="1" stop-color="#FFD27D" stop-opacity="0"/></radialGradient>
<linearGradient id="hillf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6EE9C"/><stop offset="1" stop-color="#B2E57F"/></linearGradient>
<linearGradient id="hilln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8BE05E"/><stop offset="1" stop-color="#6CCF3F"/></linearGradient>
<linearGradient id="ico" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E8B1E"/><stop offset="1" stop-color="#1F6B14"/></linearGradient>
</defs>"""


def hill(w, h, base, amp, phase, fill):
    import math
    pts = ["M0,%d" % h, "L0,%.1f" % base]
    for i in range(0, 41):
        x = w * i / 40
        pts.append("L%.1f,%.1f" % (x, base - amp * math.sin(phase * math.pi * i / 40 + phase)))
    pts += ["L%d,%d" % (w, h), "Z"]
    return '<path d="%s" fill="%s"/>' % (" ".join(pts), fill)


def icon_mark(x, y, s, rx=22):
    """The adaptive-icon artwork (matches res/drawable/ic_launcher_foreground.xml) on its green tile."""
    k = s / 108.0
    return ('<g transform="translate(%.1f %.1f) scale(%.4f)"><rect width="108" height="108" rx="%s" fill="url(#ico)"/>'
            '<path fill="#8A5A34" d="M50.5,60 L57.5,60 L58.5,80 L49.5,80 Z"/>'
            '<circle cx="38" cy="52" r="13" fill="#3F9A00"/><circle cx="70" cy="52" r="13" fill="#3F9A00"/><circle cx="54" cy="42" r="18" fill="#58CC02"/>'
            '<circle cx="47" cy="36" r="6" fill="#99F04A" opacity=".7"/>'
            '<circle cx="60" cy="46" r="3" fill="#FF4B4B"/><circle cx="46" cy="52" r="3" fill="#FF4B4B"/><circle cx="68" cy="54" r="3" fill="#FF4B4B"/></g>') % (x, y, k, rx)


def scene(W, H, compact=False):
    base = H * 0.80
    parts = ['<rect width="%d" height="%d" fill="url(#sky)"/>' % (W, H),
             '<circle cx="%d" cy="%d" r="%d" fill="url(#sun)"/>' % (W * 0.86, H * 0.2, H * 0.55),
             '<circle cx="%d" cy="%d" r="%d" fill="#FFC857"/>' % (W * 0.86, H * 0.2, H * 0.085),
             hill(W, H, H * 0.60, H * 0.07, 0.9, "url(#hillf)"), hill(W, H, H * 0.76, H * 0.06, 1.7, "url(#hilln)")]
    # five trees grow in turn: seed, sprout, sapling, tree, fruit tree (loop 14s)
    n = 5
    x0, x1 = (W * 0.56, W * 0.95) if not compact else (W * 0.52, W * 0.96)
    for i in range(n):
        x = x0 + (x1 - x0) * i / (n - 1)
        y = base + (0 if i % 2 == 0 else -H * 0.035)
        k = (H / 400.0) * (1.05 if i >= 3 else 0.95)
        begin = 0.6 + i * 0.7
        parts.append('<g transform="translate(%.1f %.1f) scale(%.3f)"><g><animateTransform attributeName="transform" type="scale" dur="14s" begin="%.1fs" repeatCount="indefinite" '
                     'values="0;1.14;1;1;0;0" keyTimes="0;0.08;0.13;0.88;0.95;1" calcMode="spline" keySplines=".2 .8 .2 1;.4 0 .2 1;0 0 1 1;.4 0 1 1;0 0 1 1"/>'
                     '<g><animateTransform attributeName="transform" type="rotate" values="-1.4 0 0;1.4 0 0;-1.4 0 0" dur="%.1fs" repeatCount="indefinite"/>%s</g></g></g>' % (x, y, k, begin, 3.2 + i * 0.4, tree(i, i % 4)))
    return "".join(parts)


def chips(x, y, items, size):
    out, cx = [], x
    for t in items:
        w = 34 + len(t) * size * 0.56
        out.append('<g><rect x="%.0f" y="%.0f" width="%.0f" height="%.0f" rx="%.0f" fill="#fff" stroke="#E5D9CC"/><circle cx="%.0f" cy="%.0f" r="%.0f" fill="#58CC02"/>'
                   '<text x="%.0f" y="%.0f" font-family="%s" font-size="%d" font-weight="700" fill="#2D2A32">%s</text></g>'
                   % (cx, y, w, size * 2.1, size * 1.05, cx + size * 0.95, y + size * 1.05, size * 0.32, cx + size * 1.6, y + size * 1.42, FONT, size, t))
        cx += w + size * 0.6
    return "".join(out)


def banner(W, H, name, compact=False):
    s = H / 400.0
    left = 56 * s if not compact else 48 * s
    body = defs() + scene(W, H, compact)
    body += icon_mark(left, 52 * s, 72 * s, 20)
    body += '<text x="%.0f" y="%.0f" font-family="%s" font-size="%.0f" font-weight="800" fill="#2D2A32" letter-spacing="-1.5">Streak Orchard</text>' % (left, 196 * s, FONT, 62 * s)
    body += '<text x="%.0f" y="%.0f" font-family="%s" font-size="%.0f" font-weight="500" fill="#5C5663">Keep a habit. Grow an orchard.</text>' % (left, 238 * s, FONT, 26 * s)
    body += '<text x="%.0f" y="%.0f" font-family="%s" font-size="%.0f" font-weight="500" fill="#5C5663">Everything stays on your phone.</text>' % (left, 272 * s, FONT, 26 * s)
    body += chips(left, 306 * s, ["0 permissions", "100% offline", "no account"], 15 * s)
    (OUT / name).write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" role="img" aria-label="Streak Orchard: keep a habit, grow an orchard">%s</svg>\n' % (W, H, W, H, body), encoding="utf-8")


banner(1280, 400, "banner.svg")
banner(1024, 500, "feature-graphic.svg", compact=True)
(OUT / "icon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Streak Orchard icon">%s%s</svg>\n' % (defs(), icon_mark(0, 0, 512, 0)), encoding="utf-8")
print("wrote banner.svg, feature-graphic.svg, icon.svg")
