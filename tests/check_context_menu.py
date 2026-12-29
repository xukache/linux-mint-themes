#!/usr/bin/python3
"""Run under xvfb-run with GTK 3 and python-nemo. No Cinnamon profile is required."""
from pathlib import Path
import runpy
import gi

gi.require_version("Gtk", "3.0")
gi.require_version("Nemo", "3.0")
from gi.repository import Gtk, Gdk

ROOT = Path(__file__).resolve().parents[1]
mod = runpy.run_path(str(ROOT / "nemo/pineveil_context.py"), run_name="pineveil_context")


def check():
    settings = Gtk.Settings.get_default()
    settings.props.gtk_theme_name = "Pineveil-Light"
    menu = Gtk.Menu()
    item = Gtk.MenuItem.new_with_mnemonic("复制(_C)")
    item.set_name("Copy")
    menu.append(item)
    item.show()
    path = "<Actions>/DirViewActions/Copy"
    Gtk.AccelMap.add_entry(path, Gdk.KEY_c, Gdk.ModifierType.CONTROL_MASK)
    item.set_accel_path(path)
    child = item.get_child()
    original = child.get_attributes()
    activated = []
    item.connect("activate", lambda w: activated.append(w))
    other = Gtk.Menu()
    other.append(Gtk.MenuItem.new_with_label("Copy"))
    other.get_children()[0].show()
    provider = mod["PineveilContextMenu"]()
    assert provider.get_background_items() == provider.get_file_items() == []
    other.show()
    assert not other.get_style_context().has_class("pv-context")
    other.hide()

    for _ in range(2):
        menu.show()
        for theme, enabled in (("Pineveil-Light", True), ("Pineveil-Dark", True),
                               ("HighContrast", False), ("Pineveil-Light", True)):
            settings.props.gtk_theme_name = theme
            assert menu.get_style_context().has_class("pv-context") == enabled
            assert item.get_style_context().has_class("pv-icon") == enabled
            assert (child.get_margin_end() > 0) == enabled
            assert item.get_child() == child and child.get_mnemonic_keyval() == Gdk.KEY_c
            assert item.get_accel_path() == path
            assert menu.get_children() == [item]
        item.activate()
        menu.hide()
        assert child.get_attributes() == original
        assert child.get_margin_end() == 0
        assert not item.get_style_context().has_class("pv-icon")
    assert activated == [item, item]
    for name in mod["PATHS"]:
        assert mod["symbol"](name, "#28634f", 1).get_width() == 18
    menu.destroy()
    other.destroy()


if __name__ == "__main__":
    check()
    print("Nemo context menu styles, shortcuts, actions and cleanup passed.")
