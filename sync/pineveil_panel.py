#!/usr/bin/python3
"""Select a Pineveil top panel. Only the task list, clock and launcher move."""

import json
from pathlib import Path
import re
import sys
import tempfile

from gi.repository import Gio, GLib

PROFILES = {"qingfeng": "Qingfeng", "fudao": "Fudao"}
MENU = "menu@pineveil"
STOCK = "menu@cinnamon.org"
CLOCK = "calendar@cinnamon.org"
TASKS = "grouped-window-list@cinnamon.org"
CONFIG = Path(GLib.get_user_config_dir())
STATE = CONFIG / "pineveil/panel.json"
BACKUPS = Path(GLib.get_user_state_dir()) / "pineveil/panels"
KEYS = ("enabled-applets", "panels-height", "panel-zone-icon-sizes")


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as tmp:
        json.dump(data, tmp, ensure_ascii=False, indent=2)
        tmp.write("\n")
    Path(tmp.name).replace(path)


def read(path):
    return json.loads(path.read_text())


def selected():
    return read(STATE)["profile"] if STATE.exists() else None


def theme_for(base):
    profile = selected()
    if not profile:
        return base
    return base.replace("Pineveil-", f"Pineveil-{PROFILES[profile]}-")


def profile_for(name):
    for profile, title in PROFILES.items():
        if name in (f"Pineveil-{title}-Dark", f"Pineveil-{title}-Light"):
            return profile
    return None


def spice(uuid, ident):
    if not ident.isdecimal():
        raise ValueError("Invalid applet instance")
    return CONFIG / "cinnamon/spices" / uuid / f"{ident}.json"


def instance(rows, panel, uuid):
    matches = [
        parts
        for r in rows
        if len(parts := r.split(":")) >= 5
        and parts[0] == "panel" + panel
        and parts[3] == uuid
    ]
    if len(matches) != 1:
        raise ValueError(f"顶栏需要一个 {uuid}，找到 {len(matches)} 个。")
    return matches[0]


def prepare(settings):
    panels = [
        s.split(":")[0]
        for s in settings["panels-enabled"]
        if re.fullmatch(r"\d+:\d+:top", s)
    ]
    if len(panels) != 1:
        raise ValueError("需要一个顶部面板。")
    panel = panels[0]
    original = {key: settings[key] for key in KEYS}
    rows = original["enabled-applets"]
    if any(MENU in row for row in rows):
        raise ValueError("已有独立的一屏菜单，请先检查面板配置。")
    for uuid in (STOCK, TASKS, CLOCK):
        instance(rows, panel, uuid)
    # Keep the stock applet's ID and configuration free for restoration.
    new_id = max(
        [settings["next-applet-id"]]
        + [
            int(r.split(":")[4]) + 1
            for r in rows
            if len(r.split(":")) >= 5 and r.split(":")[4].isdigit()
        ]
    )
    BACKUPS.mkdir(mode=0o700, parents=True, exist_ok=True)
    backup = Path(tempfile.mkdtemp(prefix="before-", dir=BACKUPS))
    save(
        backup / "before.json",
        dict(original, desktop=Gio.Settings.new("org.cinnamon.theme")["name"]),
    )
    for uuid in (STOCK, CLOCK, TASKS):
        path = spice(uuid, instance(rows, panel, uuid)[4])
        if path.is_file():
            save(backup / (uuid + ".json"), read(path))
    return {"panel": panel, "backup": str(backup), "menu_id": str(new_id)}


def layout(rows, state, profile):
    """Move the three existing instances, preserving all unrelated applet records."""
    panel = state["panel"]
    floating = profile == "fudao"
    menu = instance(rows, panel, MENU if "profile" in state else STOCK)
    task = instance(rows, panel, TASKS)
    clock = instance(rows, panel, CLOCK)
    old = read(Path(state["backup"]) / "before.json")["enabled-applets"]
    replacements = {}
    for item, uuid in ((menu, STOCK), (clock, CLOCK), (task, TASKS)):
        original = instance(old, panel, uuid)
        dest = original[:]
        if profile:
            if uuid == STOCK:
                dest = [original[0], "left", "0", MENU, state["menu_id"]]
            else:
                left = (uuid == CLOCK) == floating
                dest = [
                    item[0],
                    "left" if left else "center",
                    "2" if left else "0",
                    *item[3:],
                ]
        replacements[":".join(item)] = ":".join(dest)
    return [replacements.get(row, row) for row in rows]


