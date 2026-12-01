---
name: security-hardener
description: "Try to hack the generated app locally and fix what breaks: SAST, secrets, dependencies, local DAST probes. Use for 'security test', 'pen-test it'."
---
# security-hardener

Owner: `sec-application-security-lead`; testers under `sec-offensive-security-self-testing-lead`.

SCOPE: only the app built in this run, on 127.0.0.1. Never scan or attack anything else.
1. Static: secret-guard, npm audit, semgrep/bandit when installed.
2. Dynamic: `verify.dast_local` (XSS reflection, traversal, exposed files, SQL errors, CORS, stack traces).
3. AI review: injection, authz, unsafe deps, data exposure.
4. Gate: any high/critical blocks publish. Fix, re-test, record in `data/runs/<date>-security.json`.
