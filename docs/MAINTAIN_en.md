# Maintaining Pineveil

[← Back to Pineveil](../README_en.md)

## <img src="images/sections/source.svg" width="36" alt="Source">Repository layout

| Path | Contents |
| --- | --- |
| [themes/](../themes/) | Light and dark Cinnamon desktop and GTK styles |
| [panels/](../panels/) | Qingfeng, Fudao, the launcher and extensions for calendars and notifications, controls, meters, OSD, overviews, dialogs and the lock screen |
| [nemo/](../nemo/) | Desktop and file manager context menus and file operation dialogs |
| [icons/](../icons/) | Folder, file type, application and action icons |
| [wallpapers/](../wallpapers/) | Two 4K lake wallpapers and their [build script](../scripts/build_wallpapers.py) |
| [cursors/](../cursors/) | Five Xcursor sets, aliases and thumbnails |
| [cursors/src/](../cursors/src/) | Cursor SVGs and alias tables |
| [sync/](../sync/) | Optional color scheme sync and user service |
| [docs/](./) | Installation, credits, terminology and previews |
| [scripts/](../scripts/) · [tests/](../tests/) | Cursor builds, packaging and isolated tests |
| `dist/` | Local release archives and checksums, excluded from Git |

## <img src="images/sections/build.svg" width="36" alt="Build">Maintenance and releases

After changing the launcher, run `bash tests/check_panel_recovery.sh`. The test starts a private Cinnamon 6.8 session under Xvfb. It simulates a partial theme reload, a video memory purge and an unlock, then checks menu styling, cache refreshes and applet reloading. It requires `xvfb`, `xauth`, `dbus-run-session`, `python3-gi` and `python3-cairo`.

<details>
<summary>Edit desktop styles, application styles and icons</summary>

Each variant has desktop styles in `cinnamon/cinnamon.css` and a GTK 3 entry point at `gtk-3.0/gtk.css`. Under the icon theme, folders live in `scalable/places`, application icons in `scalable/apps`, Nemo status bar symbols in `scalable/nemo-statusbar`, other actions in `scalable/actions` and file types in `scalable/mimetypes` and `16x16/mimetypes`. When adding a related format, use a relative symbolic link to the original SVG where possible.

</details>

<details>
<summary>Rebuild the cursors</summary>

The [build script](../scripts/build_cursors.py) defines hotspots, animations and supporting graphics. After editing the SVGs, install PyGObject, the SVG loader for GdkPixbuf and `xcursorgen`. Run this command from the repository root.

```sh
/usr/bin/python3 -B scripts/build_cursors.py
```

Use `--output DIR` with an empty directory to compare a clean build without obsolete files. The repository includes compiled cursors, so ordinary installations can skip this step.

</details>

<details>
<summary>Build, verify and publish a release</summary>

Run these commands from the repository root on Linux. The tests use a temporary home directory and require `python3-cairo` for the panel installer.

```sh
/usr/bin/python3 -B scripts/package.py
(cd dist && sha256sum -c SHA256SUMS)
/usr/bin/python3 -B tests/check_release.py
```

The [packaging script](../scripts/package.py) preserves relative symbolic links and normalizes ownership and timestamps. The full archive uses the [installation guide](INSTALL.md) as its README. The script also writes an icons archive, a cursor bundle, five individual cursor archives and `SHA256SUMS` to `dist/`. It excludes design experiments, personal settings, caches and test assets.

Review the [credits and permissions](CREDITS.md). Prepare a `.md.in` file named after the tag in [.github/releases/](../.github/releases/). Pushing a new stable `pineveil-vX.Y.Z` tag triggers [GitHub Actions](../.github/workflows/pineveil-release.yml) to build and publish the assets. Ordinary branch pushes do not publish a release. Download links use fixed asset names, so recheck them before releasing another theme series.

</details>
