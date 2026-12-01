# Security model

Goal: nobody can obtain your API keys from this public repo, its workflows, its dashboard or its published projects.

1. **No keys in files.** Keys live in GitHub Secrets, your shell environment, or the desktop app's OS keychain (`safeStorage`). `.gitignore` excludes `.env*`, key and certificate files.
2. **Secret guard everywhere.** `orchestrator/secrets_guard.py` scans before commit (pre-commit hook), in CI, before every publish, and on the dashboard build. Findings never print the matched value. All ledger/dashboard text and desktop logs pass through `redact()` which also strips live environment secret values.
3. **Agents cannot read the environment.** Agents never get a Bash tool (`llm.FORBIDDEN_TOOLS`, linted). The `claude` child process receives a minimal environment with only the model key. Free-provider calls are plain HTTPS with the key in a header.
4. **Generated code is untrusted.** Tests, installs (`--ignore-scripts`) and the local attack probes run with a scrubbed environment: no keys, temp HOME, localhost only.
5. **Prompt injection.** Web and file content is wrapped as untrusted data; scouts have no write or shell tools; model file output is confined to the work directory, blocks hidden folders, key files and anything secret-shaped (`fileproto.py`).
6. **Workflow split.** Run job: secrets, read-only token. Commit job: write token, no secrets, no generated code executed. Triggers are only `schedule` and `workflow_dispatch`; no `pull_request_target`; forks are skipped.
7. **Publishing gates.** Tests pass, security gate has no high/critical findings, secret scan clean, LICENSE/SECURITY.md added. Store releases additionally need a human approver on the `store-production` environment.
8. **Desktop app.** `contextIsolation`, `sandbox`, no Node in the page, strict CSP, navigation locked, invoke-only IPC with allow-listed channels, only `https` external links.

Residual risk: a compromised model provider sees prompts you send; pin Actions by SHA for stricter supply-chain control; rotate any key you ever pasted into a chat or file.

9. **Public API usage.** The public-apis snapshot is treated as untrusted data in prompts. Static apps may only call APIs listed as no-key, HTTPS and CORS-enabled (`apis.check_usage`); keyed APIs require a server-side proxy and placeholders. Nothing in the pipeline harvests credentials from any source.
