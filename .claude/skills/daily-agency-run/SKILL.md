---
name: daily-agency-run
description: "Run the full daily pipeline: discover ideas, rank, build, test, security-harden, market and publish one project. Use for 'run today's project', 'run the agency'."
---
# daily-agency-run

Run the pipeline. Never put keys in files or chat; they come from the environment (GitHub Secrets in CI).

1. Dry run first (free, offline): `python3 -m orchestrator.run_daily --backend mock --publish none`
2. Real run: `python3 -m orchestrator.run_daily --backend claude --publish folder` (needs ANTHROPIC_API_KEY in the environment)
3. Read `data/state.json` and `data/runs/<date>.json` and report: chosen idea, tests, security gate, where it was published, cost.
4. If status is `blocked`, explain the error from the run record and which stage failed. Do not bypass gates.

Hard limits: one project per day, cost cap `MAX_DAILY_USD` (default 15), scouts never get Bash, generated code only runs with a scrubbed environment.
