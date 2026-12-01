#!/usr/bin/env python3
"""Animated explainer diagrams (SVG). Run after make_assets.py:  python3 scripts/make_diagrams.py"""
import collections
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_assets import DEFS, FONT, MONO, OUT, ROOT, N_AGENTS, SK, svg  # noqa: E402  (also regenerates the base art)

ORG = json.loads((ROOT / "data" / "org.json").read_text())
LV = collections.Counter(a["level"] for a in ORG["agents"])
IDX = json.loads((ROOT / "skills" / "index.json").read_text())
CAT = IDX["categories"]
APIS = json.loads((ROOT / "data" / "public-apis.json").read_text())["apis"]
FORM = json.loads((ROOT / "design" / "formulas.json").read_text())["formulas"]
C = dict(card="#14162b", line="#2a2f45", ac="#8a8dff", cy="#22d3ee", ok="#4be888", warn="#ffc857", bad="#ff7a7a", mut="#8c91b8", tx="#ffffff", tx2="#c4c8e6")


def bg(w, h):
    return '<rect width="%d" height="%d" rx="18" fill="url(#bg)"/>' % (w, h)


def T(x, y, s, size=16, weight=500, fill="#fff", anchor="middle", font=FONT, extra=""):
    s = str(s).replace("&", "&amp;").replace("<", "&lt;")
    return '<text x="%s" y="%s" font-family="%s" font-size="%s" font-weight="%s" fill="%s" text-anchor="%s" %s>%s</text>' % (x, y, font, size, weight, fill, anchor, extra, s)


def R(x, y, w, h, stroke=None, fill=None, r=14, sw=2, op=".5"):
    return '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-opacity="%s"/>' % (x, y, w, h, r, fill or C["card"], stroke or C["line"], sw, op)


def reveal(inner, begin, dur=".5s"):
    return '<g opacity="0">%s<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;%s;%s;0.96;1" dur="%s" begin="0s" repeatCount="indefinite"/></g>' % (inner, "{:.3f}".format(begin[0]), "{:.3f}".format(begin[1]), begin[2])


def appear(inner, t0, t1, loop):
    """Visible from t0..t1 (fractions of the loop), then fades at end of loop."""
    return '<g opacity="0">%s<animate attributeName="opacity" dur="%ds" repeatCount="indefinite" keyTimes="0;%.3f;%.3f;%.3f;%.3f;1" values="0;0;1;1;0;0"/></g>' % (inner, loop, max(t0 - 0.001, 0), t0 + 0.02, t1, min(t1 + 0.02, 0.999))


def dpath(d, color="url(#ac)", op=".5", w=2):
    return '<path d="%s" fill="none" stroke="%s" stroke-opacity="%s" stroke-width="%s" stroke-dasharray="4 8"><animate attributeName="stroke-dashoffset" from="0" to="-24" dur="1.4s" repeatCount="indefinite"/></path>' % (d, color, op, w)


def packet(d, dur, begin=0, color="#fff", r=7, keypoints=None, keytimes=None, fade=True, label=""):
    kp = ' keyPoints="%s" keyTimes="%s" calcMode="linear"' % (keypoints, keytimes) if keypoints else ""
    return ('<g><circle r="%s" fill="%s" opacity=".25"/><circle r="%s" fill="%s"/>'
            '<animateMotion dur="%ds" begin="%ss" repeatCount="indefinite" path="%s"%s/></g>' % (r * 2.2, color, r, color, dur, begin, d, kp))


def write(name, w, h, body, label):
    (OUT / name).write_text(svg(w, h, bg(w, h) + body, label), encoding="utf-8")


