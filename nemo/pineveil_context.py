"""Pineveil context menus for Nemo 6.8 and nemo-desktop (GTK 3)."""
from contextlib import ExitStack
from functools import lru_cache
import re

import cairo
import gi

gi.require_version("PangoCairo", "1.0")
from gi.repository import Gdk, GdkPixbuf, GObject, Gtk, Nemo, Pango, PangoCairo

PLUGIN_DESCRIPTION = "松霭 · 文件管理器与桌面右键菜单"

PATHS = {
    "Open": "M3 18V5h6l2 3h9v3M3 19l3-8h16l-3 8z",
    "OpenInNewTab": "M3 18V6h7l2 3h9v9z M7 13.5h5M9.5 11v5",
    "OpenFile": "M14 3h-9v18h14V8z M14 3v6h5m-10 4h6m-6 4h4",
    "OpenAlternate": "M3 9V5h18v14H3V9h18M12 12v4m-2-2h4",
    "OtherApplication2": "M10 5H4v15h15v-6M13 4h7v7m0-7L10 14",
    "Open With": "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6m-3-3h6",
    "Cut": "M9 6.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 17.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8.5 8L20 20M8.5 16 20 4",
    "Copy": "M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2zM4 15H3V5q0-2 2-2h10v2",
    "Paste": "M8 5H5v16h14V5h-3M8 3h8v5H8zM9 12h6M9 16h4",
    "Favorite File": "M12 3l3 6 6.5 1-4.8 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.5 10 9 9z",
    "Pin File": "M10 4l10 10m-8-8-5 4-3 1 9 9 1-3 4-5M8 16l-5 5",
    "Rename": "M4 16L16 4q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1zM14 6l4 4M13 20h8",
    "OpenInTerminal": "M3 5h18v14H3zM7 9l3 3-3 3m6 0h4",
    "OpenAsRoot": "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
    "Delete": "M3 6h18m-15 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7",
    "NemoShare::share": "M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 11l6-4M9 13l6 4",
    "Properties": "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M11 11h1v5m-1 0h2M12 7.5v.3",
    "New Folder": "M3 19V5h7l2 3h9v11z M12 11v5m-2.5-2.5h5",
    "New Documents": "M5 3h9l5 5v13H5zM14 3v6h5M9 14h6m-3-3v6",
    "Arrange Items": "M4 6h10M4 11h7M4 16h4M17 5v14l-3-3m3 3 3-3",
    "Clean Up": "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    "compress": "M3 4h18v5H3zM5 9v11h14V9M10 13h4",
    "Desktop Overlay": "M3 6h7m4 0h7M3 18h11m4 0h3M3 12h3m4 0h11M10 4h4v4h-4zM6 10h4v4H6zM14 16h4v4h-4z",
    "launcher": "M4 5h9v3H7v11h10v-5h3v8H4zM12 12l8-9m-6 0h6v6",
    "wallpaper": "M3 4h18v16H3z M4 16l6-6 5 5 3-3 3 3M17 8h.1",
    "Unpin File": "M10 4l10 10m-8-8-5 4-3 1 9 9 1-3 4-5M8 16l-5 5M3 3l18 18",
    "Restore From Trash": "M4 11a8 8 0 1 1 1 5M4 5v6h6M12 7v5l3 2",
    "Make Link": "M9 8l3-3a5 5 0 0 1 7 7l-3 3M15 16l-3 3a5 5 0 0 1-7-7l3-3M8 16l8-8",
    "Duplicate": "M8 8h13v13H8zM4 15H3V3h12v1M11 14.5h7m-3.5-3.5v7",
}
PATHS["Trash"] = PATHS["Delete"]
PATHS["Paste Files Into"] = PATHS["Paste"]
PATHS["Unfavorite File"] = PATHS["Favorite File"]
ACTIONS = {
    "unfold-compress.nemo_action": "compress",
    "90_new-launcher.nemo_action": "launcher",
    "change-background.nemo_action": "wallpaper",
}
HINTS = {"Open", "Cut", "Copy", "Paste", "Rename", "Properties", "New Folder", "Show Hidden Files"}
DANGER = {"Trash", "Delete", "Empty Trash"}
THEMES = {
    "Pineveil-Light": ("#ffffff", "#222b2b", "#556762", "#28634f", "#d6ecdf", "#edf4ef", "#dce4e0", "#b1373b"),
    "Pineveil-Dark": ("#24292a", "#f0f3f2", "#b4c0be", "#acdfc3", "#3e5d52", "#303e39", "#42494a", "#ffaaa6"),
}


