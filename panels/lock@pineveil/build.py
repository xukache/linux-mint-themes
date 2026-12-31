"""Install the optional visual layer for Cinnamon's built-in screen shield."""
from pathlib import Path
import runpy
import shutil

HERE = Path(__file__).resolve().parent
FILES = ("metadata.json", "settings-schema.json", "extension.js", "faces.js", "stylesheet.css")


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        shutil.copyfile(HERE / name, dest / name)
    for tone in ("Light", "Dark"):
        image = f"Pineveil-{tone}.png"
        shutil.copyfile(HERE.parents[1] / "wallpapers/Pineveil" / image, dest / image)
        banner = tone.lower() + ".png"
        shutil.copyfile(HERE.parent / "dialogs@pineveil" / banner, dest / banner)


if __name__ == "__main__":
    from gi.repository import Gio, GLib

    if (not Gio.Settings.new("org.cinnamon").get_boolean("internal-screensaver-enabled")
            or Gio.Settings.new("org.cinnamon.desktop.screensaver").get_string("custom-screensaver-command")):
        raise SystemExit("松霭锁屏需要 Cinnamon 内置锁屏，保留现有锁屏配置。")
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("lock@pineveil", build)
    menu = runpy.run_path(str(HERE.parent / "dialogs@pineveil/build.py"))
    menu["update_menu"](Path(GLib.get_user_data_dir()) / "cinnamon/applets/menu@pineveil",
                        Path(GLib.get_user_state_dir()) / "pineveil/lock")
    print("重新登录可刷新四格菜单。也可直接在系统设置 → 扩展中选择锁屏样式。")
