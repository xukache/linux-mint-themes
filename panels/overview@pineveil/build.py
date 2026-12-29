"""Install the optional Cinnamon overview without changing key bindings."""
from pathlib import Path
import runpy
import shutil

HERE = Path(__file__).resolve().parent


def build(dest):
    dest.mkdir(parents=True, exist_ok=True)
    for name in ("extension.js", "metadata.json"):
        shutil.copyfile(HERE / name, dest / name)


if __name__ == "__main__":
    installer = runpy.run_path(str(HERE.parent / "day@pineveil/build.py"))
    installer["install"]("overview@pineveil", build)
