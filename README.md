<p align="center">
  <img src="docs/assets/banner.svg" alt="Autonomous Software Agency: 749 AI agents, 2,071 self-tested skills" width="100%">
</p>

<!-- badges:start -->
<p align="center">
  <a href="https://github.com/ArjunKheni/autonomous-software-agency/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ArjunKheni/autonomous-software-agency/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8a8dff">
  <img alt="AI agents" src="https://img.shields.io/badge/AI%20agents-749-8a8dff">
  <img alt="Skills" src="https://img.shields.io/badge/self--tested%20skills-2,071-22d3ee">
  <img alt="Security rules" src="https://img.shields.io/badge/security%20rules-132-ff7a7a">
  <img alt="Keys in repo" src="https://img.shields.io/badge/API%20keys%20in%20repo-0-4be888">
  <img alt="Platforms" src="https://img.shields.io/badge/desktop-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-4be888">
  <a href="https://github.com/ArjunKheni/autonomous-software-agency/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/ArjunKheni/autonomous-software-agency?style=social"></a>
</p>
<!-- badges:end -->

<!-- tagline:start -->
<h3 align="center">Three strikes and you&#8217;re fired: the AI software agency that holds every agent accountable.<br>749 specialists &middot; 2,071 self-tested skills &middot; 132 security rules &middot; 15 AI tools &middot; free-AI failover.<br>It ships one secure project a day, in public.</h3>
<!-- tagline:end -->

<p align="center">
  <a href="#try-it-in-60-seconds">Quick start</a> &middot;
  <a href="#desktop-app">Desktop app</a> &middot;
  <a href="https://arjunkheni.github.io/autonomous-software-agency/">Live dashboard</a> &middot;
  <a href="docs/README.md">Docs</a> &middot;
  <a href="#safety-first">Security</a>
</p>

<p align="center">
  <img src="docs/assets/screens/overview.jpg" alt="The desktop app showing today's pipeline, agents and AI provider health" width="100%">
</p>

## By the numbers

<!-- stats:start -->
| **749** | **2,071** | **132** | **14** | **2,425** | **15** |
|:-:|:-:|:-:|:-:|:-:|:-:|
| AI agents in 174 teams | self-tested skills | security rules in 14 languages | design formulas (WCAG AA) | public APIs catalogued | AI tools supported |

| **8** | **7** | **13** | **3** | **57** | **0** |
|:-:|:-:|:-:|:-:|:-:|:-:|
| AI providers, free tiers and local | team presets | gated pipeline stages | strikes then fired | automated tests, plus every skill's self-test | API keys in the repo |
<!-- stats:end -->

## The core idea: agents are accountable

<p align="center"><img src="docs/assets/performance-loop.svg" alt="Works, scorecard, probation, fired, hired" width="100%"></p>

Most agent projects retry a failing prompt forever. Here **every agent has a scorecard**:

- Mistakes are attributed to the role that made them (a leaked key, failing tests, an insecure app, a missing deliverable...).
- **2 bad runs in a row: probation. 3 in a row, or one critical failure: fired.**
- The fired agent is archived and a **new agent is hired for the same role**, inheriting lessons from its predecessor's failures. The next run is done by the successor automatically.
- Safe by design: lessons come from a **fixed table, never model text**; executives are protected (a human decides); at most 2 hires per run; everything is public and in git history; `AGENCY_HR=off` turns it off.

<p align="center"><img src="docs/assets/screens/accountability.jpg" alt="Team accountability panel: watch list, probation, fired and hired agents" width="100%"></p>

Proven by an end-to-end test that runs the real pipeline through probation, firing, hiring and the successor's first run. Details: [docs/HIRE-AND-FIRE.md](docs/HIRE-AND-FIRE.md).

## Why this exists

Most "AI agent" repos are a pile of prompts. This one is a **working organisation with guard rails**:

