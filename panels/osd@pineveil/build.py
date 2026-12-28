"""Keep the OSD independent of whether the control center is installed."""
from pathlib import Path
import runpy
import shutil
import tempfile

HERE = Path(__file__).resolve().parent


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("extension.js", "metadata.json", "settings-schema.json", "stylesheet.css"):
        shutil.copyfile(HERE / name, dest / name)
    controls = HERE.parent / "control@pineveil"
    symbol = "display-brightness-symbolic.svg"
    shutil.copyfile(controls / symbol, dest / symbol)
    with tempfile.TemporaryDirectory() as tmp:
        runpy.run_path(str(controls / "symbols.py"))["build"](Path(tmp))
        for icon in Path(tmp).glob("audio-volume-*-symbolic.svg"):
            shutil.copyfile(icon, dest / icon.name)


if __name__ == "__main__":
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("osd@pineveil", build)
