# Changelog

## 0.2.0 preview

- Replace the non-working `global.stage::captured-event` capture source with the GNOME input-method path (`Main.inputMethod` `vfunc_filter_key_event` wrapper), which actually sees typing routed to application text fields on Wayland. Observation always delegates to the original handler, so text input is never altered.
- Exclude password/terminal content purposes reported by the input method, in addition to the existing window-class exclusions.
- Diagnostics now report a fifth field, the active capture source (`input-method` or `stage-only`).
- Global coverage still requires per-client verification; guard remains off by default.

## 0.1.0 preview

- Physical US to standard XKB Persian conversion, with multiline GTK4 UI, copy and clear.
- Conservative local vocabulary-based candidate detector, bounded memory and audio helper.
- GNOME 50 Quick Settings entry and user-local install/remove/build scripts.
- Global physical-input and desktop integration acceptance remains pending; guard defaults off.
