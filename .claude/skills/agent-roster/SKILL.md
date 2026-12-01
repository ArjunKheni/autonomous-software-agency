---
name: agent-roster
description: "Find the right agent(s) for a task from the 700+ role roster, or install agents into a tool. Use for 'who should do X', 'install the security team'."
---
# agent-roster

Search `data/org.json` (id, title, division, team, level, focus) or `agency/ROSTER.md`.
Install: `node scripts/install.js --tool <tool> --division sec,qa [--scope user|project] [--dry-run]`; `--list tools|divisions|agents`.
Chain of command: CEO > C-suite > VP > Team Lead > Specialist. Delegate to the lead of the team; leads split work.
