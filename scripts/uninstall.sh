#!/bin/sh
set -eu
UUID=layoutguard@layoutguard.local
DATA=${XDG_DATA_HOME:-"$HOME/.local/share"}
gnome-extensions disable "$UUID" 2>/dev/null || true
gjs -c 'const s=new imports.gi.Gio.Settings({schema_id:"org.gnome.shell"});for(const key of ["enabled-extensions","disabled-extensions"])s.set_strv(key,s.get_strv(key).filter(x=>x!=="layoutguard@layoutguard.local"));imports.gi.Gio.Settings.sync();'
# Only this application's fixed paths are removed; no other extension is touched.
rm -rf -- "$DATA/gnome-shell/extensions/$UUID"
rm -f -- "$DATA/applications/org.layoutguard.Converter.desktop"
dconf reset -f /org/gnome/shell/extensions/layoutguard/ 2>/dev/null || true
echo 'LayoutGuard removed. Close any converter launched directly from the source tree.'
