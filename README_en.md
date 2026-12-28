<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="Pineveil themes for Linux Mint Cinnamon">
  </picture>
</h1>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <strong>Pineveil for Linux Mint Cinnamon</strong><br>
  Gray windows and pine-green folders. Switch the desktop, GTK apps and icons between light and dark together.
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>Full package</strong></a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest">Release</a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS">SHA-256</a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#file-icons">Icons</a> ·
  <a href="#cursor-themes">Cursors</a> ·
  <a href="#desktop-preview">Preview</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark.png">
  <img src="docs/images/light.png" width="100%" alt="Nemo file manager with the Pineveil sidebar, folder icons and file types">
</picture>

<p align="center">
  <a href="docs/images/dark.png">Dark · Sage</a> ·
  <a href="docs/images/light.png">Light · Pine</a><br>
  <sub>The preview follows your color scheme. Open either screenshot at full size.</sub>
</p>

## Install

Install `papirus-icon-theme` from Linux Mint’s Software Manager first. Papirus supplies icons that Pineveil doesn’t cover. You can skip this dependency if you only want the [cursor themes](#cursor-themes).

**1. Verify the download.** Save [Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz) and [SHA256SUMS](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS) in the same directory. Open a terminal there and run the check.

```sh
sha256sum --check --ignore-missing SHA256SUMS
```

**2. Extract and install.** Once you see `Pineveil.tar.xz: OK`, run the following on Linux as your regular user. No `sudo` is required.

```sh
tar -xJf Pineveil.tar.xz
cd Pineveil
./install.sh
```

**3. Pick a theme.** The installer adds both variants and all five cursor sets, leaving your current theme and cursor selected. Open **System Settings → Themes → Advanced settings**. Set **Applications**, **Icons** and **Desktop** to either `Pineveil-Dark` or `Pineveil-Light`.

If the script has lost its executable bit, use `bash install.sh`. If the installer finds a different version under the same name, it stops. Back up the existing files and move them aside before trying again.

### Optional Cinnamon panels

Run `./install.sh --panel qingfeng` to install both layouts with light and dark variants and enable automatic sync. This needs `python3-cairo` and a single top panel with the stock menu, grouped window list and calendar. The new menu uses Chinese labels. The existing pinned apps and tray stay in place.

**Qingfeng** uses a 46 px bar with left-aligned apps and a centered clock. **Fudao** uses three floating sections in a 54 px bar with apps in the middle. Right-click the four-tile launcher to change layouts. Press Super to browse or search apps. Run `/usr/bin/python3 -I ~/.local/libexec/pineveil_panel.py restore` to bring back the stock menu and original layout before removing the panels.

### Follow the system color scheme

To apply Pineveil immediately and enable automatic switching at login, replace the last command above with the following. You can also run it later from the same directory.

```sh
./install.sh --sync
```

Sync requires an active Cinnamon session, a systemd user service, Python 3 and `python3-gi`. Change your preference under **System Settings → Themes → Settings → Dark mode**. The desktop, applications and icons switch together. Custom wallpapers, cursor theme and pointer size stay the same. High contrast pauses synchronization.

**Optional lake wallpapers**　Run `./install.sh --sync --wallpaper` to select the 4K lake pair on all screens. The service switches only screens still using one of the two installed images. Choose a different wallpaper on any screen to keep that screen independent.

<p align="center">
  <a href="wallpapers/Pineveil/Pineveil-Dark.png"><img src="wallpapers/Pineveil/Pineveil-Dark.png" width="49%" alt="Pineveil lake at night"></a>
  <a href="wallpapers/Pineveil/Pineveil-Light.png"><img src="wallpapers/Pineveil/Pineveil-Light.png" width="49%" alt="Pineveil lake at dawn"></a>
</p>

To pause sync and keep the current theme, run `systemctl --user disable --now pineveil-sync.service`. To resume, run `systemctl --user enable --now pineveil-sync.service`.

[Uninstall Pineveil](#uninstall) · [Sync controls](docs/INSTALL.md#暂停和恢复同步) · [Manual installation](docs/INSTALL.md#手动安装与卸载) · [Compatibility](docs/INSTALL.md#适配范围)

The linked installation guide is in Chinese. The steps on this page cover setup and removal in English.

## File icons

Nemo uses sage folders (`#88AF99`) in dark mode and pine-green folders (`#567F6C`) in light mode. Related file types share an icon. Compact lists have dedicated 16-pixel file icons.

The five application icons cover Nemo, Velocitty, Text Editor, Pix and System Settings. In Nemo’s status bar, the pin and branches switch between Places and Tree View. The side arrow toggles the sidebar (F9) and the eye toggles the preview pane (F7).

**[Download icons only](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · Install Papirus, then copy the extracted `Pineveil-Dark` and `Pineveil-Light` directories into `~/.local/share/icons/`. Preserve relative symbolic links. Reopen Themes and select a set under **Icons**.

## Cursor themes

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

## Desktop preview

<p align="center">
  <a href="docs/images/calendar-dark.png"><img src="docs/images/calendar-dark.png" width="49%" alt="Dark Cinnamon panel and calendar"></a>
  <a href="docs/images/calendar-light.png"><img src="docs/images/calendar-light.png" width="49%" alt="Light Cinnamon panel and calendar"></a>
</p>

Pineveil is the first series in this Linux Mint Cinnamon collection. The desktop theme was tested with Cinnamon 6.8.7 on X11. GTK 3 styling focuses on Nemo and System Settings. GTK 2 and GTK 4 use assets from their respective base themes. Select a calendar image to see it at full size.

## Uninstall

If you enabled sync, disable it first with `systemctl --user disable --now pineveil-sync.service`. Select other themes for Applications, Icons and Desktop. You can keep the cursors independently.

- Select another wallpaper on any screen using the lake pair before removing `${XDG_DATA_HOME:-$HOME/.local/share}/backgrounds/Pineveil`.
- Move the `Pineveil-Dark` and `Pineveil-Light` directories out of both `~/.themes/` and `~/.local/share/icons/`.
- If you installed sync, move `~/.local/libexec/pineveil_sync.py` and `~/.config/systemd/user/pineveil-sync.service` aside, then run `systemctl --user daemon-reload`.
- To remove a cursor set, switch to another pointer first. Move only that set’s folder out of `~/.icons/`. Leave `~/.icons/default` and unrelated cursors in place.

If you set custom XDG paths, use `$XDG_DATA_HOME/icons/` and `$XDG_CONFIG_HOME/systemd/user/` for icons and the service file.

## Repository layout

| Path | Contents |
| --- | --- |
| [themes/](themes/) | Light and dark Cinnamon desktop and GTK styles |
| [icons/](icons/) | Folder, file type, application and action icons |
| [wallpapers/](wallpapers/) | Two 4K lake wallpapers and their [build script](scripts/build_wallpapers.py) |
| [cursors/](cursors/) | Five Xcursor sets, aliases and thumbnails |
| [cursors/src/](cursors/src/) | Cursor SVGs and alias tables |
| [sync/](sync/) | Optional color scheme sync and user service |
| [docs/](docs/) | Installation, credits, terminology and previews |
| [scripts/](scripts/) · [tests/](tests/) | Cursor builds, packaging and isolated tests |
| `dist/` | Local release archives and checksums, excluded from Git |

## Maintenance and releases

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

Run these commands from the repository root on Linux. Tests use a temporary home directory.

```sh
/usr/bin/python3 -B scripts/package.py
(cd dist && sha256sum -c SHA256SUMS)
/usr/bin/python3 -B tests/check_release.py
```

The [packaging script](scripts/package.py) preserves relative symbolic links and normalizes ownership and timestamps. The full archive uses the [installation guide](docs/INSTALL.md) as its README. The script also writes an icons archive, a cursor bundle, five individual cursor archives and `SHA256SUMS` to `dist/`. It excludes design experiments, personal settings, caches and test assets.

Review the [credits and permissions](docs/CREDITS.md). Prepare a `.md.in` file named after the tag in [.github/releases/](.github/releases/). Pushing a new stable `pineveil-vX.Y.Z` tag triggers [GitHub Actions](.github/workflows/pineveil-release.yml) to build and publish the assets. Ordinary branch pushes do not publish a release. Download links use fixed asset names, so recheck them before releasing another theme series.

</details>

[Installation guide](docs/INSTALL.md) · [Credits and modifications](docs/CREDITS.md) · [Terminology](docs/GLOSSARY.md) (in Chinese)
