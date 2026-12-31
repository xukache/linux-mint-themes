"""Compile both palettes into a single Cinnamon extension stylesheet."""

from pathlib import Path
import re
import shutil

HERE = Path(__file__).resolve().parent


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in (
        "metadata.json",
        "settings-schema.json",
        "extension.js",
        "bell-symbolic.svg",
        "date-symbolic.svg",
        "download-symbolic.svg",
        "folder-symbolic.svg",
        "moon-symbolic.svg",
        "lake-symbolic.svg",
    ):
        shutil.copyfile(HERE / name, dest / name)
    sheet = (HERE / "base.css").read_text()
    # Reuse the launcher menu's metrics and palettes. Scope the compiled rules
    # separately so the extension also works without the launcher installed.
    launcher = (HERE.parent / "menu@pineveil/stylesheet.css").read_text()
    start = launcher.index(".menu.pvc-pop {")
    end = launcher.index(".pvc-pop .pvc-switchbox", start)
    sheet += launcher[start:end].replace("pvc-", "pvd-")
    for mode in ("dark", "light"):
        night = mode == "dark"
        tokens = dict(
            BASE="#252b30" if night else "#fcfdfd",
            INK="#eef2f4" if night else "#232c33",
            EDGE="#414951" if night else "#d6dee1",
            MUTE="#b1bdc6" if night else "#56646e",
            TILE="#30383f" if night else "#eef2f3",
            FAINT="#86929d" if night else "#8b969d",
            ACCENT="#a1d7ba" if night else "#376c54",
            ON="#163829" if night else "#ffffff",
            HOVER="#424c55" if night else "#e1e8e9",
            SHADOW="0.34" if night else "0.17",
            SKY="#263f55" if night else "#b1d2d4",
            FAR="#435a6b" if night else "#92b4b3",
            MID="#314a5a" if night else "#699396",
            NEAR="#1c333e" if night else "#3c696b",
        )

        def render(name):
            source = (HERE / (name + ".in")).read_text()
            for k, value in tokens.items():
                source = source.replace("{" + k + "}", value)
            assert not re.search(r"{[A-Z]+}", source)
            return source

        image = "ridge-" + mode + ".svg"
        (dest / image).write_text(render("ridge.svg"))
        css = render("style.css").replace("ridge.svg", image)
        for selectors, props in re.findall(r"([^{}]+){([^{}]*)}", css):
            scoped = []
            for selector in selectors.split(","):
                selector = selector.strip()
                if selector.startswith(".menu.") or selector in (
                    ".pc-toast",
                    ".pc-toast-wide",
                ):
                    selector += ".pc-" + mode
                else:
                    selector = (
                        ".pc-"
                        + mode
                        + (
                            ""
                            if selector.startswith(
                                (".pc-menu ", ".pc-toast ", ".pc-toast-wide ")
                            )
                            else " "
                        )
                        + selector
                    )
                scoped.append(selector)
            sheet += ",".join(scoped) + " {" + props + "}\n"
    (dest / "stylesheet.css").write_text(sheet)


def install(uuid="day@pineveil", builder=build):
    import filecmp
    import json
    import subprocess
    import tempfile
    import time
    from gi.repository import Gio, GLib

    settings = Gio.Settings.new("org.cinnamon")
    theme = Gio.Settings.new("org.cinnamon.theme")["name"]
    if not re.fullmatch(r"Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)", theme):
        raise SystemExit("请先启用松霭桌面与深浅同步。")
    version = subprocess.check_output(["cinnamon", "--version"], text=True)
    if not re.search(r"\b6\.8\.", version):
        raise SystemExit("松霭扩展目前仅适配 Cinnamon 6.8。")
    rows = settings["enabled-applets"]
    folder, required, message = {
        "day@pineveil": ("calendar", ("calendar", "notifications"),
                         "松霭日历与通知已启用。右键时钟或铃铛切换素月与山湖。"),
        "control@pineveil": ("controls", ("network", "sound", "power"),
                             "松霭控制中心已启用。右键网络、声音或电源切换布局。"),
        "meters@pineveil": ("meters", (), "松霭内存与 CPU 文字样式已启用。"),
        "lock@pineveil": ("lock", (), "松霭锁屏已启用。可在四格菜单配置中切换锁屏和唤醒样式。"),
        "dialogs@pineveil": ("dialogs", (), "松霭系统弹窗已启用。在四格菜单的配置或系统扩展设置中切换样式。"),
        "overview@pineveil": ("overview", (), "松霭横栏概览已启用。使用系统的窗口概览和工作区概览快捷键。"),
        "osd@pineveil": ("osd", (), "松霭按键提示已启用。可在系统设置 → 扩展中调整样式和位置。"),
    }[uuid]
    if uuid == "meters@pineveil" and not any(
        ":mem-monitor-text@datanom.net:" in row or ":cpu-monitor-text@gnemonix:" in row
        for row in rows
    ):
        raise SystemExit("请先在面板上添加内存或 CPU 文字监控小程序。")
    for applet in required:
        if sum(f":{applet}@cinnamon.org:" in row for row in rows) != 1:
            raise SystemExit(f"面板需要一个系统小程序 {applet}@cinnamon.org。")
    extensions = Path(GLib.get_user_data_dir()) / "cinnamon/extensions"
    extensions.mkdir(parents=True, exist_ok=True)
    dest = extensions / uuid
    before = settings["enabled-extensions"]
    if not settings.is_writable("enabled-extensions"):
        raise SystemExit("扩展设置不可写。")
    with tempfile.TemporaryDirectory(dir=extensions.parent) as work:
        staged = Path(work) / uuid
        builder(staged)
        if dest.is_symlink() or dest.exists():
            if (
                dest.is_symlink()
                or not dest.is_dir()
                or sorted(f.name for f in dest.iterdir())
                != sorted(f.name for f in staged.iterdir())
                or any(
                    (dest / f.name).is_symlink()
                    or not filecmp.cmp(f, dest / f.name, shallow=False)
                    for f in staged.iterdir()
                )
            ):
                raise SystemExit(f"已存在其他版本，请先备份并移走 {dest}")
        else:
            staged.rename(dest)
    if uuid not in before:
        root = Path(GLib.get_user_state_dir()) / "pineveil" / folder
        root.mkdir(mode=0o700, parents=True, exist_ok=True)
        backup = Path(tempfile.mkdtemp(dir=root, prefix="before-"))
        (backup / "settings.json").write_text(
            json.dumps(
                {
                    "enabled-extensions": before,
                    "desktop": theme,
                    "enabled-applets": rows,
                },
                indent=2,
            )
        )
        print("本机设置备份", backup)
        settings["enabled-extensions"] = before + [uuid]
        Gio.Settings.sync()
    bus = Gio.bus_get_sync(Gio.BusType.SESSION, None)
    for _ in range(32):
        running = bus.call_sync(
            "org.Cinnamon",
            "/org/Cinnamon",
            "org.Cinnamon",
            "GetRunningXletUUIDs",
            GLib.Variant("(s)", ("extension",)),
            None,
            Gio.DBusCallFlags.NONE,
            2500,
            None,
        ).unpack()[0]
        if uuid in running:
            print(message)
            return
        time.sleep(0.25)
    if uuid not in before:
        settings["enabled-extensions"] = [
            s for s in settings["enabled-extensions"] if s != uuid
        ]
        Gio.Settings.sync()
    raise SystemExit("Cinnamon 未加载松霭扩展，请查看系统扩展日志。")


if __name__ == "__main__":
    install()
