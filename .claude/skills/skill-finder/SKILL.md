---
name: skill-finder
description: "Search and run any of the 2,000+ self-tested skills (unit conversion, text/encoding, hashing, colours, calculators, dates and time zones, HTTP/port/MIME lookups, validators, 132 SAST rules across 14 languages, 100+ file/CI/Docker templates, and one skill per agent role). Use for 'is there a skill for X', 'convert', 'hash', 'scan this code', 'generate a .gitignore/Dockerfile/workflow'."
---
# skill-finder

The big library lives in `skills/` (not auto-loaded, so it never floods your context). Every skill ships with a self-test that CI runs.

- Search: `python3 -m skills search <words>`   e.g. `search convert miles km`, `search sast python`, `search dockerfile go`
- Info: `python3 -m skills info <id>`
- Run: `python3 -m skills run <id> "<input>" [--arg key=value] [--file path] [-]`
- Categories: `python3 -m skills list` (then `list <category>`)
- Prove they work: `python3 -m skills selftest`

Examples:
- `python3 -m skills run convert-km-to-mi 42.195`
- `python3 -m skills run wcag-check "#777 #fff"`
- `python3 -m skills run sast-scan-all ./src`
- `python3 -m skills run ci-github-node`
- `python3 -m skills run as-sec-web-pentester "review ./app for XSS"` (agent skill: needs a connected AI provider)

Pick the narrowest skill that fits; prefer deterministic skills over asking a model when one exists.
