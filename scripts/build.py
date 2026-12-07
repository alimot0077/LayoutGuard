#!/usr/bin/env python3
"""Create a deterministic GNOME Extension ZIP; no dependencies or downloads."""
from pathlib import Path
import shutil, subprocess, tempfile, zipfile
root=Path(__file__).resolve().parents[1]
output=root/'dist';output.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory(prefix='layoutguard-build-') as tmp:
    stage=Path(tmp)
    shutil.copytree(root/'extension',stage,dirs_exist_ok=True)
    for name in ('converter','detection','data'):
        shutil.copytree(root/name,stage/name)
    for name in ('LICENSE','THIRD_PARTY_NOTICES.md'):
        shutil.copy2(root/name,stage/name)
    subprocess.run(['glib-compile-schemas','--strict',str(stage/'schemas')],check=True)
    archive=output/'layoutguard@layoutguard.local.shell-extension.zip'
    with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
        for path in sorted(stage.rglob('*')):
            if path.is_file():
                info=zipfile.ZipInfo(path.relative_to(stage).as_posix(),(2026,1,1,0,0,0))
                info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
                z.writestr(info,path.read_bytes())
print(archive.name)