def clock_format(state, profile):
    original = Path(state["backup"]) / (CLOCK + ".json")
    if not original.is_file():
        return
    rows = read(Path(state["backup"]) / "before.json")["enabled-applets"]
    path = spice(CLOCK, instance(rows, state["panel"], CLOCK)[4])
    if not path.is_file():
        return
    config = read(path)
    for key, value in (
        ("use-custom-format", True),
        ("custom-format", "%H:%M" if profile == "fudao" else "%A  %H:%M"),
    ):
        if key in config:
            config[key]["value"] = value if profile else read(original)[key]["value"]
    if read(path) != config:
        save(path, config)


def set_layout(profile):
    settings = Gio.Settings.new("org.cinnamon")
    if not STATE.exists() and not profile:
        return
    state = read(STATE) if STATE.exists() else prepare(settings)
    if state.get("profile") == profile:
        return
    backup = Path(state["backup"])
    original = read(backup / "before.json")
    panel = state["panel"]
    rows = layout(settings["enabled-applets"], state, profile)
    height = "54" if profile == "fudao" else "46"
    heights = [s for s in settings["panels-height"] if not s.startswith(panel + ":")]
    initial = [s for s in original["panels-height"] if s.startswith(panel + ":")]
    heights.extend([panel + ":" + height] if profile else initial)
    heights.sort(key=lambda s: int(s.split(":")[0]))
    if sorted(heights) == sorted(original["panels-height"]):
        heights = original["panels-height"]
    sizes = json.loads(settings["panel-zone-icon-sizes"])
    previous = json.loads(original["panel-zone-icon-sizes"])
    others = [s for s in sizes if str(s["panelId"]) != panel]
    if profile == "fudao":
        target = others + [dict(panelId=int(panel), left=32, center=32, right=32)]
    else:
        target = others + [s for s in previous if str(s["panelId"]) == panel]
    icons = (
        original["panel-zone-icon-sizes"] if target == previous else json.dumps(target)
    )
    settings.delay()
    if profile and settings["next-applet-id"] <= int(state["menu_id"]):
        settings["next-applet-id"] = int(state["menu_id"]) + 1
    settings["panels-height"] = heights
    settings["panel-zone-icon-sizes"] = icons
    settings["enabled-applets"] = rows
    if not profile:
        path = spice(STOCK, instance(rows, panel, STOCK)[4])
        if not path.exists() and (backup / (STOCK + ".json")).exists():
            save(path, read(backup / (STOCK + ".json")))
    clock_format(state, profile)
    if profile:
        save(STATE, dict(state, profile=profile))
    else:
        STATE.unlink()
    settings.apply()
    Gio.Settings.sync()
    print(f"Panel backup: {backup}", flush=True)


def select(profile):
    desktop = Gio.Settings.new("org.cinnamon.desktop.interface")
    if desktop["high-contrast"] or desktop["gtk-theme"] == "HighContrast":
        raise ValueError("高对比度模式下暂不切换面板。")
    scheme = Gio.Settings.new("org.x.apps.portal")["color-scheme"]
    dark = scheme == "prefer-dark" or (
        scheme == "default"
        and "dark" in re.split(r"[-_ ]", desktop["gtk-theme"].lower())
    )
    mode = "Dark" if dark else "Light"
    if profile:
        applet = Path(GLib.get_user_data_dir()) / "cinnamon/applets" / MENU
        if not (applet / "applet.js").is_file():
            raise ValueError("尚未安装松霭菜单。")
        for variant in ("Light", "Dark"):
            name = f"Pineveil-{PROFILES[profile]}-{variant}"
            if not (Path.home() / ".themes" / name / "cinnamon/cinnamon.css").is_file():
                raise ValueError(f"尚未安装 {name}")
    set_layout(profile)
    shell = Gio.Settings.new("org.cinnamon.theme")
    shell["name"] = theme_for("Pineveil-" + mode)
    Gio.Settings.sync()
    print(shell["name"])


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in (*PROFILES, "restore"):
        sys.exit("Usage: pineveil_panel.py qingfeng | fudao | restore")
    try:
        select(None if sys.argv[1] == "restore" else sys.argv[1])
    except (OSError, ValueError, KeyError) as error:
        sys.exit(str(error))
