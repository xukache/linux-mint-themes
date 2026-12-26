#!/usr/bin/python3
"""Build the five independent Pineveil Xcursor themes from the approved SVG masters."""
import argparse
from dataclasses import dataclass
from math import cos, pi, sin
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

import gi

gi.require_version("GdkPixbuf", "2.0")
from gi.repository import GdkPixbuf

ROOT = Path(__file__).resolve().parents[1] / 'cursors'
SIZES = (16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72, 96)
CENTER = (20, 20)


@dataclass(frozen=True)
class Style:
    label: str
    tip: tuple
    finger: tuple
    face: str
    edge: str
    rim: str = ''


# Coordinates refer to the 40-unit SVG canvas, not the bounding box of the ink.
STYLES = {
    'Porcelain': Style('雪瓷', (6.7, 2), (15.45, 2.5), '#f8fafb', '#17222c', '#fffefa'),
    'Prism': Style('折光', (2.8, 2.5), (15.4, 2.7), '#abb3ff', '#252247', '#fffefa'),
    'Basalt': Style('玄石', (8, 2.8), (15.4, 2.7), '#212326', '#faf9f6'),
    'Ivory': Style('象牙', (5.3, 3.1), (15.5, 3.1), '#f6ecd8', '#433c37'),
    'Sail': Style('雾帆', (3.5, 3.3), (14.8, 3.3), '#abc3d6', '#293b4b', '#f5f8f9'),
}


def transform(art, operation):
    return f'<g transform="{operation}">{art}</g>'


def turn(art, angle):
    return transform(art, f'rotate({angle} 20 20)') if angle else art


def stroke(d, ink, width, fill='none'):
    return (f'<path d="{d}" fill="{fill}" stroke="{ink}" stroke-width="{width}" '
            'stroke-linejoin="round" stroke-linecap="round"/>')


def outline(style, d, width=3, fill='none'):
    rim = stroke(d, style.rim, width+5.3) if style.rim else ''
    return rim + stroke(d, style.edge, width+3.5) + stroke(d, style.face, width, fill)


def palm(style, closed):
    if closed:
        shape = ('M9 21V12C9 7 15 7 15 11C15 5 22 5 22 10C22 6 29 6 29 11'
                 'C29 8 35 9 35 14V23Q35 28 30 33V35H14V32L5 21Q3 18 6 16Z')
        detail = 'M15 11V16M22 10V16M29 11V17M9 21L15 20Q21 20 19 24L15 26'
    else:
        shape = ('M10 22L7 10C6 5 12 4 13 8L16 17L15 6C15 1.8 21 1.8 21 6L22 16'
                 'L24 6.8C25 2.9 31 4 30 8L28 18L31 12C33 8.5 38 11 36 15'
                 'L32 28L28 33V36H14V33L4 21C2 17 5 15 8 19Z')
        detail = ''
    edge = stroke(shape, style.rim, 5.1) if style.rim else ''
    return edge + stroke(shape, style.edge, 3.65) + stroke(shape, style.face, 0, style.face) + stroke(detail, style.edge, 1.75)


def badge(style, key):
    # A neutral disc separates the mark from the document behind it.
    signs = {
        'copy': 'M29 24V34M24 29H34',
        'alias': 'M25 33L33 25M26 25H33V32',
        'help': 'M25.8 26C26.2 21.8 33 22.5 32 26.4Q31.6 28 29 29V30M29 34V34.3',
        'context-menu': 'M25 25.5H33M25 29H33M25 32.5H33',
        'no-drop': 'M23 23L35 35',
    }
    col = style.edge if key != 'no-drop' else '#bb3838'
    return (f'<circle cx="29" cy="29" r="9.4" fill="{style.face}" stroke="{style.edge}" stroke-width="1.9"/>'
            + stroke(signs[key], col, 2.5))


