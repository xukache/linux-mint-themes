#!/usr/bin/python3
"""Package the checked-in theme files without reading the installed desktop."""
from hashlib import sha256
from pathlib import Path
import tarfile
import tempfile

ROOT = Path(__file__).resolve().parents[1]
VARIANTS = ('Pineveil-Dark', 'Pineveil-Light')
CURSORS = [Path('cursors') / f'Pineveil-{name}' for name in
           ('Porcelain', 'Prism', 'Basalt', 'Ivory', 'Sail')]
ICONS = [Path('icons') / name for name in VARIANTS]
THEMES = [Path('themes') / name for name in VARIANTS] + ICONS + CURSORS
EXTRA = {
    **{f'wallpapers/Pineveil/{name}.png': f'wallpapers/Pineveil/{name}.png' for name in VARIANTS},
    'install.sh': 'install.sh',
    **{f'panels/lock@pineveil/{name}': f'panels/lock@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'settings-schema.json', 'extension.js', 'faces.js', 'stylesheet.css')},
    'nemo/pineveil_dialogs.py': 'nemo/pineveil_dialogs.py',
    **{f'panels/dialogs@pineveil/{name}': f'panels/dialogs@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'settings-schema.json', 'extension.js', 'stylesheet.css',
        'dark.png', 'light.png', 'power-symbolic.svg', 'restart-symbolic.svg', 'sleep-symbolic.svg',
        'logout-symbolic.svg', 'copy-symbolic.svg', 'delete-symbolic.svg', 'warning-symbolic.svg',
        'conflict-symbolic.svg')},
    'nemo/pineveil_context.py': 'nemo/pineveil_context.py',
    'sync/pineveil_sync.py': 'sync/pineveil_sync.py',
    'sync/pineveil_panel.py': 'sync/pineveil_panel.py',
    **{f'panels/{name}': f'panels/{name}' for name in (
        'build.py', 'common.css', 'menu.css', 'Qingfeng/panel.css', 'Fudao/panel.css',
        'menu@pineveil/applet.js', 'menu@pineveil/context.js', 'menu@pineveil/metadata.json',
        'menu@pineveil/start-symbolic.svg', 'menu@pineveil/qingfeng-symbolic.svg', 'menu@pineveil/fudao-symbolic.svg',
        'menu@pineveil/settings-schema.json', 'menu@pineveil/stylesheet.css')},
    **{f'panels/day@pineveil/{name}': f'panels/day@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'settings-schema.json', 'extension.js', 'base.css',
        'style.css.in', 'ridge.svg.in', 'bell-symbolic.svg', 'date-symbolic.svg',
        'download-symbolic.svg', 'folder-symbolic.svg', 'moon-symbolic.svg', 'lake-symbolic.svg')},
    **{f'panels/control@pineveil/{name}': f'panels/control@pineveil/{name}' for name in (
        'build.py', 'symbols.py', 'metadata.json', 'settings-schema.json', 'extension.js', 'style.css.in',
        'cc-on.svg', 'cc-off.svg', 'battery-good-symbolic.svg',
        'network-wireless-signal-excellent-symbolic.svg', 'display-brightness-symbolic.svg',
        'go-next-symbolic.svg')},
    **{f'panels/meters@pineveil/{name}': f'panels/meters@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'extension.js', 'stylesheet.css')},
    **{f'panels/overview@pineveil/{name}': f'panels/overview@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'extension.js')},
    **{f'panels/osd@pineveil/{name}': f'panels/osd@pineveil/{name}' for name in (
        'build.py', 'metadata.json', 'settings-schema.json', 'extension.js', 'stylesheet.css')},
    'sync/pineveil-sync.service': 'sync/pineveil-sync.service',
    'docs/INSTALL.md': 'README.md',
    'docs/CREDITS.md': 'CREDITS.md',
}
RELEASES = {'Pineveil.tar.xz': THEMES, 'Pineveil-icons.tar.xz': ICONS,
            'Pineveil-cursors.tar.xz': CURSORS,
            **{f'{theme.name}.tar.xz': [theme] for theme in CURSORS}}


def metadata(item):
    # Produce the same tar on another machine, with no local owner or timestamps.
    item.uid = item.gid = item.mtime = 0
    item.uname = item.gname = ''
    item.mode = 0o755 if item.isdir() or item.name.endswith('/install.sh') else 0o644
    if item.issym():
        item.mode = 0o777
    return item


def files_in(theme):
    base = ROOT / theme
    required = ['index.theme']
    if theme.parts[0] == 'themes':
        required += ['gtk-3.0/gtk.css', 'gtk-3.0/gtk-dark.css',
                     'cinnamon/cinnamon.css', 'cinnamon/thumbnail.png', 'cinnamon/copyright',
                     'COPYING' if theme.name.endswith('-Dark') else 'copyright']
    elif theme.parts[0] == 'cursors':
        required += ['cursor.theme', 'cursors/thumbnail.png', 'cursors/left_ptr',
                     'cursors/progress', 'cursors/wait', 'cursors/pointer', 'cursors/text']
    else:
        required += ['scalable/places/folder.svg', 'scalable/actions/nemo-location-symbolic.svg']
        required += [f'scalable/apps/{name}.svg' for name in
                     ('system-file-manager', 'velocitty', 'accessories-text-editor', 'pix',
                      'preferences-desktop')]
        required += [f'scalable/nemo-statusbar/nemo-{name}-symbolic.svg' for name in
                     ('sidebar-places', 'sidebar-tree', 'sidebar-show', 'sidebar-hide',
                      'preview-show', 'preview-hide')]
    for file in required:
        if not (base / file).is_file():
            raise FileNotFoundError(base / file)
    if base.resolve() != base:
        raise ValueError(f'Theme directory must be inside the project: {base}')
    for item in [base, *sorted(base.rglob('*'))]:
        if item.name == 'icon-theme.cache':
            continue
        if item.is_symlink():
            # Alias links are relative siblings, never external resources.
            link = item.readlink()
            if link != Path(link.name) or not item.is_file() or not item.resolve().is_relative_to(base):
                raise ValueError(f'Invalid icon alias: {item}')
        elif not item.is_dir() and not item.is_file():
            raise ValueError(f'Unexpected file type: {item}')
        if (theme.parts[0] == 'cursors' and item.parent == base / 'cursors'
                and item.name != 'thumbnail.png'):
            if not item.is_file() or item.name.startswith('.'):
                raise ValueError(item)
            with item.open('rb') as f:
                if f.read(4) != b'Xcur':
                    raise ValueError(f'Invalid Xcursor file: {item}')
        elif item.name.startswith('.') or (item.is_file() and item.suffix not in
                {'.css', '.rc', '.png', '.svg', '.theme'} and
                item.name not in {'gtkrc', 'COPYING', 'copyright'}):
            raise ValueError(f'Unexpected theme file: {item}')
        yield item


def package(output, themes, full=False):
    with tarfile.open(output, 'w:xz', preset=3, format=tarfile.GNU_FORMAT) as tar:
        if full:
            for source, dest in EXTRA.items():
                path = ROOT / source
                if not path.is_file() or path.resolve() != path:
                    raise ValueError(path)
                tar.add(path, f'Pineveil/{dest}', recursive=False, filter=metadata)
        for theme in themes:
            prefix = Path('Pineveil') / theme if full else Path(theme.name)
            for path in files_in(theme):
                tar.add(path, prefix / path.relative_to(ROOT / theme), recursive=False, filter=metadata)


def main():
    out = ROOT / 'dist'
    out.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        stage = Path(tmp)
        for name, themes in RELEASES.items():
            package(stage / name, themes, full=name == 'Pineveil.tar.xz')
        sums = ''.join(f'{sha256((stage / name).read_bytes()).hexdigest()}  {name}\n'
                       for name in RELEASES)
        (stage / 'SHA256SUMS').write_text(sums)
        for name in (*RELEASES, 'SHA256SUMS'):
            print((stage / name).replace(out / name))


if __name__ == '__main__':
    main()
