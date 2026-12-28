#!/usr/bin/python3
"""Opt-in Cinnamon X11 test. Click all three panel icons in the selected layout.

Use --live on a test desktop with all three applets visible. A direct call to
on_applet_clicked misses the button release that used to dismiss the popup.
"""
import argparse
import json
import subprocess
import time

from gi.repository import Gio, GLib


def evaluate(code):
    script = """(() => {
        const a = imports.ui.extensionSystem.extensionObj['control@pineveil'];
        const idle = a?.apps && !a.popup.isOpen && !global.screenShield?.locked &&
            a.apps.every(v => !v.menu.isOpen && !v._applet_context_menu.isOpen);
    """ + code + "})()"
    bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
    ok, reply = bus.call_sync('org.Cinnamon', '/org/Cinnamon', 'org.Cinnamon', 'Eval',
                              GLib.Variant('(s)', (script,)), None, 0, 2000, None).unpack()
    if not ok:
        raise RuntimeError(reply)
    return json.loads(reply)


def pointer(*args):
    subprocess.run(['xdotool', 'mousemove', *map(str, args)], check=True)


def check():
    old = evaluate('return global.get_pointer().slice(0, 2)')
    try:
        for i, name in enumerate(('network', 'sound', 'power')):
            point = evaluate("""
                if (!idle) return null;
                const t = a.apps[%d].actor;
                let [x, y] = t.get_transformed_position();
                x += Math.round(t.width / 2);
                y += Math.round(t.height / 2);
                const hit = global.stage.get_actor_at_pos(imports.gi.Clutter.PickMode.REACTIVE, x, y);
                return t.mapped && t.contains(hit) ? [x, y] : null;
            """ % i)
            if not point:
                raise RuntimeError(f'{name} is unavailable or a menu is already open')
            pointer(*point, 'click', 1)
            time.sleep(.45)
            opened = evaluate("""
                const menu = a.layout === 'A' ? a.apps[%d].menu : a.popup;
                const open = menu.isOpen;
                menu.close(false);
                return open;
            """ % i)
            assert opened, f'{name} did not stay open after button release'
            time.sleep(.2)
    finally:
        pointer(*old)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true', required=True)
    parser.parse_args()
    check()
