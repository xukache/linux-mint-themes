#!/usr/bin/python3
"""Test desktop, GTK and icon sync with an isolated GSettings keyfile."""
import os
from pathlib import Path
import subprocess
import tempfile
import time

from gi.repository import GLib


def check_sync(tmp):
    env = dict(os.environ, GSETTINGS_BACKEND="keyfile", XDG_CONFIG_HOME=tmp,
               XDG_DATA_HOME=GLib.get_user_data_dir())

    def settings(*args):
        return subprocess.check_output(["gsettings", *args], env=env, text=True).strip()

    desktop = "org.cinnamon.desktop.interface"
    shell = "org.cinnamon.theme"
    portal = "org.x.apps.portal"
    settings("set", shell, "name", "Orchis-Dark")
    settings("set", desktop, "gtk-theme", "Orchis-Dark")
    settings("set", desktop, "icon-theme", "Papirus-Dark")
    settings("set", portal, "color-scheme", "prefer-dark")
    script = Path(__file__).resolve().parents[1] / "sync/pineveil_sync.py"
    process = subprocess.Popen(["/usr/bin/python3", "-I", script], env=env)

    def expect(theme, icons=None, panel=None):
        time.sleep(0.75)
        actual = tuple(settings("get", desktop, key) for key in ("gtk-theme", "icon-theme"))
        actual += (settings("get", shell, "name"),)
        print(settings("get", portal, "color-scheme"), *actual)
        assert process.poll() is None
        expected = (repr(theme), repr(icons or theme), repr(panel or theme))
        assert actual == expected, (actual, expected)

    try:
        expect("Pineveil-Dark")
        settings("set", portal, "color-scheme", "prefer-light")
        expect("Pineveil-Light")
        settings("set", portal, "color-scheme", "prefer-dark")
        expect("Pineveil-Dark")
        settings("set", portal, "color-scheme", "prefer-light")
        settings("set", desktop, "gtk-theme", "Mint-Y")
        settings("set", desktop, "icon-theme", "Mint-Y")
        settings("set", shell, "name", "Mint-Y")
        expect("Pineveil-Light")
        settings("set", desktop, "gtk-theme", "Mint-Y")
        expect("Mint-Y", "Pineveil-Light", "Pineveil-Light")
        settings("set", portal, "color-scheme", "default")
        settings("set", desktop, "gtk-theme", "Mint-Y-Dark-Blue")
        settings("set", desktop, "icon-theme", "Mint-Y-Blue")
        expect("Pineveil-Dark")
        settings("set", desktop, "gtk-theme", "Mint-L-Darker-Blue")
        expect("Pineveil-Light")
        settings("set", desktop, "icon-theme", "Papirus-Light")
        expect("Pineveil-Light", "Papirus-Light")
        settings("set", desktop, "high-contrast", "true")
        settings("set", desktop, "icon-theme", "HighContrast")
        settings("set", shell, "name", "HighContrast")
        settings("set", portal, "color-scheme", "prefer-dark")
        expect("Pineveil-Light", "HighContrast", "HighContrast")
        settings("set", desktop, "high-contrast", "false")
        expect("Pineveil-Dark")
    finally:
        process.terminate()
        process.wait(timeout=3)


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        check_sync(tmp)
