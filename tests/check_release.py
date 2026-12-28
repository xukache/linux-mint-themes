#!/usr/bin/python3
"""Exercise the public archives without touching the current user's settings."""
import os
from pathlib import Path
import subprocess
import tarfile
import tempfile
from check_cursors import NAMES as CURSOR_NAMES

ROOT = Path(__file__).resolve().parents[1]
NAMES = ('Pineveil-Light', 'Pineveil-Dark')


def extract(name, destination):
    with tarfile.open(ROOT / 'dist' / name, 'r:xz') as archive:
        for entry in archive:
            assert not (entry.uid or entry.gid or entry.uname or entry.gname), entry.name
            assert not set(Path(entry.name).parts) & {
                '.scratch', 'references', 'tests', '__pycache__', 'icon-theme.cache'
            }
            if entry.isfile():
                assert b'/home/' not in archive.extractfile(entry).read(), entry.name
            if entry.issym():
                assert Path(entry.linkname).name == entry.linkname, entry.name
        archive.extractall(destination, filter='data')


def check(work):
    extract('Pineveil.tar.xz', work)
    extract('Pineveil-icons.tar.xz', work / 'icons only')
    extract('Pineveil-cursors.tar.xz', work / 'pointers')
    release = work / 'Pineveil'
    assert set(p.name for p in release.iterdir()) == {
        'themes', 'icons', 'cursors', 'wallpapers', 'sync', 'install.sh', 'README.md', 'CREDITS.md'
    }
    for folder in (release/'cursors', work/'pointers'):
        assert {item.name for item in folder.iterdir()} == set(CURSOR_NAMES)
    for name in CURSOR_NAMES:
        alone = work / 'single' / name
        extract(name + '.tar.xz', alone)
        assert list(alone.iterdir()) == [alone/name]
        for source in (alone/name, work/'pointers'/name):
            subprocess.run(['diff', '-qr', '--no-dereference', source, release/'cursors'/name],
                           check=True)
    for name in NAMES:
        for kind in ('themes', 'icons'):
            subprocess.run(['diff', '-qr', '--no-dereference', ROOT / kind / name,
                            release / kind / name], check=True)
        subprocess.run(['diff', '-qr', '--no-dereference', work / 'icons only' / name,
                        release / 'icons' / name], check=True)

    home = work / 'test home'
    data, config = home / 'data', home / 'config'
    home.mkdir()
    # Never contact the real user service manager, even on an unexpected PATH.
    mock = work / 'bin'
    mock.mkdir()
    (mock / 'systemctl').write_text('#!/bin/sh\necho "$@" >> "$HOME/service.log"\n')
    (mock / 'systemctl').chmod(0o755)
    env = dict(os.environ, HOME=str(home), XDG_CONFIG_HOME=str(config),
               XDG_DATA_HOME=str(data), XDG_CACHE_HOME=str(home / 'cache'),
               PATH=f'{mock}:/usr/bin:/bin', GSETTINGS_BACKEND='keyfile',
               XAUTHORITY=os.environ.get('XAUTHORITY', str(Path.home() / '.Xauthority')))
    env.pop('XCURSOR_PATH', None)
    def run(*command, **kwargs):
        return subprocess.run(command, env=env, cwd=work, **kwargs)

    installer = release / 'install.sh'
    default = home / '.icons/default/index.theme'
    default.parent.mkdir(parents=True)
    default.write_text('[Icon Theme]\nInherits=Bibata-Modern-Classic\n')
    other = home / '.icons' / CURSOR_NAMES[-1]
    other.mkdir()
    (other/'personal').write_text('keep')
    assert run(installer, '--cursors', capture_output=True).returncode != 0
    assert not (home/'.icons'/CURSOR_NAMES[0]).exists() and (other/'personal').read_text() == 'keep'
    other.rename(home/'saved')
    assert run(installer, '--cursors', '../bad', capture_output=True).returncode != 0
    run(installer, '--cursors', CURSOR_NAMES[0], check=True)
    assert {d.name for d in (home/'.icons').iterdir()} == {'default', CURSOR_NAMES[0]}
    run(installer, '--cursors', check=True)
    assert not (home/'.themes').exists() and not (data/'icons').exists()
    assert not (data / 'backgrounds').exists()
    assert run(installer, '--sync', '--invalid', capture_output=True).returncode != 0
    run('/usr/bin/python3', '-B', ROOT / 'tests/check_cursors.py', check=True)
    conflict = data / 'icons' / NAMES[1]
    conflict.mkdir(parents=True)
    sentinel = conflict / 'personal.txt'
    sentinel.write_text('preserve')
    assert run(installer, capture_output=True).returncode != 0
    assert sentinel.read_text() == 'preserve' and not (home / '.themes').exists()
    conflict.rename(home / 'untouched')

    background = 'org.cinnamon.desktop.background'
    run('gsettings', 'set', background, 'picture-uri', 'file:///original.png', check=True)
    run(installer, check=True)
    assert not (home / 'service.log').exists()
    assert not (home / '.local/libexec/pineveil_sync.py').exists()
    run(installer, '--sync', check=True)
    assert run('gsettings', 'get', background, 'picture-uri',
               capture_output=True, text=True, check=True).stdout.strip() == "'file:///original.png'"
    run('gsettings', 'set', 'org.x.apps.portal', 'color-scheme', 'prefer-dark', check=True)
    run(installer, '--sync', '--wallpaper', check=True)
    selected = data / 'backgrounds/Pineveil/Pineveil-Dark.png'
    assert run('gsettings', 'get', background, 'picture-uri',
               capture_output=True, text=True, check=True).stdout.strip() == repr(selected.as_uri())
    assert '--user enable --now pineveil-sync.service' in (home / 'service.log').read_text()
    for src, dst in [('pineveil-sync.service', config / 'systemd/user'),
                     ('pineveil_sync.py', home / '.local/libexec')]:
        assert (dst / src).read_bytes() == (ROOT / 'sync' / src).read_bytes()
    for name in NAMES:
        installed = data / 'backgrounds/Pineveil' / f'{name}.png'
        assert installed.read_bytes() == (ROOT / 'wallpapers/Pineveil' / installed.name).read_bytes()
        run('gtk-update-icon-cache', '--validate', data / 'icons' / name, check=True)
    assert default.read_text() == '[Icon Theme]\nInherits=Bibata-Modern-Classic\n'
    for script in ('check_installed.py', 'check_sync.py'):
        run('/usr/bin/python3', '-B', ROOT / 'tests' / script, check=True)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='pineveil release ') as tmp:
        check(Path(tmp))
    print('Archive contents, isolated installation and theme tests passed.')
