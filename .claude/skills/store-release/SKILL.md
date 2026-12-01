---
name: store-release
description: "ONE STEP: take a mobile project live on Google Play or the App Store through the approval-gated workflow. Use for 'publish to Play Store', 'ship to App Store'."
---
# store-release

Run: `python3 -m orchestrator.store_release <project> --platform android|ios --track internal`
It prints PASS/FAIL readiness (security report, listing, privacy policy, secret NAMES in the `store-production` environment). Add `--confirm` to dispatch `store-release.yml`; a human approver must approve it in GitHub.

Be upfront with the user: stores need their own developer account (Google Play USD 25 once, Apple USD 99/yr), the app record must exist, first Play upload is manual, and store review is done by Google/Apple. Default track is internal/TestFlight; production is a deliberate choice.
