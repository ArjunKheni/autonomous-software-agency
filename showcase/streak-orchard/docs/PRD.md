# Product requirements: Streak Orchard

*Role: `prd-requirements-lead` and `prd-mvp-definer`, with `prd-scope-guardian`'s cut list.*

## Problem
Habit apps ask for accounts, notifications, subscriptions and your data. People who just want a calm daily check-in bounce off them.

## Users
Anyone building one or two small daily habits who values privacy and a gentle tone over gamified pressure.

## One-line promise
Keep a daily habit and a tiny orchard grows. Everything stays on your phone.

## MVP scope (ships in one build)
| In | Out (and why) |
|---|---|
| Add, check in, remove habits | Reminders: needs the notifications permission; keeps the app at zero permissions |
| Streaks with a one-day grace until midnight | Accounts and sync: privacy promise |
| A tree per habit that grows with the streak | Social features and leaderboards: pressure |
| Orchard view, 5-week heat map, simple totals | Widgets, wear: after the MVP |
| Light and dark, TalkBack-friendly | Cloud backup: off by design |

## Acceptance criteria
1. **Given** no habits, **when** the app opens, **then** an empty state invites planting a first habit.
2. **Given** a habit, **when** I tap its check button, **then** today is marked done, the button animates, and the streak and tree update immediately; tapping again undoes it.
3. **Given** I checked in yesterday but not yet today, **then** my streak is still alive and counts yesterday's run.
4. **Given** a streak of 1-2, 3-6, 7-20 or 21+ days, **then** the tree is a sprout, sapling, tree or fruit tree.
5. **Given** I close and reopen the app, **then** my habits and history are unchanged.
6. **Given** TalkBack, **then** every control has a name, role and state.
7. **Given** the app manifest, **then** it requests no permissions.

## Edge cases catalogued (`prd-edge-case-cataloguer`)
Midnight rollover while the app is open; month and year boundaries; changing time zone; blank or 40+ character names; corrupt saved data; deleting the last habit; rotating the phone.

## Success measures
Privacy-first: no analytics. Quality is measured by the unit tests, the manual device matrix and store reviews.

## Hand-off
```
DONE: MVP scope and acceptance criteria
ARTIFACTS: docs/PRD.md
RISKS: midnight rollover needs the clock to be observed while the app is open
NEXT OWNER: des-ui-design-lead
```
