---
name: app-builder
description: "Build the app for a planned project: dependency-light, secure by default, runnable from the README. Use for 'build it'."
---
# app-builder

Owners: `fe-web-frontend-lead` (web), `mob-cross-platform-lead` (mobile).

- Prefer a static or very small app. Validate all input, add a CSP, no inline handlers, accessible markup.
- No secrets, keys or tokens anywhere; use `.env.example` with placeholders only.
- Write `agency.json` {name, slug, description, type: static|node|python, start, platform: web|mobile, category}.
- Mobile ideas: Expo or Flutter so store release is possible.
