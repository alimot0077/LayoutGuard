// SPDX-License-Identifier: GPL-3.0-or-later
import Clutter from "gi://Clutter";
import Gio from "gi://Gio";
import GObject from "gi://GObject";
import IBus from "gi://IBus";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import * as QuickSettings from "resource:///org/gnome/shell/ui/quickSettings.js";
import * as PopupMenu from "resource:///org/gnome/shell/ui/popupMenu.js";
import * as Keyboard from "resource:///org/gnome/shell/ui/status/keyboard.js";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import { GuardSession } from "./session.js";
import { AlertAudio } from "./audio.js";
const Indicator = GObject.registerClass(
  class LayoutGuardIndicator extends QuickSettings.SystemIndicator {},
);
const XML =
  '<node><interface name="org.layoutguard.Diagnostics"><method name="Counts"><arg type="u" direction="out" name="clientKeyEvents"/><arg type="u" direction="out" name="shellKeyEvents"/><arg type="b" direction="out" name="guardEnabled"/><arg type="b" direction="out" name="alertActive"/></method></interface></node>';

export default class LayoutGuard extends Extension {
  enable() {
    this._settings = this.getSettings();
    this._audio = new AlertAudio(`${this.path}/tone.js`);
    this._session = new GuardSession(this._audio);
    this._clientCount = 0;
    this._shellCount = 0;
    this._signals = [];
    this._converter = null;
    this._sources = Keyboard.getInputSourceManager();
    this._indicator = new Indicator();
    this._tile = new QuickSettings.QuickMenuToggle({
      title: "LayoutGuard",
      subtitle: "آزمایشی · محافظ خاموش",
      iconName: "input-keyboard-symbolic",
      toggleMode: false,
    });
    this._tile.connect("clicked", () => {
      Main.panel.statusArea.quickSettings.menu.close();
      this._openConverter();
    });
    const toggle = new PopupMenu.PopupSwitchMenuItem(
      "محافظ کیبورد (آزمایشی)",
      this._settings.get_boolean("guard-enabled"),
    );
    toggle.connect("toggled", (_item, state) =>
      this._settings.set_boolean("guard-enabled", state),
    );
    this._tile.menu.setHeader(
      "input-keyboard-symbolic",
      "LayoutGuard",
      "پوشش سراسری کلیدها هنوز تأیید نشده است",
    );
    this._tile.menu.addMenuItem(toggle);
    this._tile.menu.addAction("تبدیل متن", () => {
      Main.panel.statusArea.quickSettings.menu.close();
      this._openConverter();
    });
    this._indicator.quickSettingsItems.push(this._tile);
    Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);
    const listen = (object, signal, callback) =>
      this._signals.push([object, object.connect(signal, callback)]);
    listen(this._settings, "changed::guard-enabled", () => {
      toggle.setToggleState(this._settings.get_boolean("guard-enabled"));
      this._reset();
      this._update();
    });
    listen(this._sources, "current-source-changed", () => this._reset());
    listen(global.display, "notify::focus-window", () => this._reset());
    listen(Main.sessionMode, "updated", () => {
      this._reset();
      this._update();
    });
    // Observe counts even with guard disabled; never buffer text in that mode.
    listen(global.stage, "captured-event", (_stage, event) =>
      this._event(event),
    );
    this._bus = Gio.DBusExportedObject.wrapJSObject(XML, {
      Counts: () => [
        this._clientCount,
        this._shellCount,
        this._settings.get_boolean("guard-enabled"),
        Boolean(this._audio.process),
      ],
    });
    this._bus.export(Gio.DBus.session, "/org/layoutguard/Diagnostics");
    this._update();
  }
  _update() {
    const on =
      this._settings.get_boolean("guard-enabled") && !Main.sessionMode.isLocked;
    this._tile.checked = on;
    this._tile.subtitle = on ? "آزمایشی · محافظ روشن" : "آزمایشی · محافظ خاموش";
  }
  _event(event) {
    if (
      event.type() !== Clutter.EventType.KEY_PRESS ||
      Main.sessionMode.isLocked
    )
      return Clutter.EVENT_PROPAGATE;
    if (global.stage.get_key_focus()) {
      this._shellCount++;
      this._reset();
      return Clutter.EVENT_PROPAGATE;
    }
    this._clientCount = Math.min(0xffffffff, this._clientCount + 1);
    if (!this._settings.get_boolean("guard-enabled"))
      return Clutter.EVENT_PROPAGATE;
    const source = this._sources.currentSource;
    const window = global.display.focus_window;
    // Conservative exclusions: commands/editing contexts cannot be reliably
    // distinguished from prose; drop the entire context rather than guess.
    if (
      source?.type !== "xkb" ||
      source.id !== "us" ||
      !window ||
      /terminal|console|ptyxis|tilix|alacritty|kitty|code|codium|jetbrains|emacs|vim/i.test(
        window.get_wm_class() ?? "",
      )
    ) {
      this._reset();
      return Clutter.EVENT_PROPAGATE;
    }
    // Known password/PIN purposes only. This is not a universal password
    // detector: some clients never expose a purpose to GNOME Shell.
    const purpose = Main.inputMethod?._purpose;
    if (
      purpose === IBus.InputPurpose.PASSWORD ||
      purpose === IBus.InputPurpose.TERMINAL
    ) {
      this._reset();
      return Clutter.EVENT_PROPAGATE;
    }
    const modifiers = event.get_state();
    if (
      modifiers &
      (Clutter.ModifierType.CONTROL_MASK |
        Clutter.ModifierType.MOD1_MASK |
        Clutter.ModifierType.SUPER_MASK)
    ) {
      this._reset();
      return Clutter.EVENT_PROPAGATE;
    }
    const symbol = event.get_key_symbol();
    if (symbol === Clutter.KEY_BackSpace) {
      this._session.backspace();
    } else if (
      symbol === Clutter.KEY_Return ||
      symbol === Clutter.KEY_Escape ||
      symbol === Clutter.KEY_Tab ||
      [
        Clutter.KEY_Left,
        Clutter.KEY_Right,
        Clutter.KEY_Up,
        Clutter.KEY_Down,
        Clutter.KEY_Home,
        Clutter.KEY_End,
        Clutter.KEY_Delete,
      ].includes(symbol)
    )
      this._reset();
    else {
      const code = event.get_key_unicode();
      if (code >= 32 && code < 127) {
        const char = String.fromCodePoint(code);
        this._session.key(char);
      } else if (code > 127) this._reset();
    }
    return Clutter.EVENT_PROPAGATE;
  }
  _reset() {
    this._session?.reset();
  }
  _openConverter() {
    if (this._converter) return;
    try {
      const child = Gio.Subprocess.new(
        ["gjs", "-m", `${this.path}/converter/main.js`],
        Gio.SubprocessFlags.STDOUT_SILENCE | Gio.SubprocessFlags.STDERR_SILENCE,
      );
      this._converter = child;
      child.wait_async(null, (_child, result) => {
        try {
          child.wait_finish(result);
        } catch {}
        if (this._converter === child) this._converter = null;
      });
    } catch {
      Main.notify(
        "LayoutGuard",
        "GTK4 / libadwaita converter could not start.",
      );
    }
  }
  disable() {
    for (const [object, id] of this._signals ?? []) object.disconnect(id);
    this._signals = [];
    this._reset();
    this._bus?.unexport();
    this._bus = null;
    if (this._converter) {
      this._converter.send_signal(15);
      this._converter = null;
    }
    this._tile?.destroy();
    this._indicator?.destroy();
    this._tile = null;
    this._indicator = null;
    this._settings = null;
    this._sources = null;
    this._audio = null;
    this._session = null;
  }
}
