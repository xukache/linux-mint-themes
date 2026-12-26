# linux-mint-themes

Linux Mint Cinnamon 主题合集，收录桌面、GTK 应用程序、图标和鼠标指针主题。每个系列都有自己的名称、预览和安装说明。

## 松霭 · Pineveil

**下载 1.0.0**　打开本仓库的 **Releases → 松霭 · Pineveil 1.0.0**，选择 `Pineveil.tar.xz` 即可安装整套主题。只需要图标或指针时，可在发布页单独下载。[查看安装说明](docs/INSTALL.md)

松霭是合集的第一个系列。顶栏和侧栏使用中性灰，绿色集中在按钮、焦点和细边框。桌面、应用程序和图标可跟随系统切换深浅模式。Nemo 的文件夹在深色背景上用灰绿，在浅色背景上用松绿，同类文件共用一种图标。

| 深色 · 灰绿 | 浅色 · 松绿 |
| --- | --- |
| [![松霭深色文件管理器](docs/images/dark.png)](docs/images/dark.png) | [![松霭浅色文件管理器](docs/images/light.png)](docs/images/light.png) |
| `Pineveil-Dark` · 文件夹 `#88AF99` | `Pineveil-Light` · 文件夹 `#567F6C` |

[深色日历](docs/images/calendar-dark.png) · [浅色日历](docs/images/calendar-light.png)

### 五套独立的鼠标指针

[![松霭五款 Xcursor 指针在深浅背景上的效果](docs/images/cursors.png)](docs/images/cursors.png)

| 方案 | 设置中的名称 | 造型 |
| --- | --- | --- |
| A 雪瓷 | `Pineveil-Porcelain` | 白色箭头与蓝灰切面 |
| C 折光 | `Pineveil-Prism` | 蓝紫折纸 |
| F 玄石 | `Pineveil-Basalt` | 炭黑直边与白色细边 |
| G 象牙 | `Pineveil-Ivory` | 圆角暖白 |
| H 雾帆 | `Pineveil-Sail` | 雾蓝帆形 |

只需指针时，在项目或完整包根目录运行 `./install.sh --cursors`。也可指定单款，例如 `./install.sh --cursors Pineveil-Sail`。在「系统设置 → 主题 → 高级设置 → 鼠标指针」中选择。深浅模式切换时保留当前指针，五款都能单独安装，无需 Papirus。

### 快速安装

先在 Mint 软件管理器安装 `papirus-icon-theme`。下载完整发布包并解压，或在 Linux 上克隆本项目。进入含有 `install.sh` 的目录，用普通账户执行以下命令。

```sh
./install.sh --sync
```

这会安装松霭的深浅两个版本和五款指针，保留当前指针及其大小，立即应用当前偏好的版本并启用 Cinnamon 登录同步。只需安装文件时使用 `./install.sh`，再到「系统设置 → 主题 → 高级设置」为「应用程序」「图标」「桌面」选择同一版本。

[安装、切换和卸载](docs/INSTALL.md) · [来源与修改记录](docs/CREDITS.md) · [图标与界面用语](docs/GLOSSARY.md)

## 项目结构

| 位置 | 用途 |
| --- | --- |
| `themes/Pineveil-{Dark,Light}/` | Cinnamon 桌面和 GTK 2、3、4 样式及资源 |
| `icons/Pineveil-{Dark,Light}/` | 文件夹、文件类型和操作符号，含 16 像素专用文件图标 |
| `cursors/Pineveil-*/` | 五套可直接安装的 Xcursor 文件、兼容名称和 Cinnamon 缩略图 |
| `cursors/src/` | 指针 SVG 源图和兼容名称表 |
| `sync/` | 可选的 Cinnamon 深浅模式同步程序和用户服务 |
| `docs/` | 安装说明、来源、术语和示例截图 |
| `scripts/` | 从项目文件构建发布包 |
| `tests/` | 安装、图标解析和深浅切换测试，含示例文件 |
| `dist/` | 本地生成的发布包及校验值，不纳入版本控制 |

## 维护和发布

桌面、应用程序和图标以 `themes/` 和 `icons/` 中的文件为准。Cinnamon 桌面样式位于各版本的 `cinnamon/cinnamon.css`，GTK 3 主样式在 `gtk-3.0/gtk.css`。图标中的 `scalable/places` 是文件夹，`scalable/actions` 是操作符号，`scalable/mimetypes` 和 `16x16/mimetypes` 是文件类型。添加同类格式时优先增加指向原 SVG 的相对符号链接。

指针使用 `cursors/src/` 中的 SVG 和 `scripts/build_cursors.py` 中的热点、动画与辅助图形。修改后在项目根目录运行 `/usr/bin/python3 -B scripts/build_cursors.py`，需要 PyGObject、GdkPixbuf 的 SVG 加载器和 `xcursorgen`。生成文件随项目提供，安装时无需重新编译。可加 `--output 目录` 对照测试构建，使用空目录可避免已废弃的文件残留。

在项目根目录构建并测试。构建只读取本项目的正式文件，测试在临时主目录内安装。

```sh
/usr/bin/python3 -B scripts/package.py
(cd dist && sha256sum -c SHA256SUMS)
/usr/bin/python3 -B tests/check_release.py
```

- `dist/Pineveil.tar.xz` 是完整包，含深浅两版桌面、应用程序和图标主题、五款指针、可选同步服务、安装脚本及说明。
- `dist/Pineveil-icons.tar.xz` 是独立图标包，解压后可直接复制到图标目录。
- `dist/Pineveil-cursors.tar.xz` 为指针合集。另有五个以主题名命名的独立包，例如 `dist/Pineveil-Sail.tar.xz`。解压后把所需主题目录复制到 `~/.icons/`。
- `dist/SHA256SUMS` 用于校验全部压缩包。

发布时使用上述构建产物。打包脚本保留 Linux 相对链接，并统一归档的所有者和时间戳。设计探索、个人配置、图标缓存和测试素材不进入发布包。发布前请确认[第三方来源和独立作品的授权范围](docs/CREDITS.md)。

发布松霭新版本时，在 `.github/releases/` 中准备与版本标签同名的 `.md.in` 说明文件。推送形如 `pineveil-v1.0.0` 的正式版本标签会触发 GitHub Actions，从该提交构建并发布附件。普通分支推送不会触发发布。
