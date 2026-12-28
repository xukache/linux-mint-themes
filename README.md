<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="松霭 Pineveil · Linux Mint Cinnamon 主题合集">
  </picture>
</h1>

<p align="center"><strong>简体中文</strong> · <a href="README_en.md">English</a></p>

<p align="center">
  <strong>松霭 · Linux Mint Cinnamon 主题</strong><br>
  中性灰的窗口，松绿色的文件夹。桌面、GTK 应用和图标一起切换深浅模式。
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>下载完整包</strong></a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest">发布说明</a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS">校验</a>
</p>

<p align="center">
  <a href="#快速安装">安装</a> ·
  <a href="#文件图标">图标</a> ·
  <a href="#五套独立的鼠标指针">指针</a> ·
  <a href="#桌面预览">日历</a> ·
  <a href="docs/INSTALL.md#手动安装与卸载">卸载</a>
</p>

<a name="linux-mint-themes"></a>
<a name="松霭--pineveil"></a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dark.png">
  <img src="docs/images/light.png" width="100%" alt="松霭主题下的 Nemo 文件管理器，左侧是位置列表，右侧是文件夹和各类文件图标">
</picture>

<p align="center">
  <a href="docs/images/dark.png">深色 · 灰绿</a> ·
  <a href="docs/images/light.png">浅色 · 松绿</a><br>
  <sub>预览跟随系统外观，点击可看原图。</sub>
</p>

## 快速安装

