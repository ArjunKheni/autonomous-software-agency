---
name: dashboard-reporter
description: "Update and explain the public dashboard data (state, tasks, events, projects). Use for 'show what the agents did', 'update the dashboard'."
---
# dashboard-reporter

Data lives in `data/` (state.json, tasks.json, events.jsonl, projects.json, runs/). All text is redacted by `orchestrator/ledger.py` before it is written.
Never add anything private: no keys, emails, local paths or raw prompts. `dashboard/` is static and reads those files.
