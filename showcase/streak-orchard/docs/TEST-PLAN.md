# Test plan

*Roles: `qa-android-device-matrix-tester`, `qa-edge-case-hunter`, `qa-unit-test-engineer`.*

## Automated (runs in CI on every change)
| Suite | What it proves |
|---|---|
| `StreaksTest` (9 cases) | empty history, streak counting, grace until midnight, broken streaks, longest run, month boundary, tree stages, last-7-days, days to next stage |
| `ScreenshotTest` (5 cases) | the REAL app renders on Today, Orchard and Progress in light and dark; the Add dialog works; checking in raises the streak 4 to 5 and un-checking lowers it back |
| Lint | Android lint on the debug build |
| Manifest guard | zero `uses-permission` entries |

The screenshot test drives the real UI with Compose test APIs, then writes PNGs to `app/build/screenshots/`, the same images used in the README.

## Manual device matrix (before a store release)
| Check | Pass criteria |
|---|---|
| Android 8, 10, 12, 14 on a small and a large phone | launches, no clipping |
| Font scale 130% and 200% | no overlapping text; cards grow |
| TalkBack | every control announced with name, role and state; orchard summary read |
| Dark mode toggle while open | switches without losing state |
| Rotation | state kept; layout usable |
| Date: change time zone, set clock past midnight | streak rolls over within 30 s |
| Kill app mid-check-in, relaunch | state matches the last check |
| Fresh install, then uninstall | no leftovers |

## Edge cases catalogued (`qa-edge-case-hunter`)
Blank or 40+ character names; corrupt saved JSON (skipped, never crashes); removing the last habit; tapping check-in rapidly (idempotent toggle); same-day double tap; February 29.
