# Desktop app

A native app for **macOS, Linux and Windows**, built with web technologies in a native shell. It shares its UI with the public dashboard.

![Overview](assets/screens/overview.jpg)

## What it does
- **Overview, Guide, Agents, Skills, Design, Projects, Live**: everything the dashboard shows, offline. The **Guide** tab has the animated explainers (click one to open it full size, arrow keys to browse) and links to every written guide.
- **Install**: put any division or single role into 15 AI tools (user or project scope, dry run first).
- **Run**: start the daily pipeline with the mock, auto-failover or Claude-only backend and watch a live, redacted log.
- **Providers**: add keys (stored in your system keychain), reorder providers, pick the failover strategy.
- **Runner**: run any of the 2,071 skills from a form.

Native glass: macOS vibrancy with an inset title bar; Windows 11 acrylic; a CSS glass fallback elsewhere.

## Install on a Mac
1. Download the `.dmg` from the [latest release](https://github.com/ArjunKheni/autonomous-software-agency/releases/latest).
2. Open it and drag **Autonomous Software Agency** into Applications.
3. The build is **unsigned** (no paid Apple developer certificate), so the first launch needs one extra step: right-click the app, choose **Open**, then **Open** again. Or run:
```bash
xattr -dr com.apple.quarantine "/Applications/Autonomous Software Agency.app"
```
You also need Python 3.9+ for the Run and Runner tabs (macOS: `xcode-select --install` or python.org).

## Build it yourself
```bash
cd desktop
npm install
npm start          # run in development
npm run dist       # package for the OS you are on (dmg/zip, AppImage/deb, or exe)
```
CI builds all three on every `v*` tag (`.github/workflows/desktop-release.yml`).

## Security
Context isolation, sandboxed page with no Node access, strict CSP, locked navigation, invoke-only IPC with an allow-list, https-only external links, keys encrypted by the OS keychain and redacted from logs. See [Security model](SECURITY-MODEL.md).

## Screens
| | |
|---|---|
| ![Agents](assets/screens/agents.jpg) | ![Design](assets/screens/design.jpg) |
| ![Guide](assets/screens/how.jpg) | ![Live](assets/screens/live.jpg) |
