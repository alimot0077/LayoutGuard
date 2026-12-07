# Development

Core converter/detector modules are plain ES modules shared by GJS and Node tests. Runtime never uses Node. The vocabulary is original and deliberately small; add audited, properly licensed data only with provenance and a substantially broader evaluation corpus.

To add a layout: generate mappings by physical key position, add a separate layout module and language data, document shift/caps/punctuation ambiguities, add independently specified examples and negative English/code samples, and validate actual desktop input delivery. Do not simply add GNOME versions to metadata without integration tests.

`python3 scripts/generate-keymap.py` derives `data/keymap.js` using the host libxkbcommon and installed US/Persian layout. Review the diff before committing: changing host layout data can change output. Build the distributable with `python3 scripts/build.py`.

The source candidate detector is not finalized until the physical-input gate succeeds. If stage capture cannot see clients, reject it and write a design decision before adding another backend. Do not hook private Shell functions or silently add raw input access.

The preview uses a few Shell implementation APIs (input source manager, known-purpose observation) because no stable cross-client extension API promises the requested global functionality. Revalidate each GNOME release. Quick Settings integration follows the GNOME extension pattern; converter and GStreamer stay outside Shell.
