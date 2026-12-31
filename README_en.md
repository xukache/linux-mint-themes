<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="Pineveil themes for Linux Mint Cinnamon">
  </picture>
</h1>

<p align="center"><a href="README.md">简体中文</a> · <strong>English</strong></p>

<p align="center">
  <strong>Pineveil for Linux Mint Cinnamon</strong><br>
  Folders, panels and the lock screen follow system colors. Add a calendar, control center, on-screen display or workspace overview as needed.
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>Download release</strong></a> ·
  <a href="#get-the-current-source">Get the current source</a> ·
  <a href="#install">Install</a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest">Release notes</a>
</p>

<p align="center">
  <a href="docs/images/qingfeng-light.png"><img src="docs/images/qingfeng-light.png" width="49%" alt="Light Qingfeng desktop with a continuous panel, centered clock and open Start menu"></a>
  <a href="docs/images/fudao-dark.png"><img src="docs/images/fudao-dark.png" width="49%" alt="Dark Fudao desktop with three floating panel sections, centered apps and open Start menu"></a>
  <br>
  <sub>Qingfeng · Light　 /　 Fudao · Dark</sub>
</p>

<p align="center"><a href="#optional-cinnamon-panels">Panels</a> · <a href="#optional-features">8 optional features</a> · <a href="#desktop-preview">Wallpapers</a> · <a href="#file-icons">Icons</a> · <a href="#cursor-themes">Cursors</a></p>

## <img src="docs/images/sections/install.svg" width="36" alt="Download tray">Install

