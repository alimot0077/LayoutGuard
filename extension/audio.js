// SPDX-License-Identifier: GPL-3.0-or-later
import Gio from "gi://Gio";
export class AlertAudio {
  constructor(path) {
    this.path = path;
    this.process = null;
    this.wanted = false;
    this.stopping = false;
  }
  start() {
    this.wanted = true;
    if (!this.process) this._launch();
  }
  _launch() {
    try {
      const child = Gio.Subprocess.new(
        ["gjs", "-m", this.path],
        Gio.SubprocessFlags.STDOUT_SILENCE | Gio.SubprocessFlags.STDERR_SILENCE,
      );
      this.process = child;
      this.stopping = false;
      child.wait_async(null, (_child, result) => {
        let success = false;
        try {
          child.wait_finish(result);
          success = child.get_successful();
        } catch {}
        const restart = this.stopping && this.wanted;
        if (this.process === child) {
          this.process = null;
          this.stopping = false;
        }
        // A failed audio backend never starts a respawn loop.
        if (restart) this._launch();
        else if (!success) this.wanted = false;
      });
    } catch {
      this.process = null;
      this.wanted = false;
    }
  }
  stop() {
    this.wanted = false;
    if (this.process && !this.stopping) {
      this.stopping = true;
      this.process.send_signal(15);
    }
  }
}
