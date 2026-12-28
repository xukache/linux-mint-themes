# 松霭 · Pineveil 使用说明

适用于 Linux Mint Cinnamon。请在 Linux 上完整解压，进入含有 `install.sh` 的目录。使用普通账户运行，不需要 sudo。深色和浅色版一起安装，浅色版会为单独请求深色外观的 GTK 3 窗口加载深色版样式。

## 只安装鼠标指针

五款独立 Xcursor 主题可单独使用。完整包或源码目录中可运行以下命令安装五款，原来的指针、尺寸及深浅同步偏好均保持不变。

```sh
./install.sh --cursors
```

只安装一款时，在命令后加主题名，例如 `./install.sh --cursors Pineveil-Prism`。使用独立指针包或合集时，直接将解压出的主题目录复制到 `~/.icons/`，保留相对符号链接。路径示例为 `~/.icons/Pineveil-Prism/cursors/left_ptr`。

进入「系统设置 → 主题 → 高级设置 → 鼠标指针」，选择雪瓷 `Pineveil-Porcelain`、折光 `Pineveil-Prism`、玄石 `Pineveil-Basalt`、象牙 `Pineveil-Ivory` 或雾帆 `Pineveil-Sail`。如果设置窗口已经打开，重新打开即可刷新列表。个别应用会缓存旧指针，可重新启动相应应用。

各款提供 16、20、24、28、32、36、40、48、56、64、72、96 像素，包含等待和后台忙碌动画。每款只引用本目录内的指针。卸载前先切换到其他款式，再移走对应主题目录。请保留 `~/.icons/default` 和其他指针主题。

## 安装整套主题前的准备

- 请先安装 Papirus 图标主题。在 Mint 的软件管理器中搜索 `papirus-icon-theme`。松霭会从中继承尚未覆盖的图标。
- 包中已包含深色和浅色的 Cinnamon 桌面主题及 GTK 样式和资源。无需单独安装 Orchis 或 Mint-Y-Teal。
- 自动切换需要 Cinnamon 的深色模式设置、用户级 systemd、Python 3 和 `python3-gi`。其他桌面可试用手动安装。

## 选择一种安装方式

**自动跟随系统**。在已登录的 Cinnamon 桌面中执行以下命令，会立即应用松霭并设置登录时自动启动。

```sh
./install.sh --sync
```

到「系统设置 → 主题 → 设置 → 深色模式」选择优先深色或优先浅色。选择「让应用程序决定」时，服务按 GTK 主题名称中的独立 Dark 片段判断。高对比度模式下暂停同步。服务同步「应用程序」「图标」「桌面」。默认情况下，顶栏、任务按钮、日历、菜单和通知随桌面主题变化，保留面板的位置、高度和小程序排列。自选壁纸、指针、文件关联和窗口边框设置保持原样。

### 清风与浮岛顶部面板

在 Cinnamon 6.8 的 X11 桌面上，准备一个带系统菜单、分组窗口列表和日历的顶部面板。安装需有 `python3-cairo`。以下命令安装两套面板的深浅版本、松霭一屏菜单及同步服务，先启用清风。若想先用浮岛，把 `qingfeng` 改成 `fudao`。

```sh
./install.sh --panel qingfeng
```

| 桌面主题 | 面板 | 如何认出当前应用 |
| --- | --- | --- |
| Pineveil-Qingfeng | 46 px，左侧应用，时钟居中 | 绿色细线 |
| Pineveil-Fudao | 54 px，左侧时钟，应用居中 | 圆角细框 |

- 右键左上角四格按钮，选「清风」或「浮岛」。也可以在「系统设置 → 主题 → 桌面」选对应系列，深浅由系统偏好决定。布局和配色切换无需重新登录。
- 点击四格按钮或轻按 Super 打开菜单。滚动浏览全部应用，按分类筛选，或输入应用名、命令名和常用位置。用方向键与回车启动。点击锁屏、注销或电源会原位展开选项，按 Esc 收起。重启、关机和注销使用系统确认窗口。
- 选择面板会替换系统菜单、移动分组窗口列表与时钟，并调整时钟格式、面板高度及图标大小。保留固定应用、系统托盘和其他小程序。浮岛背景会随应用数量伸缩。第三方小程序自行设置的字号和颜色可能与系统样式不同。
- 安装前的面板排列和相关小程序设置保存在当前用户的 `~/.local/state/pineveil/panels/` 下。布局选择保存在 `~/.config/pineveil/panel.json`。若自定义了 XDG 目录，请使用对应位置。备份可能含个人配置，请勿分享。

#### 右键菜单与配置

右键左上角的四格按钮，带勾的一项是当前布局。点「配置」可在两幅示意图之间选择，点击后直接切换布局。点「关于」可查看一屏菜单的快捷键。按 Esc 或点击浮层外部即可收起。需要使用 Cinnamon 自带的设置窗口时，可点「配置」右上角、关闭按钮左侧的齿轮。

#### 只让开始菜单使用深色