@lru_cache(maxsize=2)
def stylesheet(theme):
    bg, ink, muted, accent, hover, soft, line, red = THEMES[theme]
    provider = Gtk.CssProvider()
    provider.load_from_data(f"""
    window.pv-context-popup {{ background:transparent; border-radius:14px; }}
    window.pv-context-popup decoration {{
        border-radius:14px; box-shadow:0 5px 16px rgba(0,0,0,.18);
    }}
    menu.pv-context, menu.pv-context * {{ transition:none; }}
    menu.pv-context {{
        background:{bg}; color:{ink}; border:1px solid {line}; border-radius:14px; padding:6px;
    }}
    menu.pv-context.pv-root > menuitem {{ min-width:196px; }}
    menu.pv-context > menuitem {{
        background:transparent; color:{ink}; border:none; box-shadow:none;
        margin:0; padding:0 10px; min-height:35px; border-radius:8px;
    }}
    menu.pv-context > menuitem > label {{
        color:inherit; font-size:15px; text-shadow:none; margin-left:7px;
    }}
    menu.pv-context > menuitem > arrow {{ color:{muted}; min-width:12px; min-height:12px; }}
    menu.pv-context > menuitem.pv-icon > image {{ opacity:0; }}
    menu.pv-context > menuitem.pv-primary {{ color:{accent}; font-weight:bold; }}
    menu.pv-context > menuitem:hover {{ background:{hover}; box-shadow:inset 3px 0 {accent}; }}
    menu.pv-context > menuitem.pv-danger {{ color:{red}; }}
    menu.pv-context > menuitem.pv-danger:hover {{ background:alpha({red},.14); box-shadow:inset 3px 0 {red}; }}
    menu.pv-context > menuitem:disabled {{ color:{muted}; opacity:.72; }}
    menu.pv-context > separator {{
        border:none; padding:0; margin:0 9px; min-height:9px;
        background:linear-gradient(to bottom,transparent 4px,{line} 4px,{line} 5px,transparent 5px);
    }}
    """.encode())
    return provider


