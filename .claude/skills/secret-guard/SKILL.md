---
name: secret-guard
description: "Scan for and prevent leaked credentials before any commit, publish or log. Use for 'check for secrets', 'is it safe to push'."
---
# secret-guard

Run `python3 -m orchestrator.secrets_guard scan .` (add `--staged` for a pre-commit check). Matched values are never printed.
If anything is found: do not commit, report file and line only, tell the user to rotate that credential, and never paste it anywhere.
Keys live only in the OS keychain, GitHub Secrets, or the shell environment.
