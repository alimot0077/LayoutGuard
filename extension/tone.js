#!/usr/bin/gjs -m
// SPDX-License-Identifier: GPL-3.0-or-later
// One process/stream per alert, never per keystroke. No keyboard/text access.
import Gst from "gi://Gst";
import GLib from "gi://GLib";
import GLibUnix from "gi://GLibUnix";
import System from "system";
Gst.init(null);
const pipeline = Gst.parse_launch(
  "audiotestsrc wave=sine freq=660 volume=0.07 ! audioconvert ! audioresample ! autoaudiosink",
);
const loop = new GLib.MainLoop(null, false);
let failed = false;
const bus = pipeline.get_bus();
bus.add_signal_watch();
bus.connect("message", (_bus, message) => {
  if (message.type === Gst.MessageType.ERROR) {
    failed = true;
    loop.quit();
  } else if (message.type === Gst.MessageType.EOS) loop.quit();
});
const signals = [2, 15].map((signal) =>
  GLibUnix.signal_add(GLib.PRIORITY_DEFAULT, signal, () => {
    loop.quit();
    return GLib.SOURCE_CONTINUE;
  }),
);
if (ARGV.includes("--self-test") || ARGV.includes("--test-tone"))
  GLib.timeout_add(GLib.PRIORITY_DEFAULT, ARGV.includes("--test-tone") ? 2000 : 150, () => {
    loop.quit();
    return GLib.SOURCE_REMOVE;
  });
try {
  pipeline.set_state(Gst.State.PLAYING);
  loop.run();
} finally {
  pipeline.set_state(Gst.State.NULL);
  bus.remove_signal_watch();
  for (const id of signals) GLib.source_remove(id);
}

if (failed) System.exit(1);
