// SPDX-License-Identifier: GPL-3.0-or-later
// Run against an unpacked extension: gjs -m tests/session.gjs.js EXTENSION_DIR
import GLib from 'gi://GLib';
const {GuardSession} = await import(GLib.filename_to_uri(`${ARGV[0]}/session.js`, null));
let playing=false;
const guard=new GuardSession({start(){playing=true;},stop(){playing=false;}});
const assert=(ok,message)=>{if(!ok)throw new Error(message);};
for(const c of 'fh hsjthni hc rhfgdj ')guard.key(c);
assert(playing,'recognized phrase starts alert');
const start=GLib.get_monotonic_time();
const loop=new GLib.MainLoop(null,false);
GLib.timeout_add(GLib.PRIORITY_DEFAULT,2800,()=>{
 assert(playing,'alert must remain active before 3 seconds');return GLib.SOURCE_REMOVE;
});
GLib.timeout_add(GLib.PRIORITY_DEFAULT,3150,()=>{
 assert(!playing,'inactivity stops alert');assert(guard.buffer.text==='','inactivity clears buffer');
 const elapsed=(GLib.get_monotonic_time()-start)/1000;
 for(const c of 'fh hsjthni hc rhfgdj ')guard.key(c);
 assert(playing,'second alert starts');guard.reset();assert(!playing&&!guard.timer,'reset stops and removes timer');
 for(const c of 'random nonsense keyboard text ')guard.key(c);
 assert(!playing,'random input is not automatically wrong-layout text');guard.reset();
 print(`PASS: phrase alert, pre-3s check, inactivity stop/reset, repeat, random input (${elapsed.toFixed(0)}ms check)`);
 loop.quit();return GLib.SOURCE_REMOVE;
});
loop.run();
