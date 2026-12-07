# Privacy, security and resource notes

This is a source-based design review and list of unresolved validation items, not an independent security audit or certification.

The application source contains no networking, telemetry, token handling, device access, file-backed typed-text storage or logging of text. Captured candidate text is bounded to 256 characters and reset on inactivity, layout/focus changes, lock and disable. Diagnostic counters contain no text. Disabling disconnects the signal handlers, cancels the timer, stops audio and closes the managed converter.

GNOME extensions run with the authority of the desktop Shell. This is trusted local code, not a sandbox boundary. A user who can modify the installed code can modify its behavior. Buffer clearing in a garbage-collected runtime is not cryptographic memory erasure and cannot defend against memory inspection or swap. Do not claim that sensitive input can never enter memory.

Known password purposes reported to GNOME are excluded where available; client support and purpose propagation are incomplete. Complete password-field detection across all Wayland and XWayland applications is **not guaranteed**. The preview guard starts disabled; keep it off for sensitive typing. Terminal/editor classes are conservatively excluded but are not a security boundary.

The converter holds pasted input/output in memory and clears buffers on close/clear. Clicking Copy deliberately transfers output to the system clipboard. Desktop clipboard managers can retain it after the window closes, and LayoutGuard does not erase the user's clipboard/history.

No subprocess argument contains typed text. GJS helpers receive only fixed code paths. Audio is a single low-volume stream per alert, with process termination and stream cleanup; no per-key spawn or busy polling is implemented. No root install or permission broadening is needed. The generated desktop launcher contains a local path but is created outside the distributable source tree.

## Resource validation limits

Event handling and bounded scoring have no idle polling. This is a source-level observation, **not** a measured Shell CPU/RAM result. GTK runs only on demand; the audio helper runs only for an alert. Long-run leaks, Shell incremental memory, alert scheduling under load and lock/logout races remain unmeasured pending live integration.

## Publication hygiene

The source uses neutral project metadata and no user identity. Runtime diagnostics and machine inventory are not included. Before committing, inspect staged files and scan the complete tree and any Git history for secrets and personal host data. Use a verified GitHub noreply identity locally; do not modify global Git settings or embed credentials in remotes. No commit is created while identity verification or live acceptance is pending.