在 Linux Mint 的软件管理器中安装 `papirus-icon-theme`，用于补齐松霭未覆盖的图标。只想换[鼠标指针](#五套独立的鼠标指针)可以跳过这一步。

**1. 下载并校验。** 把 [Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz) 和 [SHA256SUMS](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS) 放在同一目录，在该目录打开终端。

```sh
sha256sum --check --ignore-missing SHA256SUMS
```

**2. 解压并安装。** 确认 `Pineveil.tar.xz` 校验通过后，在 Linux 上用普通账户运行以下命令，无需 `sudo`。

```sh
tar -xJf Pineveil.tar.xz
cd Pineveil
./install.sh
```

**3. 选择深色或浅色。** 运行 `./install.sh` 会安装深浅两版和五款指针，保留当前桌面和指针选择。进入「系统设置 → 主题 → 高级设置」，将「应用程序」「图标」「桌面」都设为 `Pineveil-Dark` 或 `Pineveil-Light`。

### 让桌面跟随系统

希望安装后立即应用，并在每次登录时自动同步，可以把上面最后一行换成下面的命令。已经安装过也可以在同一目录执行。

```sh
./install.sh --sync
```

自动同步需要已登录的 Cinnamon 桌面、用户级 systemd、Python 3 和 `python3-gi`。在「系统设置 → 主题 → 设置 → 深色模式」切换偏好后，桌面、应用和图标会一起更新，保留自选壁纸、鼠标指针和指针大小。高对比度模式下暂停同步。

**可选的山湖壁纸**　运行 `./install.sh --sync --wallpaper` 可立即为各屏幕选用下面的 4K 壁纸。日后切换深浅模式时，只有仍使用松霭山湖的屏幕跟随切换。手动为某块屏幕换一张其他壁纸就能保留自己的选择。

<p align="center">
  <a href="wallpapers/Pineveil/Pineveil-Dark.png"><img src="wallpapers/Pineveil/Pineveil-Dark.png" width="49%" alt="松霭山湖 · 夜色"></a>
  <a href="wallpapers/Pineveil/Pineveil-Light.png"><img src="wallpapers/Pineveil/Pineveil-Light.png" width="49%" alt="松霭山湖 · 晨光"></a>
</p>

[暂停或恢复同步](docs/INSTALL.md#暂停和恢复同步) · [手动安装与卸载](docs/INSTALL.md#手动安装与卸载) · [适配范围](docs/INSTALL.md#适配范围)

## 清风与浮岛

在带有系统菜单、分组窗口列表和日历的 Cinnamon 顶栏上，执行 `./install.sh --panel qingfeng` 可以安装两套深浅面板和一屏菜单，并启用自动同步。需要 `python3-cairo`。

- **清风**采用 46 像素连续面板，应用靠左、时钟居中。用细线标记当前应用。
- **浮岛**采用 54 像素分段面板，应用居中，圆角背景随窗口数量调整。

轻按 Super 打开菜单。右键四格按钮即可切换面板。[安装、切换与恢复说明](docs/INSTALL.md#清风与浮岛顶部面板)

## 文件图标

Nemo 的深色版使用灰绿色文件夹 `#88AF99`，浅色版使用松绿色文件夹 `#567F6C`。同类文件共用一种图标，小尺寸列表另有 16 像素的文件图标。

应用图标包括文件管理器、Velocitty 终端、文本编辑器、Pix 和系统设置。Nemo 底栏的定位标记和分支分别对应常用位置和目录树。侧栏箭头切换左侧栏（F9），眼睛切换文件预览（F7）。

**[只下载图标](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · 安装 Papirus 后，将压缩包内的 `Pineveil-Dark` 和 `Pineveil-Light` 两个目录复制到 `~/.local/share/icons/`，保留相对符号链接。重新打开主题设置，在「图标」中选一款即可。

## 五套独立的鼠标指针

[![雪瓷、折光、玄石、象牙和雾帆在深浅背景上的箭头、链接、文本、抓取和等待状态](docs/images/cursors.png)](docs/images/cursors.png)

**[下载五款合集](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-cursors.tar.xz)**，或点下表中的中文名单独下载。每款都能独立使用，无需 Papirus。

| 下载 | 设置名称与外观 |
| --- | --- |
| [A 雪瓷](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Porcelain.tar.xz) | `Pineveil-Porcelain`<br>白色箭头、蓝灰切面 |
| [C 折光](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Prism.tar.xz) | `Pineveil-Prism`<br>蓝紫折纸 |
| [F 玄石](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Basalt.tar.xz) | `Pineveil-Basalt`<br>炭黑直边、白描边 |
| [G 象牙](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Ivory.tar.xz) | `Pineveil-Ivory`<br>圆角暖白 |
| [H 雾帆](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-Sail.tar.xz) | `Pineveil-Sail`<br>雾蓝帆形 |

- **下载了指针包**，解压后把所需的 `Pineveil-*` 目录复制到 `~/.icons/`，保留符号链接。
- **使用完整包或源码**，在含 `install.sh` 的目录运行 `./install.sh --cursors` 安装五款。仅安装雾帆可用 `./install.sh --cursors Pineveil-Sail`。

重新打开「系统设置 → 主题 → 高级设置 → 鼠标指针」选择新款式。部分应用需要重启才能看到效果。[查看尺寸、安装路径与卸载方法](docs/INSTALL.md#只安装鼠标指针)

## 桌面预览

<p align="center">
  <a href="docs/images/calendar-dark.png"><img src="docs/images/calendar-dark.png" width="49%" alt="松霭深色桌面的顶栏与日历"></a>
  <a href="docs/images/calendar-light.png"><img src="docs/images/calendar-light.png" width="49%" alt="松霭浅色桌面的顶栏与日历"></a>
</p>

松霭是这套 Linux Mint Cinnamon 主题合集的第一个系列。桌面主题已在 Cinnamon 6.8.7 的 X11 会话中测试。GTK 3 样式主要针对 Nemo 和系统设置，GTK 2、GTK 4 沿用对应基础主题的资源。点击日历截图可查看原图。

## 项目结构

| 位置 | 用途 |
| --- | --- |
| [themes/](themes/) | 深浅两版 Cinnamon 桌面和 GTK 样式 |
| [icons/](icons/) | 文件夹、文件类型、应用和操作图标 |
| [wallpapers/](wallpapers/) | 松霭山湖深浅两版，由 [构建脚本](scripts/build_wallpapers.py) 生成 |
| [cursors/](cursors/) | 五套 Xcursor 主题、兼容名称与缩略图 |
| [cursors/src/](cursors/src/) | 指针 SVG 源图和兼容名称表 |
| [sync/](sync/) | 可选的深浅同步程序与用户服务 |
| [docs/](docs/) | 安装说明、来源、术语与预览 |
| [scripts/](scripts/) · [tests/](tests/) | 指针构建、打包和隔离测试 |
| `dist/` | 本地生成的发布包与校验文件，未纳入版本控制 |

## 维护和发布

<details>
<summary>修改桌面、应用样式和图标</summary>

各版本的桌面样式在 `cinnamon/cinnamon.css`，GTK 3 主样式在 `gtk-3.0/gtk.css`。图标中的 `scalable/places` 存放文件夹，`scalable/apps` 存放应用图标，`scalable/actions` 存放操作符号，`scalable/nemo-statusbar` 仅放最小尺寸为 18 像素的底栏图标，`scalable/mimetypes` 和 `16x16/mimetypes` 存放文件类型。添加同类格式时，优先用相对符号链接指向原 SVG。

</details>

<details>
<summary>重建鼠标指针</summary>

[构建脚本](scripts/build_cursors.py)定义热点、动画与辅助图形。修改 SVG 后，需要 PyGObject、GdkPixbuf 的 SVG 加载器和 `xcursorgen`。在项目根目录执行以下命令。

```sh
/usr/bin/python3 -B scripts/build_cursors.py
```

可加 `--output 目录` 在空目录中对照测试，避免留下已废弃的文件。仓库已提供生成文件，普通安装无需编译。

</details>

<details>
<summary>构建、校验并发布新版本</summary>

在 Linux 上从项目根目录执行。测试会使用临时主目录。

```sh
/usr/bin/python3 -B scripts/package.py
(cd dist && sha256sum -c SHA256SUMS)
/usr/bin/python3 -B tests/check_release.py
```

[打包脚本](scripts/package.py)保留相对符号链接，统一所有者和时间戳。完整包内的 README 来自 [安装说明](docs/INSTALL.md)。`dist/` 中还会生成独立图标包、指针合集、五个单款包和 `SHA256SUMS`。设计探索、个人配置、缓存和测试素材不进入发布包。

发布前核对[来源与授权范围](docs/CREDITS.md)。在 [.github/releases/](.github/releases/) 中准备与版本标签同名的 `.md.in` 说明。推送新的 `pineveil-vX.Y.Z` 正式标签后，[GitHub Actions](.github/workflows/pineveil-release.yml) 会构建并发布附件。普通分支推送不会发布新版本。首页下载链接使用固定的附件名，发布其他主题系列时请一并检查这些链接。

</details>

[安装手册](docs/INSTALL.md) · [来源与修改记录](docs/CREDITS.md) · [图标与界面用语](docs/GLOSSARY.md)
