#!/usr/bin/python3
"""Follow Cinnamon's color scheme for the desktop and selected lake wallpapers."""
from pathlib import Path
import re
import sys

from gi.repository import Gio, GLib

# -I excludes the script directory. Only load the matching installed sibling.
sys.path.insert(0, str(Path(__file__).resolve().parent))
import pineveil_panel as panel



def pineveil_theme(scheme, gtk_theme):
    if scheme == "default":
        # Mint-L-Darker has light content, unlike Mint-L-Dark and Orchis-Dark.
        dark = "dark" in re.split(r"[-_ ]", gtk_theme.lower())
    else:
        dark = scheme == "prefer-dark"
    return "Pineveil-Dark" if dark else "Pineveil-Light"


def update_wallpaper(target, *, select=False):
    """Only an explicit selection can replace a background outside our pair."""
    folder = Path(GLib.get_user_data_dir()) / "backgrounds/Pineveil"
    image = folder / f"{target}.png"
    if not image.is_file():
        return not select
    pair = {(folder / f"Pineveil-{mode}.png").as_uri() for mode in ("Dark", "Light")}
    uri = image.as_uri()
    schema = Gio.SettingsSchemaSource.get_default().lookup("org.cinnamon.desktop.background", True)
    if not schema:
        return not select
    settings = Gio.Settings.new_full(schema, None, None)
    key = "picture-uri-list"
    layout = settings.get_value(key) if schema.has_key(key) else None
    if layout is not None and layout.n_children():
        # On newer Cinnamon the legacy picture-uri key resets the monitor layout.
        # Preserve each monitor's identity, options and original variant types.
        rows = []
        for index in range(layout.n_children()):
            entry = layout.get_child_value(index)
            row = {k: entry.lookup_value(k, None) for k in entry.keys()}
            rows.append(row)
            if select:
                row["picture-options"] = GLib.Variant("s", "zoom")
                row.pop("slideshow", None)
            else:
                values = entry.unpack()
                if values.get("slideshow") or values.get("picture-uri") not in pair:
                    continue
            row["picture-uri"] = GLib.Variant("s", uri)
        updated = GLib.Variant("aa{sv}", rows)
        return layout.equal(updated) or settings.set_value(key, updated)

    # Older Cinnamon and an uninitialized layout use a single background.
    current = settings.get_string("picture-uri")
    if not select and current not in pair:
        return True
    if select and not settings.set_string("picture-options", "zoom"):
        return False
    return current == uri or settings.set_string("picture-uri", uri)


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
        self.shell.connect("changed::name", self.shell_changed)
        self.apply()

    def shell_changed(self, settings, key):
        # Selecting either installed desktop in Cinnamon changes the layout too.
        # Choosing a swatch does not override the system light/dark preference.
        family = panel.profile_for(settings.get_string(key))
        if not family or self.pending or not panel.STATE.is_file():
            return
        try:
            if family != panel.selected():
                panel.set_layout(family)
            if settings.get_string(key) != panel.theme_for(pineveil_theme(
                    self.portal["color-scheme"], self.desktop["gtk-theme"])):
                self.schedule(settings, key)
        except (OSError, KeyError, ValueError) as error:
            print(f"Could not switch panel: {error}", flush=True)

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
        try:
            shell_target = panel.theme_for(target)
        except (OSError, ValueError, KeyError) as error:
            print(f"Invalid panel settings: {error}", flush=True)
            return GLib.SOURCE_REMOVE
        shell_theme = Path.home() / ".themes" / shell_target
        theme = Path.home() / ".themes" / target
        index = Path(GLib.get_user_data_dir()) / "icons" / target / "index.theme"
        for path in (shell_theme / "cinnamon/cinnamon.css", theme / "gtk-3.0/gtk.css", index):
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
        if self.shell.get_string("name") != shell_target and not self.shell.set_string("name", shell_target):
            self.desktop.revert()
            print(f"Could not set Cinnamon theme to {shell_target}", flush=True)
            return GLib.SOURCE_REMOVE
        self.desktop.apply()
        if not update_wallpaper(target):
            print("Could not update the Pineveil wallpaper", flush=True)
        return GLib.SOURCE_REMOVE


if __name__ == "__main__":
    if sys.argv[1:] == ["--wallpaper"]:
        portal = Gio.Settings.new("org.x.apps.portal")
        desktop = Gio.Settings.new("org.cinnamon.desktop.interface")
        gtk = desktop.get_string("gtk-theme")
        if desktop.get_boolean("high-contrast") or gtk == "HighContrast":
            sys.exit("High contrast is active. Keeping your wallpaper.")
        if not update_wallpaper(pineveil_theme(portal.get_string("color-scheme"), gtk), select=True):
            sys.exit("Could not select the Pineveil wallpaper")
        Gio.Settings.sync()
        sys.exit(0)
    if len(sys.argv) != 1:
        sys.exit("Usage: pineveil_sync.py [--wallpaper]")
    sync = Sync()
    GLib.MainLoop().run()
