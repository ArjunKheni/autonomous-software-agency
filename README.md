# Autonomous Software Agency

An open, fully public AI software agency: **749 specialist agents** in 174 teams across 33 divisions (CEO > C-suite > VPs > team leads > specialists) that **find a project idea, design it, build it, test it, try to hack it, market it and publish one project every day**, with a live dashboard anyone can watch, a native desktop app, **2,071 self-tested skills**, and a one-step, human-approved path to Google Play and the App Store.

It works with **no paid AI subscription**: free-tier providers and local Ollama are first-class, and when one provider runs out of quota mid-task the same task continues on the next connected provider.

> Inspired by the structure of [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) (MIT). All agent text, code and skills here are original.

## Try it in 60 seconds (no keys, no cost)

```bash
python3 -m orchestrator.run_daily --backend mock --publish none --force   # offline demo of the full pipeline
python3 -m skills selftest                                                # 2,071 skills prove themselves
python3 -m skills run convert-km-to-mi 42.195
```

## What is in the box

| Piece | Where | Notes |
|---|---|---|
| 749 agents | `.claude/agents/`, `agency/ROSTER.md`, `data/org.json` | Generated from `agency/roster_data.txt`; personality, workflow, deliverables, metrics, safety rules |
| Daily pipeline | `orchestrator/` | discover > rank > decide > plan > design > build > design-review > test > security > marketing > publish |
| AI provider router | `orchestrator/providers.py` | Claude, Gemini, OpenRouter, Groq, Mistral, Cerebras, GitHub Models, Ollama; auto-failover mid-task |
| Design Formula Library | `design/formulas.json` | 14 formulas distilled from public design systems (Apple HIG, Material, Stripe, Linear, Airbnb, Notion, Spotify, Duolingo, ...). Principles only: no logos, brand colours, fonts or screens. All tokens pass WCAG AA |
| Skills | `skills/` (+ 14 workflow skills in `.claude/skills/`) | 2,071 skills, each with a self-test CI runs. Find them with the `skill-finder` skill or `python3 -m skills search` |
| Security gate | `orchestrator/verify.py`, `secrets_guard.py` | Secret scan, SAST (147 rules), npm audit / semgrep / bandit when present, localhost-only attack probes |
| Dashboard | `dashboard/` | Static site (GitHub Pages) showing stages, tasks, activity, projects, providers, agents, skills, designs |
| Desktop app | `desktop/` | Electron for macOS, Linux, Windows: browse/install agents, run the pipeline, manage providers, run skills |
| Store release | `orchestrator/store_release.py`, `.github/workflows/store-release.yml` | One command, human approval required |
| Public API catalog | `data/public-apis.json`, `orchestrator/apis.py` | 2,425 APIs from [public-apis/public-apis](https://github.com/public-apis/public-apis) (MIT): scouts use it for ideas, builders prefer the 671 that need no key + HTTPS + CORS, an `api-check` stage rejects keyed APIs in static apps. 58 `api-*` skills |
| Installers | `scripts/install.js`, `lib/agents.js` | 15 tools: Claude Code, Copilot, Antigravity, Gemini CLI, OpenCode, Cursor, Aider, Windsurf, OpenClaw, Qwen, Kimi, Codex, Osaurus, Hermes, DeepSeek Harness |

## Connect AI providers (free is fine)

Add **any one** key and you can run for real. Add several and the router fails over in your order when a provider hits its quota or token limit; the active provider and any switch show on the dashboard.

| Provider | Free? | Env var |
|---|---|---|
| Google Gemini | free tier | `GEMINI_API_KEY` |
| Groq | free tier | `GROQ_API_KEY` |
| OpenRouter | free models | `OPENROUTER_API_KEY` |
| Mistral | free tier | `MISTRAL_API_KEY` |
| Cerebras | free tier | `CEREBRAS_API_KEY` |
| GitHub Models | free | `GITHUB_MODELS_TOKEN` |
| Ollama | local, unlimited | none |
| Claude | paid | `ANTHROPIC_API_KEY` |

Model names and free limits change; override with `AGENCY_MODEL_<PROVIDER>` and check each provider's current terms. Free-tier models are weaker and rate-limited, so the pipeline's tests, security scan and design review matter even more. Some free tiers may use prompts to improve their products: prompts here contain only public idea data and generated code, never your secrets.

## Run it daily on GitHub (no server)

1. Create the repo, then add Secrets: at least one provider key (e.g. `GEMINI_API_KEY`); optionally `PUBLISH_TOKEN` for per-project repos.
2. Settings > Pages > Source: GitHub Actions.
3. `daily.yml` runs at 05:17 UTC, or press **Run workflow**. Without any key it skips politely.

Security design of the workflow: job 1 runs agents and generated code with secrets but **no write access**; job 2 has write access but **no secrets** and executes nothing, it only re-scans and commits. Fork runs are disabled. See `docs/SECURITY-MODEL.md`.

## Desktop app

```bash
cd desktop && npm install && npm start        # run
npm run dist                                  # build for the OS you are on (macOS .dmg, Windows .exe, Linux AppImage/.deb)
```
CI builds all three on tag `v*` (`.github/workflows/desktop-release.yml`). Builds are unsigned unless you add `CSC_LINK`/`CSC_KEY_PASSWORD`, so macOS/Windows will show a first-run warning. Keys are stored with the OS keychain via Electron `safeStorage` and never written in plain text.

## Public APIs (no keys needed)

The agents use the [public-apis](https://github.com/public-apis/public-apis) directory (MIT) as an idea and integration source. Each entry says whether it needs a key; **static web apps only get APIs with no key, HTTPS and CORS**, so generated projects have nothing secret to leak. If a keyed API is unavoidable the builder must use `.env.example` placeholders and a server-side proxy. The agents never collect, guess or reuse anyone's API keys.

```bash
python3 -m orchestrator.apis refresh          # update the snapshot (no key needed)
python3 -m skills run api-search "weather" --arg safe=1
python3 -m skills list public-apis
```

## Honest limitations

- Agents are role prompts driven by one pipeline, not hundreds of simultaneous processes. Most stages use one model call per role.
- Free models may build less polished apps; gates will block a project rather than publish a broken or insecure one, so some days may publish nothing.
- "Hacking" means automated self-testing of the generated app on localhost (SAST + probes). It is not a substitute for a professional pentest.
- Store release needs your own Google Play (USD 25) / Apple Developer (USD 99/yr) account, an existing app record, and human approval. Google and Apple review apps themselves. The iOS and Android workflows are templates I could not test end to end.
- Marketing output is **drafts only**; nothing posts to social media automatically, and there is no fake engagement.
- Kimi, OpenClaw, Antigravity, Osaurus, Hermes, DeepSeek Harness and Codex installers are best-effort file formats; verify against each tool's docs.

## Develop

```bash
python3 agency/generate.py          # regenerate agents from the roster
python3 scripts/lint.py             # agents, skills, runbooks, divisions
python3 -m unittest discover -s tests
python3 -m skills selftest && python3 -m skills index
git config core.hooksPath .githooks # block commits containing secrets
```

MIT licensed. See `SECURITY.md` to report vulnerabilities.
