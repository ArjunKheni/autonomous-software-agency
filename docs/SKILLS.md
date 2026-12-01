# Skills

**2,071 skills.** Every one ships with at least one self-test; `skills/core.py` refuses to register a skill without one, and CI runs them all.

![Skill lifecycle](assets/skill-lifecycle.svg)
![Skill library](assets/skills-library.svg)

## Two kinds
- **Deterministic** (no AI, no network): unit conversions, text and encoding, hashes, colours and WCAG contrast, calculators, dates and time zones, HTTP/port/MIME lookups, validators, 132 SAST rules across 14 languages and formats, 107 file/CI/Docker/licence templates, public-API lookups.
- **Agent skills** (`as-<role-id>`): run one of the 749 roles on your task through the provider router.

## Use
```bash
python3 -m skills list                       # families and counts
python3 -m skills search sast python
python3 -m skills info convert-km-to-mi
python3 -m skills run wcag-check "#777 #fff"
python3 -m skills run ci-github-node
python3 -m skills selftest                   # prove them all
```
In Claude Code, the `skill-finder` skill does the searching for you. (The library is not auto-loaded on purpose: thousands of skill descriptions would flood the context.)

## Write a skill
```python
from skills.core import skill, T
skill("text-shout", "text", "SHOUT text", "Uppercase with exclamation.",
      lambda text, args: text.upper() + "!",
      [T("hi", "HI!")])          # at least one test is mandatory
```
Put it in a `skills/catalog_*.py` module, import it in `skills/__init__.py`, then `python3 -m skills selftest && python3 -m skills index`.

## Why self-tests matter
Writing this library, the self-tests caught real bugs immediately: two SAST regexes that failed on their own sample code, and rounding assumptions in colour maths. A skill that cannot demonstrate it works does not ship. Full list: [SKILL-CATALOG.md](SKILL-CATALOG.md).
