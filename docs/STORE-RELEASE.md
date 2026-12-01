# Store release (Google Play and App Store)

One command, one human approval:
```bash
python3 -m orchestrator.store_release projects/2026-..-my-app --platform android --track internal
python3 -m orchestrator.store_release projects/2026-..-my-app --platform android --track internal --confirm
```
Without `--confirm` it only prints a readiness checklist. With it, it dispatches `store-release.yml`, which waits for a reviewer on the `store-production` environment.

## Readiness checks
mobile project, security report PASSED, no secrets, privacy policy, store listing text, app config, and the required secret **names** present in the environment (values are never read).

| Platform | Secrets |
|---|---|
| Android | `PLAY_SERVICE_ACCOUNT_JSON`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` |
| iOS | `APP_STORE_CONNECT_KEY_ID`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_KEY_P8_BASE64`, `MATCH_PASSWORD`, `MATCH_GIT_URL` |

## Be realistic
- You need your own Google Play (one-time USD 25) and Apple Developer Program (USD 99/year) accounts.
- The app record must already exist; the Play API only updates existing apps, and the first upload is manual.
- Default tracks are `internal` and TestFlight. Production is a deliberate choice.
- Google and Apple review the app themselves.
- The Android and iOS workflows are templates that have not been run end to end; expect to adjust signing and build steps for your project.
