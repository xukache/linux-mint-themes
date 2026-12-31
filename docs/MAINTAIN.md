# 松霭维护指南

[← 返回首页](../README.md)

## <img src="images/sections/source.svg" width="36" alt="源码">项目结构

| 位置 | 用途 |
| --- | --- |
| [themes/](../themes/) | 深浅两版 Cinnamon 桌面和 GTK 样式 |
| [panels/](../panels/) | 清风、浮岛、一屏菜单，以及日历与通知、控制中心、监控读数、按键提示、横栏概览、系统弹窗和锁屏扩展 |
| [nemo/](../nemo/) | 桌面与文件管理器右键菜单、文件操作弹窗 |
| [icons/](../icons/) | 文件夹、文件类型、应用和操作图标 |
| [wallpapers/](../wallpapers/) | 松霭山湖深浅两版，由 [构建脚本](../scripts/build_wallpapers.py) 生成 |
| [cursors/](../cursors/) | 五套 Xcursor 主题、兼容名称与缩略图 |
| [cursors/src/](../cursors/src/) | 指针 SVG 源图和兼容名称表 |
| [sync/](../sync/) | 可选的深浅同步程序与用户服务 |
| [docs/](./) | 安装说明、来源、术语与预览 |
| [scripts/](../scripts/) · [tests/](../tests/) | 指针构建、打包和隔离测试 |
| `dist/` | 本地生成的发布包与校验文件，未纳入版本控制 |

## <img src="images/sections/build.svg" width="36" alt="构建">维护和发布

改动四格菜单后，运行 `bash tests/check_panel_recovery.sh`。测试在 Xvfb 中启动独立的 Cinnamon 6.8 会话，模拟主题加载不完整、显存清空和解锁事件，检查右键菜单样式、缓存刷新和小程序重载。需要 `xvfb`、`xauth`、`dbus-run-session`、`python3-gi` 和 `python3-cairo`。

<details>
<summary>修改桌面、应用样式和图标</summary>

各版本的桌面样式在 `cinnamon/cinnamon.css`，GTK 3 主样式在 `gtk-3.0/gtk.css`。图标中的 `scalable/places` 存放文件夹，`scalable/apps` 存放应用图标，`scalable/actions` 存放操作符号，`scalable/nemo-statusbar` 仅放最小尺寸为 18 像素的底栏图标，`scalable/mimetypes` 和 `16x16/mimetypes` 存放文件类型。添加同类格式时，优先用相对符号链接指向原 SVG。

</details>

<details>
<summary>重建鼠标指针</summary>

[构建脚本](../scripts/build_cursors.py)定义热点、动画与辅助图形。修改 SVG 后，需要 PyGObject、GdkPixbuf 的 SVG 加载器和 `xcursorgen`。在项目根目录执行以下命令。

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

[打包脚本](../scripts/package.py)保留相对符号链接，统一所有者和时间戳。完整包内的 README 来自 [安装说明](INSTALL.md)。`dist/` 中还会生成独立图标包、指针合集、五个单款包和 `SHA256SUMS`。设计探索、个人配置、缓存和测试素材不进入发布包。

发布前核对[来源与授权范围](CREDITS.md)。在 [.github/releases/](../.github/releases/) 中准备与版本标签同名的 `.md.in` 说明。推送新的 `pineveil-vX.Y.Z` 正式标签后，[GitHub Actions](../.github/workflows/pineveil-release.yml) 会构建并发布附件。普通分支推送不会发布新版本。首页下载链接使用固定的附件名，发布其他主题系列时请一并检查这些链接。

</details>
