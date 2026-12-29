"""Decorate Nemo's own GTK 3 dialogs. Keep responses and file operations in Nemo."""
from contextlib import ExitStack
from pathlib import Path
import json

from gi.repository import Gdk, Gio, GLib, GObject, Gtk, Nemo

PLUGIN_DESCRIPTION = "松霭 · 文件操作弹窗"
UUID = "dialogs@pineveil"
ART = Path(GLib.get_user_data_dir()) / "cinnamon/extensions" / UUID
SETTINGS = Path(GLib.get_user_config_dir()) / "cinnamon/spices" / UUID / (UUID + ".json")
CINNAMON = Gio.Settings.new("org.cinnamon")
INTERFACE = Gio.Settings.new("org.cinnamon.desktop.interface")
GTK = Gtk.Settings.get_default()
ACTIVE = {}
PROVIDERS = {}


def appearance():
    if INTERFACE.get_boolean("high-contrast") or UUID not in CINNAMON.get_strv("enabled-extensions"):
        return None
    theme = GTK.props.gtk_theme_name
    if theme not in ("Pineveil-Light", "Pineveil-Dark"):
        return None
    try:
        choice = json.loads(SETTINGS.read_text())["appearance"]["value"]
    except (OSError, ValueError, KeyError, TypeError):
        return None
    if choice in ("A", "D") and (ART / "metadata.json").is_file():
        return theme.endswith("Dark"), choice == "A"
    return None


def css(dark):
    if dark in PROVIDERS:
        return
    bg, fg, accent, on, tint, danger = (
        ("#24292b", "#f3f6f5", "#a4d9bf", "#122e23", "#324641", "#ffaba4")
        if dark else
        ("#ffffff", "#1c2928", "#2d6652", "white", "#e3f1e9", "#a73532")
    )
    tone = "dark" if dark else "light"
    banner = (ART / (tone + ".png")).as_uri()
    prefix = ".pvg-" + tone
    rules = f"""
    @ {{ background-color:{bg}; color:{fg}; }}
    @.csd, @.csd decoration {{ border-radius:18px; }}
    @ .pvg-banner {{ background-image:url("{banner}"); background-size:100% 100%;
        padding:0 22px; min-height:78px; min-width:380px; }}
    @ .pvg-banner label {{ color:{fg}; font-weight:bold; font-size:1.22em; }}
    @ .pvg-mark {{ color:{accent}; }}
    @ .pvg-round {{ background-color:{tint}; padding:12px; border-radius:28px; margin-top:8px; }}
    @ .pvg-danger {{ color:{danger}; }}
    @ .dialog-action-area {{ padding:8px 12px 12px; }}
    @ .dialog-action-area button {{ border-radius:10px; padding:7px 14px; min-width:64px; }}
    @ .dialog-action-area button.default {{ background:{accent}; color:{on}; }}
    @ .dialog-action-area button.default.pvg-danger {{ background:{danger}; color:{on}; }}
    @ .dialog-action-area button.default:hover {{ box-shadow:inset 0 0 0 28px rgba(0,0,0,.12); }}
    @ .dialog-action-area button:focus {{ outline:2px solid alpha({accent},.72); outline-offset:1px; -gtk-outline-radius:11px; }}
    @ .dialog-action-area button.pvg-danger:focus {{ outline-color:alpha({danger},.65); }}
    @ .pvg-text {{ padding:4px 14px; }}
    @ .pvg-text label:first-child {{ color:{fg}; font-size:1.1em; font-weight:bold; }}
    @ progressbar progress {{ background:{accent}; border-radius:6px; }}
    @ .pvg-progress frame {{ border:none; padding:8px; }}
    @ .pvg-progress progressbar trough {{ min-height:7px; border-radius:6px; }}
    """
    provider = Gtk.CssProvider()
    provider.load_from_data(rules.replace("@", prefix).encode())
    Gtk.StyleContext.add_provider_for_screen(
        Gdk.Screen.get_default(), provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION + 1)
    PROVIDERS[dark] = provider


def mark(undo, widget, name):
    context = widget.get_style_context()
    context.add_class(name)
    undo.callback(context.remove_class, name)


def descendants(widget):
    if isinstance(widget, Gtk.Container):
        for child in widget.get_children():
            yield child
            yield from descendants(child)