Install `papirus-icon-theme` from Software Manager for fallback icons. Skip this for [cursors only](#cursor-themes).

**[Pineveil 1.2.0](https://github.com/xukache/linux-mint-themes/releases/tag/pineveil-v1.2.0)** includes the base themes, icons, wallpapers, cursors, both panels, the Start menu and [eight optional features](#optional-features), including the control center, OSD and lock screen. [Upgrading from 1.1.0?](#upgrading-from-110)

To use the release, extract [Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz) on Linux. Open a terminal in `Pineveil` and run this as your regular user without `sudo`.

```sh
./install.sh
```

**Your current desktop stays in place.** Open **System Settings → Themes → Advanced settings**. Set **Applications**, **Icons** and **Desktop** to `Pineveil-Light` or `Pineveil-Dark`.

<details>
<summary>Verify and extract the download in a terminal</summary>

[Download SHA256SUMS](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS)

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

### Upgrading from 1.1.0

Use the new full archive and rerun your original install command. If the installer detects different files, back up and move aside only the paths it reports, then retry. This can include the light and dark themes, the launcher and generated panel themes. Keep the original panel backup and your settings. Sign in again to load the updated launcher, then enable the [optional features](#optional-features) you want.

### Get the current source

Clone `main` on Linux to preserve icon and cursor symlinks.

```sh
git clone --depth 1 https://github.com/xukache/linux-mint-themes.git
cd linux-mint-themes
```

Run the commands below from this directory. If you already have a checkout on `main`, save any local changes first and run `git pull --ff-only`.

### Follow system colors

To apply Pineveil immediately, choose one command below. **Panel installation replaces the stock menu.** Check the [requirements and recovery steps](#optional-cinnamon-panels) first.

| Goal | Command |
| --- | --- |
| Apply Pineveil and follow system colors | `./install.sh --sync` |
| Sync colors and apply lake wallpapers to all screens | `./install.sh --sync --wallpaper` |
| Sync colors and enable Qingfeng with the Start menu | `./install.sh --panel qingfeng` |
| Sync colors and enable Fudao with the Start menu | `./install.sh --panel fudao` |

To use both a panel and the wallpapers, run the panel command first, then `./install.sh --sync --wallpaper`. All options keep your current pointer and its size.

<details>
<summary>Sync requirements, upgrades and removal</summary>

**Automatic switching** · Choose a preference under **System Settings → Themes → Settings → Dark mode**. Sync requires an active Cinnamon session, user-level systemd, Python 3 and `python3-gi`. High contrast pauses sync. To stop the service, run `systemctl --user disable --now pineveil-sync.service`. To resume, run `systemctl --user enable --now pineveil-sync.service`.

If the script has lost its executable bit, use `bash install.sh`. The installer stops if a destination already contains different files. Back up and move aside the conflicting version before retrying. [Installation guide in Chinese](docs/INSTALL.md) · [Uninstall](#uninstall)

</details>

## <img src="docs/images/sections/panel.svg" width="36" alt="Panel">Optional Cinnamon panels

Qingfeng uses one continuous bar. Fudao splits the panel into three floating sections. Both support light and dark modes.

| Panel | Layout | Active app |
| --- | --- | --- |
| Qingfeng<br>46 px | Apps on the left, clock in the center | Underline |
| Fudao<br>54 px | Clock on the left, apps in the center | Outline |

**Before you install**, ensure you have `python3-cairo` and one Cinnamon top panel with the stock menu, grouped window list and calendar. Either panel command installs both layouts, backs up the original layout and adjusts the panel height, clock format and app positions. Your pinned apps and tray stay in place. [Restore the original panel and menu](#uninstall).

Press <kbd>Super</kbd> to see places, categories and apps together. Scroll through all apps or type to search. Use <kbd>↑</kbd> <kbd>↓</kbd> to select and <kbd>Enter</kbd> to open. Lock, logout and power options expand in place.

**Right-click the four-tile launcher** to switch layouts. The menu uses Chinese labels. Choose **配置** (Configure) to preview the layouts and adjust **顶栏透明度** (panel transparency). Each layout remembers its own value across light and dark modes. The reset arrow restores an opaque background. The gear opens Cinnamon’s native settings. Choose **关于** (About) for keyboard shortcuts.

**Panel recovery** is built into the current launcher. It refreshes text and icon caches after unlock or a video memory purge. If Cinnamon skips the launcher stylesheet during a theme reload, Pineveil reloads the theme and extension styles while preserving the layout and transparency settings.

<details>
<summary>Keep the Start menu dark on a light desktop</summary>

Right-click the launcher and enable **开始菜单固定深色**. Both layouts share the switch. The panel, context menu and calendar still follow system colors. Turn the switch off to sync the Start menu again.

<p align="center">
  <img src="docs/images/menu-dark-switch.png" width="300" alt="The enabled dark menu switch below the panel choices">
  <img src="docs/images/menu-settings.png" width="382" alt="Configuration with a settings gear, two layout previews and a dark menu switch">
</p>

</details>

## Optional features

Choose any of the eight features below. Run each command separately from the extracted 1.2.0 `Pineveil` directory or the [source checkout](#get-the-current-source). Run `./install.sh --help` to see what your copy supports.

On Cinnamon 6.8, start with [`--sync` or a panel command](#follow-system-colors). If Qingfeng or Fudao is already running with sync enabled, go straight to the table. For Nemo context menus alone, you can select the Pineveil application theme manually.

| Feature | Install | Where to find it |
| --- | --- | --- |
| Calendar and notifications | `./install.sh --day` | Right-click the clock or bell for a single column or a two-column layout |
| Control center | `./install.sh --controls` | Right-click network, sound or power to choose separate menus, a list or a grid |
| Memory and CPU | `./install.sh --meters` | Click a MEM or CPU percentage to open System Monitor |
| On-screen display (OSD) | `./install.sh --osd` | Press a volume, mute or screen brightness key, or preview from the launcher |
| Window and workspace overviews | `./install.sh --overview` | Use `Ctrl + Alt + ↓` for windows and `Ctrl + Alt + ↑` for workspaces |
| Desktop and Nemo context menus | `./install.sh --context-menu` | Sign in again, then right-click a file, folder or empty space for icons and shortcuts |
| Session and file dialogs | `./install.sh --dialogs` | Choose a style in 配置 → 系统弹窗 and sign in again for Nemo |
| Lock screen | `./install.sh --lock-screen` | Choose the clock and wake layout independently in 配置 for 16 combinations |

**Right-click the four-tile launcher → 配置 (Configure).** Installed OSD, dialog and lock screen options appear below the panel settings. If you use another launcher or the menu has not refreshed, open **System Settings → Extensions**. You can also disable individual Pineveil extensions there.

<details>
<summary>Which applets do the calendar and control center need?</summary>

Keep one stock Calendar applet and one Notifications applet. The default 山湖 layout combines the calendar, events and notifications. Click the bell for messages alone. 素月 uses a single calendar column and one-line banners. Hover over a title to read the message. Do Not Disturb lasts for the current session.

The control center needs one instance each of the stock Network, Sound and Power applets. 方格 (default) uses cards, 轻简 puts devices and sliders in one column, and 分立 opens each system menu separately. In the combined layouts, click a network name to see the list or its round toggle to change the connection. Shift-click the clock, bell or a control center icon to open its stock menu.

</details>

<details>
<summary>How do I get MEM 37% and CPU 12% in the panel?</summary>

Add `mem-monitor-text@datanom.net`, `cpu-monitor-text@gnemonix` or both to the panel first. Pineveil matches the labels and percentages in size and color. The applets keep collecting readings and handling memory alerts. Clicking a reading opens the Resources tab in Superlight System Monitor when available, with the applet’s original launch action as a fallback.

</details>

<details>
<summary>How do I mix OSD and lock screen styles?</summary>

- **按键提示 (OSD)** defaults to a bottom-centered pill. Choose a thin line, pill, rounded gauge or Pineveil card. Each style can sit at the top center, bottom center, top right or middle of the right edge. Only the last position uses a vertical gauge. 试显 previews the display without changing the volume.
- **锁屏 (clock) and 唤醒 (wake layout)** each offer 极简 (minimal), 沉浸 (immersive), 信息 (status) and 松霭 (Pineveil, the default). Each monitor has its own clock. The status style respects the lock screen notification setting. This requires Cinnamon’s built-in locker. Cinnamon handles authentication, keyboard layouts and the on-screen keyboard.

</details>

<details>
<summary>How do I move a window to another workspace?</summary>

In the window overview, drag a window card to a workspace thumbnail at the top. In the workspace overview, click the large preview to enter or right-click it for Cinnamon’s workspace manager. Switching with `Ctrl + Alt + ← / →` shows a thumbnail strip at the bottom.

The overview keeps your existing key bindings and stock `Alt + Tab`. The primary screen shows windows from all monitors. Cinnamon’s own overview takes over with more than six workspaces or a display scale other than 1×.

</details>

<details>
<summary>How do I set up or remove the Nemo integrations?</summary>

Use the Pineveil application theme with Nemo 6.8 and install `python-nemo`. Context menus also require `python3-cairo` and `python3-gi-cairo`. You can install either feature or both, then sign in again once.

Nemo keeps its own commands and submenus. The dialog extension covers shutdown, restart and logout confirmations, plus deletion, name conflicts, progress and errors in Nemo. Choose 极简 (minimal) or 松霭 (Pineveil, the default). 试显 previews the dialog without performing a power action.

To restore the original appearance, disable 松霭 · 系统弹窗 in Extensions if installed. Move the relevant file, `pineveil_context.py` or `pineveil_dialogs.py`, out of `~/.local/share/nemo-python/extensions/` and sign in again.

</details>

## <img src="docs/images/sections/lake.svg" width="36" alt="Lake">Desktop preview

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

## <img src="docs/images/sections/folder.svg" width="36" alt="Folder">File icons

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/nemo-dark.png">
  <img src="docs/images/nemo-light.png" width="100%" alt="Nemo showing the folder, text, archive and spreadsheet icons and the new status bar">
</picture>

<p align="center"><a href="docs/images/nemo-light.png">Light · Pine</a>　·　<a href="docs/images/nemo-dark.png">Dark · Sage</a></p>

**One icon per file family.** ZIP, 7Z and RAR share a zipper. The extension identifies the exact format. Compact lists have dedicated 16 px icons. Folders use pine green (`#567F6C`) on light backgrounds and sage (`#88AF99`) on dark ones.

Pineveil also includes icons for Nemo, Velocitty, Text Editor, Pix and System Settings. In Nemo’s status bar, the pin and branches switch between Places and Tree View. The arrow toggles the sidebar (<kbd>F9</kbd>) and the eye toggles file previews (<kbd>F7</kbd>).

**[Download icons only](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · Install Papirus, then copy the extracted `Pineveil-Dark` and `Pineveil-Light` directories into `~/.local/share/icons/`. Preserve relative symbolic links. Reopen Themes and select a set under **Icons**.

## <img src="docs/images/sections/cursor.svg" width="36" alt="Pointer">Cursor themes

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

## <img src="docs/images/sections/restore.svg" width="36" alt="Restore">Uninstall

<details>
<summary>Restore the stock desktop and remove selected components</summary>

Disable the Pineveil extensions you added under **System Settings → Extensions**. See the [Nemo instructions](#optional-features) above to remove the file manager plugins.

If you installed the optional panels, run `/usr/bin/python3 -I ~/.local/libexec/pineveil_panel.py restore` first. This restores the original panel layout and stock menu. You can then move the `Pineveil-Qingfeng-*` and `Pineveil-Fudao-*` folders out of `~/.themes/` and remove `~/.local/share/cinnamon/applets/menu@pineveil`.

If you enabled sync, disable it with `systemctl --user disable --now pineveil-sync.service`. Select other themes for Applications, Icons and Desktop. You can keep the cursors independently.

- Select another wallpaper on any screen using the lake pair before removing `${XDG_DATA_HOME:-$HOME/.local/share}/backgrounds/Pineveil`.
- Move the `Pineveil-Dark` and `Pineveil-Light` directories out of both `~/.themes/` and `~/.local/share/icons/`.
- If you installed sync, move `~/.local/libexec/pineveil_sync.py`, `~/.local/libexec/pineveil_panel.py` and `~/.config/systemd/user/pineveil-sync.service` aside, then run `systemctl --user daemon-reload`.
- To remove a cursor set, switch to another pointer first. Move only that set’s folder out of `~/.icons/`. Leave `~/.icons/default` and unrelated cursors in place.

If you set custom XDG paths, use `$XDG_DATA_HOME/icons/` and `$XDG_CONFIG_HOME/systemd/user/` for icons and the service file.

</details>

---

[Maintenance and releases](docs/MAINTAIN_en.md) · [Installation](docs/INSTALL.md), [credits](docs/CREDITS.md) and [terminology](docs/GLOSSARY.md) in Chinese
