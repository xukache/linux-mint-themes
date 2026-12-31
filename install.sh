#!/bin/bash
# Install only for the current user. Sync is explicitly opt-in.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

usage() {
    echo "用法  ./install.sh [--sync [--wallpaper] | --panel qingfeng|fudao | --day | --controls | --meters | --osd | --dialogs | --lock-screen | --overview | --context-menu | --cursors [主题名]]"
    echo "默认安装整套主题。--sync 另启用自动切换。--cursors 只安装所有指针或指定的一款。"
    echo "加 --sync --wallpaper 会为各屏幕选用跟随深浅模式的山湖壁纸。"
    echo "--panel 安装两款顶部面板和一屏菜单，启用深浅同步，选用清风或浮岛。"
    echo "--meters 给已有内存和 CPU 监控小程序应用文字百分比样式。"
    echo "--lock-screen 安装四套锁屏时钟与唤醒布局。"
    echo "--dialogs 安装极简与松霭会话及文件操作弹窗。"
    echo "--overview 安装横栏窗口概览、工作区概览和工作区切换提示。"
    echo "--context-menu 安装松霭桌面与 Nemo 文件管理器右键菜单。"
    echo "--osd 安装四套音量、静音与屏幕亮度按键提示。"
    echo "--controls 安装分立、轻简、方格控制中心，保留系统小程序。"
    echo "--day 给已开启同步的松霭桌面安装素月与山湖日历及通知扩展。"
    echo "可选名称  ${cursor_names[*]}"
}

fail() { echo "$*" >&2; exit 1; }

sync=false
wallpaper=false
only_cursors=false
profile=
upgrade=false
cursor_names=(Pineveil-Porcelain Pineveil-Prism Pineveil-Basalt Pineveil-Ivory Pineveil-Sail)
if (( $# > 2 )) || { (( $# == 2 )) && [[ $1 != --cursors && $1 != --panel && "$1 $2" != "--sync --wallpaper" ]]; }; then usage >&2; exit 2; fi
case "${1:-}" in
    --context-menu)
        src=nemo/pineveil_context.py
        dst="${XDG_DATA_HOME:-$HOME/.local/share}/nemo-python/extensions/pineveil_context.py"
        [[ -f "$src" ]] || fail "缺少 $src，请先完整解压。"
        if [[ -L "$dst" ]] || { [[ -e "$dst" ]] && { [[ ! -f "$dst" ]] || ! cmp -s "$src" "$dst"; }; }; then
            fail "同名扩展已存在且内容不同。请先备份并移走 $dst"
        fi
        /usr/bin/python3 -I -c 'import cairo, gi, sysconfig
from pathlib import Path
lib = Path("/usr/lib") / sysconfig.get_config_var("MULTIARCH")
if not (lib / "nemo/extensions-3.0/libnemo-python.so").is_file():
    raise SystemExit("找不到 Nemo Python 扩展加载器")
gi.require_foreign("cairo")
gi.require_version("Nemo", "3.0")
gi.require_version("Gtk", "3.0")
gi.require_version("PangoCairo", "1.0")
from gi.repository import Nemo, Gtk, PangoCairo' || fail "请安装 python-nemo、python3-cairo 和 python3-gi-cairo。"
        [[ -f "$dst" ]] || install -Dm644 "$src" "$dst"
        echo "已安装松霭右键菜单。重新启动 Nemo 和 nemo-desktop 或重新登录后生效。"
        exit 0
        ;;
    --cursors)
        only_cursors=true
        if (( $# == 2 )); then
            found=false
            for name in "${cursor_names[@]}"; do
                if [[ $name == "$2" ]]; then found=true; break; fi
            done
            if ! "$found"; then usage >&2; exit 2; fi
            cursor_names=("$2")
        fi
        ;;
    --lock-screen)
        systemctl --user is-active --quiet pineveil-sync.service || fail "请先用 --panel 或 --sync 开启松霭同步。"
        exec /usr/bin/python3 -I panels/lock@pineveil/build.py
        ;;
    --dialogs)
        systemctl --user is-active --quiet pineveil-sync.service || fail "请先用 --panel 或 --sync 开启松霭同步。"
        exec /usr/bin/python3 -I panels/dialogs@pineveil/build.py
        ;;
    --overview)
        systemctl --user is-active --quiet pineveil-sync.service || fail "请先用 --panel 或 --sync 开启松霭同步。"
        exec /usr/bin/python3 -I panels/overview@pineveil/build.py
        ;;
    --osd)
        exec /usr/bin/python3 -I panels/osd@pineveil/build.py
        ;;
    --meters)
        exec /usr/bin/python3 -I panels/meters@pineveil/build.py
        ;;
    --controls)
        systemctl --user is-active --quiet pineveil-sync.service || fail "请先用 --panel 或 --sync 开启松霭同步。"
        exec /usr/bin/python3 -I panels/control@pineveil/build.py
        ;;
    --day)
        systemctl --user is-active --quiet pineveil-sync.service || fail "请先用 --panel 或 --sync 开启松霭同步。"
        exec /usr/bin/python3 -I panels/day@pineveil/build.py
        ;;
    --panel)
        case "${2:-}" in
            qingfeng|fudao) profile=$2; sync=true ;;
            *) usage >&2; exit 2 ;;
        esac
        ;;
    --sync)
        sync=true
        if (( $# == 2 )); then wallpaper=true; fi
        ;;
    -h|--help) usage; exit 0 ;;
    '') ;;
    *) usage >&2; exit 2 ;;
esac

