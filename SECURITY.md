# Security Policy

## Reporting a vulnerability
Please use GitHub's **private vulnerability reporting** (Security tab > Report a vulnerability). Do not open a public issue for a security problem.

We aim to acknowledge reports within 3 business days.

## Scope
The orchestrator, secret guard, provider router, skills, dashboard, desktop app and workflows. Findings about secrets exposure, sandbox escapes, prompt-injection paths or unsafe publishing are especially welcome. See `docs/SECURITY-MODEL.md`.

## Supported versions
The latest release and `main`.

If you ever see a credential in this repository, treat it as compromised: report it, and rotate it with the provider.
