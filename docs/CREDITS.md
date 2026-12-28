# 松霭 · 来源与修改记录

松霭的深色和浅色应用程序主题分别基于以下作品。发行包保留基础主题中的许可文件和资源标注。

| 目录 | 基础作品 | 随附文件 |
| --- | --- | --- |
| `themes/Pineveil-Dark/` | [Orchis](https://github.com/vinceliuice/Orchis-theme) · vinceliuice 及贡献者，Cinnamon 版 Orchis-Dark 的说明标注版本 2024.01.05 | `COPYING`，GNU GPL v3 全文 |
| `themes/Pineveil-Light/` | [Mint Themes](https://github.com/linuxmint/mint-themes) · Linux Mint，Mint-Y-Teal，软件包 mint-themes 2.4.9 | `copyright`，含 Clement Lefebvre 的版权声明和 GPL-3+ 标注 |

2026-12-26，Pineveil 在两套应用程序基础样式上修改了 GTK 3 配色、控件间距、焦点和选中状态、窗口按钮、Nemo 工具栏与侧栏，增加深浅版本关联、缩略图和主题索引。GTK 2、GTK 4 及基础图形资源沿用原版本。上述衍生主题保留各自的上游许可。GNU GPL v3 全文也可在发行包的 `themes/Pineveil-Dark/COPYING` 中查阅。

2026-12-26，深浅两版的 `cinnamon/` 目录分别基于 Mint-Y-Dark-Teal 和 Mint-Y-Teal（mint-themes 2.4.9），均附 `cinnamon/copyright`。松霭调整了面板、任务指示、弹出菜单、日历、通知、窗口切换和强调色，移除了 SVG 编辑器记录的本地导出路径。桌面缩略图取自独立的 Cinnamon 示例会话。

[Papirus](https://github.com/PapirusDevelopmentTeam/papirus-icon-theme) 作为图标继承主题单独安装。两个图标目录只包含松霭绘制的文件夹、文件类别、应用图标、操作符号和相对链接。预览中的其他应用图标可能由系统提供。

2026-12-28，加入松霭山湖昼夜壁纸、五个应用图标和六个 Nemo 底栏符号。山湖由项目中的矢量绘制脚本生成。桌面主题调整了顶栏图标间距、活动指示、日历标记和菜单圆角。

2026-12-28，加入清风和浮岛两套可选顶部面板及松霭一屏菜单。`panels/build.py` 以松霭的深浅桌面主题为基础生成四个 Cinnamon 版本，保留原有的 `cinnamon/copyright`。一屏菜单支持单独固定深色。设置示例图取自隔离的 Cinnamon 会话。

五款鼠标指针从松霭项目的雪瓷、折光、玄石、象牙和雾帆 SVG 设计稿生成。拖放标记、缩放、抓取、等待和后台忙碌等扩展状态由本项目绘制，使用 `xcursorgen` 编译。兼容名称参考本机 X11、GTK 和常见指针主题的文件名。包内不含其他主题的指针图稿。

项目的独立图标、壁纸、鼠标指针、同步程序和安装工具尚未单独指定开源许可证。
