# How this app was made (agent log)

**Honest provenance.** Streak Orchard was built in a Claude Code session with the agency's **`mobile-app` team installed into this folder** by the product's own installer:

```bash
node scripts/install.js --tool claude-code --team mobile-app --dest showcase/streak-orchard --guide
```
That wrote the 21 role definitions in [`.claude/agents/`](../.claude/agents) and the team guide in [`CLAUDE.md`](../CLAUDE.md). The roles below were then applied one at a time, following each agent's workflow and hand-off format. The evidence columns are real tool output. This was **not** the unattended daily pipeline; it shows how a person uses the agents inside their own project (see [Use the agents in your project](../../../docs/USE-IN-YOUR-PROJECT.md)).

## Hand-off chain
| # | Role (agent id) | Did | Evidence |
|---|---|---|---|
| 1 | `prd-requirements-lead`, `prd-mvp-definer`, `prd-scope-guardian` | scope, acceptance criteria, cut list | [PRD.md](PRD.md) |
| 2 | `des-formula-selector` | matched the idea to design formulas | the agency's `design.select()` chose *Playful Progress* + *Calm and Breathing Space* |
| 3 | `des-ui-design-lead`, `des-ui-designer` | screens, states, motion | [DESIGN.md](DESIGN.md) |
| 4 | `des-contrast-and-token-verifier` | WCAG check of every token pair | `skills run wcag-check`: all pairs pass AA in light and dark |
| 5 | `mob-cross-platform-lead`, `mob-kotlin-engineer` | Kotlin + Jetpack Compose implementation | `app/src/main`; **Gradle build and unit tests pass** |
| 6 | `mob-mobile-permissions-engineer` | minimised permissions | manifest requests **0** permissions |
| 7 | `mob-offline-sync-engineer` | local-only storage decision | private SharedPreferences, no network code |
| 8 | `qa-android-device-matrix-tester` | unit tests and the screenshot test | [TEST-PLAN.md](TEST-PLAN.md), `StreaksTest`, `ScreenshotTest` |
| 9 | `sec-mobile-app-pentester`, `sec-permissions-auditor`, `sec-sast-reviewer` | mobile review | [SECURITY-REVIEW.md](SECURITY-REVIEW.md): secret scan clean, SAST (all, Android, Java) no findings |
| 10 | `leg-privacy-policy-drafter`, `rel-data-safety-form-author` | privacy policy, Play data safety | [PRIVACY.md](../PRIVACY.md), [DATA-SAFETY.md](DATA-SAFETY.md) |
| 11 | `rel-store-listing-copywriter` | listing copy and ratings answers | [STORE-LISTING.md](STORE-LISTING.md), `assets/feature-graphic.png`, `assets/icon-512.png` |

## Bugs the process caught (real ones)
- The first Gradle compile failed on two missing imports. Fixed, rebuilt, green.
- The PRD's *midnight rollover* edge case found a real defect: the UI computed "today" once. It now re-reads the date every 30 seconds, and check-ins use that date.

## What a human still has to do
Sign a release build with your own key, create the Play Console app (first upload is manual), and review the store copy. See [README](../README.md).
