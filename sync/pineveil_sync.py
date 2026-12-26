#!/usr/bin/python3
"""Follow Cinnamon's color scheme for the panel, applications and icons."""
from pathlib import Path
import re

from gi.repository import Gio, GLib


def pineveil_theme(scheme, gtk_theme):
    if scheme == "default":
        # Mint-L-Darker has light content, unlike Mint-L-Dark and Orchis-Dark.
        dark = "dark" in re.split(r"[-_ ]", gtk_theme.lower())
    else:
        dark = scheme == "prefer-dark"
    return "Pineveil-Dark" if dark else "Pineveil-Light"


class Sync:
    def __init__(self):
        self.portal = Gio.Settings.new("org.x.apps.portal")
        self.desktop = Gio.Settings.new("org.cinnamon.desktop.interface")
        self.shell = Gio.Settings.new("org.cinnamon.theme")
        self.desktop.delay()
        self.pending = 0
        self.portal.connect("changed::color-scheme", self.schedule)
        self.desktop.connect("changed::gtk-theme", self.schedule)
        self.desktop.connect("changed::high-contrast", self.schedule)
        self.apply()

    def schedule(self, settings, key):
        # A Cinnamon preset writes color-scheme, gtk-theme and finally icon-theme.
        # Don't undo a manual GTK choice when there's an explicit system preference.
        if key == "gtk-theme" and not self.pending and self.portal.get_string("color-scheme") != "default":
            return
        if self.pending:
            GLib.source_remove(self.pending)
        self.pending = GLib.timeout_add(350, self.apply)

    def apply(self):
        self.pending = 0
        scheme = self.portal.get_string("color-scheme")
        gtk = self.desktop.get_string("gtk-theme")
        if self.desktop.get_boolean("high-contrast") or gtk == "HighContrast":
            return GLib.SOURCE_REMOVE
        target = pineveil_theme(scheme, gtk)
        theme = Path.home() / ".themes" / target
        index = Path(GLib.get_user_data_dir()) / "icons" / target / "index.theme"
        for path in (theme / "cinnamon/cinnamon.css", theme / "gtk-3.0/gtk.css", index):
            if not path.is_file():
                print(f"Missing {path}, keeping current themes", flush=True)
                return GLib.SOURCE_REMOVE
        # Stage the interface pair first. If Cinnamon cannot accept the shell
        # theme, discard both pending changes and leave the current set intact.
        for key in ("gtk-theme", "icon-theme"):
            if self.desktop.get_string(key) != target and not self.desktop.set_string(key, target):
                self.desktop.revert()
                print(f"Could not set {key} to {target}", flush=True)
                return GLib.SOURCE_REMOVE
        if self.shell.get_string("name") != target and not self.shell.set_string("name", target):
            self.desktop.revert()
            print(f"Could not set Cinnamon theme to {target}", flush=True)
            return GLib.SOURCE_REMOVE
        self.desktop.apply()
        return GLib.SOURCE_REMOVE


if __name__ == "__main__":
    sync = Sync()
    GLib.MainLoop().run()
