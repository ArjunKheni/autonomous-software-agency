# Agents

**749 agents** in 174 teams across 33 divisions. Browse them all in [AGENT-DIVISIONS.md](AGENT-DIVISIONS.md), the [roster](../agency/ROSTER.md), the Agents tab of the dashboard or the desktop app.

## The hierarchy
![Delegation](assets/agent-delegation.svg)

| Level | Count | Role |
|---|---:|---|
| 0 CEO | 1 | Sets the mission, picks the project, final go/no-go |
| 1 C-suite | 11 | One per area: research, product, experience, technology, data/AI, security, marketing, growth, operations, legal |
| 2 VPs | 32 | Own a division's goals, staffing and quality |
| 3 Team leads | 141 | Split work into subtasks and assign by role id |
| 4 Specialists | 564 | Do the work and hand off |

## What is inside an agent
![Anatomy](assets/agent-anatomy.svg)

Every file in `.claude/agents/` has frontmatter (`name`, `description`, `tools`, `model`) and the sections *Identity and personality*, *Core mission*, *Chain of command*, *Workflow*, *Deliverables*, *Success metrics*, *Non-negotiable safety rules* and *Hand-off format*. Personality comes from 12 communication styles chosen deterministically per agent; workflows and metrics come from the agent's function (research, engineering, QA, security, marketing, operations, legal, design).

Honest note: the specialist depth is a template plus a role-specific focus line. The value is the structure, the least-privilege tools and the shared safety rules, not hundreds of hand-written essays.

## Tools and models
- `exec` levels (0-3): `Read, Grep, Glob, Write`. Research specialists add `WebSearch, WebFetch`. Engineers and QA add `Edit`.
- **No agent has Bash.** `scripts/lint.py` fails the build if one does.
- Models: `opus` for the CEO and C-suite, `haiku` for routine ops specialists, `sonnet` otherwise.

## Hand-offs
Every agent ends with `DONE / ARTIFACTS / RISKS / NEXT OWNER` (see `strategy/coordination/handoff-templates.md`). Runbooks in `strategy/runbooks.json` list which agents work together for common jobs (daily ship, startup MVP, security audit, mobile store release, launch week, incident response).

## Add or change an agent
Edit `agency/roster_data.txt` (one line per team: `Role=what it does; Role=...`), then:
```bash
python3 agency/generate.py && python3 scripts/lint.py
```

## Use agents in your own tools
```bash
node scripts/install.js --tool cursor --scope project --dest ~/code/app --division qa,sec
```
Or call one as a skill: `python3 -m skills run as-sec-web-pentester "review ./app for XSS"` (needs a connected AI provider).
