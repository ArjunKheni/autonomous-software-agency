# Getting started

You need Python 3.9+ and Node 18+ (Node is only for the installer CLI and the desktop app). **No AI key is required to try everything.**

## 1. See the whole pipeline run (free, offline)
```bash
git clone https://github.com/ArjunKheni/autonomous-software-agency.git && cd autonomous-software-agency
python3 -m orchestrator.run_daily --backend mock --publish none --force
```
The `mock` backend produces a small demo app and exercises every stage: ranking, design, build, tests, security probes, marketing, publish gates. Open `dashboard/index.html` (or `python3 -m http.server` in the repo root and visit `/dashboard/`) to watch the data it wrote.

## 2. Use the skills
```bash
python3 -m skills selftest                      # every skill proves itself
python3 -m skills search convert miles km
python3 -m skills run convert-km-to-mi 42.195
python3 -m skills run sast-scan-all ./src
```

## 3. Install agents into your AI tool
```bash
node scripts/install.js --list tools
node scripts/install.js --tool claude-code --scope user --division sec,qa --dry-run
```
Supported: Claude Code, GitHub Copilot, Antigravity, Gemini CLI, OpenCode, Cursor, Aider, Windsurf, OpenClaw, Qwen Code, Kimi Code, Codex, Osaurus, Hermes, DeepSeek Harness.

## 4. Run it for real with a free key
Create a free key at any of: Google AI Studio (Gemini), Groq, OpenRouter, Mistral, Cerebras, or install Ollama. Then:
```bash
export GEMINI_API_KEY=...        # or GROQ_API_KEY, OPENROUTER_API_KEY, ...
python3 -m orchestrator.run_daily --backend auto --publish none
```
Add several keys and the router fails over between them mid-task. Never put a key in a file; see [Providers](PROVIDERS.md).

## 5. Get the desktop app
See [Desktop app](DESKTOP-APP.md).

## 6. Run it every day on GitHub
See [GitHub Actions](GITHUB-ACTIONS.md).
