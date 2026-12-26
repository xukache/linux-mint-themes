#!/usr/bin/python3
"""Check installed Xcursor files and their resolution through the native library."""
from collections import defaultdict
import ctypes as ct
from pathlib import Path
from struct import unpack_from
import subprocess


ROOT = Path(__file__).resolve().parents[1]
NAMES = ['Pineveil-' + n for n in ('Porcelain', 'Prism', 'Basalt', 'Ivory', 'Sail')]
SIZES = {16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96}
REQUIRED = '''default arrow left_ptr right_ptr help context-menu progress wait pointer hand2
text xterm vertical-text grab grabbing crosshair cell copy alias dnd-move dnd-copy dnd-link
not-allowed no-drop move zoom-in zoom-out all-scroll col-resize row-resize ew-resize ns-resize
ne-resize se-resize sw-resize nw-resize n-resize e-resize s-resize w-resize
nwse-resize nesw-resize color-picker pencil'''.split()


class Image(ct.Structure):
    _fields_ = [(k, ct.c_uint32) for k in 'version size width height xhot yhot delay'.split()] + [
        ('pixels', ct.c_void_p)]


class Images(ct.Structure):
    _fields_ = [('count', ct.c_int), ('frames', ct.POINTER(ct.POINTER(Image))), ('name', ct.c_char_p)]


lib = ct.CDLL('libXcursor.so.1')
lib.XcursorLibraryLoadImages.argtypes = [ct.c_char_p, ct.c_char_p, ct.c_int]
lib.XcursorLibraryLoadImages.restype = ct.POINTER(Images)
lib.XcursorImagesDestroy.argtypes = [ct.POINTER(Images)]
lib.XcursorImagesDestroy.restype = None


def decode(path):
    raw = path.read_bytes()
    magic, start, _, count = unpack_from('<4sIII', raw)
    assert magic == b'Xcur' and count > 0, path
    images = defaultdict(list)
    for i in range(count):
        kind, px, pos = unpack_from('<3I', raw, start + 12*i)
        length, chunk, size, _, w, h, x, y, ms = unpack_from('<9I', raw, pos)
        assert kind == chunk == 0xfffd0002 and px == size == w == h, (path, px)
        data = raw[pos+length:pos+length+4*w*h]
        assert len(data) == 4*w*h and any(data[3::4]), (path, px)
        assert x < w and y < h, (path, px, x, y)
        images[px].append((x, y, ms, data))
    assert set(images) == SIZES, path
    for px, frames in images.items():
        if path.name in ('wait', 'left_ptr_watch'):
            assert len({f[3] for f in frames}) >= 8, (path, px)
            assert min(f[2] for f in frames) >= 20
            assert len({f[:2] for f in frames}) == 1
        else:
            assert len(frames) == 1, (path, px)
        if path.name in ('left_ptr', 'hand2', 'xterm'):
            x, y, _, data = frames[0]
            assert data[(y*px+x)*4+3], (path, px, x, y)
    return images


def verify_library(name, role, px, expected):
    loaded = lib.XcursorLibraryLoadImages(role.encode(), name.encode(), px)
    assert loaded, (name, role, px)
    try:
        assert loaded.contents.count == len(expected), (name, role, px)
        for i, (x, y, ms, data) in enumerate(expected):
            img = loaded.contents.frames[i].contents
            assert (img.width, img.height, img.xhot, img.yhot, img.delay) == (px, px, x, y, ms)
            assert ct.string_at(img.pixels, 4*px*px) == data, (name, role, px, i)
    finally:
        lib.XcursorImagesDestroy(loaded)


def check(name):
    theme = Path.home() / '.icons' / name
    subprocess.run(['diff', '-qr', '--no-dereference', ROOT/'cursors'/name, theme], check=True)
    folder = theme / 'cursors'
    assert f'Name={name}\n' in (theme/'index.theme').read_text()
    assert (folder/'thumbnail.png').read_bytes().startswith(b'\x89PNG')
    shapes = {}
    for item in folder.iterdir():
        if item.is_symlink():
            assert item.readlink() == Path(item.readlink().name) and item.is_file()
            assert item.resolve().parent == folder.resolve()
        elif item.name != 'thumbnail.png':
            shapes[item.name] = decode(item)
    for role in REQUIRED:
        frames = shapes[(folder/role).resolve(strict=True).name]
        for px in SIZES:
            verify_library(name, role, px, frames[px])
    for px in SIZES:
        assert shapes['left_ptr_watch'][px][0][:2] == shapes['left_ptr'][px][0][:2]
    print(f'{name}: {len(shapes)} shapes, {len(SIZES)} sizes, {len(REQUIRED)} native lookups per size')


if __name__ == '__main__':
    for theme_name in NAMES:
        check(theme_name)