# ============================================================ 1. architecture
W, H = 1280, 600
b = T(W / 2, 38, "How the whole system fits together", 24, 800)
rows = [
    (70, "INPUTS", [("Public data", "Hacker News · GitHub · public-apis", C["cy"]), ("Your AI keys", "OS keychain · GitHub Secrets · env", C["warn"]), ("Your idea of the day", "or let the scouts choose", C["ac"])]),
    (190, "ORCHESTRATOR", [("AI provider router", "Claude · Gemini · Groq · Ollama … auto-failover", C["ac"]), ("12-stage pipeline", "discover → … → publish, one project/day", C["cy"]), ("Redacting ledger", "state · tasks · events · providers", C["ok"])]),
    (310, "WORKFORCE", [("%d agents" % N_AGENTS, "CEO → C-suite → VPs → leads → specialists", C["ac"]), ("{:,} skills".format(SK), "every one ships with a self-test", C["cy"]), ("14 design formulas + 2,425 APIs", "principles and no-key integrations", C["ok"])]),
    (430, "GATES", [("Secret scan", "nothing key-shaped leaves", C["bad"]), ("Tests + design review", "must pass for the right reasons", C["warn"]), ("SAST + local attack probes", "no high / critical findings", C["bad"])]),
]
for y, label, boxes in rows:
    b += T(40, y + 44, label, 13, 700, C["mut"], "start", MONO)
    for i, (t, s, col) in enumerate(boxes):
        x = 190 + i * 345
        b += R(x, y, 320, 84, col) + T(x + 160, y + 36, t, 20, 800) + T(x + 160, y + 60, s, 13, 500, C["tx2"])
for x in (350, 695, 1040):
    for y in (154, 274, 394):
        b += dpath("M%d,%d V%d" % (x, y, y + 36))
    b += packet("M%d,154 V470" % x, 6, begin=(x - 350) / 345 * 1.2, r=6, color=C["cy"])
