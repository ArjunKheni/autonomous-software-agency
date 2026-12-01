# Architecture

![Architecture](assets/architecture.svg)

| Layer | Code | Responsibility |
|---|---|---|
| Workforce | `.claude/agents/` (749 files), `data/org.json` | Role definitions: identity, workflow, deliverables, safety rules, least-privilege tools |
| Skills | `skills/` (2,071 skills) | Deterministic tools and agent-role entry points, each self-tested |
| Orchestrator | `orchestrator/run_daily.py` | Runs the 12 stages in order, enforces gates, keeps the ledger |
| Router | `orchestrator/providers.py`, `llm.py` | Picks a provider, fails over on quota/auth/transient errors, tracks usage |
| Gates | `verify.py`, `secrets_guard.py`, `design.py`, `apis.py` | Tests, SAST, local attack probes, design review, secret scan, API checks |
| Ledger | `ledger.py` | Redacts every string, writes `data/*.json` |
| Publish | `publish.py`, `store_release.py` | Folder or new repo publishing; approval-gated store releases |
| Interfaces | `dashboard/`, `desktop/`, `scripts/install.js` | Web dashboard, native app, multi-tool installer |

## Key design decisions
- **Agents never get a shell.** Anything that executes code is run by the orchestrator in a scrubbed environment.
- **Everything public passes through `redact()`** before it touches disk.
- **Gates beat speed.** If tests, security or design review fail after one fix attempt, nothing is published and the run is recorded as `blocked`.
- **Two interchangeable model paths.** The Claude CLI path has real tools; every other provider uses a safe file-block protocol (`fileproto.py`) because free chat APIs have no tool use.

![Data flow](assets/dashboard-data.svg)
