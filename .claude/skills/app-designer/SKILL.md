---
name: app-designer
description: "Design an app using proven formulas distilled from leading products' public design systems (Apple HIG, Material, Stripe, Linear, Airbnb, Notion, Spotify, Duolingo, and more). Use for 'design this app', 'make it look like a top app', 'pick a design style'."
---
# app-designer

Owner: `des-ui-design-lead`; formulas by `des-design-formula-library-lead`; review by `des-ui-finish-gate-reviewer`.

1. Pick formulas: `python3 -c "from orchestrator import design; print([f['name'] for f in design.select({'category':'productivity','name':'X','pitch':'Y'})])"`. Library: `design/formulas.json` (14 formulas: principles, layout, typography, motion, signature patterns, light/dark tokens).
2. Write tokens and base styles into the project: `design.write_design(project, formulas, idea)` creates `design/tokens.css`, `design/base.css`, `design/BRIEF.md`.
3. Write `DESIGN.md`: screens, mobile-first layouts, states (empty/loading/error/success), microcopy, accessibility notes.
4. Build with CSS variables only; run `design.audit_project(project)` (viewport, lang, tokens, alt text, reduced motion).

Rules: borrow PRINCIPLES, never a brand. No logos, names, exact brand colours, brand fonts or screens. No dark patterns (fake urgency, guilt, hidden opt-outs). All token pairs must pass WCAG AA (4.5:1) in light and dark.
