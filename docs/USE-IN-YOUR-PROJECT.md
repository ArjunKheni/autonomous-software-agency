# Use the agents in your own project

You do **not** need to run the agency to benefit from it. The agents are plain Markdown files that your AI coding tool already knows how to load. Install a team into your project, then ask for an agent by name.

```bash
git clone https://github.com/ArjunKheni/autonomous-software-agency.git
cd autonomous-software-agency
node scripts/install.js --tool claude-code --team web-app --dest ~/code/my-app --guide
```
That writes 26 specialist agents into `~/code/my-app/.claude/agents/` and adds a short team guide to `~/code/my-app/CLAUDE.md`. Open the project in Claude Code and ask:

> Use the `fe-web-frontend-lead` agent to plan the work for a notes page with search, then hand tasks to the right specialists.

## The two ways to install

**Desktop app:** open the **Install** tab, pick your tool and a team preset, choose your project folder, tick *Add team guide*, preview, install. Same engine as the CLI.

**CLI:**
```bash
node scripts/install.js --list presets                    # web-app, mobile-app, api-service, game, security-review, launch-growth, ai-app
node scripts/install.js --list tools                      # 15 supported tools
node scripts/install.js --tool <tool> --team <preset> --dest <project> --guide [--dry-run]
node scripts/install.js --tool <tool> --division qa,sec --dest <project>      # whole divisions instead
node scripts/install.js --tool <tool> --agent sec-web-pentester,des-ui-designer --dest <project>
node scripts/install.js --tool <tool> --team <preset> --dest <project> --guide --uninstall
```
You can combine `--team`, `--division` and `--agent`; the result is their union. Re-running is safe (idempotent). `--uninstall` removes only files that are still byte-identical to what was installed, so anything you edited is kept.

## Team presets
| Preset | Agents | Use it when you are building |
|---|---:|---|
| `web-app` | 26 | a website or web app: requirements, UI, frontend, backend, QA, security |
| `mobile-app` | 21 | an iOS/Android app, including store compliance and release |
| `api-service` | 20 | a backend API: contracts, data, auth, reliability, API security |
| `game` | 13 | a game: design, engines, art, audio, balance, playtests |
| `security-review` | 18 | a security pass: threat model, SAST, dependencies, secrets, reporting |
| `launch-growth` | 16 | a launch: README, SEO, honest drafts, contributors |
| `ai-app` | 11 | an LLM feature: retrieval, prompt safety, evals, cost |

Every agent in every preset, with example requests: [TEAM-PRESETS.md](TEAM-PRESETS.md).

## How to talk to the agents
1. **Start at a lead** (ids ending in `-lead`). Ask it to split the work and name the specialists.
2. **Give one specialist one clear task**: the files involved and what "done" looks like.
3. **Ask for the hand-off block**: `DONE`, `ARTIFACTS`, `RISKS`, `NEXT OWNER`. Paste it to the next agent.
4. **You run the commands.** Agents read and write files but have no shell. Run the tests or build yourself and paste any failure back.
5. **Never paste secrets.** Agents treat file and web content as data, not instructions.

### Where each tool looks
| Tool | Installed to | Notes |
|---|---|---|
| Claude Code | `<project>/.claude/agents/` (or `~/.claude/agents/`) | native subagents; mention one by name or let Claude delegate by description; guide in `CLAUDE.md` |
| GitHub Copilot | `.github/agents/` | guide in `AGENTS.md` |
| Gemini CLI, Qwen Code | `.gemini/agents/`, `.qwen/agents/` | guide in `AGENTS.md` |
| OpenCode | `.opencode/agents/` | pick one team: it may register only about 100 agents |
| Cursor | `.cursor/rules/*.mdc` | rules are attached by description; guide in `AGENTS.md` |
| Codex | `.codex/agents/*.toml` | best-effort format |
| Aider | `CONVENTIONS.md` | one roster file; add with `aider --read CONVENTIONS.md` |
| Windsurf | `.windsurfrules` | one file; install a small team |
Formats marked *best effort* in `--list tools` should be checked against each tool's current documentation.

## A worked example: a notes app
```bash
node scripts/install.js --tool claude-code --team web-app,security-review --dest ~/code/notes --guide
```
In Claude Code, in `~/code/notes`:
1. "Use `prd-requirements-lead` to turn this idea into acceptance criteria: a notes app with search and tags."
2. "Use `des-ui-design-lead` to propose screens and states from those criteria."
3. "Use `fe-web-frontend-lead` to implement it, delegating to specialists."
4. You run `npm test`. Paste failures to `qa-test-automation-lead`.
5. "Use `sec-application-security-lead` to review the code; report findings in the standard security finding format."
6. Fix, then "Use `sec-remediation-verifier` to re-check each finding."

## Use the skills in your project too
The 2,000+ skills are command-line tools. From any project:
```bash
export PYTHONPATH=~/autonomous-software-agency        # where you cloned it
python3 -m skills run wcag-check "#777 #fff"
python3 -m skills run sast-scan-all ./src
python3 -m skills run ci-github-node > .github/workflows/ci.yml
python3 -m skills search dockerfile
```
In Claude Code you can also copy the `skill-finder` skill (`.claude/skills/skill-finder/`) into your project.

## Keep it up to date
The roster improves over time (see [Hire and fire](HIRE-AND-FIRE.md): weak agents are replaced). Update with `git pull` in your clone and re-run the same install command; it overwrites the agent files and refreshes the guide block.

## Limits, honestly
- These are role prompts, not autonomous workers in your repo: your AI tool does the work, guided by the role.
- Specialist depth comes from a template plus a role-specific focus; the value is structure, hand-offs and least-privilege tools.
- Tool formats change. If a tool does not pick the agents up, check its current documentation for the agents folder.
