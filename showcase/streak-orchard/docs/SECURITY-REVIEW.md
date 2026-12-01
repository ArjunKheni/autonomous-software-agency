# Security review: Streak Orchard

*Roles: `sec-mobile-app-pentester`, `sec-permissions-auditor`, `sec-data-minimisation-reviewer`, `sec-secret-scanner`, `sec-sast-reviewer`, `sec-finding-writer`.*

## Evidence (run with the agency's own tools)
| Check | Tool | Result |
|---|---|---|
| Secret scan of the whole project | `orchestrator.secrets_guard` | clean |
| SAST, all rules, all source | `skills run sast-scan-all app/src` | no findings |
| SAST, Android rules (cleartext, debuggable, backup, world-readable, WebView JS, logging) | `skills run sast-android-all` | no findings |
| SAST, Java/Kotlin rules (SQL concat, weak hash, Random, deserialisation) | `skills run sast-java-all` | no findings |
| Requested permissions | manifest | **0** |

## Findings
| # | Severity | Finding | Status |
|---|---|---|---|
| 1 | info | Habit data is stored as plain JSON in the app's private storage. It contains only habit names and dates. | accepted: no secrets, sandboxed, excluded from backup and transfer |
| 2 | info | Only the launcher activity is exported. | correct |
| 3 | info | No network code, no WebView, no logging, no third-party SDKs. | correct |
| 4 | low | Release builds must be signed with the maintainer's own key; the CI build is debug-signed. | documented in README |

## MASVS mapping (summary)
STORAGE: private prefs, backup off, no secrets. NETWORK: not applicable (no network, no INTERNET permission). PLATFORM: minimal exported surface, no deep links, no IPC. CODE: R8 minify and shrink in release, dependencies limited to AndroidX/Compose. PRIVACY: nothing collected or shared.

## Data minimisation
Collected: nothing sent anywhere. Stored locally: habit name (40 chars max), species, creation date, check-in dates. Deleted: uninstalling removes everything.

## Hand-off
```
DONE: review with tool evidence; no high or critical findings
ARTIFACTS: docs/SECURITY-REVIEW.md
RISKS: a rooted device can read local storage; acceptable for non-sensitive data
NEXT OWNER: rel-store-compliance-lead
```
