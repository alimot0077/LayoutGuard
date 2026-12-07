// SPDX-License-Identifier: GPL-3.0-or-later
import { convert } from "../converter/core.js";
import { PERSIAN, ENGLISH } from "../data/lexicon.js";
export const THRESHOLD = 0.88;
const normal = (s) =>
  s
    .replace(/[يى]/gu, "ی")
    .replace(/ك/gu, "ک")
    .replace(/[\u064b-\u065f]/gu, "");
/** Conservative heuristic, not a probability. Ignores incomplete last word. */
export function assess(text, layout = "us", threshold = THRESHOLD) {
  const no = { warn: false, confidence: 0 };
  if (layout !== "us" || /[\u0600-\u06ff]/u.test(text)) return no;
  if (
    /https?:|www\.|\S+@\S+|[{}<>\\=]|\b(?:sudo|git|npm|ssh|curl|python|node|function|const|let|import)\b|(?:^|\s)[./~]\S+/iu.test(
      text,
    )
  )
    return no;
  const complete = text.replace(/\S+$/u, "");
  const words = complete.trim().split(/\s+/u).filter(Boolean).slice(-8);
  if (words.length < 3 || words.join("").length < 10) return no;
  if (words.some((w) => !/^[a-z;',]+$/iu.test(w) || w === w.toUpperCase()))
    return no;
  const english =
    words.filter((w) => ENGLISH.has(w.toLowerCase())).length / words.length;
  if (english > 0.3) return no;
  const mapped = words.map((w) => normal(convert(w, { capitals: "caps" })));
  const recognized = mapped.filter((w) => PERSIAN.has(w));
  const coverage =
    recognized.reduce((n, w) => n + w.length, 0) / mapped.join("").length;
  const ratio = recognized.length / words.length;
  // Two long recognized words plus a short function word are stronger than
  // accidental isolated keyboard mappings. Unknown words reduce confidence.
  if (recognized.filter((w) => w.length >= 3).length < 2) return no;
  const confidence = Math.max(
    0,
    Math.min(1, ratio * 0.65 + coverage * 0.35 - english * 0.8),
  );
  return { warn: confidence >= threshold, confidence };
}
/** No timers or I/O here; Shell owns the one inactivity timer. */
export class BufferState {
  constructor() {
    this.text = "";
  }
  reset() {
    this.text = "";
  }
  key(char) {
    this.text = (this.text + char).slice(-256);
  }
  backspace() {
    this.text = Array.from(this.text).slice(0, -1).join("");
  }
  assess(layout) {
    return assess(this.text, layout);
  }
}
