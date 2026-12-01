# GitHub Actions

![Two-job design](assets/workflow-jobs.svg)

| Workflow | Trigger | Purpose |
|---|---|---|
| `ci.yml` | push, PR | roster in sync, lint, unit tests, every skill self-test, secret scan, offline pipeline smoke test |
| `daily.yml` | 05:17 UTC + manual | refresh API catalog, run the agency, commit results, deploy Pages |
| `pages.yml` | push to `dashboard/**` or `data/**`, manual, called by `daily.yml` | publish the dashboard |
| `store-release.yml` | manual only | approval-gated Play Store / App Store release |
| `desktop-release.yml` | tag `v*` | build macOS, Windows and Linux installers and attach them to the release |

## One-time setup
1. **Settings > Pages > Source: GitHub Actions.**
2. **Settings > Secrets and variables > Actions**: add one or more provider keys (`GEMINI_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `MISTRAL_API_KEY`, `CEREBRAS_API_KEY`, `ANTHROPIC_API_KEY`). Optional: `PUBLISH_TOKEN` for per-project repos.
3. Run **Daily Agency Run** once manually. With no key it exits politely.

## Why two jobs
Job 1 (`run`) can read secrets and executes agents and generated code but its token is read-only. Job 2 (`commit`) can push but has no secrets and runs nothing generated: it downloads the artifact, re-scans it and commits. Triggers are only `schedule` and `workflow_dispatch`; there is no `pull_request_target`; fork runs are skipped.

## Hardening you can add
Pin actions to commit SHAs, restrict the default `GITHUB_TOKEN` to read-only in repo settings, and require reviewers on the `store-production` environment.
