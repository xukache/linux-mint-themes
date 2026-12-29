#!/usr/bin/python3
"""Run with xvfb-run -a /usr/bin/python3 -B tests/check_dialogs.py."""
import json
import os
from pathlib import Path
import runpy
import tempfile

ROOT = Path(__file__).resolve().parents[1]
UUID = "dialogs@pineveil"


def check(home):
    os.environ.update(
        HOME=str(home), XDG_DATA_HOME=str(home / "data"), XDG_CONFIG_HOME=str(home / "config"),
        XDG_CACHE_HOME=str(home / "cache"), GSETTINGS_BACKEND="memory", NO_AT_BRIDGE="1",
    )
    import gi
    gi.require_version("Nemo", "3.0")
    gi.require_version("Gtk", "3.0")
    from gi.repository import Gio, GLib, Gtk

    dest = home / "data/cinnamon/extensions" / UUID
    runpy.run_path(str(ROOT / "panels" / UUID / "build.py"))["build"](dest)
    config = home / "config/cinnamon/spices" / UUID / (UUID + ".json")
    config.parent.mkdir(parents=True)
    config.write_text(json.dumps({"appearance": {"value": "D"}}))
    theme = Gtk.Settings.get_default()
    theme.props.gtk_theme_name = "Pineveil-Light"
    cinnamon = Gio.Settings.new("org.cinnamon")
    cinnamon["enabled-extensions"] = [UUID]
    ui = Gio.Settings.new("org.cinnamon.desktop.interface")
    plugin = runpy.run_path(str(ROOT / "nemo/pineveil_dialogs.py"), run_name="pineveil_dialogs")
    window = Gtk.MessageDialog(message_type=Gtk.MessageType.ERROR, text="目标磁盘空间不足")
    window.format_secondary_text("请释放空间后重试。")
    cancel = window.add_button("取消", Gtk.ResponseType.CANCEL)
    retry = window.add_button("重试", Gtk.ResponseType.OK)
    responses = []
    window.connect("response", lambda _, code: responses.append(code))
    area = window.get_content_area()
    original = area.get_children()
    window.show_all()
    assert window.get_style_context().has_class("pvg-light")
    assert area.get_children()[0].get_style_context().has_class("pvg-banner")
    theme.props.gtk_theme_name = "Pineveil-Dark"
    assert window.get_style_context().has_class("pvg-dark")
    config.write_text(json.dumps({"appearance": {"value": "A"}}))
    loop = GLib.MainLoop()
    GLib.timeout_add(450, loop.quit)
    loop.run()
    assert area.get_children()[0].get_children()[0].get_style_context().has_class("pvg-round")
    assert len(area.get_children()) == len(original) + 1
    ui["high-contrast"] = True
    assert area.get_children() == original
    ui["high-contrast"] = False
    assert len(area.get_children()) == len(original) + 1
    cinnamon["enabled-extensions"] = []
    assert area.get_children() == original
    assert not responses
    assert window.get_widget_for_response(Gtk.ResponseType.CANCEL) == cancel
    retry.clicked()
    assert responses == [Gtk.ResponseType.OK]
    window.destroy()
    assert not plugin["ACTIVE"]


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as temp:
        check(Path(temp))
    print("Dialog theme, preference reload, responses and fallback passed.")
