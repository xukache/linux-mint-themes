"""Install the Cinnamon extension and the matching Nemo renderer."""
from hashlib import sha256
from pathlib import Path
import runpy
import shutil
import sysconfig
import tempfile

HERE = Path(__file__).resolve().parent
FILES = (
    "metadata.json", "settings-schema.json", "extension.js", "stylesheet.css",
    "dark.png", "light.png",
    *(f"{name}-symbolic.svg" for name in
      ("power", "restart", "sleep", "logout", "copy", "delete", "warning", "conflict")),
)
# Only upgrade unmodified releases of the launcher. Leave custom menus alone.
PREVIOUS = {
    "applet.js": ("733d4be92c9664bffb09a802227cdb21d221325e331802d54fc02f9d50c0a32c",),
    "context.js": ("d53045c66b61a13c739f1bf8d93d9516d9d0353af974bc4f51077fb227bfe02f",
                   "90eb83877e1ef788b968c4efdf9f419fca44bf3b0dcffc1f05101b0661f2a834",
                   "8a1216ed20da021fb07e9af990df5582cb533fa7f116f3e3d52ef6bb9505cc93"),
}


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        shutil.copyfile(HERE / name, dest / name)


def update_menu(menu, state):
    source = HERE.parent / "menu@pineveil"
    if menu.is_symlink() or not menu.is_dir():
        return
    for name, digests in PREVIOUS.items():
        current = menu / name
        if current.is_symlink() or not current.is_file():
            return
        data = current.read_bytes()
        if data != (source / name).read_bytes() and sha256(data).hexdigest() not in digests:
            print("保留自定义菜单。请从系统设置 → 扩展调整样式。")
            return
    if all((menu / n).read_bytes() == (source / n).read_bytes() for n in PREVIOUS):
        return
    state.mkdir(mode=0o700, parents=True, exist_ok=True)
    backup = Path(tempfile.mkdtemp(dir=state, prefix="menu-"))
    print("旧菜单备份", backup)
    for name in PREVIOUS:
        shutil.copy2(menu / name, backup / name)
    with tempfile.TemporaryDirectory(dir=menu.parent) as work:
        for name in PREVIOUS:
            staged = Path(work) / name
            shutil.copyfile(source / name, staged)
            staged.replace(menu / name)


def install():
    import gi
    from gi.repository import GLib

    loader = Path("/usr/lib") / sysconfig.get_config_var("MULTIARCH") / "nemo/extensions-3.0/libnemo-python.so"
    if not loader.is_file():
        raise SystemExit("请先安装 python-nemo。")
    gi.require_version("Nemo", "3.0")
    gi.require_version("Gtk", "3.0")
    data = Path(GLib.get_user_data_dir())
    plugin = HERE.parents[1] / "nemo/pineveil_dialogs.py"
    target = data / "nemo-python/extensions" / plugin.name
    if target.is_symlink() or (target.exists() and
            (not target.is_file() or target.read_bytes() != plugin.read_bytes())):
        raise SystemExit(f"请先备份并移走不同版本的 {target}")
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("dialogs@pineveil", build)
    if not target.exists():
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("xb") as out:
            out.write(plugin.read_bytes())
    update_menu(data / "cinnamon/applets/menu@pineveil",
                Path(GLib.get_user_state_dir()) / "pineveil/dialogs")
    print("重新登录后，已运行的四格菜单、桌面和文件管理器将加载新样式。")


if __name__ == "__main__":
    install()
