#!/usr/bin/env python3
"""Write a clearly-labelled DEMO dataset into data/ so the dashboard and desktop app look alive before the first real run.
Every record carries demo=true; the first real run replaces projects, tasks, state and providers and drops demo events."""
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from orchestrator import apis  # noqa: E402

D = ROOT / "data"
now = time.time()
iso = lambda off: time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(now + off))
day = lambda back: time.strftime("%Y-%m-%d", time.gmtime(now - back * 86400))
cat = apis.load()


def api(q):
    r = apis.search(q, catalog=cat, auth="none", browser_safe=True, limit=1)
    return r[0]["name"] if r else None


projects = [
    ("Cron Whisperer", "cron-whisperer", "Explains any cron expression in plain English and previews the next 10 runs, offline.", "developer-tools", ["speed-keyboard", "monochrome-type"], [], 8.3, 14, 0),
    ("Palette Lab", "palette-lab", "Generate accessible colour palettes and see WCAG contrast for every pair before you ship.", "creator", ["clarity-depth", "calm-canvas"], [], 8.0, 21, 1),
    ("Sky Window", "sky-window", "A calm, glanceable weather view with a 7-day outlook, no account and no tracking.", "lifestyle", ["calm-breathing", "clarity-depth"], [api("weather forecast")], 7.8, 17, 2),
    ("Streak Orchard", "streak-orchard", "A habit tracker that grows a tiny orchard as you keep streaks. Everything stays on your device.", "health", ["playful-progress", "calm-breathing"], [], 7.6, 19, 3),
    ("Regex Dojo", "regex-dojo", "Bite-size regex puzzles with instant feedback, fully offline.", "developer-tools", ["speed-keyboard", "precision-dense"], [], 7.4, 12, 4),
]
plist = []
for i, (name, slug, pitch, category, design, used, score, tasks, back) in enumerate(projects):
    plist.append({"date": day(back + 1), "name": name, "slug": slug, "pitch": pitch, "category": category, "platform": "web", "score": score, "tasks": tasks + 6,
                  "design": design, "design_audit": {"remaining": 0, "notes": []}, "apis": [u for u in used if u], "api_issues": [],
                  "tests": {"passed": True, "ran": "npm test"}, "security": {"passed": True, "counts": {"low": 1 + i % 2, "info": 1}},
                  "status": "published", "cost_usd": 0.0, "demo": True, "finished": iso(-86400 * (back + 1)), "repo_url": None, "path": "projects/%s-%s" % (day(back + 1), slug),
                  "providers": [{"name": "gemini", "status": "exhausted", "calls": 11}, {"name": "groq", "status": "active", "calls": 9}]})
(D / "projects.json").write_text(json.dumps({"projects": plist}, indent=1) + "\n")

STAGES = ["discover", "rank", "decide", "plan", "design", "build", "api-check", "design-review", "test", "security", "marketing", "publish"]
OWN = ["c-cro", "res-idea-ranking-panel-lead", "ceo", "prg-task-dispatch-lead", "des-ui-design-lead", "fe-web-frontend-lead", "be-integration-lead", "des-ui-finish-gate-reviewer", "qa-test-automation-lead", "c-ciso", "mkt-content-marketing-lead", "rel-release-management-lead"]
running = 9  # security is "running"
stages = []
for i, (n, o) in enumerate(zip(STAGES, OWN)):
    if i < running:
        stages.append({"name": n, "owner": o, "status": "done", "started": iso(-1500 + i * 120), "ended": iso(-1500 + i * 120 + 100)})
    elif i == running:
        stages.append({"name": n, "owner": o, "status": "running", "started": iso(-300)})
state = {"run_id": "demo", "status": "running", "started": iso(-1500), "updated": iso(0), "stage": "security", "stages": stages, "active_agents": ["c-ciso"], "cost_usd": 0.0, "demo": True}
(D / "state.json").write_text(json.dumps(state, indent=1) + "\n")

T = [("Define MVP and acceptance criteria", "prd", "prd-mvp-definer", "done"), ("Cut scope to a one-day build", "prd", "prd-scope-guardian", "done"), ("Pick design formulas", "des", "des-formula-selector", "done"),
     ("Write DESIGN.md and tokens", "des", "des-ui-designer", "done"), ("Implement UI", "fe", "fe-vanilla-js-engineer", "done"), ("Persist data locally", "fe", "fe-indexeddb-engineer", "done"),
     ("Keyboard and focus support", "fe", "fe-css-and-layout-engineer", "done"), ("Verify API choices (no key, HTTPS, CORS)", "be", "be-api-terms-reviewer", "done"), ("Unit tests", "qa", "qa-unit-test-engineer", "done"),
     ("Edge cases and fuzz inputs", "qa", "qa-edge-case-hunter", "done"), ("Design finish-gate review", "des", "des-ui-finish-gate-reviewer", "done"), ("Secret scan", "sec", "sec-secret-scanner", "done"),
     ("Static analysis (SAST)", "sec", "sec-sast-reviewer", "done"), ("Local attack probes: XSS, traversal, CORS", "sec", "sec-web-pentester", "doing"), ("Re-test after fixes", "sec", "sec-remediation-verifier", "doing"),
     ("README and launch drafts", "mkt", "mkt-readme-copywriter", "todo"), ("Release notes", "mkt", "mkt-changelog-writer", "todo"), ("Choose licence and topics", "leg", "leg-open-source-license-counsel", "todo"), ("Publish and tag release", "rel", "rel-release-manager", "todo")]
