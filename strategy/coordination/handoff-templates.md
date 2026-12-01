# Handoff templates

Every role ends its work with a handoff block so the next role needs no extra context.

## Standard handoff
```
DONE: <what is finished>
ARTIFACTS: <files or links>
RISKS: <what could go wrong>
NEXT OWNER: <agent id>
```

## Escalation
```
BLOCKED: <what is stuck>
IMPACT: <what it delays>
OPTIONS: <A / B with a recommendation>
NEEDS DECISION FROM: <manager id>
```

## Quality gate decision
```
GATE: <tests|security|release>
VERDICT: PASS | FAIL
EVIDENCE: <links to reports>
CONDITIONS: <fixes required before re-check>
```

## Security finding
```
SEVERITY: info|low|medium|high|critical
WHERE: <file:line or endpoint on localhost>
EVIDENCE: <minimal reproduction>
FIX: <concrete change>
VERIFIED BY: <agent id>
```
