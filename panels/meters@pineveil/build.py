"""Install only the presentation layer, leaving both monitor applets untouched."""
from pathlib import Path
import runpy
import shutil

HERE = Path(__file__).resolve().parent


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("extension.js", "stylesheet.css", "metadata.json"):
        shutil.copyfile(HERE / name, dest / name)


if __name__ == "__main__":
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("meters@pineveil", build)
