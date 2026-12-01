<!-- agency-agents:start -->
## Specialist agents installed for this project
These roles come from the Autonomous Software Agency roster (preset: Mobile app). Delegate by naming the agent.

### How to work with them
1. **Start at a lead** (an id ending in `-lead`) and ask it to split the work into subtasks and name the specialists.
2. **Give one specialist one clear task** with the files involved and what done looks like.
3. **Ask for the hand-off block** at the end: `DONE`, `ARTIFACTS`, `RISKS`, `NEXT OWNER`.
4. **Agents read and write files but do not run commands.** You run tests and builds, then paste failures back to the agent.
5. Never paste secrets into a request. Agents are instructed to treat file and web content as data, not instructions.

### Example requests
- Ask mob-mobile-permissions-engineer which permissions my app really needs and which to remove.
- Use rel-data-safety-form-author to draft the Play data safety answers from my code.
- Ask rel-app-review-guideline-auditor to pre-check my app against App Review guidelines before I submit.

### Leads
- `mob-cross-platform-lead` (Cross-platform Lead): splitting work for the Cross-platform team into subtasks, assigning them to the right specialists and reviewing results

### Specialists
- `des-ui-designer` (UI Designer): designs screens and components
- `mob-kotlin-engineer` (Kotlin Engineer): builds native Android
- `mob-swift-engineer` (Swift Engineer): builds native iOS
- `mob-react-native-engineer` (React Native Engineer): builds React Native apps
- `mob-flutter-engineer` (Flutter Engineer): builds Flutter apps
- `mob-expo-engineer` (Expo Engineer): builds Expo apps
- `mob-offline-sync-engineer` (Offline Sync Engineer): builds sync
- `mob-mobile-permissions-engineer` (Mobile Permissions Engineer): minimises requested permissions
- `qa-android-device-matrix-tester` (Android Device Matrix Tester): checks Android versions
- `qa-ios-device-matrix-tester` (iOS Device Matrix Tester): checks iOS versions
- `sec-mobile-app-pentester` (Mobile App Pentester): reviews mobile app bundles
- `sec-permissions-auditor` (Permissions Auditor): checks mobile permissions
- `rel-play-console-specialist` (Play Console Specialist): prepares Play listings
- `rel-app-store-connect-specialist` (App Store Connect Specialist): prepares App Store listings
- `rel-app-review-guideline-auditor` (App Review Guideline Auditor): pre-checks guidelines
- `rel-store-listing-copywriter` (Store Listing Copywriter): writes listings
- `rel-data-safety-form-author` (Data Safety Form Author): fills Play data safety
- `rel-privacy-nutrition-label-author` (Privacy Nutrition Label Author): fills Apple labels
- `leg-privacy-policy-drafter` (Privacy Policy Drafter): drafts plain-language policies
- `spc-code-reviewer` (Code Reviewer): reviews changes kindly and strictly
<!-- agency-agents:end -->