右键四格按钮，在两款面板名称下方打开「开始菜单固定深色」，也可以在「配置」中使用同一个开关。按 Super 查看效果。位置栏、搜索框、锁屏、注销和电源抽屉会一起变暗。右键菜单、「配置」和「关于」仍与顶栏一起跟随系统。

开关默认关闭。清风和浮岛共用这一设置，切换布局或重新登录后仍会保留。关闭开关即可让开始菜单重新跟随桌面。只有安装了松霭一屏菜单的版本才有这个开关。

#### 恢复原面板

执行以下命令可恢复原来的面板布局和系统菜单，保留松霭基础桌面的深浅同步。

```sh
/usr/bin/python3 -I ~/.local/libexec/pineveil_panel.py restore
```

如需再次启用，改用 `qingfeng` 或 `fudao` 替换上面的 `restore`。原生菜单恢复后，如要卸载面板，可移走 `~/.themes/` 中的 `Pineveil-Qingfeng-*`、`Pineveil-Fudao-*` 和 `~/.local/share/cinnamon/applets/menu@pineveil`。基础同步服务仍需两个 Python 文件。

### 其他安装选项

**同时启用山湖壁纸**　以下命令会将当前各屏幕的背景换成松霭的 4K 山湖壁纸，保留 Cinnamon 现有的多屏布局。运行前可记下原来各屏的壁纸，方便恢复。

```sh
./install.sh --sync --wallpaper
```

深色用夜景，浅色用晨光。同步服务只切换仍使用安装目录中这两幅图的屏幕。给某一屏选择其他图片后，该屏幕保留自己的壁纸。在支持独立壁纸的 Cinnamon 上，每块屏幕都能单独选择。重新运行上面的命令可让全部屏幕重新使用山湖壁纸。

**手动选择**。复制所有主题（含五款指针）并更新图标缓存，保留当前桌面选择。

```sh
./install.sh
```

到「系统设置 → 主题 → 高级设置」，将「应用程序」「图标」「桌面」都选为 `Pineveil-Dark` 或 `Pineveil-Light`。如已启用过同步服务，先暂停它再固定主题。

若解压后脚本失去可执行权限，可用 `bash install.sh` 或 `bash install.sh --sync`。安装脚本支持重复运行。未修改的上一版同步脚本会先备份再升级。发现其他内容不同的同名目录或文件时会先停止，请备份并移走旧版本后再安装。

## 暂停和恢复同步

暂停后会保留当前主题。

```sh
systemctl --user disable --now pineveil-sync.service
```

恢复自动切换。

```sh
systemctl --user enable --now pineveil-sync.service
```

## 手动安装与卸载

| 安装包中的内容 | 当前用户的默认安装位置 |
| --- | --- |
| `themes/Pineveil-Dark` 和 `themes/Pineveil-Light` | `~/.themes/` |
| `icons/Pineveil-Dark` 和 `icons/Pineveil-Light` | `~/.local/share/icons/` |
| `wallpapers/Pineveil/` | `~/.local/share/backgrounds/Pineveil/` |
| `cursors/` 下五个 `Pineveil-*` 主题目录 | `~/.icons/` |
| `panels/` 生成的清风和浮岛桌面主题（可选） | `~/.themes/Pineveil-Qingfeng-*` 和 `~/.themes/Pineveil-Fudao-*` |
| `panels/menu@pineveil/`（可选） | `~/.local/share/cinnamon/applets/menu@pineveil/` |
| `sync/pineveil_sync.py` 和 `sync/pineveil_panel.py`（可选） | `~/.local/libexec/` |
| `sync/pineveil-sync.service`（可选） | `~/.config/systemd/user/` |

自定义 XDG 路径时，图标位于 `$XDG_DATA_HOME/icons/`，菜单小程序位于 `$XDG_DATA_HOME/cinnamon/applets/menu@pineveil/`，壁纸位于 `$XDG_DATA_HOME/backgrounds/Pineveil/`，服务文件位于 `$XDG_CONFIG_HOME/systemd/user/`。手动复制请保留图标的相对符号链接。若只下载了独立图标包，直接把两个顶层目录放进图标目录，再到设置中选择图标。

若启用过清风或浮岛，请先按上文恢复面板。卸载时，先停用已启用的同步服务，再切回其他应用程序和图标主题。各屏幕选用其他背景后，可移走上表中的山湖壁纸目录。按表格移走 Pineveil 的四个深浅主题目录和三个可选文件。鼠标指针可以独立保留或按上文单独卸载。移走服务文件后运行 `systemctl --user daemon-reload`。

## 适配范围

Cinnamon 桌面主题已在 6.8.7 的 X11 会话中测试。第三方小程序自行绘制的部分可能保留自己的配色。应用程序样式针对 GTK 3 的 Nemo 和系统设置。GTK 2、GTK 4 沿用各自基础主题的资源。自绘窗口、独立装饰和沙盒应用可能显示不同。文件图标取决于系统 MIME 识别，打开缩略图时部分文件会显示内容预览。
