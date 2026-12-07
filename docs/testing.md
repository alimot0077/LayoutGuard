# Validation status — preview

Only executed checks are marked passed. This is not a production acceptance report.

| Check | Result |
| --- | --- |
| Required phrase `fh hsjthni hc rhfgdj` | Passed core test |
| Additional Persian phrases, multiline text, digits, Shift, Caps Lock | Passed core tests |
| Conservative English/URL/code/command/mixed/short samples | Passed small synthetic regression set |
| Buffer bound, backspace and reset | Passed core tests |
| GTK4 multiline widgets, conversion and clear | Passed actual GTK self-test |
| GStreamer pipeline start/stop | Passed 2-second worker run; human audibility not confirmed |
| GLib guard timer and warning state | Passed GJS integration test with mock audio: active before 3 s, stopped by 3150 ms, buffer cleared, reset and restart |
| Quick Settings visible and functional | Pending login |
| Physical key coverage in browser/terminal/editor | Pending login and real input |
| Alert starts, no overlap, stops on source change/lock/disable/3 s | Pending live session |
| Logout/login, reboot, repeated enable/disable, long-run RAM/leak check | Not run |
| Broad language calibration / measured accuracy | Not run |
| Idle Shell CPU and incremental RAM | Not measured |
| Public release | Blocked on live acceptance |

## Reproduce core checks

```sh
node --test tests/*.test.js
gjs -m converter/main.js --self-test
gjs -m extension/tone.js --self-test
```

The last command briefly plays a quiet test tone. A successful exit checks pipeline lifetime, not human audibility or 3-second integration.

## Physical-input feasibility gate

After login, run `sh scripts/diagnostics.sh`. Its tuple is (client key count, Shell key count, guard enabled, alert helper active, capture source). The capture source should read `input-method`. Note the baseline. Type a **public dummy phrase** physically in a blank browser text field, in a terminal **without executing it**, and in a text editor. Read counters after each. No text is recorded. Do not infer success from Shell overview typing, injected browser events, or counts already present before each test.

If client key count does not increase for an application, document that exact gap and reject global-coverage claims. The helper is an aggregate counter; unrelated physical keystrokes can also increase it, so isolate each test manually.

Only after coverage succeeds, enable the experimental guard and type `fh hsjthni hc rhfgdj ` including a trailing space. Verify audible warning, stop after 3 seconds idle, immediately on switching to Persian, on guard disable and lock. Real English, Persian input, URLs, commands and mixed input must not alert; terminal/editor exclusion is intentional. Test repeated start/stop and converter copy/clear/reopen. Restart/logout tests must be user-controlled to avoid losing work.

The tiny vocabulary is intentionally conservative. Passing the listed examples does not establish a general false-positive or recall rate.

The converter includes a two-second **آزمایش صدا** button independent of global input detection. A successful audio process exit does not prove the user heard it. The timer test uses the real GuardSession module and GLib loop, with a mock audio sink; physical-key delivery and audible detection integration remain pending.
