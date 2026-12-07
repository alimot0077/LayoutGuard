// SPDX-License-Identifier: GPL-3.0-or-later
import { PHYSICAL_MAP } from "../data/keymap.js";
/** Physical US -> standard XKB Persian. Digits and whitespace stay unchanged.
 * punctuation=preserve keeps ASCII punctuation (ambiguous with letter keys).
 * capitals=caps treats uppercase as Caps Lock, otherwise as actual Shift.
 */
export function convert(
  text,
  { punctuation = "physical", capitals = "shift" } = {},
) {
  return Array.from(text, (char) => {
    if (/\s|[0-9]/u.test(char)) return char;
    if (
      punctuation === "preserve" &&
      /[\x21-\x40\x5b-\x60\x7b-\x7e]/u.test(char)
    )
      return char;
    const source = capitals === "caps" ? char.toLowerCase() : char;
    return PHYSICAL_MAP[source] ?? char;
  }).join("");
}
