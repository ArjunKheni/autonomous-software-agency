---
name: github-publisher
description: "Publish a verified project to GitHub (folder or new public repo) after the secret scan and security gate. Use for 'publish it'."
---
# github-publisher

Owner: `rel-release-management-lead`.

`python3 -m orchestrator.run_daily --publish folder|repo`. Repo mode needs a fine-grained `PUBLISH_TOKEN` secret.
Refuse to publish when: secret scan finds anything, tests fail, the security gate fails, or the project is a demo.
