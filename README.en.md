# LayoutGuard

An offline Persian keyboard layout converter for GNOME, with experimental wrong-layout detection and a native Quick Settings entry.

**Status: 0.1.0 preview — not validated for global input on a live GNOME session.** The converter and core tests have run; global keyboard coverage, live alert timing, Shell integration and session lifecycle tests remain pending. The guard is disabled by default. Do not treat this preview as a reliable global layout detector.

[فارسی — زبان پیش‌فرض](README.md) · [Installation](docs/installation.md) · [Architecture](docs/architecture.md) · [Testing](docs/testing.md) · [Privacy](docs/security.md)

## Convert

```text
fh hsjthni hc rhfgdj
↓
با استفاده از قابلیت
```

Open LayoutGuard from applications or click its Quick Settings tile. Paste multiple lines, choose **تبدیل به فارسی**, then **کپی متن**. Clear empties both buffers. Text never leaves the computer, unless you explicitly copy it and paste elsewhere.

The mapping follows the physical US → XKB `ir(pes)` keyboard, not translation. ASCII digits and whitespace remain intact. Shift and Caps Lock cannot be distinguished from pasted uppercase text: use the Caps Lock option when appropriate. Punctuation keys also produce Persian letters; use “preserve punctuation” when literal punctuation must stay unchanged, accepting that those keys will then not become Persian letters.

## Install / remove

GNOME Shell 50, GJS, GTK4, libadwaita, GStreamer (audiotestsrc/autoaudiosink), GLib tools, Python 3 and GNOME Extensions CLI are required. No root access, input-device permissions or network access are used by the application.

```sh
sh scripts/install.sh
```

Log out and back in when installing a new UUID. No automatic logout is performed. The converter is available immediately from applications. Open the tile's arrow menu to enable the experimental guard for non-sensitive test text.

```sh
sh scripts/uninstall.sh
```

## Detection boundaries

The preview observes `global.stage::captured-event`; client delivery on the target Wayland session is **not yet proven**. No input interception fallback, evdev access, global accessibility monitor, root service or IBus replacement is installed. A small original vocabulary checks complete words conservatively; the confidence value is a heuristic score, not a calibrated probability. Unknown Persian words can be missed and false positives remain possible.

Terminal and code-editor windows are excluded conservatively. Known password purposes are skipped where available, but complete password-field identification across clients is impossible here. Keep the guard off for sensitive typing. No typed content is written to logs or files. The converter clipboard is intentionally outside this promise: copying places output on the normal system clipboard, which clipboard managers may retain.

An accepted warning starts one GStreamer stream in one short-lived GJS helper. Input inactivity schedules a 3000 ms timeout; actual delivery can be later under system load. Layout/focus change, lock, disable, navigation or deletion stops the warning and/or resets context. There is no per-key process, polling loop, Node runtime or Python daemon.

## Development

```sh
node --test tests/*.test.js
gjs -m converter/main.js --self-test
python3 scripts/build.py
```

The ZIP is produced under `dist/`. See [development](docs/development.md), [contributing](CONTRIBUTING.md) and [third-party notices](THIRD_PARTY_NOTICES.md). License: GPL-3.0-or-later.

Clone: `git clone https://github.com/alimot0077/LayoutGuard.git`, then `cd LayoutGuard` and `sh scripts/install.sh`. The converter defaults to Persian. Use its two-second sound test button to test audio independently.
