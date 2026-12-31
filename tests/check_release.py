#!/usr/bin/python3
"""Exercise the public archives without touching the current user's settings."""
import json
import os
from pathlib import Path
import runpy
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
    lock = work / 'lock@pineveil'
    locker = runpy.run_path(str(release / 'panels' / lock.name / 'build.py'))
    locker['build'](lock)
    assert json.loads((lock / 'metadata.json').read_text())['uuid'] == lock.name
    schema = json.loads((lock / 'settings-schema.json').read_text())
    for key in ('clock', 'wake'):
        assert set(schema[key]['options'].values()) == set('ABCD')
        assert schema[key]['default'] == 'D'
    files = {name: ROOT / 'panels' / lock.name / name for name in locker['FILES']}
    for tone in ('Light', 'Dark'):
        image = f'Pineveil-{tone}.png'
        banner = tone.lower() + '.png'
        files[image] = ROOT / 'wallpapers' / 'Pineveil' / image
        files[banner] = ROOT / 'panels' / 'dialogs@pineveil' / banner
    assert {path.name for path in lock.iterdir()} == set(files)
    for name, source in files.items():
        assert (lock / name).read_bytes() == source.read_bytes()
    dialogs = work / 'dialogs@pineveil'
    module = runpy.run_path(str(release / 'panels' / dialogs.name / 'build.py'))
    module['build'](dialogs)
    assert json.loads((dialogs / 'metadata.json').read_text())['uuid'] == dialogs.name
    setting = json.loads((dialogs / 'settings-schema.json').read_text())['appearance']
    assert set(setting['options'].values()) == {'A', 'D'} and setting['default'] == 'D'
    for name in module['FILES']:
        assert (dialogs / name).read_bytes() == (ROOT / 'panels' / dialogs.name / name).read_bytes()
    plugin = Path('nemo/pineveil_dialogs.py')
    assert (release / plugin).read_bytes() == (ROOT / plugin).read_bytes()
    compile((release / plugin).read_text(), str(plugin), 'exec')
    custom = work / 'menu@pineveil'
    custom.mkdir()
    (custom / 'applet.js').write_text('custom')
    module['update_menu'](custom, work / 'backups')
    assert (custom / 'applet.js').read_text() == 'custom' and not (work / 'backups').exists()
    overview = work / 'overview@pineveil'
    runpy.run_path(str(release / 'panels' / overview.name / 'build.py'))['build'](overview)
    assert {p.name for p in overview.iterdir()} == {'metadata.json', 'extension.js'}
    assert json.loads((overview / 'metadata.json').read_text())['uuid'] == overview.name
    assert (overview / 'extension.js').read_bytes() == (ROOT / 'panels' / overview.name / 'extension.js').read_bytes()
    osd = work / 'osd@pineveil'
    runpy.run_path(str(release / 'panels' / osd.name / 'build.py'))['build'](osd)
    assert json.loads((osd / 'metadata.json').read_text())['uuid'] == osd.name
    schema = json.loads((osd / 'settings-schema.json').read_text())
    for key, choices in [('appearance', set('ABCD')),
                         ('position', {'top', 'bottom', 'corner', 'side', 'auto'})]:
        assert set(schema[key]['options'].values()) == choices
        assert schema[key]['default'] in choices
    for name in ['extension.js', 'stylesheet.css', 'display-brightness-symbolic.svg',
                 *(f'audio-volume-{v}-symbolic.svg' for v in ('muted', 'low', 'medium', 'high'))]:
        assert (osd / name).stat().st_size
    meters = release / 'panels' / 'meters@pineveil'
    staged = work / 'meters@pineveil'
    runpy.run_path(str(meters / 'build.py'))['build'](staged)
    assert {p.name for p in staged.iterdir()} == {'metadata.json', 'extension.js', 'stylesheet.css'}
    for file in staged.iterdir():
        assert file.read_bytes() == (ROOT / 'panels' / staged.name / file.name).read_bytes()
    assert set(p.name for p in release.iterdir()) == {
        'themes', 'icons', 'cursors', 'wallpapers', 'sync', 'panels', 'nemo', 'install.sh', 'README.md', 'CREDITS.md'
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
               XDG_STATE_HOME=str(home / 'state'), XDG_DATA_HOME=str(data), XDG_CACHE_HOME=str(home / 'cache'),
               PATH=f'{mock}:/usr/bin:/bin', GSETTINGS_BACKEND='keyfile',
               XAUTHORITY=os.environ.get('XAUTHORITY', str(Path.home() / '.Xauthority')))
    env.pop('XCURSOR_PATH', None)
    def run(*command, **kwargs):
        return subprocess.run(command, env=env, cwd=work, **kwargs)

    installer = release / 'install.sh'
    plugin = data / 'nemo-python/extensions/pineveil_context.py'
    assert (release / 'nemo' / plugin.name).read_bytes() == (ROOT / 'nemo' / plugin.name).read_bytes()
    for _ in range(2):
        run(installer, '--context-menu', check=True)
        assert plugin.read_bytes() == (release / 'nemo' / plugin.name).read_bytes()
    plugin.write_text('local changes')
    assert run(installer, '--context-menu', capture_output=True).returncode != 0
    assert plugin.read_text() == 'local changes'
    plugin.unlink()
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
                     ('pineveil_panel.py', home / '.local/libexec'),
                     ('pineveil_sync.py', home / '.local/libexec')]:
        assert (dst / src).read_bytes() == (ROOT / 'sync' / src).read_bytes()
    for name in NAMES:
        installed = data / 'backgrounds/Pineveil' / f'{name}.png'
        assert installed.read_bytes() == (ROOT / 'wallpapers/Pineveil' / installed.name).read_bytes()
        run('gtk-update-icon-cache', '--validate', data / 'icons' / name, check=True)
    assert default.read_text() == '[Icon Theme]\nInherits=Bibata-Modern-Classic\n'
    for script in ('check_installed.py', 'check_sync.py'):
        run('/usr/bin/python3', '-B', ROOT / 'tests' / script, check=True)


    # A non-default panel ID and existing tray exercise layout preservation.
    def settings(action, key, *args, schema="org.cinnamon"):
        return run("gsettings", action, schema, key, *args, capture_output=True,
                   check=True, text=True).stdout.strip()

    import time
    assert run(installer, "--panel", "invalid", capture_output=True).returncode == 2
    task = "grouped-window-list@cinnamon.org"
    tray = "panel3:right:0:example@local:20"
    other = "panel4:left:0:separator@cinnamon.org:21"
    rows = ["panel3:left:0:menu@cinnamon.org:1", "panel3:left:1:separator@cinnamon.org:2",
            f"panel3:left:2:{task}:3", tray, "panel3:right:1:calendar@cinnamon.org:4", other]
    settings("set", "panels-enabled", "['3:0:top', '4:1:bottom']")
    settings("set", "panels-height", "['3:41', '4:36']")
    settings("set", "enabled-applets", repr(rows))
    original = {key: settings("get", key) for key in ("panels-height", "panel-zone-icon-sizes", "enabled-applets")}
    clock = config / "cinnamon/spices/calendar@cinnamon.org/4.json"
    clock.parent.mkdir(parents=True)
    saved = {"custom-format":{"value":"%x"},"use-custom-format":{"value":False},"other":{"value":42}}
    clock.write_text(json.dumps(saved))
    run(installer, "--panel", "qingfeng", check=True)
    cmd = ["/usr/bin/python3","-I",str(home/".local/libexec/pineveil_panel.py")]
    assert settings("get","panels-height") == "['3:46', '4:36']"
    assert "panel3:center:0:calendar@cinnamon.org:4" in settings("get","enabled-applets")
    assert len(list((home/".themes").glob("Pineveil-*-*/cinnamon/cinnamon.css"))) == 4
    menu = data / "cinnamon/applets/menu@pineveil"
    for filename in ("applet.js", "context.js", "settings-schema.json", "stylesheet.css",
                     "start-symbolic.svg", "qingfeng-symbolic.svg", "fudao-symbolic.svg"):
        assert (menu / filename).read_bytes() == (ROOT / "panels/menu@pineveil" / filename).read_bytes()
    assert json.loads((menu / "settings-schema.json").read_text())["force-dark"]["default"] is False
    service = subprocess.Popen(["/usr/bin/python3","-I",home/".local/libexec/pineveil_sync.py"], env=env)
    try:
        for family in ("Qingfeng", "Fudao"):
            run(*cmd, family.lower(), check=True)
            for mode in ("Light","Dark"):
                settings("set","color-scheme", "prefer-"+mode.lower(),schema="org.x.apps.portal")
                time.sleep(.85)
                assert service.poll() is None
                assert settings("get","name",schema="org.cinnamon.theme")==repr(f"Pineveil-{family}-{mode}")
                for key in ["icon-theme","gtk-theme"]:
                    assert settings("get",key,schema="org.cinnamon.desktop.interface")==repr(f"Pineveil-{mode}")
                current=settings("get","enabled-applets")
                assert all(x in current for x in (tray,other,"menu@pineveil"))
                assert current.count("menu@pineveil")==1
        assert settings("get","panels-height") == "['3:54', '4:36']"
        assert f"panel3:center:0:{task}:3" in settings("get","enabled-applets")
        assert json.loads(clock.read_text())["custom-format"]["value"]=="%H:%M"
        settings("set","name","Pineveil-Qingfeng-Light",schema="org.cinnamon.theme")
        time.sleep(.85)
        assert settings("get","panels-height") == "['3:46', '4:36']"
        assert settings("get","name",schema="org.cinnamon.theme")=="'Pineveil-Qingfeng-Dark'"
        run(*cmd,"restore",check=True)
        assert all(settings("get",key)==value for key,value in original.items())
        assert json.loads(clock.read_text())==saved
    finally:
        service.terminate()
        service.wait(timeout=3)


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='pineveil release ') as tmp:
        check(Path(tmp))
    print('Archive contents, isolated installation and theme tests passed.')
