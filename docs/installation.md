# Install, use and completely remove

Run `sh scripts/install.sh` from the extracted source tree, as your normal desktop user. The installer verifies GNOME 50, builds the ZIP, installs it under the user data directory, preserves other extensions/settings, adds this UUID to the enabled list and generates a local application launcher. It downloads nothing and changes no global Git settings.

A newly installed extension may require one logout/login before GNOME recognizes it. Save work first and do that manually. Do not kill or restart GNOME Shell on Wayland.

Launch **LayoutGuard** from applications immediately; after login its tile appears in Quick Settings. Click the tile to convert text. The arrow menu enables/disables the experimental guard. It starts disabled because global coverage has not been validated. Explicitly enabling it is remembered by GSettings for future logins; no window opens automatically.

For preview validation, use only public dummy text and follow `docs/testing.md`. No root account, input-group access, device access or key injection is required.

Build only: `python3 scripts/build.py`. The installable ZIP is in `dist/`.

Remove: `sh scripts/uninstall.sh`. This disables the extension, removes its enabled/disabled-list entries, application launcher, installed extension and own settings subtree. Other extensions are untouched. The source checkout and user-created ZIP copies remain; remove those manually when no longer needed. Close any converter launched directly from the source tree separately. Copied clipboard data remains subject to your desktop clipboard manager.
