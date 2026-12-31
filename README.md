<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="松霭 Pineveil · Linux Mint Cinnamon 主题">
  </picture>
</h1>

<p align="center"><strong>简体中文</strong> · <a href="README_en.md">English</a></p>

<p align="center">
  <strong>松霭 · Linux Mint Cinnamon 桌面主题</strong><br>
  让窗口、图标和顶栏随系统切换深浅色。山湖壁纸可以逐屏选择，开始菜单也可以一直用深色。
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>下载完整包</strong></a> ·
  <a href="#快速安装">快速安装</a> ·
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest">版本说明</a>
</p>

<a name="linux-mint-themes"></a>
<a name="松霭--pineveil"></a>

<p align="center">
  <a href="docs/images/qingfeng-light.png"><img src="docs/images/qingfeng-light.png" width="49%" alt="浅色清风，应用靠左、时钟居中，展开一屏菜单"></a>
  <a href="docs/images/fudao-dark.png"><img src="docs/images/fudao-dark.png" width="49%" alt="深色浮岛，应用居中，顶栏分为三段，展开一屏菜单"></a>
  <br>
  <sub>清风 · 浅色通栏　 /　 浮岛 · 深色三段式顶栏</sub>
</p>

<p align="center"><a href="#清风与浮岛">顶栏</a> · <a href="#桌面预览">壁纸</a> · <a href="#文件图标">图标</a> · <a href="#五套独立的鼠标指针">指针</a></p>

## <img src="docs/images/sections/install.svg" width="36" alt="下载托盘">快速安装