tasks = [{"id": "T%d" % (i + 1), "title": t, "division": d, "assignee": a, "status": s, "parent": None, "stage": "plan", "run": "demo", "updated": iso(-60 * (len(T) - i))} for i, (t, d, a, s) in enumerate(T)]
(D / "tasks.json").write_text(json.dumps({"run": "demo", "tasks": tasks}, indent=1) + "\n")

EV = [("orchestrator", "start", "daily run started (demo)"), ("c-cro", "discover", "stage started"), ("res-hacker-news-scout", "scout", "found 6 candidate ideas from Show HN"), ("res-github-trending-scout", "scout", "found 5 candidate ideas from new repos"),
      ("res-reddit-pain-scout", "scout", "found 6 recurring complaints worth solving"), ("res-idea-ranking-panel-lead", "rank", "scored 14 unique ideas; devil's advocate challenged the top 3"), ("ceo", "decide", "GO: Cron Whisperer, highest combined score and clear one-day scope"),
      ("prg-task-dispatch-lead", "plan", "created 19 tasks across 7 divisions"), ("des-formula-selector", "design", "selected formulas: Speed and Focus + Monochrome Typography"), ("des-contrast-and-token-verifier", "design", "all token pairs pass WCAG AA in light and dark"),
      ("fe-web-frontend-lead", "build", "scaffolded static app, linked design tokens"), ("fe-vanilla-js-engineer", "build", "implemented parser and next-run preview"), ("be-api-terms-reviewer", "api-check", "no external APIs needed"),
      ("des-ui-finish-gate-reviewer", "design-review", "0 remaining issues"), ("qa-unit-test-engineer", "test", "34 tests written; all passing"), ("router", "llm", "Gemini free tier hit its quota; continuing this task on Groq"), ("qa-edge-case-hunter", "test", "fuzzed 300 malformed expressions; no crashes"),
      ("sec-secret-scanner", "security", "secret scan clean"), ("sec-sast-reviewer", "security", "147 rules run; 0 high or critical"), ("sec-web-pentester", "security", "running local probes on 127.0.0.1")]
lines = []
for i, (a, s, m) in enumerate(EV):
    lines.append(json.dumps({"t": iso(-1500 + i * 70), "run": "demo", "agent": a, "stage": s, "level": "warn" if "quota" in m else "info", "msg": m, "demo": True}))
(D / "events.jsonl").write_text("\n".join(lines) + "\n")

prov = {"strategy": "best-first", "active": "groq", "updated": iso(0), "providers": [
    {"name": "anthropic", "label": "Claude (Anthropic)", "free": False, "connected": False, "status": "not-connected", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""},
    {"name": "gemini", "label": "Google Gemini (free tier)", "free": True, "connected": True, "status": "exhausted", "calls": 11, "tokens_in": 48210, "tokens_out": 20344, "last_error": "quota/rate limit"},
    {"name": "openrouter", "label": "OpenRouter (free models)", "free": True, "connected": False, "status": "not-connected", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""},
    {"name": "groq", "label": "Groq (free tier)", "free": True, "connected": True, "status": "active", "calls": 9, "tokens_in": 31877, "tokens_out": 14120, "last_error": ""},
    {"name": "mistral", "label": "Mistral (free tier)", "free": True, "connected": True, "status": "ready", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""},
    {"name": "cerebras", "label": "Cerebras (free tier)", "free": True, "connected": False, "status": "not-connected", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""},
    {"name": "github", "label": "GitHub Models (free)", "free": True, "connected": False, "status": "not-connected", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""},
    {"name": "ollama", "label": "Ollama (local, unlimited)", "free": True, "connected": True, "status": "ready", "calls": 0, "tokens_in": 0, "tokens_out": 0, "last_error": ""}]}
(D / "providers.json").write_text(json.dumps(prov, indent=1) + "\n")
for p in list((D / "runs").glob("*")) + list((D / "ideas").glob("*")):
    p.unlink()
print("demo data written:", len(plist), "projects,", len(tasks), "tasks,", len(lines), "events")