@lru_cache(maxsize=128)
def symbol(name, color, scale):
    size = 18 * scale
    data = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 24 24">
        <path d="{PATHS[name]}" fill="none" stroke="{color}" stroke-width="1.95"
              stroke-linecap="round" stroke-linejoin="round"/></svg>'''
    loader = GdkPixbuf.PixbufLoader.new_with_type("svg")
    loader.write(data.encode())
    loader.close()
    return loader.get_pixbuf()


def shortcut(item, label):
    # Read the current binding. Leave GTK's own accelerator alone if it is visible.
    if item.get_name() not in HINTS or item.get_submenu() or label.get_accel_width():
        return None
    path = item.get_accel_path()
    if not path:
        return None
    found, key = Gtk.AccelMap.lookup_entry(path)
    if not found or not key.accel_key:
        return None
    text = Gtk.accelerator_get_label(key.accel_key, key.accel_mods)
    text = text.replace("Shift+Ctrl+", "Ctrl+Shift+").replace("Enter", "↵").replace("+", " ")
    layout = label.create_pango_layout(text)
    font = label.get_pango_context().get_font_description().copy()
    font.set_absolute_size(13 * Pango.SCALE)
    font.set_weight(Pango.Weight.NORMAL)
    layout.set_font_description(font)
    return layout


def paint(item, cr, theme, name, hint):
    _, _, muted, accent, _, soft, _, red = THEMES[theme]
    middle = item.get_allocated_height() // 2
    if name in PATHS:
        scale = item.get_scale_factor()
        pixbuf = symbol(name, red if name in DANGER else accent, scale)
        cr.save()
        cr.scale(1 / scale, 1 / scale)
        Gdk.cairo_set_source_pixbuf(cr, pixbuf, 10 * scale, (middle - 9) * scale)
        cr.paint()
        cr.restore()
    if hint:
        width, height = hint.get_pixel_size()
        x = item.get_allocated_width() - width - 16
        cr.save()
        color = Gdk.RGBA()
        color.parse(soft)
        Gdk.cairo_set_source_rgba(cr, color)
        cr.set_line_width(10)
        cr.set_line_join(cairo.LINE_JOIN_ROUND)
        cr.rectangle(x - 1, middle - 5, width + 2, 10)
        cr.stroke_preserve()
        cr.fill()
        color.parse(muted)
        Gdk.cairo_set_source_rgba(cr, color)
        cr.move_to(x, middle - height // 2)
        PangoCairo.show_layout(cr, hint)
        cr.restore()
    return False


def mark(stack, widget, name):
    context = widget.get_style_context()
    context.add_class(name)
    stack.callback(context.remove_class, name)


def style_row(stack, item, theme, directory):
    label = item.get_child()
    if not isinstance(label, Gtk.AccelLabel):
        return
    name = item.get_name()
    if name.startswith("action_"):
        name = next((v for k, v in ACTIONS.items() if name.endswith(k)), name)
    if name == "Open" and not directory:
        name = "OpenFile"
    if name in ("Open", "OpenFile", "New Folder"):
        mark(stack, item, "pv-primary")
    if name in DANGER:
        mark(stack, item, "pv-danger")
    if name in PATHS:
        mark(stack, item, "pv-icon")

    # Hide just the translated mnemonic suffix, not the mnemonic or accessible name.
    raw = label.get_label()
    suffix = re.search(r"\(_[A-Za-z]\)(?=(?:\.\.\.|…)?$)", raw)
    if suffix and label.get_use_underline():
        match = re.search(r"\([A-Za-z]\)(?=(?:\.\.\.|…)?$)", label.get_text())
        if match:
            old = label.get_attributes()
            attrs = old.copy() if old else Pango.AttrList()
            hidden = Pango.attr_shape_new(Pango.Rectangle(), Pango.Rectangle())
            hidden.start_index = len(label.get_text()[:match.start()].encode())
            hidden.end_index = hidden.start_index + 3
            attrs.insert(hidden)
            stack.callback(label.set_attributes, old)
            label.set_attributes(attrs)

    hint = shortcut(item, label)
    if hint:
        stack.callback(label.set_margin_end, label.get_margin_end())
        label.set_margin_end(hint.get_pixel_size()[0] + 24)
    if hint or name in PATHS:
        handler = item.connect_after("draw", paint, theme, name, hint)
        stack.callback(item.disconnect, handler)


def reset(menu):
    if hasattr(menu, "_pineveil_active"):
        stack = menu._pineveil_active
        del menu._pineveil_active
        stack.close()


def apply(menu):
    if menu.get_attach_widget() or menu.get_direction() == Gtk.TextDirection.RTL:
        return
    settings = menu.get_settings()
    theme = settings.props.gtk_theme_name
    if theme == "Pineveil-Light" and settings.props.gtk_application_prefer_dark_theme:
        theme = "Pineveil-Dark"
    if theme not in THEMES or hasattr(menu, "_pineveil_active"):
        return
    items = [item for item in menu.get_children() if item.get_visible()]
    # Only Nemo directory-view popups. Skip menu bars, text entries and other applications.
    if not any((item.get_accel_path() or "").startswith("<Actions>/DirViewActions/") for item in items):
        return
    directory = any(item.get_name() in ("OpenAlternate", "OpenInNewTab") for item in items)
    with ExitStack() as stack:
        screen = menu.get_screen()
        # Replacing a screen provider invalidates every window, so only do it on a theme change.
        previous = getattr(screen, "_pineveil_provider", None)
        provider = stylesheet(theme)
        if previous is not provider:
            if previous:
                Gtk.StyleContext.remove_provider_for_screen(screen, previous)
            Gtk.StyleContext.add_provider_for_screen(screen, provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION + 10)
            screen._pineveil_provider = provider
        mark(stack, menu, "pv-context")
        mark(stack, menu, "pv-root")
        mark(stack, menu.get_toplevel(), "pv-context-popup")
        stack.callback(menu.set_reserve_toggle_size, menu.get_reserve_toggle_size())
        menu.set_reserve_toggle_size(True)
        for item in items:
            if item.get_submenu():
                sub = item.get_submenu()
                mark(stack, sub, "pv-context")
                mark(stack, sub.get_toplevel(), "pv-context-popup")
            style_row(stack, item, theme, directory)
            item.queue_resize()
        menu.queue_resize()
        menu._pineveil_active = stack.pop_all()


def refresh(settings, prop):
    for window in Gtk.Window.list_toplevels():
        menu = window.get_child()
        if isinstance(menu, Gtk.Menu) and hasattr(menu, "_pineveil_watch") and menu.get_visible():
            reset(menu)
            apply(menu)


def watch():
    # Nemo reuses these menus. Register once when the view requests its providers.
    settings = Gtk.Settings.get_default()
    if not hasattr(settings, "_pineveil_watch"):
        settings._pineveil_watch = True
        settings.connect("notify::gtk-theme-name", refresh)
        settings.connect("notify::gtk-application-prefer-dark-theme", refresh)
    for window in Gtk.Window.list_toplevels():
        menu = window.get_child()
        if isinstance(menu, Gtk.Menu) and not menu.get_attach_widget() and not hasattr(menu, "_pineveil_watch"):
            menu._pineveil_watch = True
            menu.connect("show", apply)
            menu.connect("hide", reset)
            menu.connect("destroy", reset)


class PineveilContextMenu(GObject.GObject, Nemo.MenuProvider):
    def get_background_items(self, *args):
        watch()
        return []

    def get_file_items(self, *args):
        watch()
        return []