在软件管理器安装 `papirus-icon-theme` 补齐图标。只装[鼠标指针](#五套独立的鼠标指针)可跳过这一步。

解压 [Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz)，在 `Pineveil` 目录打开终端。用普通账户运行，无需 `sudo`。

```sh
./install.sh
```

**这一步保留当前桌面。** 打开「系统设置 → 主题 → 高级设置」，把「应用程序」「图标」「桌面」设为 `Pineveil-Light` 或 `Pineveil-Dark`。

<details>
<summary>校验下载文件并解压</summary>

先下载 [SHA256SUMS](https://github.com/xukache/linux-mint-themes/releases/latest/download/SHA256SUMS)。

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

### 让桌面跟随系统

想立即应用主题，可直接选下表中的一条命令。**安装顶栏会替换系统菜单**，请先查看[安装条件与恢复方法](#清风与浮岛)。

| 想要的效果 | 运行命令 |
| --- | --- |
| 立即应用，跟随系统切换深浅模式 | `./install.sh --sync` |
| 同步主题，并给所有屏幕换上山湖壁纸 | `./install.sh --sync --wallpaper` |
| 同步主题，启用清风和一屏菜单 | `./install.sh --panel qingfeng` |
| 同步主题，启用浮岛和一屏菜单 | `./install.sh --panel fudao` |

要同时启用面板和山湖壁纸，先执行所选面板的命令，再运行 `./install.sh --sync --wallpaper`。所有方式都保留当前指针和大小。

<details>
<summary>同步条件、升级与卸载</summary>

**自动切换**　在「系统设置 → 主题 → 设置 → 深色模式」选择偏好。同步需要已登录的 Cinnamon 桌面、用户级 systemd、Python 3 和 `python3-gi`。高对比度模式下暂停同步。

如果安装器发现内容不同的同名主题，会停止安装。升级前请备份并移走冲突的旧版本。[安装手册](docs/INSTALL.md) · [暂停或恢复同步](docs/INSTALL.md#暂停和恢复同步) · [适配范围](docs/INSTALL.md#适配范围) · [卸载](docs/INSTALL.md#手动安装与卸载)

</details>

## <img src="docs/images/sections/panel.svg" width="36" alt="顶栏">清风与浮岛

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

<details>
<summary>素月与山湖 · 可选日历和通知</summary>

Cinnamon 6.8 用户在启用同步后，可从包含 `panels/day@pineveil` 的版本运行 `./install.sh --day`。右键时钟或铃铛，切换 A 素月和 D 山湖。按住 Shift 左键点击时钟或铃铛可查看原生界面。两套都跟随系统深浅模式。[设置与停用](docs/INSTALL.md#素月与山湖日历和通知)

</details>

<details>
<summary>横栏 · 窗口和工作区概览</summary>

Cinnamon 6.8 用户启用同步后，可从包含 `panels/overview@pineveil` 的版本运行 `./install.sh --overview`。按 Ctrl + Alt + ↓ 查看窗口，拖到顶部缩略图可移动窗口。按 Ctrl + Alt + ↑ 查看工作区。左右切换工作区时，底部显示缩略图。配色跟随系统，保留原生 Alt+Tab。[快捷键、适配范围和停用方法](docs/INSTALL.md#横栏概览)

</details>

<details>
<summary>松霭 · 桌面和文件管理器右键菜单</summary>

使用 Nemo 6.8 和松霭应用程序主题时，运行 `./install.sh --context-menu`，重新登录后右键文件、文件夹或空白处即可看到线性图标和快捷键提示。菜单保留原生命令，配色随松霭应用程序主题变化。[依赖、范围和停用方法](docs/INSTALL.md#松霭右键菜单)

</details>

<details>
<summary>松霭 · 锁屏</summary>

启用松霭深浅同步后，在使用 Cinnamon 6.8 内置锁屏的桌面运行 `./install.sh --lock-screen`。右键四格按钮，打开「配置」，分别设置「锁屏」时钟和「唤醒」布局。两项都有极简、沉浸、信息和松霭四款，默认均为松霭。切换亮暗时保留选择。[安装与停用](docs/INSTALL.md#松霭锁屏)

</details>

<details>
<summary>松霭 · 系统弹窗</summary>

启用深浅同步并安装 `python-nemo` 后，运行 `./install.sh --dialogs`，再重新登录。右键四格按钮，在「配置 → 系统弹窗」中选择 1「极简」或 4「松霭」，点击「试显」安全预览。会话确认和 Nemo 文件操作弹窗跟随系统亮暗变化。[安装范围和恢复方法](docs/INSTALL.md#松霭系统弹窗)

</details>

## <img src="docs/images/sections/lake.svg" width="36" alt="山湖">桌面预览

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

## <img src="docs/images/sections/folder.svg" width="36" alt="文件夹">文件图标

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/nemo-dark.png">
  <img src="docs/images/nemo-light.png" width="100%" alt="Nemo 中的文件夹、文本、压缩包和表格图标，底部有侧栏和预览按钮">
</picture>

<p align="center"><a href="docs/images/nemo-light.png">浅色 · 松绿</a>　·　<a href="docs/images/nemo-dark.png">深色 · 灰绿</a></p>

**同类文件用同一个图标。** 例如 ZIP、7Z 和 RAR 都用拉链标记，具体格式看扩展名。列表视图另有 16 像素的小图标。浅色模式用松绿文件夹 `#567F6C`，深色模式用灰绿 `#88AF99`。

松霭还提供文件管理器、终端、文本编辑器、Pix 和系统设置的应用图标。Nemo 底栏的定位标记和分支分别对应常用位置和目录树。侧栏箭头切换左侧栏（<kbd>F9</kbd>），眼睛切换文件预览（<kbd>F7</kbd>）。

**[只下载图标](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil-icons.tar.xz)** · 安装 Papirus 后，将包内的 `Pineveil-Dark` 和 `Pineveil-Light` 复制到 `~/.local/share/icons/`，保留相对符号链接。重新打开主题设置，在「图标」中选择一款。

## <img src="docs/images/sections/cursor.svg" width="36" alt="箭头">五套独立的鼠标指针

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

---

[安装与卸载](docs/INSTALL.md) · [来源与授权](docs/CREDITS.md) · [界面用语](docs/GLOSSARY.md) · [维护与发布](docs/MAINTAIN.md)
