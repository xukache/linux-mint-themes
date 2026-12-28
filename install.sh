#!/bin/bash
# Install only for the current user. Sync is explicitly opt-in.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

usage() {
    echo "用法  ./install.sh [--sync [--wallpaper] | --cursors [主题名]]"
    echo "默认安装整套主题。--sync 另启用自动切换。--cursors 只安装所有指针或指定的一款。"
    echo "加 --sync --wallpaper 会为各屏幕选用跟随深浅模式的山湖壁纸。"
    echo "可选名称  ${cursor_names[*]}"
}

fail() { echo "$*" >&2; exit 1; }

sync=false
wallpaper=false
only_cursors=false
cursor_names=(Pineveil-Porcelain Pineveil-Prism Pineveil-Basalt Pineveil-Ivory Pineveil-Sail)
if (( $# > 2 )) || { (( $# == 2 )) && [[ $1 != --cursors && "$1 $2" != "--sync --wallpaper" ]]; }; then usage >&2; exit 2; fi
case "${1:-}" in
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
    check_target sync/pineveil_sync.py "$program"
    check_target sync/pineveil-sync.service "$service"
    /usr/bin/python3 -I -c 'from gi.repository import Gio, GLib' || fail "自动切换需要 python3-gi。"
    gsettings list-keys org.x.apps.portal | grep -Fx color-scheme >/dev/null || fail "缺少 Cinnamon 深浅模式设置。"
    gsettings list-keys org.cinnamon.theme | grep -Fx name >/dev/null || fail "缺少 Cinnamon 桌面主题设置。"
    gsettings list-keys org.cinnamon.desktop.interface | grep -Fx high-contrast >/dev/null || fail "缺少 Cinnamon 外观设置。"
    systemctl --user show -p Version >/dev/null || fail "无法连接用户服务，请在 Cinnamon 登录后运行。"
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
    [[ -f "$program" ]] || install -Dm644 sync/pineveil_sync.py "$program"
    [[ -f "$service" ]] || install -Dm644 sync/pineveil-sync.service "$service"
    if "$wallpaper"; then
        /usr/bin/python3 -I "$program" --wallpaper
        echo "已应用山湖壁纸。单独更换某块屏幕的壁纸即可让该屏幕退出壁纸同步。"
    fi
    systemctl --user daemon-reload
    systemctl --user enable --now pineveil-sync.service
    echo "自动切换已启用。可在「系统设置 → 主题 → 设置 → 深色模式」切换。"
else
    echo "在「系统设置 → 主题 → 高级设置」为应用程序、图标和桌面选用相同的 Pineveil 版本。"
fi
