# Architecture and feasibility gate

The converter is independent of monitoring and uses shared, side-effect-free ES modules. A GNOME QuickMenuToggle opens a separate on-demand GTK4/libadwaita process; its arrow menu contains the experimental guard switch. No extra top-bar icon is created.

## Global keyboard feasibility: unresolved

The first live-session probe could not be activated: the session had not discovered the newly installed extension. GNOME 50's installed source explicitly deprecates `ReloadExtension`; D-Bus reload did not work, and enabling an unknown UUID failed. Shell D-Bus Eval is disabled and was not enabled. The installation therefore schedules activation for the next login; the desktop session is never restarted automatically.

The preview contains an **unproven candidate** event source (`global.stage::captured-event`), not a claim that Wayland client input is visible. This choice must be accepted or rejected using the count-only diagnostics after login, in browser, terminal and editor. Counts have no text or window titles. Browser automation dispatches are not proof of physical keyboard coverage.

If client typing does not increment clientKeyEvents, the candidate is rejected. Do not label the guard functional and do not silently install evdev, accessibility interception, input-group privileges, an IBus replacement or a keyboard hook. A different input-method architecture needs an explicit documented decision about coverage and password handling.

## Candidate event flow

Key press → locked/Shell-focus check → aggregate counter → enabled/layout/context checks → 256-character in-memory buffer → score on completed words → at most one audio helper/stream. A single GLib timeout with a 3000 ms interval resets the buffer and stops sound; OS scheduling can delay actual delivery. Source/focus change, navigation, lock and disable also reset. Events are never consumed, rewritten or injected.

Layout comes from GNOME's input source manager, not a stale GSettings index. Only unmodified US XKB input is a candidate. Terminals and code editors are excluded. Mixed Persian, URLs, code syntax, short input and common English are conservatively suppressed.

Audio is outside Shell to isolate GStreamer initialization and backend errors. Helpers never receive text. The manager waits for the old helper to exit before another stream starts; errors do not cause a respawn loop.

## API references

- GNOME Quick Settings: https://gjs.guide/extensions/topics/quick-settings.html
- GNOME source: https://gitlab.gnome.org/GNOME/gnome-shell
- XKB source: https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config

Only GNOME 50 is declared. Other versions require explicit API and live-session validation.
