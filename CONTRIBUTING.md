# Contributing

Keep scope to Persian wrong-layout detection and physical-key conversion. Use dummy public text in tests. Do not submit logs or screenshots containing personal information, credentials, typed private text, local paths or machine identities.

Run `node --test tests/*.test.js`; for UI changes also run the GJS self-test and test copy/clear/reopen manually. For Shell/input changes, provide a truthful GNOME/session coverage report with the checks actually run. Never claim global Wayland input coverage without physical-key tests in client applications.

All contributions must be compatible with GPL-3.0-or-later. Record third-party data source and license before adding it. Prefer conservative detection and bounded event-driven state; do not add cloud APIs, telemetry, polling, privilege escalation or general input recording.
