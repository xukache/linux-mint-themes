#!/usr/bin/python3
"""Build the extension in isolation, including from the release allowlist."""
import json
from pathlib import Path
import runpy
import shutil
import tempfile
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
UUID = "day@pineveil"


def check(root):
    manifest = runpy.run_path(str(ROOT / "scripts/package.py"))["EXTRA"]
    prefix = f"panels/{UUID}/"
    for src, dst in manifest.items():
        if dst.startswith(prefix) or dst == "panels/menu@pineveil/stylesheet.css":
            path = root / dst
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / src, path)
    build = runpy.run_path(str(root / prefix / "build.py"))["build"]
    target = root / "extensions" / UUID
    build(target)
    assert json.loads((target / "metadata.json").read_text())["uuid"] == UUID
    config = json.loads((target / "settings-schema.json").read_text())["layout"]
    assert config["default"] == "D" and set(config["options"].values()) == {"A", "D"}
    css = (target / "stylesheet.css").read_text()
    assert ".menu.pvd-pop.pvd-night" in css and ".pvd-context .pvd-line" in css
    assert ".pvc-pop" not in css
    for mode in ("dark", "light"):
        assert ".menu.pc-menu.pc-" + mode in css
        assert ".pc-toast-wide.pc-" + mode in css
        image = f"ridge-{mode}.svg"
        assert image in css and (target / image).is_file()
    for svg in target.glob("*.svg"):
        ElementTree.parse(svg)
    assert (target / "ridge-dark.svg").read_bytes() != (target / "ridge-light.svg").read_bytes()
    assert not any("示例主目录" in p.read_text() for p in target.iterdir())


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        check(Path(tmp))
