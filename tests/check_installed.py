#!/usr/bin/python3
"""Exercise the installed themes with GTK 3 and the local GIO file type database."""
import tempfile
from pathlib import Path
import re
from zipfile import ZipFile
import gi

gi.require_version('Gtk', '3.0')
gi.require_version('Gdk', '3.0')
from gi.repository import Gdk, Gio, GLib, Gtk
ROOT = Path(__file__).resolve().parents[1]
PRIMARY = {
    'word': 'application-wps-office.doc', 'excel': 'application-wps-office.xls',
    'ppt': 'application-wps-office.ppt', 'pdf': 'application-pdf', 'text': 'text-plain',
    'photo': 'image-png', 'archive': 'application-zip', 'code': 'text-x-python',
    'audio': 'audio-vnd.wave', 'video': 'video-mp4',
}
TYPES = {
    'word': 'doc docx wps odt', 'excel': 'xls xlsx csv et ods', 'ppt': 'ppt pptx dps odp',
    'pdf': 'pdf', 'text': 'txt log md', 'photo': 'jpg png svg webp',
    'archive': 'zip rar 7z tar gz bz2 tgz xz tar.gz tar.xz tar.bz2 tar.zst',
    'code': 'py js java go rs json css c cpp html sh',
    'audio': 'mp3 flac ogg opus aac aiff wav', 'video': 'mp4 mkv mov avi webm m4v ogv'
}


def check(name, samples):
    icons = Gtk.IconTheme.new()
    icons.set_custom_theme(name)
    root = Path(GLib.get_user_data_dir()) / 'icons' / name
    source_icons = ROOT / 'icons' / name
    theme = Path.home() / '.themes' / name
    shell = theme / 'cinnamon'
    css = (shell / 'cinnamon.css').read_text()
    assert css == (ROOT / 'themes' / name / 'cinnamon/cinnamon.css').read_text(), name
    for url in re.findall(r'url\([\'"]?([^\'")]+)', css):
        asset = (shell / url).resolve(strict=True)
        assert asset.is_relative_to(shell.resolve()) and asset.is_file(), url
    gtk = theme / 'gtk-3.0'
    for file in ('gtk.css', 'gtk-dark.css'):
        provider = Gtk.CssProvider()
        errors = []
        provider.connect('parsing-error', lambda _, section, error: errors.append(error.message))
        provider.load_from_path(str(gtk / file))
        assert not errors, (name, file, errors)
    actions = list((source_icons / 'scalable/actions').glob('*.svg'))
    assert len(actions) == 9
    apps = list((source_icons / 'scalable/apps').glob('*.svg'))
    assert len(apps) == 9 and len({svg.resolve() for svg in apps}) == 5
    controls = list((source_icons / 'scalable/nemo-statusbar').glob('*.svg'))
    assert len(controls) == 6
    for source in controls:
        for size in (12, 16, 18, 24):
            info = icons.lookup_icon(source.stem, size, Gtk.IconLookupFlags.FORCE_SYMBOLIC)
            expected = root / 'scalable/nemo-statusbar' / source.name
            assert Path(info.get_filename()).samefile(expected) and info.is_symbolic()
            assert source.read_bytes() == expected.read_bytes()
            pixbuf, symbolic = info.load_symbolic(Gdk.RGBA(1, 1, 1, 1), None, None, None)
            assert symbolic and pixbuf.get_width() == pixbuf.get_height() == max(18, size)
    for size in (16, 22, 24, 48, 64):
        for source in actions + apps:
            info = icons.lookup_icon(source.stem, size, 0)
            expected = root / source.relative_to(source_icons)
            assert Path(info.get_filename()).samefile(expected), (size, source)
            assert source.read_bytes() == expected.read_bytes(), source
            info.load_icon()
        for svg in (source_icons / 'scalable/places').glob('*.svg'):
            info = icons.lookup_icon(svg.stem, size, 0)
            assert Path(info.get_filename()).samefile(root / 'scalable/places' / svg.name), svg
            assert Path(info.get_filename()).read_bytes() == svg.read_bytes(), svg
            info.load_icon()
        directory = root / ('16x16' if size <= 22 else 'scalable') / 'mimetypes'
        for source in (source_icons / directory.relative_to(root)).glob('*.svg'):
            info = icons.lookup_icon(source.stem, size, 0)
            expected = directory / source.resolve(strict=True).name
            assert Path(info.get_filename()).samefile(expected), (size, source, info.get_filename())
            assert source.read_bytes() == expected.read_bytes(), source
        for kind, primary in PRIMARY.items():
            expected = directory / (primary + '.svg')
            for ext in TYPES[kind].split():
                mime, _ = Gio.content_type_guess('sample.' + ext, None)
                info = icons.lookup_by_gicon(Gio.content_type_get_icon(mime), size, 0)
                assert Path(info.get_filename()).samefile(expected), (ext, mime, info.get_filename())
                info.load_icon()
        for sample in samples:
            file = Gio.File.new_for_path(str(sample))
            icon = file.query_info('standard::icon', 0, None).get_icon()
            found = icons.lookup_by_gicon(icon, size, 0)
            kind = {'包':'archive','代码':'code','音乐':'audio','片':'video'}[sample.stem]
            expected = directory / (PRIMARY[kind] + '.svg')
            assert Path(found.get_filename()).samefile(expected), (sample, found.get_filename())
        for inherited in ('folder-download-symbolic', 'utilities-terminal', 'preferences-system'):
            found = icons.lookup_icon(inherited, size, 0)
            assert 'Papirus' in found.get_filename(), found.get_filename()
            found.load_icon()
    print(name, 'OK: Cinnamon assets, GTK 3 CSS, 5 apps,', len(actions + controls),
          'controls,', len(samples), 'sample files, 5 sizes')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp:
        with ZipFile(ROOT / 'tests/fixtures/formats.zip') as archive:
            archive.extractall(tmp)
        samples = list(Path(tmp).iterdir())
        assert len(samples) == 28
        for variant in ('Pineveil-Dark', 'Pineveil-Light'):
            check(variant, samples)
