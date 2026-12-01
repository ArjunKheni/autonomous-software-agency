#!/usr/bin/env bash
# Local-only: commit live dashboard data after each stage. Skipped in CI (the commit job handles it).
[ -n "$CI" ] && exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0
python3 -m orchestrator.secrets_guard scan data >/dev/null || exit 0
git add data && git commit -qm "chore(data): checkpoint" >/dev/null 2>&1 && git push -q >/dev/null 2>&1
exit 0
