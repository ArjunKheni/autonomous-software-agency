# Playbooks

Playbooks explain *how* a team works; runbooks (`../runbooks.json`) say *who* does *what* in order.

## Quality gates (applies to every runbook)
1. **Idea gate** - evidence, novelty vs past projects, buildable in a day.
2. **Test gate** - automated tests pass for the right reasons.
3. **Security gate** - no high/critical findings; no secrets; local DAST clean.
4. **Release gate** - licence, README, security notes, honest claims.
5. **Store gate** (mobile) - policy checks plus a human approver.

## Principles
- Smallest thing that works. Cut scope, never gates.
- Evidence over assertion: no stage passes on a claim alone.
- Secrets never enter prompts, logs, repos or dashboards.
- Humans approve anything that spends money, posts publicly as a person, or reaches store users.
