// SPDX-License-Identifier: GPL-3.0-or-later
import test from "node:test";
import assert from "node:assert/strict";
import { convert } from "../converter/core.js";
import { assess, BufferState } from "../detection/core.js";
import { PHYSICAL_MAP } from "../data/keymap.js";
test("required phrase", () =>
  assert.equal(convert("fh hsjthni hc rhfgdj"), "با استفاده از قابلیت"));
test("real phrases", () => {
  assert.equal(convert("sghl"), "سلام");
  assert.equal(convert("ldo,hil ljk thvsd fk,dsl"), "میخواهم متن فارسی بنویسم");
  assert.equal(convert("hdk d; jlvdk hsj"), "این یک تمرین است");
});
test("whitespace, numbers and existing Persian", () =>
  assert.equal(convert("sghl\n\n123\tسلام"), "سلام\n\n123\tسلام"));
test("Shift and Caps Lock have distinct meanings", () => {
  assert.equal(convert("C"), "ژ");
  assert.equal(convert("H"), "آ");
  assert.equal(convert("SGHL", { capitals: "caps" }), "سلام");
  assert.equal(convert("sghl!", { punctuation: "preserve" }), "سلام!");
  assert.equal(convert(";',?"), "کگو؟");
});
test("mapping covers printable letters", () => {
  for (const c of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ")
    assert.ok(PHYSICAL_MAP[c]);
});
test("wrong layout phrases", () => {
  for (const s of [
    "fh hsjthni hc rhfgdj ",
    "sghl n,sj lk ",
    "hdk ljk thvsd hsj ",
  ])
    assert.equal(assess(s).warn, true, s);
});
test("intentional English, code, URLs, commands and mixed input", () => {
  for (const s of [
    "hello world this is a test ",
    "please open the new file ",
    "https://example.test/a/b ",
    "git status --short ",
    "sudo apt install package ",
    "const foo = hello; ",
    "fh hsjthni سلام ",
    "123 456 789 ",
    "API CPU GPU ",
    "fh hc ",
    "hi my friend ",
  ])
    assert.equal(assess(s).warn, false, s);
  assert.equal(assess("fh hsjthni hc rhfgdj ", "ir").warn, false);
});
test("bounded memory and reset", () => {
  const s = new BufferState();
  for (let i = 0; i < 1000; i++) s.key("a");
  assert.equal(s.text.length, 256);
  s.backspace();
  assert.equal(s.text.length, 255);
  s.reset();
  assert.equal(s.text, "");
});
