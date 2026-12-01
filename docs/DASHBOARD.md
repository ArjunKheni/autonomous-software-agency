# Dashboard

A static site (no backend) that reads redacted JSON the pipeline writes. Deployed to GitHub Pages by `.github/workflows/pages.yml`.

| Tab | Shows |
|---|---|
| Overview | counts, today's pipeline tracker, provider health, latest activity, **team accountability** (watch list, probation, fired and hired), latest project |
| Guide | the animated explainers |
| Agents | search 749 roles, chain of command, leads |
| Skills | search the skill index |
| Design | the 14 formulas with swatches |
| Projects | shipped projects with tests, security and design badges |
| Live | task board and activity feed |

Data files: `state.json`, `tasks.json`, `events.jsonl`, `projects.json`, `providers.json`, `org.json`. It polls every 30 seconds. On `github.io` it prefers `raw.githubusercontent.com` so a fresh commit shows within minutes, and falls back to the deployed copy.

The seeded dataset is clearly labelled **demo**; the first real run replaces it.

Security: strict CSP (`script-src 'self'`), all data inserted with `textContent`, no inline scripts or event handlers.
