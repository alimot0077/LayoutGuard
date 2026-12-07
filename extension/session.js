// SPDX-License-Identifier: GPL-3.0-or-later
import GLib from 'gi://GLib';
import {BufferState} from './detection/core.js';

/** Owns exactly one inactivity timer and bounded, transient detection state. */
export class GuardSession {
    constructor(audio) {
        this.audio = audio;
        this.buffer = new BufferState();
        this.timer = 0;
    }

    key(char) {
        this.buffer.key(char);
        this._arm();
        if (/\s/u.test(char)) {
            if (this.buffer.assess('us').warn) this.audio.start();
            else this.audio.stop();
        }
    }

    backspace() {
        this.buffer.backspace();
        this.audio.stop();
        this._arm();
    }

    _arm() {
        if (this.timer) GLib.source_remove(this.timer);
        this.timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 3000, () => {
            this.timer = 0;
            this.reset();
            return GLib.SOURCE_REMOVE;
        });
    }

    reset() {
        if (this.timer) GLib.source_remove(this.timer);
        this.timer = 0;
        this.buffer.reset();
        this.audio.stop();
    }
}