- **749 specialist agents** in 174 teams across 33 divisions, with a real chain of command (CEO, C-suite, VPs, team leads, specialists) and hand-off formats.
- **One gated pipeline** that publishes a project a day, and refuses to publish if tests, security checks, design review or the secret scan fail.
- **Free to run.** Free AI tiers and local Ollama are first-class, and when one provider runs out of quota mid-task the *same task continues* on the next.
- **Public by design.** A live dashboard and desktop app show every stage, task and decision, with zero credentials in the repo.
- **2,071 self-tested skills**: converters, validators, 147 security rules, templates, API lookups, and one entry point per agent role.

## See it work

<p align="center"><img src="docs/assets/pipeline.svg" alt="The daily pipeline" width="100%"></p>

<table>
<tr>
<td width="50%"><img src="docs/assets/agent-delegation.svg" alt="How a task flows through the agent hierarchy"></td>
<td width="50%"><img src="docs/assets/failover.svg" alt="Free AI failover"></td>
</tr>
<tr>
<td width="50%"><img src="docs/assets/skill-lifecycle.svg" alt="How a skill works"></td>
<td width="50%"><img src="docs/assets/security-flow.svg" alt="How keys stay private"></td>
</tr>
</table>

More animated explainers: [architecture](docs/ARCHITECTURE.md), [agent anatomy](docs/AGENTS.md), [design formulas](docs/DESIGN-FORMULAS.md), [public APIs](docs/PUBLIC-APIS.md), [CI design](docs/GITHUB-ACTIONS.md).

## Try it in 60 seconds

No keys, no cost:

```bash
git clone https://github.com/ArjunKheni/autonomous-software-agency.git && cd autonomous-software-agency
python3 -m orchestrator.run_daily --backend mock --publish none --force   # the whole pipeline, offline
python3 -m skills selftest                                                # 2,071 skills prove themselves
python3 -m skills run convert-km-to-mi 42.195
```

Run it for real with **any one free key** (Gemini, Groq, OpenRouter, Mistral, Cerebras) or local Ollama:

```bash
export GEMINI_API_KEY=...        # add more keys and it fails over between them
python3 -m orchestrator.run_daily --backend auto --publish none
```

## Showcase: an Android app the agents built

<p align="center"><a href="showcase/streak-orchard"><img src="showcase/streak-orchard/assets/hero.jpg" alt="Streak Orchard, an Android habit app built with the agents" width="100%"></a></p>

[**Streak Orchard**](showcase/streak-orchard) is a real Jetpack Compose app made with the mobile-app agent team: 0 permissions, fully offline, WCAG AA in light and dark, unit-tested streak logic, and screenshots rendered by the app's own UI code (no mock-ups). The PRD, design notes, security review and store listing are in its folder.

## Use the agents in your own project

You do not have to run the agency. Install a team into the app you are building and ask for agents by name:

```bash
node scripts/install.js --list presets        # web-app, mobile-app, api-service, game, security-review, launch-growth, ai-app
node scripts/install.js --tool claude-code --team web-app --dest ~/code/my-app --guide
```
Then, in Claude Code (or Cursor, Copilot, Gemini CLI and 11 more): *"Use the `fe-web-frontend-lead` agent to plan the work for a settings page, then hand tasks to the right specialists."* The desktop app's **Install** tab does the same with a folder picker. Uninstall is safe and keeps files you edited. Full guide: [docs/USE-IN-YOUR-PROJECT.md](docs/USE-IN-YOUR-PROJECT.md).

## Desktop app

<p align="center">
  <img src="docs/assets/screens/agents.jpg" alt="Browse agents and their chain of command" width="49%">
  <img src="docs/assets/screens/design.jpg" alt="The design formula library" width="49%">
</p>

A native app for macOS, Windows and Linux with real translucent window materials (macOS vibrancy, Windows 11 acrylic). Browse agents, install them into 15 AI tools, run the pipeline, manage providers and run any skill.

