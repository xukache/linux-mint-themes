#!/usr/bin/python3
"""Build Cinnamon-only themes from Pineveil's two licensed desktop bases."""

import filecmp
from math import pi
from pathlib import Path
import re
import shutil
import tempfile

import cairo
from gi.repository import GLib

HERE = Path(__file__).resolve().parent
PROFILES = ("Qingfeng", "Fudao")
MODES = ("Dark", "Light")


def paint(ctx, color):
    ctx.set_source_rgb(*[int(color[i : i + 2], 16) / 255 for i in (1, 3, 5)])


def pill(ctx, x, y, w, h, radius, fill, edge=None):
    ctx.new_path()
    for n, (u, v) in enumerate(
        (
            (w - radius, radius),
            (w - radius, h - radius),
            (radius, h - radius),
            (radius, radius),
        )
    ):
        ctx.arc(x + u, y + v, radius, (n - 1) * pi / 2, n * pi / 2)
    ctx.close_path()
    paint(ctx, fill)
    ctx.fill_preserve()
    if edge:
        ctx.set_line_width(1)
        paint(ctx, edge)
        ctx.stroke()
    ctx.new_path()


def artwork(path, colors, floating):
    if floating:
        # Stretch only the central two pixels. Round corners stay constant as apps open.
        img = cairo.ImageSurface(cairo.FORMAT_ARGB32, 54, 54)
        pill(cairo.Context(img), 0.5, 5.5, 53, 43, 21, colors["FACE"], colors["EDGE"])
        img.write_to_png(str(path / "pv-island.png"))
        for state, fill, stroke in [
            ("running", "FIELD", "FIELD"),
            ("focus", "TILE", "ACTIVE"),
        ]:
            (path / f"pv-{state}.svg").write_text(
                '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36">'
                '<rect x=".75" y=".75" width="34.5" height="34.5" rx="12" '
                f'fill="{colors[fill]}" stroke="{colors[stroke]}" stroke-width="1.5"/></svg>\n'
            )

    img = cairo.ImageSurface(cairo.FORMAT_ARGB32, 128, 72)
    ctx = cairo.Context(img)
    paint(ctx, colors["FIELD"])
    ctx.paint()
    if floating:
        for x, width in [(2, 24), (41, 46), (98, 28)]:
            pill(ctx, x, 2, width, 10, 5, colors["FACE"])
    else:
        pill(ctx, 0, 0, 128, 14, 0.1, colors["BAR"])
        pill(ctx, 56, 5, 16, 3, 1, colors["INK"])
    for i in range(4):
        pill(ctx, 6 + i % 2 * 4, 3.5 + i // 2 * 4, 3, 3, 0.8, colors["ACTIVE"])
        pill(ctx, (46 if floating else 20) + i * 10, 4, 6, 6, 2, colors["MUTE"])
        pill(ctx, 102 + i * 6, 5, 3, 4, 1, colors["INK"])
    if not floating:
        pill(ctx, 19, 12, 8, 2, 0.5, colors["ACTIVE"])
    pill(ctx, 3, 16, 82, 53, 4, colors["SURFACE"])
    pill(ctx, 6, 19, 20, 47, 3, colors["FIELD"])
    for y in (23, 32, 41, 50):
        for x in (9, 30, 56):
            pill(ctx, x, y, 3, 3, 1, colors["ACTIVE"])
            pill(ctx, x + 5, y, 8 if x == 9 else 16, 2, 0.8, colors["SECOND"])
    pill(ctx, 30, 59, 51, 5, 2, colors["FIELD"])
    img.write_to_png(str(path / "thumbnail.png"))


def build(dest, profile, mode):
    src = HERE.parent / "themes" / f"Pineveil-{mode}" / "cinnamon"
    skin = dest / "cinnamon"
    shutil.copytree(src, skin)
    floating = profile == "Fudao"
    light = mode == "Light"

    def tone(day, night):
        return day if light else night

    colors = dict(
        BAR="transparent" if floating else tone("#fcfcfd", "#1a1e23"),
        INK=tone("#252c33", "#ebeff2"),
        MUTE=tone("#535e69", "#adb8c3"),
        EDGE=tone("#cfd5d9", "#393f46"),
        ACTIVE=tone("#33684e", "#a3dabe"),
        FAINT=tone("#87948f", "#778687"),
        TILE=tone("#dbe2e6", "#39434c"),
        FACE=tone("#fafbfc", "#20262c"),
        FIELD=tone("#e6ebed", "#2b3239"),
        GREEN=tone("#386b56", "#9bcdb4"),
        SECOND=tone("#59636b", "#b0bac3"),
        SURFACE=tone("#fdfdfd", "#262b30"),
        OVER=tone("#dce3e6", "#424951"),
        SHADOW=tone("0.14", "0.32"),
    )
    artwork(skin, colors, floating)
    css = skin / "cinnamon.css"
    base = css.read_text()
    # Some Cinnamon panel states use the original background declaration.
    base = base.replace(
        "background-color:" + tone("#f1f2f3", "#1d2227") + "; color:",
        "background-color:" + colors["BAR"] + "; color:",
    )
    with css.open("w") as out:
        out.write(base + "\n")
        for template in (
            HERE / "menu.css",
            HERE / "common.css",
            HERE / profile / "panel.css",
        ):
            out.write(
                re.sub(r"\b[A-Z]{3,}\b", lambda m: colors[m[0]], template.read_text())
            )


def identical(a, b):
    if a.is_symlink() or not a.is_dir() or not b.is_dir():
        return False
    left = {p.name for p in a.iterdir()}
    if left != {p.name for p in b.iterdir()}:
        return False
    for name in left:
        x, y = a / name, b / name
        if x.is_symlink():
            return False
        if y.is_dir():
            if not identical(x, y):
                return False
        elif not x.is_file() or not filecmp.cmp(x, y, shallow=False):
            return False
    return True


def install():
    themes = Path.home() / ".themes"
    applets = Path(GLib.get_user_data_dir()) / "cinnamon/applets"
    with tempfile.TemporaryDirectory() as tmp:
        outputs = {applets / "menu@pineveil": HERE / "menu@pineveil"}
        for profile in PROFILES:
            for mode in MODES:
                name = f"Pineveil-{profile}-{mode}"
                outputs[themes / name] = dest = Path(tmp) / name
                build(dest, profile, mode)
        for dst, src in outputs.items():
            if dst.is_symlink() or (dst.exists() and not identical(dst, src)):
                raise SystemExit(f"已有不同内容，请先备份并移走 {dst}")
        for dst, src in outputs.items():
            if not dst.exists():
                shutil.copytree(src, dst)
            print(f"已安装 {dst.name}")


if __name__ == "__main__":
    install()
