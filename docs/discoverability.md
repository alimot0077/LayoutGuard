# Search intent and project positioning

Qualitative keyword research, 2026-12-07. Search-result wording and comparable tools were reviewed; no keyword-volume, competition-score or ranking dataset was available. Priorities below are editorial judgments about fit to this project's actual behavior, not measured popularity. No search ranking or AI citation is guaranteed.

| Intent | Persian query family | English query family | Placement |
| --- | --- | --- | --- |
| Recover existing text | اصلاح متن تایپ‌شده با زبان اشتباه کیبورد؛ تبدیل متن کیبورد انگلیسی به فارسی | fix text typed with wrong keyboard layout; Persian keyboard layout converter | README title, first paragraph, example |
| Find a Linux application | تبدیل متن اشتباه کیبورد در اوبونتو؛ اصلاح تایپ فارسی در لینوکس | Persian keyboard converter Ubuntu; Farsi keyboard layout fixer Linux | opening copy, install section, repository description |
| Specific symptom | تبدیل sghl به سلام؛ فارسی تایپ کردم انگلیسی شد | typed Persian with English keyboard; recover Persian text without retyping | concrete example, FAQ |
| Local processing | تبدیل آفلاین متن کیبورد به فارسی | offline Persian keyboard converter | features, privacy, FAQ |
| Prevent wrong-layout typing | هشدار زبان اشتباه کیبورد؛ تشخیص اشتباه بودن زبان کیبورد | wrong keyboard layout detection; keyboard language alert GNOME | explicitly experimental section only |

## Research references

These first-party tool pages illustrate wording and user intent; their capabilities are not evidence of LayoutGuard capabilities.

- [Afzargah: تبدیل متن با کیبورد اشتباه](https://afzargah.ir/fa/tools/keyboard-layout-fixer/) — Persian language for recovering mistyped text.
- [AvinTools: اصلاح متن تایپ‌شده با زبان اشتباه کیبورد](https://avintools.ir/fa/tools/keyboard-layout-fixer) — symptom-led wording and `sghl` example.
- [HomiKey](https://amir2139.github.io/HomiKey/) — English “wrong keyboard layout” recovery intent.
- [KeyMagic](https://github.com/kterfan/KeyMagic) — physical-key recovery messaging; a Windows project, not a Linux compatibility reference.

## Editorial decisions

Make Persian the default README and application language; link English near the beginning. Explain the problem before framework details. Include a literal input/output example, supported conversion direction, platform/version requirements, installation/removal commands and direct FAQ answers. Use consistent product identity: LayoutGuard, an offline Persian keyboard layout converter for Ubuntu/GNOME.

Avoid “English to Persian” alone: it can imply translation or Finglish transliteration. Do not advertise automatic keyboard switching, bidirectional conversion, global hotkey rewriting or proven global Wayland detection. Mention audio detection only as experimental. No keyword-stuffing footer, invisible text, fake structured data or unsupported `llms.txt` discovery claims are needed.

Suggested repository topics: persian, farsi, ubuntu, linux, gnome, gnome-shell-extension, keyboard-layout, keyboard-layout-converter, wrong-keyboard-layout, offline, gtk4, gjs.
