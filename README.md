<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="松霭 Pineveil · Linux Mint Cinnamon 主题">
  </picture>
</h1>

<p align="center"><strong>简体中文</strong> · <a href="README_en.md">English</a></p>

<p align="center">
  <strong>松霭 · Linux Mint Cinnamon 主题</strong><br>
  窗口、图标和顶栏随系统切换深浅色。开始菜单可单独固定为深色。
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>下载完整包</strong></a> ·
  <a href="#快速安装">安装</a> ·
  <a href="#清风与浮岛">顶栏</a> ·
  <a href="#桌面预览">壁纸</a> ·
  <a href="#文件图标">图标</a> ·
  <a href="#五套独立的鼠标指针">指针</a>
</p>

<a name="linux-mint-themes"></a>
<a name="松霭--pineveil"></a>

<p align="center">
  <a href="docs/images/qingfeng-light.png"><img src="docs/images/qingfeng-light.png" width="49%" alt="浅色清风，应用靠左、时钟居中，展开一屏菜单"></a>
  <a href="docs/images/fudao-dark.png"><img src="docs/images/fudao-dark.png" width="49%" alt="深色浮岛，应用居中，顶栏分为三段，展开一屏菜单"></a>
  <br>
  <sub>清风（浅色） · 浮岛（深色） · 点击查看原图</sub>
</p>

## <img src="docs/images/sections/install.svg" width="36" alt="">快速安装

