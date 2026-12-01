---
name: project-planner
description: "Break a chosen project into tasks and subtasks assigned to real roles. Use for 'plan this', 'split into tasks'."
---
# project-planner

Owner: `prg-task-dispatch-lead`. Assignees must be real ids from `data/org.json`.

1. Define the MVP (`prd-mvp-definer`) and cut scope until it ships in a day (`prd-scope-guardian`).
2. Create 5-8 tasks covering product, design, build, QA, security, marketing, release.
3. Give each task 2-4 subtasks, an owner id and acceptance criteria.
4. Mark which tasks can run in parallel. Output JSON `{tasks:[{title,division,assignee,subtasks}]}`.
