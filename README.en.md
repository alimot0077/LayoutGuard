# LayoutGuard — Fix Persian text typed with the wrong keyboard layout on Ubuntu

**Meant to type Persian, but your keyboard was still set to English? LayoutGuard recovers the Persian text so you do not have to retype it.** It is a free, open-source, offline keyboard layout converter for Linux and GNOME. For example, it converts `sghl` to `سلام` using physical key positions.

The application interface and default README are in Persian. [فارسی](README.md) · [Installation](#install-on-ubuntu) · [Usage](#recover-your-persian-text) · [Experimental alert](#experimental-wrong-layout-warning)

## The problem it solves

You finish typing a Persian message or email and notice the keyboard was on US English. Instead of deleting the text, paste it into LayoutGuard:

```text
Typed with the wrong layout: fh hsjthni hc rhfgdj
Recovered Persian:          با استفاده از قابلیت
```

LayoutGuard remaps each character from the US keyboard to standard Persian XKB `ir(pes)`. It is intended for Persian/Farsi and English bilingual users on Ubuntu who need to fix text typed before switching keyboard language.

## Current features

- Manual US English → Persian keyboard layout conversion.
- Multiline input and output, preserving whitespace, paragraph breaks and ASCII digits.
- Native GTK4/libadwaita window with Convert, Copy and Clear; Persian interface by default.
- A GNOME Quick Settings entry that opens the converter; packaged for GNOME Shell 50.
- Offline processing without an AI model, cloud API, account or telemetry. Typed content is not written to application logs or files.
- An independent two-second sound test button to check audio without relying on input detection.

**Release status: 0.1 preview.** Core conversion/detection tests, the GTK4 self-test and a GLib timer test have run. Physical-key coverage across Wayland clients, live Quick Settings behavior and complete automatic audible alerts remain unverified. [Exact test status](docs/testing.md)

## Recover your Persian text

1. Open LayoutGuard from applications, or from Quick Settings once the extension is loaded.
2. Paste the portion typed with the wrong keyboard layout.
3. Click **تبدیل به فارسی** (Convert to Persian).
4. Click **کپی متن** (Copy text), then paste the result into your original message or document.

Conversion happens in LayoutGuard's own window. It does not select or rewrite text inside other applications.

Uppercase pasted text cannot identify whether Shift or Caps Lock was used. Select the Caps Lock option when appropriate. Physical Shift mappings include Persian characters such as `آ` and `ژ`. Some English punctuation keys become Persian letters, such as `;` → `ک`. The preserve-punctuation option leaves those symbols unchanged instead of converting them into letters. ASCII digits remain unchanged in both modes.

## Install on Ubuntu

Requirements: **GNOME Shell 50** for the extension, GJS, GTK4, libadwaita, GStreamer with the required audio plugins, GLib tools, Python 3 for building/installing, and the `gnome-extensions` CLI. Node.js is needed only for development tests. The installer does not install missing system dependencies automatically.

```sh
git clone https://github.com/alimot0077/LayoutGuard.git
cd LayoutGuard
sh scripts/install.sh
```

Alternatively, use **Code → Download ZIP**, extract the source and run `sh scripts/install.sh` from that directory.

The converter is available from applications. **Log out and back in once** for GNOME to discover the new extension and its Quick Settings entry. Installation is per-user and does not require root or input-device access. Installed runtime files are copied outside the source checkout.

[Installation and removal details](docs/installation.md) · [Troubleshooting](docs/troubleshooting.md)

## Experimental wrong-layout warning

LayoutGuard also includes an experimental guard intended to detect **Persian typed while the English keyboard layout is active** and play an audible warning. It uses complete words and a small original local vocabulary to distinguish candidate Persian from intentional English. Random letters are not sufficient evidence.

**The guard is off by default.** It observes typing through GNOME Shell's input-method path (the same route GNOME uses to read what you type into application text fields), not a raw device keylogger. This covers standard text fields across most Wayland clients, but clients that bypass the text-input protocol may not be covered, so confirm coverage per application with the count-only diagnostics. Password and terminal fields that report their purpose are excluded, and terminal and code-editor windows are skipped — but some clients never report a purpose, so keep the guard off during sensitive typing. There is no automatic keyboard switching or in-place text correction.

For non-sensitive testing after login, enable the guard in LayoutGuard's arrow menu and physically type `fh hsjthni hc rhfgdj ` with a trailing space and US English selected. The intended warning stops after a 3000 ms inactivity timeout, layout change, lock or disable. A real GLib timer test with mock audio checks inactivity behavior; full audible integration and actual client-key delivery still need testing. Use the converter's sound-test button to test audio separately.

## Privacy

Text is processed in memory. The guard buffer is limited to 256 characters and reset on inactivity and context changes. No input text is sent online or stored in application files/logs. Copy deliberately places output on the normal system clipboard, where clipboard managers may retain it.

Password fields cannot be identified reliably across all applications. Keep the experimental guard off during sensitive typing. [Privacy and security limitations](docs/security.md)

## FAQ

**Is this an English-to-Persian translator?** No. It recovers Persian from keystrokes made with the wrong layout. It does not translate `hello` into `سلام` or transliterate Finglish such as `salam`.

**Does it convert Persian to English too?** This version converts only US English-layout text to standard Persian.

**Does it work offline?** Yes. Conversion and detection run locally; downloading the source requires an internet connection.

**Does it support every Linux desktop?** The extension currently declares GNOME Shell 50 only. Other Shell versions and desktops are unverified.

**Does it switch keyboard language automatically?** No. Conversion is manual; the experimental guard is intended only to warn.

## Uninstall

Run from the source directory:

```sh
sh scripts/uninstall.sh
```

This removes the installed extension, launcher and application settings. Downloaded source and separately saved ZIP copies remain.

## Development

```sh
node --test tests/*.test.js
python3 scripts/build.py
```

The second command produces an installable GNOME Extension ZIP under `dist/`. See [architecture](docs/architecture.md), [development](docs/development.md), [contributing](CONTRIBUTING.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

**License: GPL-3.0-or-later.**
