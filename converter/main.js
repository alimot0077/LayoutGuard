#!/usr/bin/gjs -m
// SPDX-License-Identifier: GPL-3.0-or-later
import Gtk from "gi://Gtk?version=4.0";
import Adw from "gi://Adw?version=1";
import GLib from "gi://GLib";
import Gio from "gi://Gio";
import { convert } from "./core.js";

const app = new Adw.Application({
  application_id: "org.layoutguard.Converter",
});
let window;
app.connect("activate", () => {
  if (window) {
    window.present();
    return;
  }
  window = new Adw.ApplicationWindow({
    application: app,
    title: "LayoutGuard",
    default_width: 560,
    default_height: 480,
  });
  const root = new Gtk.Box({
    orientation: Gtk.Orientation.VERTICAL,
    spacing: 12,
    margin_bottom: 16,
    margin_start: 16,
    margin_end: 16,
  });
  root.append(new Adw.HeaderBar());
  let tone = null;
  const soundTest = new Gtk.Button({label: 'آزمایش صدا (۲ ثانیه)'});
  soundTest.connect('clicked', () => {
    if (tone) return;
    const script = Gio.File.new_for_uri(import.meta.url).get_parent().get_parent().get_child('tone.js');
    const sourceScript = Gio.File.new_for_uri(import.meta.url).get_parent().get_parent().get_child('extension').get_child('tone.js');
    try {
      tone = Gio.Subprocess.new(['gjs', '-m', (script.query_exists(null) ? script : sourceScript).get_path(), '--test-tone'], Gio.SubprocessFlags.NONE);
      soundTest.sensitive = false;
      const child = tone;
      child.wait_async(null, (_child, result) => {
        let ok = false;
        try {child.wait_finish(result); ok = child.get_successful();} catch {}
        tone = null;
        soundTest.sensitive = true;
        soundTest.label = ok ? 'آزمایش دوبارهٔ صدا' : 'خطا در پخش صدا — تلاش دوباره';
      });
    } catch {soundTest.label = 'خطا در اجرای آزمایش صدا';}
  });
  root.append(soundTest);

  root.append(
    new Gtk.Label({ label: "تبدیل چیدمان انگلیسی به فارسی", xalign: 1 }),
  );
  const input = new Gtk.TextView({
    wrap_mode: Gtk.WrapMode.WORD_CHAR,
    vexpand: true,
    top_margin: 10,
    bottom_margin: 10,
    left_margin: 10,
    right_margin: 10,
  });
  const output = new Gtk.TextView({
    wrap_mode: Gtk.WrapMode.WORD_CHAR,
    editable: false,
    vexpand: true,
    top_margin: 10,
    bottom_margin: 10,
    left_margin: 10,
    right_margin: 10,
  });
  const scroll = (view) => {
    const s = new Gtk.ScrolledWindow({
      child: view,
      min_content_height: 110,
      vexpand: true,
    });
    s.add_css_class("card");
    return s;
  };
  root.append(scroll(input));
  const preserve = new Gtk.CheckButton({
    label: "حفظ علائم نگارشی (کلیدهای ک، گ و و تبدیل نمی‌شوند)",
  });
  const caps = new Gtk.CheckButton({
    label: "حروف بزرگ از Caps Lock هستند (نه Shift)",
  });
  root.append(preserve);
  root.append(caps);
  const actions = new Gtk.Box({ spacing: 8, homogeneous: true });
  const convertButton = new Gtk.Button({ label: "تبدیل به فارسی" });
  convertButton.add_css_class("suggested-action");
  const copy = new Gtk.Button({ label: "کپی متن", sensitive: false });
  const clear = new Gtk.Button({ label: "پاک‌کردن" });
  const text = (buffer) =>
    buffer.get_text(buffer.get_start_iter(), buffer.get_end_iter(), false);
  const status = new Gtk.Label({
    label: "متن فقط در حافظهٔ همین پنجره نگهداری می‌شود.",
    wrap: true,
  });
  convertButton.connect("clicked", () => {
    output.buffer.set_text(
      convert(text(input.buffer), {
        punctuation: preserve.active ? "preserve" : "physical",
        capitals: caps.active ? "caps" : "shift",
      }),
      -1,
    );
    copy.sensitive = output.buffer.get_char_count() > 0;
    status.label = "تبدیل انجام شد.";
  });
  copy.connect("clicked", () => {
    window.get_clipboard().set(text(output.buffer));
    status.label = "متن کپی شد.";
  });
  clear.connect("clicked", () => {
    input.buffer.set_text("", -1);
    output.buffer.set_text("", -1);
    copy.sensitive = false;
    status.label = "متن پاک شد.";
  });
  for (const button of [convertButton, copy, clear]) actions.append(button);
  root.append(actions);
  root.append(scroll(output));
  root.append(status);
  window.content = root;
  window.connect("close-request", () => {
    input.buffer.set_text("", -1);
    output.buffer.set_text("", -1);
    if (tone) tone.send_signal(15);
    window = null;
    return false;
  });
  window.present();
  if (ARGV.includes("--self-test")) {
    GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
      input.buffer.set_text("fh hsjthni hc rhfgdj", -1);
      convertButton.emit("clicked");
      if (text(output.buffer) !== "با استفاده از قابلیت")
        throw new Error("GTK conversion failed");
      clear.emit("clicked");
      if (text(input.buffer) || text(output.buffer) || copy.sensitive)
        throw new Error("GTK clear failed");
      print("PASS: GTK4 multiline input, conversion, output and clear");
      window.close();
      return GLib.SOURCE_REMOVE;
    });
  }
});
app.run([]);
