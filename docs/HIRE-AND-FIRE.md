# Hire and fire: accountable agents

![The hire and fire loop](assets/performance-loop.svg)

**The core idea:** an agent that keeps making mistakes does not get infinite retries. It is **fired**, its definition is **archived**, and a **new agent is hired** into the same role carrying lessons from its predecessor's failures.

## How it works
1. **Attribution.** During a run, every mistake is recorded against the role responsible (see the table below). A stage that finishes clean counts as a clean run for the agents who worked it.
2. **Scorecards.** `data/performance.json` keeps per-agent runs, clean runs, current streak, a 0-100 score and recent history.
3. **Three strikes.** After 2 bad runs in a row an agent is on **probation**. After **3 in a row**, or **1 critical failure** (for example writing a key into a file), or 6 bad runs out of the last 10, it is **fired**.
4. **Hiring.** The orchestrator clones the role (same level, team, manager and focus; tools stay least-privilege, **never Bash**) as `<id>-g2`, adds a *Lessons from your predecessor* section, and, from the third generation on, moves the role up one model tier. Direct reports are re-pointed to the new hire.
5. **Handover.** The next run's stages call the successor automatically (`Run.who()` follows fired to hired chains). The fired agent is archived in `agency/retired/` and never scored again.
6. **Public record.** Changes land in `agency/hr_overrides.json`, the dashboard's *Team accountability* panel, the activity feed and git history, committed by the workflow's no-secrets job.

## Safety design (this edits agent prompts automatically)
- **Lessons are a fixed table**, never model text: [HR-REFERENCE.md](HR-REFERENCE.md). Nothing an agent or web page says can become part of a successor's instructions. A test asserts the lessons contain no steerable phrases.
- **Executives are protected.** The CEO and C-suite go on probation and are flagged *needs human decision*; they are never auto-fired.
- **Blast radius is capped:** at most 2 hires per run; extra cases are queued.
- **Provider failures are not blamed on agents**: only attributable mistakes count.
- **Demo runs never touch the real roster.**
- `AGENCY_HR=off` disables firing and hiring entirely (scorecards are still kept).

## Mistake codes
| Code | Severity | Typical cause |
|---|---|---|
| `bad-json` | minor | a scout or judge did not return the requested JSON |
| `invalid-assignee` | minor | the plan assigned a task to an agent that does not exist |
| `missing-deliverable` | major | a required file (`agency.json`, `README.md`) was not produced |
| `no-tests` | major | QA produced no tests |
| `failing-tests` / `failing-tests-unfixed` | minor / major | tests failed; unfixed after the retries |
| `security-defect` / `security-unfixed` | major | a high or critical finding; still present after the fix attempt |
| `secret-leak` | **critical** | a key-shaped string was written to a project file |
| `api-misuse` | minor | a keyed API in a static app |
| `design-issues` | minor | missing tokens, `lang`, viewport or alt text |
Lessons for each: [HR-REFERENCE.md](HR-REFERENCE.md).

## Tune or override
Edit `agency/performance_policy.json` (strikes, window, hire cap, protected levels). Inspect and act manually:
```bash
python3 -m orchestrator.hr scorecard
python3 -m orchestrator.hr fire qa-unit-test-engineer "kept writing assertion-free tests"
git revert <commit>          # any hire or fire is an ordinary commit and can be undone
```

## Proof
`tests/test_pipeline_e2e.py::HireAndFire` runs the real pipeline: two bad runs lead to probation, the third fires the agent, archives it, hires `-g2` with fixed lessons and re-points the org chart; the next run is performed by the successor. It also proves a leaked key means immediate dismissal, clean runs never fire anyone, and `AGENCY_HR=off` works.

## Honest limits
Accountability is per role invoked, not per model call. A weak provider can make a good role look bad; if every role fails the same way, check your providers first. Replacement agents are the same role with lessons, not a different model's intelligence, until generation 3 upgrades the tier.
