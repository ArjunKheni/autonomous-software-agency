# Contributing

Thanks for helping. Good places to start: issues labelled `good first issue`.

1. Fork and branch.
2. `git config core.hooksPath .githooks` (blocks commits containing secrets).
3. Make a focused change with tests. Agents live in `agency/roster_data.txt`; run `python3 agency/generate.py`.
4. Run the checks:
```bash
python3 agency/generate.py --check && python3 scripts/lint.py
python3 -m unittest discover -s tests          # includes the end-to-end pipeline proof
python3 -m skills selftest
python3 -m orchestrator.secrets_guard scan .
```
5. Open a pull request describing what and why.

Rules: no secrets or personal data in commits; no new agent may have the Bash tool; new skills must ship a self-test; design formulas must not copy brand assets and must pass WCAG AA; keep claims honest.

By contributing you agree your work is licensed under the MIT licence.
