<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="Pineveil themes for Linux Mint Cinnamon">
  </picture>
</h1>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <strong>Pineveil for Linux Mint Cinnamon</strong><br>
  Windows, icons and panels follow your system colors. The Start menu can stay dark.
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>Download</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="#optional-cinnamon-panels">Panels</a> ·
  <a href="#file-icons">Icons</a> ·
  <a href="#cursor-themes">Cursors</a>
</p>

<p align="center">
  <a href="docs/images/qingfeng-light.png"><img src="docs/images/qingfeng-light.png" width="49%" alt="Light Qingfeng desktop with a continuous panel, centered clock and open Start menu"></a>
  <a href="docs/images/fudao-dark.png"><img src="docs/images/fudao-dark.png" width="49%" alt="Dark Fudao desktop with three floating panel sections, centered apps and open Start menu"></a>
  <br>
  <sub>Qingfeng (light) · Fudao (dark) · Click to enlarge</sub>
</p>

## <img src="docs/images/sections/install.svg" width="36" alt="">Install

Install `papirus-icon-theme` from Linux Mint’s Software Manager to supply any missing icons. Skip this step for [cursors only](#cursor-themes).

**[Download Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz)** · [Checksums](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS) · [Release notes](https://github.com/xukache/linux-mint-themes/releases/latest)

Starting with v1.1.0, the full package includes both panels, the Start menu and [lake wallpapers](#desktop-preview). Extract it on Linux and open a terminal in the `Pineveil` directory.

<details>
<summary>Verify and extract the download in a terminal</summary>

Save the archive and `SHA256SUMS` in the same directory. Open a terminal there and run the check.

```sh
sha256sum --check --ignore-missing SHA256SUMS
```

Once you see `Pineveil.tar.xz: OK`, extract the archive.

```sh
tar -xJf Pineveil.tar.xz
cd Pineveil
```

</details>

<details>
<summary>Get the source with Git instead</summary>

```sh
git clone --depth 1 https://github.com/xukache/linux-mint-themes.git
cd linux-mint-themes
```

</details>

Run one command as your regular user, without `sudo`. The panel options replace the stock menu, so check the [requirements and restore instructions](#optional-cinnamon-panels) first.

| Goal | Command |
| --- | --- |
| Install the themes and choose one later | `./install.sh` |
| Apply Pineveil and follow system colors | `./install.sh --sync` |
| Sync colors and apply lake wallpapers to all screens | `./install.sh --sync --wallpaper` |
| Sync colors and enable Qingfeng with the Start menu | `./install.sh --panel qingfeng` |
| Sync colors and enable Fudao with the Start menu | `./install.sh --panel fudao` |

**Optional calendar and notifications** · On Cinnamon 6.8, enable sync first. From a version containing `panels/day@pineveil`, run `./install.sh --day`. Right-click the clock or bell to switch between A (single column) and D (calendar and notifications together). Both follow system colors. Shift-click the clock or bell to access the stock menus. Disable the extension under System Settings → Extensions to return to the stock menus.

To use both a panel and the wallpapers, run the panel command first, then `./install.sh --sync --wallpaper`. All options keep your current pointer and its size.

**Manual selection** · Open **System Settings → Themes → Advanced settings**. Set **Applications**, **Icons** and **Desktop** to either `Pineveil-Light` or `Pineveil-Dark`.

**Automatic switching** · Choose a preference under **System Settings → Themes → Settings → Dark mode**. Sync requires an active Cinnamon session, user-level systemd, Python 3 and `python3-gi`. High contrast pauses sync. To stop the service, run `systemctl --user disable --now pineveil-sync.service`. To resume, run `systemctl --user enable --now pineveil-sync.service`.

If the script has lost its executable bit, use `bash install.sh`. The installer stops if a destination already contains different files. Back up and move aside the conflicting version before retrying. [Installation guide in Chinese](docs/INSTALL.md) · [Uninstall](#uninstall)

## <img src="docs/images/sections/panel.svg" width="36" alt="">Optional Cinnamon panels

Qingfeng uses one continuous bar. Fudao splits the panel into three floating sections. Both support light and dark modes.

| Panel | Layout | Active app |
| --- | --- | --- |
| Qingfeng<br>46 px | Apps on the left, clock in the center | Underline |
| Fudao<br>54 px | Clock on the left, apps in the center | Outline |

**Before you install**, ensure you have `python3-cairo` and one Cinnamon top panel with the stock menu, grouped window list and calendar. Either panel command installs both layouts, backs up the original layout and adjusts the panel height, clock format and app positions. Your pinned apps and tray stay in place. [Restore the original panel and menu](#uninstall).

Press <kbd>Super</kbd> to see places, categories and apps together. Scroll through all apps or type to search. Use <kbd>↑</kbd> <kbd>↓</kbd> to select and <kbd>Enter</kbd> to open. Lock, logout and power options expand in place.

**Right-click the four-tile launcher** to switch layouts. The menu uses Chinese labels. Choose **配置** (Configure) to preview the layouts and adjust **顶栏透明度** (panel transparency). Each layout remembers its own value across light and dark modes. The reset arrow restores an opaque background. The gear opens Cinnamon’s native settings. Choose **关于** (About) for keyboard shortcuts.

<details>
<summary>Keep the Start menu dark on a light desktop</summary>

Right-click the launcher and enable **开始菜单固定深色**. Both layouts share the switch. The panel, context menu and calendar still follow system colors. Turn the switch off to sync the Start menu again.

<p align="center">
  <img src="docs/images/menu-dark-switch.png" width="300" alt="The enabled dark menu switch below the panel choices">
  <img src="docs/images/menu-settings.png" width="382" alt="Configuration with a settings gear, two layout previews and a dark menu switch">
</p>

</details>

## <img src="docs/images/sections/lake.svg" width="36" alt="">Desktop preview

<p align="center">
  <a href="wallpapers/Pineveil/Pineveil-Light.png"><img src="wallpapers/Pineveil/Pineveil-Light.png" width="49%" alt="Pineveil lake at dawn in 4K"></a>
  <a href="wallpapers/Pineveil/Pineveil-Dark.png"><img src="wallpapers/Pineveil/Pineveil-Dark.png" width="49%" alt="Pineveil lake at night in 4K"></a>
</p>

**Lake wallpapers** come in two 4K versions, [dawn](wallpapers/Pineveil/Pineveil-Light.png) and [night](wallpapers/Pineveil/Pineveil-Dark.png). After enabling wallpaper sync, pick your own wallpaper on any screen to exclude that screen from future changes. Other screens continue to switch.

<details>
<summary>Preview the calendar and panel on the base desktop</summary>

<p align="center">
  <a href="docs/images/calendar-light.png"><img src="docs/images/calendar-light.png" width="49%" alt="Light Cinnamon panel and calendar"></a>
  <a href="docs/images/calendar-dark.png"><img src="docs/images/calendar-dark.png" width="49%" alt="Dark Cinnamon panel and calendar"></a>
</p>

</details>

Pineveil is the first series in this collection. The desktop was tested on Cinnamon 6.8.7 with X11. GTK 3 styling focuses on Nemo and System Settings. GTK 2 and GTK 4 use their respective base themes.

## <img src="docs/images/sections/folder.svg" width="36" alt="">File icons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/nemo-dark.png">
  <img src="docs/images/nemo-light.png" width="100%" alt="Nemo showing the folder, text, archive and spreadsheet icons and the new status bar">
</picture>

<p align="center"><a href="docs/images/nemo-light.png">Light · Pine</a>　·　<a href="docs/images/nemo-dark.png">Dark · Sage</a></p>

**One icon per file family.** ZIP, 7Z and RAR share a zipper. The extension identifies the exact format. Compact lists have dedicated 16 px icons. Folders use pine green (`#567F6C`) on light backgrounds and sage (`#88AF99`) on dark ones.

Pineveil also includes icons for Nemo, Velocitty, Text Editor, Pix and System Settings. In Nemo’s status bar, the pin and branches switch between Places and Tree View. The arrow toggles the sidebar (<kbd>F9</kbd>) and the eye toggles file previews (<kbd>F7</kbd>).

**[Download icons only](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · Install Papirus, then copy the extracted `Pineveil-Dark` and `Pineveil-Light` directories into `~/.local/share/icons/`. Preserve relative symbolic links. Reopen Themes and select a set under **Icons**.

## <img src="docs/images/sections/cursor.svg" width="36" alt="">Cursor themes

[![Porcelain, Prism, Basalt, Ivory and Sail cursors on light and dark backgrounds, including pointer, link, text, grab and wait states](docs/images/cursors.png)](docs/images/cursors.png)

**[Download all five sets](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-cursors.tar.xz)** or choose a single set below. The letters match the preview. Each set works independently without Papirus.

| Download | Name in Settings and style |
| --- | --- |
| [A · Porcelain](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Porcelain.tar.xz) | `Pineveil-Porcelain`<br>White with blue-gray facets |
| [C · Prism](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Prism.tar.xz) | `Pineveil-Prism`<br>Blue and violet folds |
| [F · Basalt](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Basalt.tar.xz) | `Pineveil-Basalt`<br>Charcoal with a white outline |
| [G · Ivory](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Ivory.tar.xz) | `Pineveil-Ivory`<br>Warm white with rounded corners |
| [H · Sail](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Sail.tar.xz) | `Pineveil-Sail`<br>A misty blue sail |

- **Cursor archive** · Copy the extracted `Pineveil-*` directories you want into `~/.icons/`, preserving symbolic links.
- **Full package or source checkout** · From the directory containing `install.sh`, run `./install.sh --cursors` for all five or `./install.sh --cursors Pineveil-Sail` for Sail alone.

Reopen **System Settings → Themes → Advanced settings → Mouse pointer** and select your cursor. Some applications cache the previous cursor until you restart them. [Sizes, paths and removal instructions (Chinese)](docs/INSTALL.md#只安装鼠标指针)

## <img src="docs/images/sections/restore.svg" width="36" alt="">Uninstall

If you installed the optional panels, run `/usr/bin/python3 -I ~/.local/libexec/pineveil_panel.py restore` first. This restores the original panel layout and stock menu. You can then move the `Pineveil-Qingfeng-*` and `Pineveil-Fudao-*` folders out of `~/.themes/` and remove `~/.local/share/cinnamon/applets/menu@pineveil`.

If you enabled sync, disable it with `systemctl --user disable --now pineveil-sync.service`. Select other themes for Applications, Icons and Desktop. You can keep the cursors independently.

- Select another wallpaper on any screen using the lake pair before removing `${XDG_DATA_HOME:-$HOME/.local/share}/backgrounds/Pineveil`.
- Move the `Pineveil-Dark` and `Pineveil-Light` directories out of both `~/.themes/` and `~/.local/share/icons/`.
- If you installed sync, move `~/.local/libexec/pineveil_sync.py`, `~/.local/libexec/pineveil_panel.py` and `~/.config/systemd/user/pineveil-sync.service` aside, then run `systemctl --user daemon-reload`.
- To remove a cursor set, switch to another pointer first. Move only that set’s folder out of `~/.icons/`. Leave `~/.icons/default` and unrelated cursors in place.

If you set custom XDG paths, use `$XDG_DATA_HOME/icons/` and `$XDG_CONFIG_HOME/systemd/user/` for icons and the service file.

## <img src="docs/images/sections/source.svg" width="36" alt="">Repository layout

| Path | Contents |
| --- | --- |
| [themes/](themes/) | Light and dark Cinnamon desktop and GTK styles |
| [panels/](panels/) | Qingfeng and Fudao panels and the Start menu applet |
| [icons/](icons/) | Folder, file type, application and action icons |
| [wallpapers/](wallpapers/) | Two 4K lake wallpapers and their [build script](scripts/build_wallpapers.py) |
| [cursors/](cursors/) | Five Xcursor sets, aliases and thumbnails |
| [cursors/src/](cursors/src/) | Cursor SVGs and alias tables |
| [sync/](sync/) | Optional color scheme sync and user service |
| [docs/](docs/) | Installation, credits, terminology and previews |
| [scripts/](scripts/) · [tests/](tests/) | Cursor builds, packaging and isolated tests |
| `dist/` | Local release archives and checksums, excluded from Git |

## <img src="docs/images/sections/build.svg" width="36" alt="">Maintenance and releases

<details>
<summary>Edit desktop styles, application styles and icons</summary>

Each variant has desktop styles in `cinnamon/cinnamon.css` and a GTK 3 entry point at `gtk-3.0/gtk.css`. Under the icon theme, folders live in `scalable/places`, application icons in `scalable/apps`, Nemo status bar symbols in `scalable/nemo-statusbar`, other actions in `scalable/actions` and file types in `scalable/mimetypes` and `16x16/mimetypes`. When adding a related format, use a relative symbolic link to the original SVG where possible.

</details>

<details>
<summary>Rebuild the cursors</summary>

The [build script](scripts/build_cursors.py) defines hotspots, animations and supporting graphics. After editing the SVGs, install PyGObject, the SVG loader for GdkPixbuf and `xcursorgen`. Run this command from the repository root.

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

The [packaging script](scripts/package.py) preserves relative symbolic links and normalizes ownership and timestamps. The full archive uses the [installation guide](docs/INSTALL.md) as its README. The script also writes an icons archive, a cursor bundle, five individual cursor archives and `SHA256SUMS` to `dist/`. It excludes design experiments, personal settings, caches and test assets.

Review the [credits and permissions](docs/CREDITS.md). Prepare a `.md.in` file named after the tag in [.github/releases/](.github/releases/). Pushing a new stable `pineveil-vX.Y.Z` tag triggers [GitHub Actions](.github/workflows/pineveil-release.yml) to build and publish the assets. Ordinary branch pushes do not publish a release. Download links use fixed asset names, so recheck them before releasing another theme series.

</details>

[Installation guide](docs/INSTALL.md) · [Credits and modifications](docs/CREDITS.md) · [Terminology](docs/GLOSSARY.md) (in Chinese)
