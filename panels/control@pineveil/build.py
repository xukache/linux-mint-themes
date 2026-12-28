"""Build a Cinnamon 6.8 extension, with scoped rules for each Pineveil palette."""
from pathlib import Path
import re
import runpy
import shutil

HERE = Path(__file__).resolve().parent


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("extension.js", "metadata.json", "settings-schema.json"):
        shutil.copyfile(HERE / name, dest / name)
    for symbol in HERE.glob("*-symbolic.svg"):
        shutil.copyfile(symbol, dest / symbol.name)
    runpy.run_path(str(HERE / "symbols.py"))["build"](dest)
    css = []
    for mode in ("dark", "light"):
        dark = mode == "dark"
        values = dict(
            BASE="#252b30" if dark else "#fcfdfd",
            INK="#f6f8f9" if dark else "#171e23",
            DETAIL="#e1e9ee" if dark else "#303c45",
            EDGE="#414951" if dark else "#d6dee1",
            MUTE="#ced9df" if dark else "#414f59",
            TILE="#30383f" if dark else "#eef2f3",
            ACCENT="#a1d7ba" if dark else "#376c54",
            ON="#163829" if dark else "#ffffff",
            OFF_KNOB="#d4dce0" if dark else "#ffffff",
            HOVER="#424c55" if dark else "#e1e8e9",
            SHADOW="0.34" if dark else "0.17",
            MODE=mode,
        )

        def render(file):
            return re.sub(r"\{([A-Z_]+)\}", lambda m: values[m[1]], (HERE / file).read_text())

        for state in ("on", "off"):
            (dest / f"cc-{state}-{mode}.svg").write_text(render(f"cc-{state}.svg"))
        css.append(render("style.css.in"))
    (dest / "stylesheet.css").write_text("\n".join(css))


if __name__ == "__main__":
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("control@pineveil", build)
