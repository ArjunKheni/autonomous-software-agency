# FAQ

**Is this really autonomous?** The pipeline runs unattended on a schedule, but it is gated: tests, security, design review and the secret scan must pass, and store releases need a human approver. Marketing output is drafts only.

**Are there really 749 agents running at once?** No. They are role definitions the orchestrator invokes stage by stage (one model call per role, a few in parallel at most). The roster is the organisation and the safety model; it is not 749 simultaneous processes.

**Do I need a paid AI plan?** No. Free tiers and Ollama work. Output quality is lower and rate limits apply; the gates still protect what gets published.

**Where do my API keys go?** Environment, GitHub Secrets or the desktop app's OS keychain. Never in the repo. See [Security model](SECURITY-MODEL.md).

**What does "hacking" mean here?** Automated self-testing of the generated app on localhost: static rules plus XSS, traversal, exposed-file, SQL-error and CORS probes. It is not a replacement for a professional penetration test.

**Does it copy other companies' designs?** No. The design formulas distil publicly documented principles into original tokens. No logos, brand colours, fonts or screens.

**Does it buy stars or post on social media?** No. Marketing is drafts for a human to review, and the growth agents are instructed to use organic methods only.

**Can I add my own agents or skills?** Yes: [Agents](AGENTS.md#add-or-change-an-agent), [Skills](SKILLS.md#write-a-skill).

**Which OS does the desktop app support?** macOS, Windows and Linux. Builds are unsigned, so expect a first-run warning.