apps="$HOME/.themes"
icons="${XDG_DATA_HOME:-$HOME/.local/share}/icons"
backgrounds="${XDG_DATA_HOME:-$HOME/.local/share}/backgrounds"
units="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
program="$HOME/.local/libexec/pineveil_sync.py"
panel_program="$HOME/.local/libexec/pineveil_panel.py"
service="$units/pineveil-sync.service"
names=(Pineveil-Dark Pineveil-Light)
if "$only_cursors"; then names=(); fi

# Check every destination before creating anything. An identical install is OK.
check_target() {
    local src=$1 dst=$2
    [[ -e "$src" ]] || fail "缺少 $src，请先完整解压。"
    if [[ -L "$dst" ]] || { [[ -e "$dst" ]] &&
        ! diff -qr --no-dereference --exclude=icon-theme.cache -- "$src" "$dst" >/dev/null; }; then
        fail "发现不同的同名文件或目录，已停止。请先备份并移走 $dst"
    fi
}

for name in "${cursor_names[@]}"; do
    for file in index.theme cursors/{left_ptr,hand2,xterm,wait,progress,thumbnail.png}; do
        [[ -f "cursors/$name/$file" ]] || fail "缺少 cursors/$name/$file"
    done
    check_target "cursors/$name" "$HOME/.icons/$name"
done
for name in "${names[@]}"; do
    [[ -f "themes/$name/gtk-3.0/gtk.css" && -f "themes/$name/cinnamon/cinnamon.css" &&
       -f "icons/$name/index.theme" && -f "wallpapers/Pineveil/$name.png" ]] || fail "缺少 $name 文件。"
    check_target "themes/$name" "$apps/$name"
    check_target "icons/$name" "$icons/$name"
done
if ! "$only_cursors"; then
    check_target wallpapers/Pineveil "$backgrounds/Pineveil"
fi
if "$sync"; then
    # Only the unmodified pre-panel version is eligible for an in-place upgrade.
    if [[ -f "$program" && ! -L "$program" ]] &&
       [[ $(sha256sum <"$program") == 78871baf82931f2eea1eb967f2c6033595fc0afcaaacd0d861f098b597b901e5* ]]; then
        upgrade=true
    else
        check_target sync/pineveil_sync.py "$program"
    fi
    check_target sync/pineveil_panel.py "$panel_program"
    check_target sync/pineveil-sync.service "$service"
    /usr/bin/python3 -I -c 'from gi.repository import Gio, GLib' || fail "自动切换需要 python3-gi。"
    gsettings list-keys org.x.apps.portal | grep -Fx color-scheme >/dev/null || fail "缺少 Cinnamon 深浅模式设置。"
    gsettings list-keys org.cinnamon.theme | grep -Fx name >/dev/null || fail "缺少 Cinnamon 桌面主题设置。"
    gsettings list-keys org.cinnamon.desktop.interface | grep -Fx high-contrast >/dev/null || fail "缺少 Cinnamon 外观设置。"
    systemctl --user show -p Version >/dev/null || fail "无法连接用户服务，请在 Cinnamon 登录后运行。"
fi

if [[ -n "$profile" ]]; then
    /usr/bin/python3 -I -c 'import cairo' || fail "面板安装需要 python3-cairo。"
    /usr/bin/python3 -I panels/build.py
fi

# libXcursor and Cinnamon both scan this path on Mint. Leave default/index.theme alone.
mkdir -p -- "$HOME/.icons"
for name in "${cursor_names[@]}"; do
    [[ -d "$HOME/.icons/$name" ]] || cp -aT -- "cursors/$name" "$HOME/.icons/$name"
    echo "已安装指针 $name"
done
if "$only_cursors"; then exit 0; fi

mkdir -p -- "$apps" "$icons" "$backgrounds"
[[ -d "$backgrounds/Pineveil" ]] || cp -a -- wallpapers/Pineveil "$backgrounds/"
for name in "${names[@]}"; do
    [[ -d "$apps/$name" ]] || cp -a -- "themes/$name" "$apps/"
    [[ -d "$icons/$name" ]] || cp -a -- "icons/$name" "$icons/"
    if command -v gtk-update-icon-cache >/dev/null; then
        gtk-update-icon-cache --quiet --force --index-only "$icons/$name"
    fi
done
echo "已安装松霭深色和浅色主题。"
if "$sync"; then
    [[ -f "$panel_program" ]] || install -Dm644 sync/pineveil_panel.py "$panel_program"
    if "$upgrade"; then
        backup="${XDG_STATE_HOME:-$HOME/.local/state}/pineveil"
        mkdir -p -m 700 "$backup"
        cp -p -- "$program" "$(mktemp "$backup/sync-before-panels.XXXXXXXX")"
        stage=$(mktemp "$program.XXXXXXXX")
        install -m644 sync/pineveil_sync.py "$stage"
        mv -f -- "$stage" "$program"
    elif [[ ! -f "$program" ]]; then
        install -Dm644 sync/pineveil_sync.py "$program"
    fi
    [[ -f "$service" ]] || install -Dm644 sync/pineveil-sync.service "$service"
    if "$wallpaper"; then
        /usr/bin/python3 -I "$program" --wallpaper
        echo "已应用山湖壁纸。单独更换某块屏幕的壁纸即可让该屏幕退出壁纸同步。"
    fi
    if [[ -n "$profile" ]]; then
        /usr/bin/python3 -I "$panel_program" "$profile"
    fi
    systemctl --user daemon-reload
    systemctl --user enable --now pineveil-sync.service
    if "$upgrade"; then systemctl --user restart pineveil-sync.service; fi
    echo "自动切换已启用。可在「系统设置 → 主题 → 设置 → 深色模式」切换。"
else
    echo "在「系统设置 → 主题 → 高级设置」为应用程序、图标和桌面选用相同的 Pineveil 版本。"
fi
