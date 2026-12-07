#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
UUID=layoutguard@layoutguard.local
for tool in gjs gnome-extensions glib-compile-schemas python3; do
    command -v "$tool" >/dev/null || { echo "Missing dependency: $tool" >&2; exit 1; }
done
case "$(gnome-shell --version)" in
 'GNOME Shell 50.'*) ;;
 *) echo 'This preview supports GNOME Shell 50 only.' >&2; exit 1;;
esac
python3 "$ROOT/scripts/build.py"
gnome-extensions install --force "$ROOT/dist/$UUID.shell-extension.zip"
# Enable for the next login even if GNOME cannot see the new UUID yet.
gjs -c 'const s=new imports.gi.Gio.Settings({schema_id:"org.gnome.shell"});const uuid="layoutguard@layoutguard.local";s.set_strv("enabled-extensions",[...new Set([...s.get_strv("enabled-extensions"),uuid])]);s.set_strv("disabled-extensions",s.get_strv("disabled-extensions").filter(x=>x!==uuid));imports.gi.Gio.Settings.sync();'
DATA=${XDG_DATA_HOME:-"$HOME/.local/share"}
mkdir -p "$DATA/applications"
# This machine-specific launcher is generated locally and never distributed.
python3 - "$DATA" <<'PY'
from pathlib import Path
import sys
base=Path(sys.argv[1]); target=base/'gnome-shell/extensions/layoutguard@layoutguard.local/converter/main.js'
# Escape Desktop Entry Exec reserved characters in a quoted argument.
arg=str(target).replace('\\','\\\\\\\\').replace('"','\\"').replace('`','\\`').replace('$','\\$')
(base/'applications/org.layoutguard.Converter.desktop').write_text('[Desktop Entry]\nType=Application\nName=LayoutGuard\nComment=Offline Persian keyboard layout converter\nIcon=input-keyboard\nExec=gjs -m "'+arg+'"\nTerminal=false\nCategories=Utility;\n')
PY
if gnome-extensions enable "$UUID" 2>/dev/null; then
    echo 'LayoutGuard enabled. Global input coverage still needs testing.'
else
    echo 'Installed. Log out and back in to load the Quick Settings tile.'
fi
echo 'The experimental guard starts disabled; enable it only for non-sensitive test text.'
