# Troubleshooting

| Symptom | Fix |
|---|---|
| `No AI provider connected` | Export any provider key (see [Providers](PROVIDERS.md)), start Ollama, or use `--backend mock` |
| Run says `blocked: security gate failed` | Read `data/runs/<date>-security.json`; fix or let the next day's run try again. The gate is working as intended |
| `tests failing after fix attempts` | Free models can produce weak tests or code; try a stronger provider first in `AGENCY_PROVIDER_ORDER` |
| Every provider shows `exhausted` | Free quotas reset daily; add another provider or run Ollama |
| Python not found in the desktop app | Install Python 3.9+ and relaunch; browsing, installing agents and viewing data still work |
| macOS says the app is damaged or from an unidentified developer | The build is unsigned: right-click > Open, or `xattr -dr com.apple.quarantine "/Applications/Autonomous Software Agency.app"` |
| Dashboard shows demo data | Expected until the first real run completes and commits |
| Pages deploy fails | Enable Pages with source "GitHub Actions" in repo settings |
| `daily.yml` is skipped | No provider secret is set, or the repo is a fork |
| Commit blocked by secret-guard | A key-shaped string or key file is staged. Remove it, rotate that credential, and never paste it anywhere |
