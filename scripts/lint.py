#!/usr/bin/env python3
"""Lint agents, skills, runbooks and divisions. Exit 1 on problems."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
errs = []
org = json.loads((ROOT / "data/org.json").read_text())
ids = {a["id"] for a in org["agents"]} | set(org.get("hr", {}).get("retired", []))
if org["total_agents"] < 350:
    errs.append("fewer than 350 agents: %d" % org["total_agents"])
for a in org["agents"]:
    p = ROOT / ".claude/agents" / (a["id"] + ".md")
    if not p.exists():
        errs.append("missing file for " + a["id"]); continue
    t = p.read_text()
    m = re.match(r"---\nname: (.+)\ndescription: (.+)\ntools: (.+)\nmodel: (\w+)\n---\n", t)
    if not m or m.group(1) != a["id"]:
        errs.append("bad frontmatter " + a["id"])
    if "Bash" in a["tools"]:
        errs.append("agent has Bash tool: " + a["id"])
    if a["reports_to"] and a["reports_to"] not in ids:
        errs.append("unknown manager for " + a["id"])
    for h in ("## Workflow", "## Success metrics", "## Non-negotiable safety rules"):
        if h not in t:
            errs.append("%s lacks %s" % (a["id"], h))
div = json.loads((ROOT / "divisions.json").read_text())["divisions"]
if set(div) != set(org["divisions"]):
    errs.append("divisions.json out of sync")
for rb in json.loads((ROOT / "strategy/runbooks.json").read_text())["runbooks"]:
    for g in rb["roster"]:
        for i in g["agents"]:
            if i not in ids: errs.append("runbook %s unknown agent %s" % (rb["slug"], i))
for sk in (ROOT / ".claude/skills").glob("*/SKILL.md"):
    t = sk.read_text()
    if not t.startswith("---\nname: %s\n" % sk.parent.name):
        errs.append("bad skill frontmatter " + sk.parent.name)
    for i in set(re.findall(r"`((?:[a-z]{2,4})-[a-z0-9-]+)`", t)):
        if re.match(r"^(res|prd|des|fe|be|mob|ops|dat|qa|sec|mkt|paid|sal|gro|osp|rel|doc|leg|prg|fin|trn|agt|loc|gam|spa|hlt|aca|gis|sup|spc|str|std|c)-", i) and i not in ids and not i.endswith(".md"):
            errs.append("skill %s references unknown agent %s" % (sk.parent.name, i))
print("\n".join(errs) or "lint OK: %d agents, %d skills" % (len(ids), len(list((ROOT / ".claude/skills").glob("*/SKILL.md")))))
sys.exit(1 if errs else 0)