先在软件管理器安装 `papirus-icon-theme`，补齐松霭未覆盖的图标。只换[鼠标指针](#五套独立的鼠标指针)可跳过。

**[下载完整包 · Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz)**　·　[校验文件](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS)　·　[发布说明](https://github.com/xukache/linux-mint-themes/releases/latest)

从 v1.1.0 起，完整包包含清风、浮岛、一屏菜单和山湖壁纸。在 Linux 上解压后，进入 `Pineveil` 目录打开终端。

<details>
<summary>用终端校验并解压</summary>

将压缩包和 `SHA256SUMS` 放在同一目录，在该目录运行以下命令。

```sh
sha256sum --check --ignore-missing SHA256SUMS
```

确认 `Pineveil.tar.xz` 校验通过后执行以下命令。

```sh
tar -xJf Pineveil.tar.xz
cd Pineveil
```

</details>

<details>
<summary>也可以用 Git 获取源码</summary>

```sh
git clone --depth 1 https://github.com/xukache/linux-mint-themes.git
cd linux-mint-themes
```

</details>

用普通账户选择一条命令运行，无需 `sudo`。安装顶栏会替换系统菜单，请先看[安装条件和恢复方法](#清风与浮岛)。

| 想要的效果 | 运行命令 |
| --- | --- |
| 安装后自己选主题，保持当前桌面不变 | `./install.sh` |
| 立即应用，跟随系统切换深浅模式 | `./install.sh --sync` |
| 同步主题，并给所有屏幕换上山湖壁纸 | `./install.sh --sync --wallpaper` |
| 同步主题，启用清风和一屏菜单 | `./install.sh --panel qingfeng` |
| 同步主题，启用浮岛和一屏菜单 | `./install.sh --panel fudao` |

**可选日历与通知**　Cinnamon 6.8 用户在启用同步后，可从包含 `panels/day@pineveil` 的版本运行 `./install.sh --day`。右键时钟或铃铛，切换 A 素月和 D 山湖。按住 Shift 左键点击时钟或铃铛可查看原生界面。两套都跟随系统深浅模式。[设置与停用](docs/INSTALL.md#素月与山湖日历和通知)

要同时启用面板和山湖壁纸，先执行所选面板的命令，再运行 `./install.sh --sync --wallpaper`。所有方式都保留当前指针和大小。

**手动选择**　打开「系统设置 → 主题 → 高级设置」，将「应用程序」「图标」「桌面」都设为 `Pineveil-Light` 或 `Pineveil-Dark`。

**自动切换**　在「系统设置 → 主题 → 设置 → 深色模式」选择偏好。同步需要已登录的 Cinnamon 桌面、用户级 systemd、Python 3 和 `python3-gi`。高对比度模式下暂停同步。

如果安装器发现内容不同的同名主题，会停止安装。升级前请备份并移走冲突的旧版本。[安装手册](docs/INSTALL.md) · [暂停或恢复同步](docs/INSTALL.md#暂停和恢复同步) · [适配范围](docs/INSTALL.md#适配范围)

## <img src="docs/images/sections/panel.svg" width="36" alt="">清风与浮岛

两套顶栏都支持深浅模式。

| 顶栏 | 应用位置 | 时钟位置 | 当前应用标记 |
| --- | --- | --- | --- |
| 清风 · 46 px 通栏 | 左侧 | 居中 | 绿色细线 |
| 浮岛 · 54 px 分段 | 居中 | 左侧 | 圆角细框 |

**安装前**请准备一个带系统菜单、分组窗口列表和日历的 Cinnamon 顶栏，并安装 `python3-cairo`。两套布局会一起安装，保留固定应用和系统托盘。安装器会备份原布局，调整顶栏高度、应用位置和时钟格式。[恢复原面板和系统菜单](docs/INSTALL.md#恢复原面板)

轻按 <kbd>Super</kbd>，常用位置、分类和应用会同时展开。可以滚动浏览全部应用，也可以直接打字搜索。按 <kbd>↑</kbd> <kbd>↓</kbd> 选择，按 <kbd>Enter</kbd> 打开。锁屏、注销和电源选项在原位展开。

**右键左上角的四格按钮**即可切换布局。进入「配置」可以预览两套顶栏，拖动「顶栏透明度」实时调整背景。清风和浮岛分别保存数值，回转箭头恢复不透明。右上角的齿轮打开 Cinnamon 原生设置。「关于」里可以查看快捷键。

<details>
<summary>想让开始菜单一直用深色？</summary>

右键四格按钮，开启「开始菜单固定深色」。清风和浮岛共用这个开关。顶栏、右键菜单和日历仍跟随系统。关闭开关即可恢复同步。

<p align="center">
  <img src="docs/images/menu-dark-switch.png" width="300" alt="四格按钮的右键菜单，浮岛下方是已开启的固定深色开关">
  <img src="docs/images/menu-settings.png" width="382" alt="配置浮层，右上角为齿轮和关闭按钮，下方为布局预览和固定深色开关">
</p>

</details>

## <img src="docs/images/sections/lake.svg" width="36" alt="">桌面预览

<p align="center">
  <a href="wallpapers/Pineveil/Pineveil-Light.png"><img src="wallpapers/Pineveil/Pineveil-Light.png" width="49%" alt="松霭山湖 4K 壁纸，晨光"></a>
  <a href="wallpapers/Pineveil/Pineveil-Dark.png"><img src="wallpapers/Pineveil/Pineveil-Dark.png" width="49%" alt="松霭山湖 4K 壁纸，夜色"></a>
</p>

**山湖壁纸**有[晨光](wallpapers/Pineveil/Pineveil-Light.png)和[夜色](wallpapers/Pineveil/Pineveil-Dark.png)两张 4K 原图。启用壁纸同步后，每块屏幕都能单独选择。给某块屏幕换上自己的壁纸，它就会保留这张图，其他屏幕照常切换。

<details>
<summary>查看基础桌面的日历和顶栏</summary>

<p align="center">
  <a href="docs/images/calendar-light.png"><img src="docs/images/calendar-light.png" width="49%" alt="松霭浅色桌面的顶栏与日历"></a>
  <a href="docs/images/calendar-dark.png"><img src="docs/images/calendar-dark.png" width="49%" alt="松霭深色桌面的顶栏与日历"></a>
</p>

</details>

松霭是本仓库的第一个主题系列，已在 Cinnamon 6.8.7 的 X11 会话中测试。GTK 3 样式主要针对 Nemo 和系统设置，GTK 2、GTK 4 沿用对应基础主题的资源。

## <img src="docs/images/sections/folder.svg" width="36" alt="">文件图标

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/nemo-dark.png">
  <img src="docs/images/nemo-light.png" width="100%" alt="Nemo 中的文件夹、文本、压缩包和表格图标，底部有侧栏和预览按钮">
</picture>

<p align="center"><a href="docs/images/nemo-light.png">浅色 · 松绿</a>　·　<a href="docs/images/nemo-dark.png">深色 · 灰绿</a></p>

**同类文件用同一个图标。** 例如 ZIP、7Z 和 RAR 都用拉链标记，具体格式看扩展名。列表视图另有 16 像素的小图标。浅色模式用松绿文件夹 `#567F6C`，深色模式用灰绿 `#88AF99`。

松霭还提供文件管理器、终端、文本编辑器、Pix 和系统设置的应用图标。Nemo 底栏的定位标记和分支分别对应常用位置和目录树。侧栏箭头切换左侧栏（<kbd>F9</kbd>），眼睛切换文件预览（<kbd>F7</kbd>）。

**[只下载图标](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · 安装 Papirus 后，将包内的 `Pineveil-Dark` 和 `Pineveil-Light` 复制到 `~/.local/share/icons/`，保留相对符号链接。重新打开主题设置，在「图标」中选择一款。

## <img src="docs/images/sections/cursor.svg" width="36" alt="">五套独立的鼠标指针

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

## <img src="docs/images/sections/source.svg" width="36" alt="">项目结构

| 位置 | 用途 |
| --- | --- |
| [themes/](themes/) | 深浅两版 Cinnamon 桌面和 GTK 样式 |
| [panels/](panels/) | 清风、浮岛面板与一屏菜单小程序 |
| [icons/](icons/) | 文件夹、文件类型、应用和操作图标 |
| [wallpapers/](wallpapers/) | 松霭山湖深浅两版，由 [构建脚本](scripts/build_wallpapers.py) 生成 |
| [cursors/](cursors/) | 五套 Xcursor 主题、兼容名称与缩略图 |
| [cursors/src/](cursors/src/) | 指针 SVG 源图和兼容名称表 |
| [sync/](sync/) | 可选的深浅同步程序与用户服务 |
| [docs/](docs/) | 安装说明、来源、术语与预览 |
| [scripts/](scripts/) · [tests/](tests/) | 指针构建、打包和隔离测试 |
| `dist/` | 本地生成的发布包与校验文件，未纳入版本控制 |

## <img src="docs/images/sections/build.svg" width="36" alt="">维护和发布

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

在 Linux 上从项目根目录执行。面板安装测试需要 `python3-cairo`，测试使用临时主目录。

```sh
/usr/bin/python3 -B scripts/package.py
(cd dist && sha256sum -c SHA256SUMS)
/usr/bin/python3 -B tests/check_release.py
```

[打包脚本](scripts/package.py)保留相对符号链接，统一所有者和时间戳。完整包内的 README 来自 [安装说明](docs/INSTALL.md)。`dist/` 中还会生成独立图标包、指针合集、五个单款包和 `SHA256SUMS`。设计探索、个人配置、缓存和测试素材不进入发布包。

发布前核对[来源与授权范围](docs/CREDITS.md)。在 [.github/releases/](.github/releases/) 中准备与版本标签同名的 `.md.in` 说明。推送新的 `pineveil-vX.Y.Z` 正式标签后，[GitHub Actions](.github/workflows/pineveil-release.yml) 会构建并发布附件。普通分支推送不会发布新版本。首页下载链接使用固定的附件名，发布其他主题系列时请一并检查这些链接。

</details>

[安装手册](docs/INSTALL.md) · [来源与修改记录](docs/CREDITS.md) · [图标与界面用语](docs/GLOSSARY.md)
