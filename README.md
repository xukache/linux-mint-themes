<h1 align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/pineveil.svg#still">
    <img src="docs/images/pineveil.svg" width="100%" alt="松霭 Pineveil · Linux Mint Cinnamon 主题">
  </picture>
</h1>

<p align="center"><strong>简体中文</strong> · <a href="README_en.md">English</a></p>

<p align="center">
  <strong>松霭 · Linux Mint Cinnamon 桌面主题</strong><br>
  从文件夹、顶栏到锁屏，配色跟随系统明暗。日历、控制中心、按键提示和工作区概览可以按需安装。
</p>

<p align="center">
  <a href="https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz"><strong>下载发布包</strong></a> ·
  <a href="#获取新版源码">获取新版源码</a> ·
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

<p align="center"><a href="#清风与浮岛">顶栏</a> · <a href="#可选功能">8 项可选功能</a> · <a href="#桌面预览">壁纸</a> · <a href="#文件图标">图标</a> · <a href="#五套独立的鼠标指针">指针</a></p>

## <img src="docs/images/sections/install.svg" width="36" alt="下载托盘">快速安装

在软件管理器安装 `papirus-icon-theme` 补齐图标。只装[鼠标指针](#五套独立的鼠标指针)可跳过这一步。

**[松霭 1.2.0](https://github.com/xukache/linux-mint-themes/releases/tag/pineveil-v1.2.0)** 完整包包含基础主题、图标、壁纸、指针、两套顶栏和一屏菜单，以及[控制中心、按键提示、锁屏等 8 项可选功能](#可选功能)。从旧版升级请先看[升级说明](docs/INSTALL.md#从-110-升级)。

使用发布包时，解压 [Pineveil.tar.xz](https://github.com/xukache/linux-mint-themes/releases/latest/download/Pineveil.tar.xz)，在 `Pineveil` 目录打开终端。用普通账户运行，无需 `sudo`。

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

### 获取新版源码

在 Linux 上用 Git 获取 `main`，保留图标和指针的符号链接。

```sh
git clone --depth 1 https://github.com/xukache/linux-mint-themes.git
cd linux-mint-themes
```

下文的命令都在这个目录运行。已有源码时，先确认本地修改已保存，再用 `git pull --ff-only` 更新当前的 `main` 分支。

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

新版四格菜单支持**顶栏自动恢复**。解锁或收到显存清空通知后，菜单会刷新文字和图标缓存。若 Cinnamon 重载主题时漏掉菜单样式，松霭会重新加载完整主题和扩展样式，保留布局和透明度。

<details>
<summary>想让开始菜单一直用深色？</summary>

右键四格按钮，开启「开始菜单固定深色」。清风和浮岛共用这个开关。顶栏、右键菜单和日历仍跟随系统。关闭开关即可恢复同步。

<p align="center">
  <img src="docs/images/menu-dark-switch.png" width="300" alt="四格按钮的右键菜单，浮岛下方是已开启的固定深色开关">
  <img src="docs/images/menu-settings.png" width="382" alt="配置浮层，右上角为齿轮和关闭按钮，下方为布局预览和固定深色开关">
</p>

</details>

## 可选功能

以下 8 项可以分别安装。在 1.2.0 完整包解压出的 `Pineveil` 目录或[源码目录](#获取新版源码)中，逐条运行需要的命令。用 `./install.sh --help` 查看当前版本支持的选项。

在 Cinnamon 6.8 上，先用 [`--sync` 或 `--panel`](#让桌面跟随系统) 启用松霭。已有清风或浮岛且同步服务正在运行时，直接选下表中的功能即可。只想换 Nemo 右键菜单，可单独启用松霭应用程序主题。

| 功能与使用说明 | 安装命令 | 装好后从哪里打开 |
| --- | --- | --- |
| [日历与通知](docs/INSTALL.md#素月与山湖日历和通知) | `./install.sh --day` | 右键时钟或铃铛，切换素月单栏和山湖双栏 |
| [控制中心](docs/INSTALL.md#控制中心) | `./install.sh --controls` | 右键网络、音量或电源，选择分立、轻简或方格 |
| [内存与 CPU](docs/INSTALL.md#内存与-cpu) | `./install.sh --meters` | 点击顶栏的 MEM 或 CPU 百分比查看系统资源 |
| [按键提示 OSD](docs/INSTALL.md#osd) | `./install.sh --osd` | 按音量、静音或屏幕亮度键，四格菜单里可试显 |
| [横栏概览](docs/INSTALL.md#横栏概览) | `./install.sh --overview` | 按 `Ctrl + Alt + ↓` 找窗口，按 `Ctrl + Alt + ↑` 看工作区 |
| [桌面与 Nemo 右键菜单](docs/INSTALL.md#松霭右键菜单) | `./install.sh --context-menu` | 重新登录后，右键文件、文件夹或空白处查看图标和快捷键 |
| [系统弹窗](docs/INSTALL.md#松霭系统弹窗) | `./install.sh --dialogs` | 在「配置 → 系统弹窗」切换极简和松霭，重新登录后也应用于 Nemo |
| [锁屏与唤醒](docs/INSTALL.md#松霭锁屏) | `./install.sh --lock-screen` | 在「配置」中分别选择时钟和解锁框布局，共 16 种搭配 |

**右键四格按钮 → 配置**，已安装的按键提示、系统弹窗、锁屏和唤醒选项会出现在顶栏设置下方。使用其他启动器或菜单尚未刷新时，可从「系统设置 → 扩展」配置对应功能。这里也可以逐项停用松霭扩展。

<details>
<summary>日历、通知与控制中心需要哪些小程序？</summary>

保留系统的日历和通知小程序各一个。默认的「山湖」把月历、日程和通知放在一起，点铃铛可单独查看消息。「素月」使用单栏月历和单行横幅。悬停通知标题可看正文，勿扰开关在当前会话生效。

控制中心需要网络、声音和电源小程序各一个。默认「方格」用卡片排列开关，「轻简」把设备和滑块排成一列，「分立」让三个图标各自打开系统菜单。在轻简和方格中，点击网络名称查看列表，点击圆形开关会直接切换连接。按住 <kbd>Shift</kbd> 左键点时钟、铃铛或控制中心图标，可临时打开原生菜单。

</details>

<details>
<summary>怎样显示 MEM 37% 和 CPU 12%？</summary>

先在面板添加 `mem-monitor-text@datanom.net` 或 `cpu-monitor-text@gnemonix`，可以只装其中一个。松霭统一标签和百分比的字号与颜色，保留原有采样和内存告警。点击读数可打开 Superlight 系统监视器的「资源」页，未安装时沿用原小程序的打开方式。

</details>

<details>
<summary>按键提示和锁屏的样式怎样搭配？</summary>

- **按键提示**默认是底部居中的浮动胶囊。细线条、浮动胶囊、圆角标尺和松霭卡片都可放在顶部居中、底部居中、右上角或右侧居中。右侧自动竖排，其他位置横排。「试显」不会改变实际音量。
- **锁屏**需要 Cinnamon 内置锁屏。锁屏和唤醒两行均可选极简、沉浸、信息或松霭，默认都是松霭。每块屏幕单独显示时钟，信息款遵循锁屏通知设置。密码验证、键盘布局和屏幕键盘仍由 Cinnamon 处理。

</details>

<details>
<summary>怎样把窗口拖到另一个工作区？</summary>

在窗口概览中，把窗口卡片拖到顶部工作区缩略图。在工作区概览中，左键点击大图进入工作区，右键点击大图打开系统管理界面。用 `Ctrl + Alt + ← / →` 切换工作区时，底部显示缩略图。

概览沿用现有快捷键，保留原生 `Alt + Tab`。主屏展示所有显示器上的窗口。缩放比例不是 1× 或工作区超过六个时，自动使用原生概览。

</details>

<details>
<summary>Nemo 右键菜单和系统弹窗如何安装与恢复？</summary>

在 Nemo 6.8 上使用松霭应用程序主题，先安装 `python-nemo`。右键菜单另需 `python3-cairo` 和 `python3-gi-cairo`。两个功能可以分别安装，完成后重新登录一次即可。

右键菜单沿用 Nemo 的命令和子菜单。系统弹窗覆盖关机、重启、注销确认，以及 Nemo 的删除、重名、进度和错误提示。「试显」不会执行电源操作。

要恢复原样，在「系统设置 → 扩展」中停用「松霭 · 系统弹窗」，再按需将 `pineveil_context.py` 或 `pineveil_dialogs.py` 移出 `~/.local/share/nemo-python/extensions/`，重新登录。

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