def decorate(window, kind, dark, simple, undo):
    css(dark)
    mark(undo, window, "pvg-dark" if dark else "pvg-light")
    if kind == "copy":
        # Nemo counts the operation rows inside the frame. Only touch the outer box.
        area = window.get_child()
        if not isinstance(area, Gtk.Box) or not any(isinstance(c, Gtk.Frame) for c in area.get_children()):
            return
        mark(undo, area, "pvg-progress")
        title = "文件操作"
    else:
        area = window.get_content_area()
        title = "同名文件"
        if kind == "conflict":
            for child in descendants(area):
                if (isinstance(child, Gtk.Image) and child.get_visible()
                        and child.props.icon_name == "xsi-dialog-warning-symbolic"):
                    child.hide()
                    undo.callback(child.show)
                    break
    if isinstance(window, Gtk.MessageDialog):
        title = "文件操作"
        if window.props.message_type == Gtk.MessageType.ERROR:
            title = "操作失败"
        buttons = window.get_action_area().get_children()
        for button in buttons:
            if not isinstance(button, Gtk.Button):
                continue
            name = next((c.get_text() for c in descendants(button) if isinstance(c, Gtk.Label)), "")
            name = name.replace("_", "").split("(")[0].strip()
            if name in ("删除", "永久删除", "清空回收站", "Delete", "Delete Permanently", "Empty Trash"):
                kind, title = "delete", "删除确认"
                mark(undo, button, "pvg-danger")
        bar = window.get_titlebar()
        if (isinstance(bar, Gtk.HeaderBar) and not bar.get_title() and not bar.get_children()
                and not bar.get_show_close_button() and bar.get_visible()):
            bar.hide()
            undo.callback(bar.show)
        text = window.get_message_area()
        mark(undo, text, "pvg-text")
        for child in text.get_parent().get_children():
            if isinstance(child, Gtk.Image) and child.get_visible():
                child.hide()
                undo.callback(child.show)
        for child in text.get_children():
            if isinstance(child, Gtk.Label):
                undo.callback(child.set_xalign, child.get_xalign())
                child.set_xalign(.5 if simple else 0)
                undo.callback(child.set_justify, child.get_justify())
                child.set_justify(Gtk.Justification.CENTER if simple else Gtk.Justification.LEFT)

    header = Gtk.Box(spacing=12)
    icon = Gio.FileIcon.new(Gio.File.new_for_path(str(ART / (kind + "-symbolic.svg"))))
    image = Gtk.Image.new_from_gicon(icon, Gtk.IconSize.DIALOG)
    image.set_pixel_size(30 if simple else 28)
    image.set_valign(Gtk.Align.CENTER)
    image.get_style_context().add_class("pvg-mark")
    if kind == "delete":
        image.get_style_context().add_class("pvg-danger")
    header.pack_start(image, False, False, 0)
    if simple:
        header.set_halign(Gtk.Align.CENTER)
        image.get_style_context().add_class("pvg-round")
    else:
        header.get_style_context().add_class("pvg-banner")
        header.pack_start(Gtk.Label(label=title), False, False, 0)
    area.pack_start(header, False, False, 0)
    area.reorder_child(header, 0)
    undo.callback(header.destroy)
    header.show_all()


def update(window, kind, choice):
    previous = ACTIVE.get(window)
    if previous and previous[1] == choice:
        return
    if previous:
        previous[2].close()
    stack = ExitStack()
    ACTIVE[window] = (kind, choice, stack)
    if choice:
        try:
            decorate(window, kind, *choice, stack)
        except Exception:
            stack.close()
            raise


def refresh(*_):
    if ACTIVE:
        choice = appearance()
        for window, (kind, _, _) in list(ACTIVE.items()):
            update(window, kind, choice)
    return GLib.SOURCE_REMOVE


def unmap(window):
    item = ACTIVE.pop(window, None)
    if item:
        item[2].close()


def mapped(widget):
    if isinstance(widget, Gtk.MessageDialog):
        kind = "warning"
    elif widget.__gtype__.name == "NemoFileConflictDialog":
        kind = "conflict"
    elif widget.__gtype__.name == "NemoProgressInfoWidget":
        widget = widget.get_toplevel()
        if not isinstance(widget, Gtk.Window) or widget.__gtype__.name not in ("XAppGtkWindow", "GtkWindow"):
            return True
        kind = "copy"
    else:
        return True
    if widget not in ACTIVE:
        if not getattr(widget, "_pineveil_watched", False):
            widget.connect("unmap", unmap)
            widget._pineveil_watched = True
        update(widget, kind, appearance())
    return True


class PineveilDialogs(GObject.GObject, Nemo.MenuProvider):
    def get_file_items(self, *args):
        return []

    def get_background_items(self, *args):
        return []


INTERFACE.connect("changed::high-contrast", refresh)
GTK.connect("notify::gtk-theme-name", refresh)
CINNAMON.connect("changed::enabled-extensions", refresh)
MONITOR = Gio.File.new_for_path(str(SETTINGS.parent)).monitor_directory(Gio.FileMonitorFlags.NONE, None)
MONITOR.connect("changed", refresh)
GObject.add_emission_hook(Gtk.Widget, "map", mapped)
