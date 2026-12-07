# Troubleshooting

**No tile after installation:** Save work and log out/back in once. GNOME 50 does not hot-discover this installation and its D-Bus ReloadExtension is deprecated. Do not enable unsafe Shell Eval or restart Shell on Wayland. Check `gnome-extensions info layoutguard@layoutguard.local`.

**Tile works, no warning:** The guard starts disabled, requires complete words and a trailing space, and ignores non-US layouts and excluded contexts. Global physical-key delivery is unverified. Run count-only diagnostics and follow the feasibility gate; never assume Shell events cover clients. Unknown vocabulary can also suppress warnings.

**English/punctuation converts oddly:** This is a physical mapping, not translation. Distinguish Shift from Caps Lock with the checkbox. Punctuation keys overlap Persian letters, so choose the preservation option deliberately.

**Converter does not open:** Verify GJS can load Gtk 4 and Adw 1 and run `gjs -m converter/main.js`. No Electron/browser runtime is involved.

**No audio:** Verify GStreamer has audiotestsrc, audioconvert, audioresample and autoaudiosink and the desktop audio session is available. The tone is quiet. Do not share full system journals or machine inventory in public reports; describe the error with dummy data.

**Extension reports an error:** Disable it, preserve only the relevant non-sensitive error message and report GNOME major version. Do not publish typed text, application/window titles, account identifiers, absolute local paths or host details.
