# Architecture and feasibility gate

The converter is independent of monitoring and uses shared, side-effect-free ES modules. A GNOME QuickMenuToggle opens a separate on-demand GTK4/libadwaita process; its arrow menu contains the experimental guard switch. No extra top-bar icon is created.

## Global keyboard coverage: input-method path

The earlier preview tried `global.stage::captured-event` as the event source. On GNOME 50 Wayland this does not see keys routed to focused application clients: Mutter's event filter delivers those keys to the client and stops propagation before the Shell stage emits `captured-event`, so the stage only sees keys when focus is on the Shell itself (overview search and similar). That candidate is therefore **rejected** for application coverage.

The current capture source is GNOME Shell's own input-method handler. The Shell runs inside the Wayland compositor and owns the `Clutter.InputMethod` (`Main.inputMethod`) that application text fields talk to through the Wayland text-input protocol. The extension wraps `vfunc_filter_key_event` on that object, observes the key, and then always delegates to the original handler and returns its verdict. Key events are never consumed, rewritten or injected, and text input is unaffected whether or not observation succeeds.

This path is the same route GNOME already uses to learn what you type, so it covers standard text fields across most Wayland clients without a raw device keylogger. Its scope is also its limit:

- It only fires when a text field has input-method focus. Clients that bypass the text-input protocol, draw their own fields, or run under XWayland without IME support may not be covered.
- The guard still runs only for unmodified `us` XKB input and skips terminals and code editors by window class.
- Password and terminal **content purposes** reported by the client are excluded directly from the input method, which is a stronger password signal than the window-class guess — but some clients never report a purpose, so sensitive typing must not rely on it.

Coverage must still be confirmed per client using the count-only diagnostics after login (browser, chat, editor, password field). Counts have no text or window titles. Browser automation dispatches are not proof of physical keyboard coverage. Do not silently install evdev, accessibility interception, input-group privileges, an IBus replacement or a keyboard hook; any such change needs an explicit documented decision about coverage and password handling.

## Event flow

Key press into a focused text field → GNOME input method → LayoutGuard observer → locked check → aggregate counter → enabled/layout/context/purpose checks → 256-character in-memory buffer → score on completed words → at most one audio helper/stream → original IM handler runs normally. A single GLib timeout with a 3000 ms interval resets the buffer and stops sound; OS scheduling can delay actual delivery. Source/focus change, navigation, lock and disable also reset.

Layout comes from GNOME's input source manager, not a stale GSettings index. Only unmodified US XKB input is a candidate. Terminals and code editors are excluded. Mixed Persian, URLs, code syntax, short input and common English are conservatively suppressed.

Audio is outside Shell to isolate GStreamer initialization and backend errors. Helpers never receive text. The manager waits for the old helper to exit before another stream starts; errors do not cause a respawn loop.

## API references

- GNOME Quick Settings: https://gjs.guide/extensions/topics/quick-settings.html
- GNOME source: https://gitlab.gnome.org/GNOME/gnome-shell
- XKB source: https://gitlab.freedesktop.org/xkeyboard-config/xkeyboard-config

Only GNOME 50 is declared. Other versions require explicit API and live-session validation.
