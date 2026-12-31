#!/bin/bash
# Run the destructive theme and display probes only under a private Cinnamon/X11.
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -m700 "$tmp"/{runtime,cache,config,data,state}
env -u DBUS_SESSION_BUS_ADDRESS -u WAYLAND_DISPLAY \
    HOME="$tmp" XDG_CONFIG_HOME="$tmp/config" XDG_DATA_HOME="$tmp/data" \
    XDG_CACHE_HOME="$tmp/cache" XDG_STATE_HOME="$tmp/state" XDG_RUNTIME_DIR="$tmp/runtime" \
    GSETTINGS_BACKEND=keyfile LIBGL_ALWAYS_SOFTWARE=1 NO_AT_BRIDGE=1 GIO_USE_VFS=local \
    XDG_CURRENT_DESKTOP=X-Cinnamon xvfb-run -a -s '-screen 0 1440x900x24' \
    dbus-run-session -- bash -seu <<'SESSION'
export DBUS_SYSTEM_BUS_ADDRESS="$DBUS_SESSION_BUS_ADDRESS"
test "$XDG_DATA_HOME" = "$HOME/data"
test "$DISPLAY" != :0
/usr/bin/python3 -B panels/build.py >/dev/null
/usr/bin/python3 -B - <<'PY'
from pathlib import Path
import runpy
for uuid in ('osd@pineveil', 'lock@pineveil'):
    runpy.run_path(f'panels/{uuid}/build.py')['build'](Path.home()/'data/cinnamon/extensions'/uuid)
PY
gsettings set org.cinnamon panels-enabled "['1:0:top']"
gsettings set org.cinnamon enabled-applets "['panel1:left:0:menu@pineveil:0','panel1:left:1:calendar@cinnamon.org:1']"
gsettings set org.cinnamon enabled-extensions "['osd@pineveil','lock@pineveil']"
gsettings set org.cinnamon internal-screensaver-enabled true
gsettings set org.cinnamon startup-animation false
gsettings set org.cinnamon enable-polkit-agent false
gsettings set org.cinnamon enable-nm-agent false
gsettings set org.cinnamon.theme name Pineveil-Fudao-Light
cinnamon --sm-disable --x11 >"$HOME/cinnamon.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
ev() { gdbus call --session --dest org.Cinnamon --object-path /org/Cinnamon --method org.Cinnamon.Eval "$1"; }
for i in {1..50}; do
  if [[ $(ev '!!imports.ui.extensionSystem.extensionObj["lock@pineveil"] && !!imports.ui.appletManager.getRunningInstancesForUuid("menu@pineveil")[0]' 2>/dev/null) == *"'true'"* ]]; then break; fi
  sleep .2
done
sleep .5
failed=0
check() {
  local result
  result=$(ev "$2")
  if [[ "$result" == "(true, 'true')" ]]; then echo "PASS $1"
  else echo "FAIL $1 $result"; failed=1; fi
}
ev 'global.testMenu=()=>imports.ui.appletManager.getRunningInstancesForUuid("menu@pineveil")[0]._applet_context_menu;
global.testFont=imports.gi.Clutter.get_font_map();
global.testIcons=0;
imports.gi.St.TextureCache.get_default().connect("icon-theme-changed",()=>global.testIcons++);
global.testStart=()=>{global.testIcons=0;global.testSerial=global.testFont.get_serial()};true'
menu() {
  ev 'global.testMenu().open(false)' >/dev/null
  sleep .25
  check "$1" '(()=>{
    const menu=global.testMenu(), node=menu.actor.get_theme_node(), sizes=[];
    function walk(a) {
      if (a.has_style_class_name?.("pvc-line") && a.mapped) sizes.push([a.width,a.height]);
      a.get_children().forEach(walk);
    }
    walk(menu.actor);
    const theme=imports.gi.St.ThemeContext.get_for_stage(global.stage).get_theme();
    const missing=Object.values(imports.ui.extension.extensions)
      .filter(e=>e.stylesheet && !theme.get_custom_stylesheets().includes(e.stylesheet)).map(e=>e.uuid);
    return menu.isOpen && !missing.length && node.get_border_radius(0)===16 && node.get_margin(0)===8 &&
      sizes.length===6 && sizes.every(([w,h])=>w>=252 && h>=43) || [missing,node.get_border_radius(0),sizes];
  })()'
  ev 'global.testMenu().close(false)' >/dev/null
}
menu initial
sleep .6
ev 'imports.ui.main.loadTheme()' >/dev/null
sleep .65
menu partial-reload
gsettings set org.cinnamon.theme name Pineveil-Qingfeng-Dark
sleep .7
menu dark
ev 'global.testStart(); for(let i=0;i<3;i++)global.display.emit("gl-video-memory-purged")' >/dev/null
sleep .7
check purge-burst 'global.testIcons===1 && global.testFont.get_serial()!==global.testSerial || [global.testIcons,global.testSerial,global.testFont.get_serial()]'
menu after-purge
ev 'global.testStart();imports.ui.main.screensaverController.emit("locked-changed", false)' >/dev/null
sleep .7
check unlock 'global.testIcons===1 && global.testFont.get_serial()!==global.testSerial || [global.testIcons,global.testSerial,global.testFont.get_serial()]'
gsettings set org.cinnamon.theme name Pineveil-Fudao-Light
sleep .7
menu light
gdbus call --session --dest org.Cinnamon --object-path /org/Cinnamon --method org.Cinnamon.ReloadXlet menu@pineveil APPLET >/dev/null
sleep .8
ev 'global.testStart();imports.ui.main.screensaverController.emit("locked-changed", false)' >/dev/null
sleep .7
check single-listener 'global.testIcons===1 && global.testFont.get_serial()!==global.testSerial || [global.testIcons,global.testSerial,global.testFont.get_serial()]'
menu reloaded
gsettings set org.cinnamon.theme name ''
sleep .7
ev 'global.testStart();global.display.emit("gl-video-memory-purged")' >/dev/null
sleep .7
check other-theme 'global.testIcons===0 && global.testFont.get_serial()===global.testSerial || [global.testIcons,global.testSerial,global.testFont.get_serial()]'
exit "$failed"
SESSION
