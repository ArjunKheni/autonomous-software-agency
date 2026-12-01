# The daily pipeline

![Pipeline](assets/pipeline.svg)

`python3 -m orchestrator.run_daily [--backend auto|claude|mock] [--publish none|folder|repo] [--scouts N] [--max-cost USD] [--force]`

| # | Stage | Owner | What happens | Gate |
|---|---|---|---|---|
| 1 | discover | scouts | Read public data (Hacker News, new GitHub repos, public-apis) and propose ideas | at least one usable idea |
| 2 | rank | ranking panel | Judges score impact, feasibility, novelty, distribution; duplicates of past projects are dropped | |
| 3 | decide | CEO | Go/no-go memo for the top idea | |
| 4 | plan | task dispatch | 5-8 tasks with subtasks assigned to real agent ids | |
| 5 | design | UI design lead | Pick formulas, write tokens and `DESIGN.md` | tokens pass WCAG AA |
| 6 | build | web frontend lead | Write the app and `agency.json` | `agency.json` exists |
| 7 | api-check | integration lead | Static apps may only use no-key, HTTPS, CORS APIs | one fix attempt |
| 8 | design-review | finish-gate reviewer | Viewport, `lang`, tokens, alt text, reduced motion | one fix attempt |
| 9 | test | QA lead | Write and run tests in a scrubbed environment | must pass (two fix attempts) |
| 10 | security | CISO | Secret scan, SAST, dependency audit, local attack probes, AI review | no high/critical |
| 11 | marketing | content lead | README and launch **drafts** | |
| 12 | publish | release lead | LICENSE, SECURITY.md, final secret scan, then publish | all gates passed |
| 13 | team-review | agent performance lead | Update scorecards; probation, **fire and hire** per policy ([Hire and fire](HIRE-AND-FIRE.md)) | runs even when a stage blocked |

## Outputs (`data/`)
`state.json` (stages), `tasks.json`, `events.jsonl`, `projects.json`, `providers.json`, `runs/<date>.json`, `runs/<date>-security.json`, `ideas/<date>.json`. All text is redacted.

## Cost and safety limits
`--max-cost` (default 15 USD) aborts the run when reached. One project per day unless `--force`. Free providers cost nothing but are rate limited.

## Failure modes
A blocked run is recorded as `blocked` with the reason. Nothing is published. Typical causes: tests failing after fixes, a high-severity finding, a keyed API in a static app, no usable provider.

## Publish modes
- `folder`: copies into `projects/<date>-<slug>/` of this repo (uses the workflow's own token).
- `repo`: creates a new public repo under the token owner's account (needs a fine-grained `PUBLISH_TOKEN`).
- `none`: dry run.

## Proof it works
`tests/test_pipeline_e2e.py` runs the real orchestrator in an isolated folder and checks, on disk, that an app was **found** (scouted, ranked, best one chosen), **planned** (tasks assigned to real agents), **built** (files, design tokens, licence), **tested** (the generated app's tests are re-run independently), **security-checked** (secret scan, SAST, local attack probes actually executed and an independent re-probe is clean) and **uploaded** (folder publish, and the `gh` upload sequence with the token only in `gh`'s environment).

It also proves the gates block: a reflected-XSS app, a leaked API key, failing tests and a keyed API in a static app. Model replies are scripted so it is free and offline; with any provider key set, a live variant runs the real model too.
```bash
python3 -m unittest tests.test_pipeline_e2e -v
```
