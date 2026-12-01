---
name: qa-tester
description: "Write and run tests for a generated app and refuse to certify without evidence. Use for 'test it', 'QA this'."
---
# qa-tester

Owner: `qa-test-automation-lead`; `qa-reality-checker` has veto.

1. Write tests: happy path, boundaries, failure modes (node:test or pytest).
2. Run them via `python3 -c "from orchestrator import verify; print(verify.run_tests(__import__('pathlib').Path('.')))"` (scrubbed environment).
3. A failing test is fixed honestly; never delete assertions to pass.
