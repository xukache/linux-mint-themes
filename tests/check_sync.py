#!/usr/bin/python3
"""Test desktop, GTK and icon sync with an isolated GSettings keyfile."""
import os
from pathlib import Path
import subprocess
import tempfile
import time

from gi.repository import Gio, GLib


def check_sync(tmp):
    env = dict(os.environ, GSETTINGS_BACKEND="keyfile", XDG_CONFIG_HOME=tmp,
               XDG_DATA_HOME=GLib.get_user_data_dir())

    def settings(*args):
        return subprocess.check_output(["gsettings", *args], env=env, text=True).strip()

    desktop = "org.cinnamon.desktop.interface"
    shell = "org.cinnamon.theme"
    portal = "org.x.apps.portal"
    background = "org.cinnamon.desktop.background"
    lake = Path(env["XDG_DATA_HOME"]) / "backgrounds/Pineveil"
    dark = (lake / "Pineveil-Dark.png").as_uri()
    light = (lake / "Pineveil-Light.png").as_uri()
    schema = Gio.SettingsSchemaSource.get_default().lookup(background, True)
    multi = schema.has_key("picture-uri-list")
    custom = "file:///studio.png"
    settings("set", background, "picture-uri", custom)
    if multi:
        settings("set", background, "background-mode", "independent")
        rows = [{"index": GLib.Variant("i", i), "connector": GLib.Variant("s", f"screen-{i}"),
                 "picture-uri": GLib.Variant("s", custom), "picture-options": GLib.Variant("s", "zoom")}
                for i in range(2)]

        def layout():
            return GLib.Variant("aa{sv}", rows).print_(True)

        settings("set", background, "picture-uri-list", layout())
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
        if multi:
            assert settings("get", background, "picture-uri-list") == layout()
        subprocess.run(["/usr/bin/python3", "-I", script, "--wallpaper"], env=env, check=True)
        if multi:
            for row in rows:
                row["picture-uri"] = GLib.Variant("s", dark)
            assert settings("get", background, "picture-uri-list") == layout()
            rows[1]["picture-uri"] = GLib.Variant("s", custom)
            settings("set", background, "picture-uri-list", layout())
        settings("set", portal, "color-scheme", "prefer-light")
        expect("Pineveil-Light")
        if multi:
            rows[0]["picture-uri"] = GLib.Variant("s", light)
            assert settings("get", background, "picture-uri-list") == layout()
            assert settings("get", background, "background-mode") == "'independent'"
            assert settings("get", background, "picture-uri") == repr(custom)
        else:
            assert settings("get", background, "picture-uri") == repr(light)
        settings("set", portal, "color-scheme", "prefer-dark")
        expect("Pineveil-Dark")
        if multi:
            rows[0]["picture-uri"] = GLib.Variant("s", dark)
            assert settings("get", background, "picture-uri-list") == layout()
        else:
            assert settings("get", background, "picture-uri") == repr(dark)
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