def animated(name, busy):
    if name == 'Ivory':
        # Advance by one spoke, keeping the silhouette still.
        for i in range(8):
            yield turn(busy, 45*i), 100
    elif name == 'Basalt':
        # Pause upright, then flip the hourglass. Keep its corners inside the canvas.
        for i in range(14):
            t = i/14
            scale = 1 - .105 * sin(pi*t)**2
            frame = turn(busy, 90*(1-cos(pi*t)))
            if i:
                frame = transform(frame, f'translate(20 20) scale({scale}) translate(-20 -20)')
            yield frame, 700 if not i else 46
    else:
        # Sail repeats after one third of a revolution.
        count, degrees, delay = {'Porcelain': (24, 360, 44), 'Prism': (32, 360, 54),
                                  'Sail': (12, 120, 46)}[name]
        for i in range(count):
            yield turn(busy, degrees*i/count), delay


def hinted_text(name, art, size):
    if name in ('Porcelain', 'Prism'):
        return art
    # Match the trial's whole-pixel stem and preserve contrast on larger displays.
    unit = 40 / size
    core = max(1, round(size/20)) if size != 24 else 1
    border = max(1, round(size/40))
    widths = iter(((core + 2*border)*unit, core*unit))
    art = re.sub(r'stroke-width="[^"]+"', lambda _: f'stroke-width="{next(widths)}"', art)
    return transform(art, f'translate({unit/2 if core % 2 else 0} 0)')


def read_master(folder, key):
    svg = (folder / f'{key}.svg').read_text().strip()
    return svg.split('>', 1)[1].removesuffix('</svg>')


def artwork(name, size):
    """Yield (cursor, hot point, SVG fragment, duration in ms) in frame order."""
    s = STYLES[name]
    folder = ROOT / 'src' / name
    arrow = read_master(folder, 'arrow')
    text = hinted_text(name, read_master(folder, 'text'), size)
    resize = read_master(folder, 'resize')
    move = read_master(folder, 'move')
    yield 'left_ptr', s.tip, arrow, 0
    yield 'right_ptr', (40-s.tip[0]-.001, s.tip[1]), transform(arrow, 'translate(40 0) scale(-1 1)'), 0
    yield 'hand2', s.finger, read_master(folder, 'hand'), 0
    yield 'xterm', CENTER, text, 0
    yield 'vertical-text', CENTER, turn(text, -90), 0
    yield 'move', CENTER, move, 0
    yield 'crosshair', CENTER, read_master(folder, 'aim'), 0
    yield 'cell', CENTER, outline(s, 'M20 4V36M4 20H36', 3.5), 0
    for key, angle in [('ew-resize', 0), ('ns-resize', 90), ('nwse-resize', 45), ('nesw-resize', -45)]:
        yield key, CENTER, turn(resize, angle), 0
    up = outline(s, 'M20 4V35M9 15L20 4L31 15', 3.7)
    for side, angle, hot in [('up', 0, (20, 4)), ('right', 90, (35, 20)),
                             ('down', 180, (20, 35)), ('left', -90, (4, 20))]:
        yield 'sb_'+side+'_arrow', hot, turn(up, angle), 0

    yield 'grab', CENTER, palm(s, False), 0
    fist = palm(s, True)
    yield 'grabbing', CENTER, fist, 0
    yield 'not-allowed', CENTER, outline(s, 'M5 20A15 15 0 1 0 35 20A15 15 0 1 0 5 20M9.4 9.4L30.6 30.6', 3.8), 0
    yield 'X_cursor', CENTER, outline(s, 'M7 7L33 33M7 33L33 7', 5.5), 0
    yield 'zoom-in', (16, 16), outline(s, 'M4 16A12 12 0 1 0 28 16A12 12 0 1 0 4 16M25 25L36 36M10.5 16H21.5M16 10.5V21.5', 2.8), 0
    yield 'zoom-out', (16, 16), outline(s, 'M4 16A12 12 0 1 0 28 16A12 12 0 1 0 4 16M25 25L36 36M10.5 16H21.5', 2.8), 0
    nib = outline(s, 'M4 36L7 26L29 4L36 11L14 33Z', 1.5, s.face)
    yield 'pencil', (4, 36), nib + stroke('M7 26L14 33M24 9L31 16', s.edge, 2.3), 0
    pipette = outline(s, 'M4 36L6 29L23 12L28 17L11 34ZM19 9L31 21M25 13L33 5L35 7L27 15', 2, s.face)
    yield 'color-picker', (4, 36), pipette, 0
    # Shrink around the original hot point so a progress indicator never moves the click.
    x, y = s.tip
    small = transform(arrow, f'translate({x*.24} {y*.24}) scale(.76)')
    for key in ('help', 'context-menu', 'copy', 'alias', 'no-drop'):
        yield key, s.tip, small + badge(s, key), 0
    yield 'dnd-move', CENTER, transform(fist, 'translate(3 3) scale(.74)') + transform(move, 'translate(19 19) scale(.52)'), 0
    for frame, ms in animated(name, read_master(folder, 'busy')):
        yield 'wait', CENTER, frame, ms
        yield 'left_ptr_watch', s.tip, small + transform(frame, 'translate(18 18) scale(.54)'), ms