b += R(190, 530, 975, 52, C["ok"]) + T(W / 2 + 12, 563, "OUTPUTS:  public GitHub repo  ·  live dashboard  ·  desktop app  ·  store release (human approved)", 17, 700)
b += dpath("M%d,514 V528" % (W // 2), C["ok"])
write("architecture.svg", W, H, b, "System architecture: inputs, orchestrator, workforce, gates, outputs")

# ============================================================ 2. agent delegation
W, H = 1280, 560
b = T(W / 2, 36, "How a task flows through %d agents" % N_AGENTS, 24, 800)
mx = lambda xs: [int(210 + (x - 150) * 0.66) for x in xs]
lv = [("CEO", LV[0], 80, mx([640])), ("C-suite", LV[1], 170, mx([330, 485, 640, 795, 950])), ("VPs", LV[2], 270, mx([250, 400, 550, 700, 850, 1000])),
      ("Team leads", LV[3], 370, mx([200, 330, 460, 590, 720, 850, 980, 1060])), ("Specialists", LV[4], 470, mx([170, 270, 370, 470, 570, 670, 770, 870, 970, 1070]))]
for name, n, y, xs in lv:
    b += T(40, y + 5, name, 15, 700, C["mut"], "start") + T(40, y + 24, "{:,} agents".format(n), 13, 500, C["ac"], "start", MONO)
    for p_, x in enumerate(xs):
        b += '<circle cx="%d" cy="%d" r="%d" fill="%s"/>' % (x, y, 14 if name == "CEO" else 10 if name != "Specialists" else 7, C["ac"] if name != "Specialists" else C["cy"])
    if name != "CEO":
        prev = lv[[l[0] for l in lv].index(name) - 1]
        for x in xs:
            px = min(prev[3], key=lambda q: abs(q - x))
            b += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-opacity=".3" stroke-width="1.4"/>' % (px, prev[2] + 12, x, y - 10, C["ac"])
down = "M%d,80 L%d,170 L%d,270 L%d,370 L%d,470" % tuple(mx([640, 485, 400, 330, 270]))
up = "M%d,470 L%d,370 L%d,270 L%d,170 L%d,80" % tuple(mx([270, 330, 400, 485, 640]))
b += packet(down, 12, 0, "#ffffff", 9, "0;1;1", "0;0.45;1")
b += packet(up, 12, 0, C["ok"], 9, "0;0;1;1", "0;0.55;0.95;1")
notes = [(80, 0.03, "CEO picks the project, says go"), (170, 0.12, "C-suite sets division goals"), (270, 0.2, "VPs staff it, own quality"),
         (370, 0.28, "Leads split into subtasks"), (470, 0.36, "Specialists do the work")]
for y, t, s in notes:
    b += appear(T(940, y + 5, s, 14, 600, C["tx2"], "start"), t, 0.5, 12)
b += appear(T(640, 530, "RESULTS climb back up as hand-off blocks:  DONE · ARTIFACTS · RISKS · NEXT OWNER", 16, 700, C["ok"]), 0.55, 0.95, 12)
write("agent-delegation.svg", W, H, b, "Task delegation down the agent hierarchy and hand-offs back up")

# ============================================================ 3. agent anatomy
W, H = 1280, 640
b = T(W / 2, 36, "What is inside every agent file", 24, 800)
b += R(40, 64, 600, 548, C["ac"], "#0e1024") + T(70, 92, "agency/.claude/agents/sec-web-pentester.md", 13, 500, C["mut"], "start", MONO)
lines = [("---", "", C["mut"]), ("name: sec-web-pentester", "unique id other agents call it by", C["tx"]), ("description: \"Web Pentester (Security / ...)\"", "what it is and when to use it", C["tx"]),
         ("tools: Read, Write, Grep, Glob", "least privilege: never a shell", C["warn"]), ("model: sonnet", "opus > sonnet > haiku by seniority and task", C["tx"]), ("---", "", C["mut"]),
         ("## Identity and personality", "one of 12 communication styles", C["ac"]), ("## Core mission", "its single responsibility", C["ac"]), ("## Chain of command", "who it reports to, who it leads", C["ac"]),
         ("## Workflow  (5 steps)", "by function: research, eng, QA, security...", C["ac"]), ("## Deliverables", "what it must hand over", C["ac"]), ("## Success metrics", "how it is judged", C["ac"]),
         ("## Non-negotiable safety rules", "no secrets, untrusted data, sandboxed scope", C["bad"]), ("## Hand-off format", "DONE / ARTIFACTS / RISKS / NEXT OWNER", C["ok"])]
LOOP = 14
for i, (code, note, col) in enumerate(lines):
    y = 126 + i * 34
    t0 = 0.03 + i * 0.055
    b += appear(T(64, y, code, 17, 600, col, "start", MONO), t0, 0.94, LOOP)
    if note:
        b += appear(T(1240, y, note, 15, 500, C["tx2"], "end") + '<line x1="640" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-opacity=".3" stroke-dasharray="3 5"/>' % (y - 5, 1240 - 6.4 * len(note) - 12, y - 5, C["ac"]), t0, 0.94, LOOP)
write("agent-anatomy.svg", W, H, b, "Anatomy of an agent definition file")

# ============================================================ 4. skill lifecycle
W, H = 1280, 470
b = T(W / 2, 36, "How a skill works: find it, run it, trust it", 24, 800)
steps = [("1  Search", "python3 -m skills search convert km miles", C["cy"]), ("2  Pick", "convert-km-to-mi", C["ac"]), ("3  Run", "run convert-km-to-mi 42.195", C["ok"]), ("4  Prove", "selftest: all skills pass in CI", C["warn"])]
for i, (t, s, col) in enumerate(steps):
    x = 40 + i * 310
    b += R(x, 80, 280, 150, col) + T(x + 140, 118, t, 22, 800, col) + T(x + 140, 160, s, 12, 500, C["tx2"], "middle", MONO)
    if i < 3:
        b += dpath("M%d,155 H%d" % (x + 280, x + 310))
b += appear(T(180, 200, "5 matches found", 15, 700, C["cy"]), 0.05, 0.9, 12) + appear(T(490, 200, "units-length · 1 test", 15, 700, C["ac"]), 0.22, 0.9, 12)
b += appear(T(800, 200, "42.195 km = 26.218757 mi", 15, 700, C["ok"]), 0.4, 0.9, 12) + appear(T(1110, 200, "{:,} / {:,} passed".format(SK, SK), 15, 700, C["warn"]), 0.6, 0.9, 12)
b += packet("M40,155 H1240", 12, 0, "#fff", 8, "0;1;1", "0;0.6;1")
b += R(40, 270, 1200, 150, C["bad"], "#1a0f1c") + T(W / 2, 308, "THE RULE THAT KEEPS {:,} SKILLS HONEST".format(SK), 16, 800, C["bad"])
b += T(W / 2, 342, "A skill cannot be registered without at least one self-test (core.skill asserts it).", 17, 600)
b += T(W / 2, 372, "CI runs every test on every push. A wrong regex or a wrong conversion fails the build, which is how 2 bugs were caught while writing this library.", 14, 500, C["tx2"])
b += T(W / 2, 400, "Deterministic skills never call an AI. Agent skills (as-<role>) use your connected providers.", 14, 500, C["tx2"])
write("skill-lifecycle.svg", W, H, b, "Skill lifecycle: search, pick, run, prove")

# ============================================================ 5. skills library
grp = collections.OrderedDict([("Agent roles (as-*)", sum(v for k, v in CAT.items() if k.startswith("agent-"))), ("Unit conversions", sum(v for k, v in CAT.items() if k.startswith("units-"))),
                               ("Reference lookups", CAT.get("reference", 0)), ("Security skills (132 SAST rules)", CAT.get("security", 0)), ("Templates", CAT.get("templates", 0)), ("Public APIs", CAT.get("public-apis", 0)),
                               ("Text, encoding, data", sum(CAT.get(k, 0) for k in ("text", "encoding", "extract", "data", "generate"))), ("Dates and time zones", CAT.get("datetime", 0) + CAT.get("timezone", 0)),
                               ("Calculators", CAT.get("calc", 0)), ("Colour tools", CAT.get("color", 0)), ("Validators", CAT.get("validate", 0)), ("Hashes", CAT.get("hash", 0)), ("Number bases", CAT.get("number-base", 0))])
W, H = 1280, 120 + len(grp) * 34
b = T(W / 2, 36, "{:,} skills by family (each one self-tested)".format(SK), 24, 800)
mx = max(grp.values())
cols = [C["ac"], C["cy"], C["ok"], C["bad"], C["warn"]]
for i, (name, n) in enumerate(grp.items()):
    y = 70 + i * 34
    wbar = max(6, 700 * n / mx)
    b += T(60, y + 18, name, 16, 600, C["tx2"], "start")
    b += '<rect x="330" y="%d" width="%.0f" height="20" rx="10" fill="%s"><animate attributeName="width" from="0" to="%.0f" dur="1.2s" begin="%.2fs" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .8 .2 1"/></rect>' % (y + 2, wbar, cols[i % 5], wbar, i * 0.12)
    b += appear(T(340 + wbar, y + 18, "{:,}".format(n), 15, 800, "#fff", "start"), 0.02 + i * 0.01, 0.97, 10)
write("skills-library.svg", W, H, b, "Skill library breakdown by family")

# ============================================================ 6. security flow
W, H = 1280, 520
b = T(W / 2, 36, "How your keys stay private", 24, 800)
nodes = [(60, "Your keys", "keychain · Secrets · env", C["warn"]), (300, "AI call", "no shell tool · minimal env", C["ac"]), (540, "Model output", "files + text", C["cy"]),
         (780, "redact()", "strips keys + env values", C["ok"]), (1020, "secret-guard", "scans before publish", C["bad"])]
for x, t, s, col in nodes:
    b += R(x, 90, 200, 96, col) + T(x + 100, 128, t, 20, 800) + T(x + 100, 156, s, 12, 500, C["tx2"])
for x in (260, 500, 740, 980):
    b += dpath("M%d,138 H%d" % (x, x + 40))
b += packet("M160,138 H1120", 11, 0, C["ok"], 8, "0;1;1", "0;0.8;1")
b += R(1020, 250, 200, 80, C["ok"]) + T(1120, 286, "Public repo", 19, 800) + T(1120, 312, "dashboard · projects/", 12, 500, C["tx2"])
b += dpath("M1120,186 V248", C["ok"])
b += R(60, 250, 560, 110, C["bad"], "#1a0f1c") + T(340, 284, "Generated code (untrusted) tries to read a key", 17, 800, C["bad"]) + T(340, 312, "tests + local probes run with a SCRUBBED environment", 14, 500, C["tx2"]) + T(340, 336, "no keys · temp HOME · localhost only", 14, 500, C["tx2"])
b += '<circle r="8" fill="%s"><animateMotion dur="11s" repeatCount="indefinite" path="M340,360 V200 H300" keyPoints="0;0.6;0.6;0.3;0.3" keyTimes="0;0.35;0.6;0.8;1" calcMode="linear"/></circle>' % C["bad"]
b += appear(T(430, 392, "blocked: nothing to read", 16, 800, C["bad"], "start"), 0.38, 0.8, 11)
b += appear(T(1120, 360, "secret-shaped text found = publish blocked", 14, 700, C["bad"]), 0.7, 0.96, 11)
for i, (t, col) in enumerate([("Keys never in files", C["ok"]), ("Agents have no Bash", C["ok"]), ("Public data is redacted", C["ok"]), ("Two-job CI: secrets XOR write access", C["ok"])]):
    b += R(60 + i * 300, 430, 280, 54, col) + T(200 + i * 300, 463, t, 15, 700)
write("security-flow.svg", W, H, b, "How secrets are kept out of the public repository")

# ============================================================ 7. GitHub Actions job split
W, H = 1280, 400
b = T(W / 2, 36, "The daily workflow: secrets and write access never meet", 24, 800)
b += R(40, 90, 360, 200, C["ac"]) + T(220, 128, "Job 1: run", 24, 800) + T(220, 160, "agents + generated code", 15, 500, C["tx2"]) + T(220, 200, "secrets: yes", 17, 700, C["ok"]) + T(220, 228, "repo write: NO (read-only token)", 17, 700, C["bad"]) + T(220, 262, "fork runs skipped", 13, 500, C["mut"])
b += R(460, 130, 160, 120, C["warn"]) + T(540, 176, "artifact", 19, 800) + T(540, 204, "data/ + projects/", 13, 500, C["tx2"]) + T(540, 226, "kept 3 days", 12, 500, C["mut"])
b += R(680, 90, 360, 200, C["ok"]) + T(860, 128, "Job 2: commit", 24, 800) + T(860, 160, "re-scan, commit, push", 15, 500, C["tx2"]) + T(860, 200, "secrets: NO", 17, 700, C["bad"]) + T(860, 228, "repo write: yes", 17, 700, C["ok"]) + T(860, 262, "executes no generated code", 13, 500, C["mut"])
b += R(1090, 130, 150, 120, C["cy"]) + T(1165, 176, "Pages", 19, 800) + T(1165, 204, "dashboard", 13, 500, C["tx2"]) + T(1165, 226, "updates", 13, 500, C["tx2"])
for x in (400, 620, 1040):
    b += dpath("M%d,190 H%d" % (x, x + 60))
b += packet("M60,190 H1240", 10, 0, "#fff", 8, "0;1;1", "0;0.85;1")
b += T(W / 2, 350, "Triggers: schedule + manual only. No pull_request_target. Actions pinned to major versions.", 15, 500, C["tx2"])
write("workflow-jobs.svg", W, H, b, "Two-job GitHub Actions design separating secrets from write access")

# ============================================================ 8. design formulas
W, H = 1280, 560
b = T(W / 2, 36, "Design Formula Library: principles from top products, original tokens", 24, 800)
LOOP = 28
for i, f in enumerate(FORM):
    col, row = i % 7, i // 7
    x, y = 40 + col * 175, 70 + row * 130
    L = f["light"]
    sw = "".join('<rect x="%d" y="%d" width="24" height="24" rx="6" fill="%s" stroke="#ffffff" stroke-opacity=".2"/>' % (x + 14 + j * 28, y + 14, L[k]) for j, k in enumerate(("bg", "surface", "primary", "text", "link")))
    b += R(x, y, 160, 112, C["line"], op="1") + sw + T(x + 80, y + 66, f["name"].split(" and ")[0][:20], 12, 700) + T(x + 80, y + 86, "radius %dpx" % f["radius"], 11, 500, C["mut"])
    t0 = i / len(FORM)
    b += '<rect x="%d" y="%d" width="160" height="112" rx="14" fill="none" stroke="%s" stroke-width="3" opacity="0"><animate attributeName="opacity" dur="%ds" repeatCount="indefinite" keyTimes="0;%.3f;%.3f;%.3f;1" values="0;0;1;0;0"/></rect>' % (x, y, C["ac"], LOOP, max(t0 - 0.001, 0), t0 + 0.005, t0 + 1 / len(FORM) - 0.005)
    b += appear(T(W / 2, 372, f["name"], 22, 800, C["ac"]) + T(W / 2, 400, "inspired by: " + f["inspired_by"], 15, 600, C["tx2"]) + T(W / 2, 428, f["principles"][0], 14, 500, C["mut"]), t0, t0 + 1 / len(FORM) - 0.004, LOOP)
b += R(260, 462, 760, 70, C["ok"]) + T(W / 2, 492, "matched to your app  →  design/tokens.css  →  WCAG AA contrast verified  →  design-review gate", 17, 700) + T(W / 2, 518, "principles only: no logos, brand colours, fonts or screens are copied", 13, 500, C["tx2"])
write("design-formulas.svg", W, H, b, "Design formula selection and verification")

# ============================================================ 9. public APIs funnel
tot = len(APIS)
nokey = [a for a in APIS if a["auth"] == "none"]
safe = [a for a in nokey if a["https"] and a["cors"]]
W, H = 1280, 470
b = T(W / 2, 36, "Public APIs: from the whole directory to what a static app may use", 24, 800)
stages = [("public-apis directory", tot, 1000, C["ac"]), ("need no key", len(nokey), 720, C["cy"]), ("+ HTTPS + CORS", len(safe), 440, C["ok"])]
for i, (t, n, w_, col) in enumerate(stages):
    y = 80 + i * 95
    b += R(W / 2 - w_ / 2, y, w_, 72, col) + T(W / 2, y + 34, "{:,}".format(n), 28, 800) + T(W / 2, y + 58, t, 14, 600, C["tx2"])
    if i < 2:
        b += dpath("M%d,%d V%d" % (W / 2, y + 72, y + 95))
for k in range(5):
    b += packet("M%d,92 V355" % (W / 2 - 200 + k * 100), 5, k * 0.9, C["cy"], 5)
b += R(W / 2 - 330, 372, 660, 68, C["warn"], "#1c1a10") + T(W / 2, 400, "Keyed APIs need a server-side proxy: an api-check stage rejects them in static apps", 16, 700, C["warn"]) + T(W / 2, 426, "agents never collect, guess or reuse anyone's API keys", 13, 500, C["tx2"])
write("public-apis.svg", W, H, b, "Public API directory funnel")

# ============================================================ 10. dashboard data flow
W, H = 1280, 380
b = T(W / 2, 36, "How the dashboard and desktop app see the agents work", 24, 800)
flow = [(40, "Orchestrator", "every stage writes", C["ac"]), (290, "data/*.json", "state · tasks · events · providers", C["cy"]), (540, "redact()", "no keys, no paths", C["ok"]), (790, "GitHub Pages", "or raw.githubusercontent", C["warn"]), (1040, "You", "browser or desktop", C["ac"])]
for x, t, s, col in flow:
    b += R(x, 110, 200, 100, col) + T(x + 100, 150, t, 20, 800) + T(x + 100, 180, s, 12, 500, C["tx2"])
for x in (240, 490, 740, 990):
    b += dpath("M%d,160 H%d" % (x, x + 50))
b += packet("M140,160 H1140", 9, 0, "#fff", 8, "0;1;1", "0;0.85;1")
b += appear(T(1140, 250, "polls every 30 s", 15, 700, C["cy"]), 0.7, 0.97, 9)
b += T(W / 2, 300, "The desktop app reads the same files locally, so it works offline and shows runs the moment they finish.", 15, 500, C["tx2"])
b += T(W / 2, 330, "Stages: discover · rank · decide · plan · design · build · api-check · design-review · test · security · marketing · publish", 13, 500, C["mut"])
write("dashboard-data.svg", W, H, b, "Dashboard data flow")
# ============================================================ 11. hire and fire loop (the core idea)
W, H = 1280, 520
LOOP = 14
b = T(W / 2, 38, "The core idea: agents are accountable. Repeat offenders are fired and replaced.", 24, 800)
nodes = [("Works", "does its role", C["ok"]), ("Scorecard", "every run scored", C["ac"]), ("Probation", "2 bad runs in a row", C["warn"]), ("Fired", "3 in a row, or 1 critical", C["bad"]), ("Hired", "new agent, same role", C["cy"])]
xs = [150 + i * 245 for i in range(5)]
for (t, sub, col), x in zip(nodes, xs):
    b += R(x - 110, 90, 220, 110, col) + T(x, 138, t, 24, 800) + T(x, 170, sub, 14, 500, C["tx2"])
for x in xs[:-1]:
    b += dpath("M%d,145 H%d" % (x + 112, x + 153))
b += dpath("M%d,202 C%d,330 %d,330 %d,202" % (xs[4], xs[4], xs[0], xs[0]), C["cy"])
b += '<circle r="12" fill="%s"><animate attributeName="fill" dur="%ds" repeatCount="indefinite" keyTimes="0;0.15;0.4;0.62;0.85;1" values="%s;%s;%s;%s;%s;%s"/><animateMotion dur="%ds" repeatCount="indefinite" calcMode="linear" keyPoints="0;0.12;0.3;0.46;0.62;0.78;1" keyTimes="0;0.12;0.3;0.46;0.62;0.78;1" path="M%d,145 H%d C%d,145 %d,145 %d,145 M0,0"/></circle>' % (C["ok"], LOOP, C["ok"], C["ok"], C["warn"], C["bad"], C["cy"], C["ok"], LOOP, xs[0], xs[4], xs[4], xs[4], xs[4]) if False else ""
tok = "M%d,70 H%d" % (xs[0], xs[4])
b += '<g><circle r="22" fill="#ffffff" opacity=".12"/><circle r="12" fill="%s"><animate attributeName="fill" dur="%ds" repeatCount="indefinite" keyTimes="0;0.2;0.45;0.7;0.9;1" values="%s;%s;%s;%s;%s;%s"/></circle><animateMotion dur="%ds" repeatCount="indefinite" path="%s" keyPoints="0;0;0.5;1;1" keyTimes="0;0.1;0.55;0.85;1" calcMode="linear"/></g>' % (C["ok"], LOOP, C["ok"], C["ok"], C["warn"], C["bad"], C["cy"], C["ok"], LOOP, tok)
for i, (sc, lab, col) in enumerate([(97, "Gen 1 starts well", C["ok"]), (66, "2 bad runs", C["warn"]), (41, "3rd bad run: fired", C["bad"]), (97, "Gen 2 inherits lessons", C["cy"])]):
    x = 215 + i * 270
    b += R(x - 100, 300, 230, 96, col, op=".35") + T(x + 15, 330, lab, 15, 700, col) + '<rect x="%d" y="346" width="190" height="12" rx="6" fill="#ffffff" fill-opacity=".08"/>' % (x - 80)
    b += '<rect x="%d" y="346" width="0" height="12" rx="6" fill="%s"><animate attributeName="width" from="0" to="%d" dur="1.4s" begin="%.1fs" fill="freeze"/></rect>' % (x - 80, col, int(190 * sc / 100), i * 0.5) + T(x + 15, 382, "score %d" % sc, 13, 600, C["tx2"])
for i, t in enumerate(["Mistakes go to the role that made them", "Lessons come from a fixed table", "Executives: a human decides", "Every change is public in git"]):
    b += R(40 + i * 305, 430, 285, 54, C["line"], op="1") + T(182 + i * 305, 463, t, 13, 600)
write("performance-loop.svg", W, H, b, "Hire and fire loop: works, scorecard, probation, fired, hired")

print("diagrams:", sorted(p.name for p in OUT.glob("*.svg")))
