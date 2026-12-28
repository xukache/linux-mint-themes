#!/usr/bin/python3
"""Exercise the packaged controls builder without touching Cinnamon."""
import json
from pathlib import Path
import re
import runpy
import shutil
import tempfile
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
UUID = "control@pineveil"


def check(root):
    manifest = runpy.run_path(str(ROOT / "scripts/package.py"))["EXTRA"]
    for source, destination in manifest.items():
        if destination.startswith(f"panels/{UUID}/") or destination == "panels/day@pineveil/build.py":
            path = root / destination
            path.parent.mkdir(exist_ok=True, parents=True)
            shutil.copyfile(ROOT / source, path)
    target = root / UUID
    assert "install" in runpy.run_path(str(root / "panels/day@pineveil/build.py"))
    runpy.run_path(str(root / "panels" / UUID / "build.py"))["build"](target)
    assert json.loads((target / "metadata.json").read_text())["uuid"] == UUID
    layout = json.loads((target / "settings-schema.json").read_text())["layout"]
    assert set(layout["options"].values()) == set("ABC") and layout["default"] == "C"
    css = (target / "stylesheet.css").read_text()
    assert not re.search(r"\{[A-Z_]+\}", css)
    for mode, color in (("dark", "#a1d7ba"), ("light", "#376c54")):
        assert ".menu.pvcc-" + mode in css
        for state in ("on", "off"):
            svg = target / f"cc-{state}-{mode}.svg"
            assert svg.name in css
            assert (color in svg.read_text()) == (state == "on")
    for svg in target.glob("*.svg"):
        ElementTree.parse(svg)
    for name in ('network-wired', 'network-offline', 'battery-good', 'battery-charging',
                 'display-brightness', 'go-next',
                 *(f'network-wireless-signal-{s}' for s in ('weak', 'ok', 'good', 'excellent')),
                 *(f'audio-volume-{s}' for s in ('muted', 'low', 'medium', 'high')),
                 *(f'battery-{level}' for level in range(0, 101, 10))):
        assert (target / f"{name}-symbolic.svg").is_file(), name
    source = (target / "extension.js").read_text()
    assert not any(word in source for word in ("示例", "松林 5G", "quickD", "pvStudy"))


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as tmp:
        check(Path(tmp))