def render(art, size, filename):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
           f'viewBox="0 0 40 40">{art}</svg>')
    loader = GdkPixbuf.PixbufLoader.new_with_type('svg')
    loader.write(svg.encode())
    loader.close()
    image = loader.get_pixbuf()
    if (image.get_width(), image.get_height()) != (size, size):
        raise ValueError(filename)
    image.savev(str(filename), 'png', [], [])


def build(name, output):
    theme = 'Pineveil-' + name
    label = STYLES[name].label
    target = output / theme
    with tempfile.TemporaryDirectory(prefix='pineveil-xcursor-') as temp:
        stage = Path(temp)
        folder = stage / theme / 'cursors'
        folder.mkdir(parents=True)
        (folder.parent / 'index.theme').write_text(
            f'[Icon Theme]\nName={theme}\nName[zh_CN]=松霭 · {label}\nComment=Pineveil {name} Xcursor theme\n')
        (folder.parent / 'cursor.theme').write_text(f'[Icon Theme]\nName={theme}\nInherits={theme}\n')
        configs = {}
        for size in SIZES:
            for key, hot, art, ms in artwork(name, size):
                lines = configs.setdefault(key, [])
                png = f'{key}-{size}-{len(lines)}.png'
                render(art, size, stage / png)
                if key == 'left_ptr' and size == 32:
                    shutil.copyfile(stage / png, folder / 'thumbnail.png')
                x, y = (int(v*size/40) for v in hot)
                lines.append(f'{size} {x} {y} {png} {ms}\n')
        for key, lines in configs.items():
            (stage / 'frames').write_text(''.join(lines))
            subprocess.run(['xcursorgen', 'frames', folder / key], check=True, cwd=stage)
        for line in (ROOT / 'src' / 'aliases.txt').read_text().splitlines():
            if not line.strip() or line.startswith('#'):
                continue
            primary, *aliases = line.split()
            if primary not in configs:
                raise ValueError(primary)
            for alias in aliases:
                if Path(alias).name != alias:
                    raise ValueError(alias)
                (folder / alias).symlink_to(primary)
        # Replace generated files only. Never follow a destination symlink.
        if target.is_symlink() or (target / 'cursors').is_symlink():
            raise ValueError(target)
        (target / 'cursors').mkdir(parents=True, exist_ok=True)
        for source in folder.parent.rglob('*'):
            if source.is_dir():
                continue
            dest = target / source.relative_to(folder.parent)
            if dest.is_symlink():
                dest.unlink()
            if source.is_symlink() and dest.exists():
                raise FileExistsError(dest)
            shutil.copyfile(source, dest, follow_symlinks=False)
        print(f'{theme}: {len(configs)} shapes, {len(list(folder.iterdir()))-1} names, {len(SIZES)} sizes')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT, help='theme build directory')
    args = parser.parse_args()
    for theme_name in STYLES:
        build(theme_name, args.output)
