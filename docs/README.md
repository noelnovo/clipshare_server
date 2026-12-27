# Plusboard Documentation

- [Configuration](configuration.md) — full reference for the server config
  (`config.toml`), connection modes, and mutual TLS.
- [Windows installation](windows.md) — installer, current-user scheduled task,
  firewall, upgrades, and troubleshooting.
- [Connectivity scenarios](connectivity-scenarios.md) — Windows/Linux/Android
  role combinations, LAN versus Wi-Fi Direct, plaintext test setup, and mTLS.
- [Linux setup](linux.md) — LAN serving, existing P2P interfaces, and mTLS
  certificate issuance.
- [Scenario: Windows ↔ Android over Wi-Fi Direct with mTLS](scenarios/windows-android-wifi-direct-mtls.md) — secure direct link.
- [Scenario: Windows ↔ Android on a LAN](scenarios/windows-android-lan.md) — mTLS and plaintext test mode.
- [Scenario: Linux ↔ Android over Wi-Fi Direct](scenarios/linux-android-wifi-direct.md) — OS-formed P2P group plus mTLS.
- [Scenario: Android ↔ Android](scenarios/android-android-wifi-direct.md) — server/client pairing.
- [Scenario: Desktop ↔ Desktop](scenarios/desktop-desktop.md) — Windows/Linux static peers.

## Website and release notes

The website in [`site/`](../site) is built from this directory and from `docs/`
in `plusboard_android`. To add release notes, create `docs/releases/<version>.md`
in the repository being released, with `version`, `date` and `summary` in the
front matter. The release workflow stops if that file is missing and uses it as
the text of the GitHub release.

To see the site locally, clone `plusboard_android` into `site/.android`, then run
`npm ci --ignore-scripts` and `hugo server` in `site/`. The use cases on
the home page are listed in `site/layouts/home.html` and drawn in
`site/assets/ui/scene.tsx`. The promo videos in `promo/` use the same scenes: run
`./render.sh` there to make one video for each use case; their words are in `promo/src/text.ts`. `PLAY=1 ./render.sh` also makes versions with the Google Play badge, to use only when the app is there. The video `all` is the general one: PC to PC, phone to PC and PC to phone. `audio.sh` downloads the music, which is not in this repository.