**macOS:** download the `.dmg` from [Releases](https://github.com/ArjunKheni/autonomous-software-agency/releases/latest), drag it to Applications, then right-click > Open the first time (the build is unsigned). Details: [docs/DESKTOP-APP.md](docs/DESKTOP-APP.md).

## What is inside

| | |
|---|---|
| **Accountability** | `orchestrator/hr.py`: scorecards, three strikes, fire and hire, fixed lessons. [Docs](docs/HIRE-AND-FIRE.md) |
| **Agents** | `.claude/agents/`: 749 roles with identity, workflow, deliverables, metrics and safety rules. No agent has a shell. [Docs](docs/AGENTS.md) |
| **Skills** | `skills/`: 2,071 skills, each with a self-test CI runs. [Catalog](docs/SKILL-CATALOG.md) |
| **Pipeline** | `orchestrator/`: discover, rank, decide, plan, design, build, api-check, design-review, test, security, marketing, publish, team-review. [Docs](docs/PIPELINE.md) |
| **Provider router** | Claude, Gemini, OpenRouter, Groq, Mistral, Cerebras, GitHub Models, Ollama with automatic failover. [Docs](docs/PROVIDERS.md) |
| **Design formulas** | 14 formulas distilled from public design systems into original, WCAG-AA-checked tokens. [Docs](docs/DESIGN-FORMULAS.md) |
| **Public APIs** | 2,425 APIs from [public-apis](https://github.com/public-apis/public-apis); static apps only get no-key, HTTPS, CORS ones. [Docs](docs/PUBLIC-APIS.md) |
| **Security gate** | secret scan, 147 SAST rules, dependency audit, localhost attack probes. [Model](docs/SECURITY-MODEL.md) |
| **Dashboard** | Static site on GitHub Pages. [Docs](docs/DASHBOARD.md) |
| **Installers** | One CLI for Claude Code, Copilot, Antigravity, Gemini CLI, OpenCode, Cursor, Aider, Windsurf, OpenClaw, Qwen, Kimi, Codex, Osaurus, Hermes, DeepSeek Harness |
| **Store release** | One command, human approved, Google Play and App Store. [Docs](docs/STORE-RELEASE.md) |

## Safety first

Your keys never touch the repo. Agents run without a shell; generated code runs in a scrubbed environment; everything public is redacted and secret-scanned; the daily workflow splits "has secrets" from "can write" into two jobs. Read the [security model](docs/SECURITY-MODEL.md).

## Run it daily on GitHub

Add one provider key as a repository secret, enable Pages (source: GitHub Actions), and run **Daily Agency Run**. Step by step: [docs/GITHUB-ACTIONS.md](docs/GITHUB-ACTIONS.md).

## Honest limitations

- Agents are role prompts driven by one pipeline, not hundreds of simultaneous processes. Accountability is per role invoked, so a weak AI provider can make a good role look bad.
- Free models are weaker and rate limited, so some days a project may be blocked rather than published. That is the gates working.
- "Hacking" means automated self-testing of the generated app on localhost. It is not a professional pentest.
- Store release needs your own developer accounts and a human approver; the Android and iOS workflows are templates not yet run end to end.
- Marketing output is drafts only. Nothing posts automatically and there is no fake engagement.
- The desktop builds are unsigned. A few installer formats (Kimi, OpenClaw, Antigravity, Osaurus, Hermes, DeepSeek Harness, Codex) are best effort; verify against each tool's docs.
- The dashboard ships with clearly labelled demo data until the first real run.

## Contributing

Issues labelled [`good first issue`](https://github.com/ArjunKheni/autonomous-software-agency/labels/good%20first%20issue) are a friendly start. See [CONTRIBUTING.md](CONTRIBUTING.md). If this project is useful to you, a star helps other people find it.

## Acknowledgments

Structure inspired by [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) (MIT); API directory from [public-apis/public-apis](https://github.com/public-apis/public-apis) (MIT). All agent text, skills, code and artwork here are original.

## Licence

[MIT](LICENSE)
