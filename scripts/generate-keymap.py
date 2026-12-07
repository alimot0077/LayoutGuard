#!/usr/bin/env python3
"""Development only: derive US -> ir(pes) from libxkbcommon, levels 0/1."""
import ctypes as C
import json
from pathlib import Path
x = C.CDLL('libxkbcommon.so.0')
class Names(C.Structure):
    _fields_ = [(k, C.c_char_p) for k in ('rules','model','layout','variant','options')]
x.xkb_context_new.argtypes=[C.c_int]; x.xkb_context_new.restype=C.c_void_p
x.xkb_keymap_new_from_names.argtypes=[C.c_void_p,C.POINTER(Names),C.c_int]; x.xkb_keymap_new_from_names.restype=C.c_void_p
x.xkb_keymap_key_get_syms_by_level.argtypes=[C.c_void_p,C.c_uint,C.c_uint,C.c_uint,C.POINTER(C.POINTER(C.c_uint))]; x.xkb_keymap_key_get_syms_by_level.restype=C.c_int
x.xkb_keysym_to_utf32.argtypes=[C.c_uint]; x.xkb_keysym_to_utf32.restype=C.c_uint
x.xkb_keymap_unref.argtypes=[C.c_void_p]; x.xkb_context_unref.argtypes=[C.c_void_p]
ctx=x.xkb_context_new(0)
keymaps=[x.xkb_keymap_new_from_names(ctx,C.byref(Names(None,b'pc105',layout,b'',b'')),0) for layout in (b'us',b'ir')]
def char(km,key,level):
    syms=C.POINTER(C.c_uint)()
    count=x.xkb_keymap_key_get_syms_by_level(km,key,0,level,C.byref(syms))
    cp=x.xkb_keysym_to_utf32(syms[0]) if count==1 else 0
    return chr(cp) if cp>=32 else ''
mapping={}
for key in list(range(10,22))+list(range(24,36))+list(range(38,49))+[49,51]+list(range(52,62)):
    for level in (0,1):
        a,b=[char(km,key,level) for km in keymaps]
        if a and b: mapping[a]=b
for km in keymaps: x.xkb_keymap_unref(km)
x.xkb_context_unref(ctx)
root=Path(__file__).resolve().parents[1]
(root/'data/keymap.js').write_text('// SPDX-License-Identifier: GPL-3.0-or-later\n// Generated from xkeyboard-config us / ir(pes), levels 0 and 1.\nexport const PHYSICAL_MAP = '+json.dumps(mapping,ensure_ascii=False,indent=2)+';\n')
