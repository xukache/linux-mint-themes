// Pineveil single-screen menu for Cinnamon.
const Main = imports.ui.main;
const Applet = imports.ui.applet;
const Popup = imports.ui.popupMenu;
const Settings = imports.ui.settings;
const { Cinnamon, CMenu, St, Clutter, Gio, GLib } = imports.gi;
const Util = imports.misc.util;
const { MenuControls } = imports.ui.extension.getCurrentExtension().imports.context;
const center = Clutter.ActorAlign.CENTER;
const home = GLib.get_home_dir();
const appSystem = Cinnamon.AppSystem.get_default();
const places = [
  ["主目录", "user-home", null, "home"],
  ["桌面", "user-desktop", "DIRECTORY_DESKTOP", "desktop"],
  ["文档", "folder-documents", "DIRECTORY_DOCUMENTS", "documents"],
  ["下载", "folder-download", "DIRECTORY_DOWNLOAD", "downloads"],
  ["图片", "folder-pictures", "DIRECTORY_PICTURES", "pictures"],
  ["音乐", "folder-music", "DIRECTORY_MUSIC", "music"],
  ["视频", "folder-videos", "DIRECTORY_VIDEOS", "videos"],
]
  .map(([label, icon, dir, words]) => ({
    label,
    icon: icon + "-symbolic",
    words,
    path: dir ? GLib.get_user_special_dir(GLib.UserDirectory[dir]) : home,
  }))
  .filter((item) => item.path);
const searchAliases = [
  ["nemo", "文件", "文件管理器 files"],
  ["org.x.velocitty", "终端", "terminal"],
  ["org.x.editor", "文本编辑器", "editor xed"],
  ["pix", "相册", "图片 照片"],
  ["cinnamon-settings", "系统设置", "settings"],
  ["org.gnome.Calculator", "计算器", "calculator"],
  ["xreader", "文档查看器", "pdf"],
  ["org.gnome.Rhythmbox3", "音乐", "music"],
  ["cinnamon-settings-backgrounds", "背景", "壁纸 设置"],
  ["cinnamon-settings-themes", "主题", "设置"],
];
const symbols = {
  Office: "x-office-document",
  Accessories: "applications-utilities",
  Utility: "applications-utilities",
  Graphics: "applications-graphics",
  Internet: "applications-internet",
  Network: "applications-internet",
  SoundVideo: "applications-multimedia",
  AudioVideo: "applications-multimedia",
  Development: "applications-engineering",
  Programming: "applications-engineering",
  Preferences: "preferences-system",
  Administration: "applications-system",
  Games: "applications-games",
  Education: "applications-science",
};
const fold = (s) => s.normalize("NFKC").toLowerCase();
function box(cls, vertical = false) {
  return new St.BoxLayout({ style_class: cls, vertical });
}
function add(p, c) {
  p.add_child(c);
  return c;
}
function label(s, cls = "pv-name") {
  return new St.Label({ text: s, style_class: cls, y_align: center });
}
function gap(p) {
  add(p, new St.Widget({ x_expand: true }));
}
function glyph(name, size = 20) {
  return new St.Icon({
    icon_name: name,
    icon_type: St.IconType.SYMBOLIC,
    icon_size: size,
    y_align: center,
    x_align: center,
    style: "icon-size:" + size + "px;",
  });
}
function makeButton(cls, child, activate) {
  const b = new St.Button({ child, style_class: cls, reactive: true, can_focus: true, track_hover: true });
  b.connect("clicked", activate);
  return b;
}
// Walk the visible Cinnamon menu tree, including nested folders. One entry per desktop ID.
function catalogue() {
  const records = new Map(),
    categories = [];
  function visit(dir, cat) {
    const it = dir.iter();
    for (let t = it.next(); t !== CMenu.TreeItemType.INVALID; t = it.next()) {
      if (t === CMenu.TreeItemType.DIRECTORY) {
        const child = it.get_directory();
        if (child.get_is_nodisplay()) continue;
        if (cat) visit(child, cat);
        else {
          const group = { id: child.get_menu_id(), name: child.get_name(), count: 0 };
          visit(child, group);
          if (group.count) categories.push(group);
        }
      } else if (t === CMenu.TreeItemType.ENTRY) {
        const id = it.get_entry().get_desktop_file_id();
        const app = appSystem.lookup_app(id);
        if (!app || app.get_nodisplay()) continue;
        if (!records.has(id)) {
          const name = app.get_name();
          const info = it.get_entry().get_app_info();
          const alias = searchAliases.find((f) => f[0] + ".desktop" === id);
          const words = [
            name,
            id.slice(0, -8),
            info?.get_executable() || "",
            info?.get_generic_name() || "",
            ...(info?.get_keywords() || []),
            ...(alias || []),
          ].join(" ");
          records.set(id, { id, app, label: name, words, groups: new Set() });
        }
        const r = records.get(id);
        if (cat && !r.groups.has(cat.id)) {
          r.groups.add(cat.id);
          cat.count++;
        }
      }
    }
  }
  visit(appSystem.get_tree().get_root_directory(), null);
  const sortName = (a, b) => a.localeCompare(b, "zh-CN", { sensitivity: "base", ignorePunctuation: true });
  const apps = Array.from(records.values()).sort((a, b) => sortName(a.label, b.label));
  categories.sort((a, b) => sortName(a.name, b.name));

  return { apps, categories };
}

const W = 734,
  RAIL = 190,
  INDEX = 168,
  MAIN = RAIL + INDEX + 24;
const actions = [
  { title: "锁屏", icon: "system-lock-screen", choices: [["锁定屏幕", "system-lock-screen"]] },
  { title: "注销", icon: "system-log-out", choices: [["注销当前会话", "system-log-out"]] },
  {
    title: "电源",
    icon: "system-shutdown",
    choices: [
      ["挂起", "media-playback-pause"],
      ["重新启动", "view-refresh"],
      ["关机", "system-shutdown"],
    ],
  },
];

function place(parent, actor, x, y, width, height) {
  actor.set_position(x, y);
  actor.set_size(width, height);
  return add(parent, actor);
}
function fixed(cls) {
  return new St.Widget({ layout_manager: new Clutter.FixedLayout(), style_class: cls });
}
function inlineButton(title, symbol, cls, width, fn) {
  const group = box("pv-item");
  group.set_width(width - 22);
  add(group, glyph(symbol + "-symbolic", 20));
  add(group, label(title));
  const b = makeButton(cls, group, fn);
  b.set_width(width);
  b.accessible_name = title;
  return b;
}

class PineveilMenu extends Applet.Applet {
  constructor(meta, orientation, height, id) {
    super(orientation, height, id);
    this._removed = false;
    this.manager = new Popup.PopupMenuManager(this);
    this.menu = new Applet.AppletPopupMenu(this, orientation);
    this.manager.addMenu(this.menu);
    this.actor.add_style_class_name("pv-trigger");
    const mark = glyph("view-grid-symbolic", 26);
    mark.set_gicon(new Gio.FileIcon({ file: Gio.File.new_for_path(meta.path + "/start-symbolic.svg") }));
    add(this.actor, mark);
    this.set_applet_tooltip("开始菜单");
    this.settings = new Settings.AppletSettings(this, meta.uuid, id);
    this.settings.bind("force-dark", "forceDark", () => this.updateAppearance());
    this.updateAppearance();
    const section = new Popup.PopupMenuSection();
    this.menu.addMenuItem(section);
    const heightLimit = Math.max(285, Main.layoutManager.primaryMonitor.height - 203);
    this.rowsHeight = Math.min(420, heightLimit);
    const total = this.rowsHeight + 116;
    const body = box("pv-body", true);
    section.addActor(body, { expand: true, span: -1, align: St.Align.START });
    this.surface = add(body, fixed("pv-canvas"));
    this.surface.set_size(W, total);
    this.rail = place(this.surface, fixed("pv-locations"), 0, 0, RAIL, total);
    this.title(this.rail, "位置", 10, RAIL - 20);
    const locations = this.scroll(this.rail, 7, 38, RAIL - 14, this.rowsHeight);
    for (const item of places) add(locations.list, this.item(item, "pv-place", RAIL - 24, 22));

    this.title(this.surface, "分类", RAIL + 14, INDEX);
    this.groups = this.scroll(this.surface, RAIL + 12, 38, INDEX, this.rowsHeight);
    place(this.surface, new St.Widget({ style_class: "pv-divider" }), MAIN - 7, 7, 1, this.rowsHeight + 24);
    this.resultsHeading = this.title(this.surface, "应用", MAIN, W - MAIN);
    this.count = add(this.lastTitle, label("", "pv-count"));
    this.column = this.scroll(this.surface, MAIN, 38, W - MAIN, this.rowsHeight);
    const footerTop = this.rowsHeight + 47;
    this.controls = place(this.rail, box("pv-controls"), 5, footerTop, RAIL - 10, 56);
    this.triggers = actions.map((action, index) => {
      const group = box("pv-key-label", true);
      add(group, glyph(action.icon + "-symbolic", 24));
      const name = add(group, label(action.title));
      name.x_align = center;
      const b = makeButton(index === 2 ? "pv-system pv-power" : "pv-system", group, () => this.toggle(index));
      b.set_width((RAIL - 10) / 3);
      b.accessible_name = action.title;
      return add(this.controls, b);
    });
    this.entry = place(
      this.surface,
      new St.Entry({
        style_class: "pv-search",
        hint_text: "搜索应用和位置",
        can_focus: true,
        track_hover: true,
      }),
      RAIL + 12,
      footerTop + 7,
      W - RAIL - 12,
      50,
    );
    this.entry.set_primary_icon(glyph("edit-find-symbolic"));
    this.entry.clutter_text.connect("text-changed", () => {
      if (this.resetting) return;
      this.dismiss(false);
      this.updateResults();
    });
    this.entry.clutter_text.connect("activate", () => this.activateSelected());
    this.entry.clutter_text.connect("key-press-event", (_actor, e) => this.handleKey(e.get_key_symbol()));
    this.entry.connect("secondary-icon-clicked", () => {
      this.entry.set_text("");
      this.focusSearch();
    });
    this.current = -1;
    this.menu.actor.connect("captured-event", (_actor, event) => this.handleDrawer(event));
    this.menu.connect("open-state-changed", (_m, open) => {
      if (!open) {
        this.dismiss(false);
        return;
      }
      this.openHome();
      GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
        if (!this._removed && this.menu.isOpen && this.current === -1) this.focusSearch();
        return GLib.SOURCE_REMOVE;
      });
    });
    this.preferences = new MenuControls(this, orientation, meta.path);
  }
  // Supply all context actions locally instead of adding the stock rows twice.
  finalizeContextMenu() {}
  updateAppearance() {
    this.menu.setCustomStyleClass(this.forceDark ? "pv-launcher pv-dark" : "pv-launcher");
    this.preferences?.refresh();
  }
  on_applet_added_to_panel() {
    Main.keybindingManager.addXletHotKey(this, "overlay-key", "Super_L::Super_R", () => {
      if (!Main.overview.visible && !Main.expo.visible) this.menu.toggle();
    });
  }
  on_applet_removed_from_panel() {
    this._removed = true;
    this.preferences.destroy();
    this.settings.finalize();
    Main.keybindingManager.removeXletHotKey(this, "overlay-key");
    this.dismiss(false);
    this.menu.destroy();
  }
  on_applet_clicked() {
    this.menu.toggle();
  }
  focusSearch() {
    global.stage.set_key_focus(this.entry.clutter_text);
  }
  title(parent, name, x, width) {
    const line = place(parent, box("pv-head"), x, 0, width, 37);
    this.lastTitle = line;
    return add(line, label(name, "pv-heading"));
  }
  openHome() {
    this.data = catalogue();
    this.category = null;
    this.savedOffset = 0;
    this.searching = false;
    this.resetting = true;
    this.entry.set_text("");
    this.resetting = false;
    this.groups.list.destroy_all_children();
    this.groupButtons = [];
    const options = [{ name: "全部应用", id: null }, ...this.data.categories];
    for (const group of options) {
      const mark = group.id ? symbols[group.id] || "folder" : "view-list";
      const button = inlineButton(group.name, mark, "pv-section", INDEX - 27, () => this.choose(group.id));
      this.groupButtons.push([group.id, add(this.groups.list, button)]);
    }
    this.groups.adj.set_value(0);
    this.updateResults();
  }
  launch(r) {
    if (!r) return;
    this.menu.close(false);
    try {
      if (r.app) r.app.open_new_window(-1);
      else Gio.AppInfo.launch_default_for_uri(Gio.File.new_for_path(r.path).get_uri(), null);
    } catch (error) {
      Main.notifyError("无法打开 " + r.label, error.message);
    }
  }
  item(r, cls, width, size) {
    const group = box("pv-item");
    group.set_width(width - 22);
    const image = r.app ? r.app.create_icon_texture(size) : glyph(r.icon, size);
    image.y_align = center;
    add(group, image);
    const title = add(group, label(r.label));
    title.x_expand = true;
    title.set_width(width - size - 36);
    const b = makeButton(cls, group, () => this.launch(r));
    b.set_width(width);
    b.accessible_name = r.label;
    return b;
  }
  scroll(parent, x, y, width, height) {
    const scroll = place(
      parent,
      new St.ScrollView({ style_class: x === MAIN ? "vfade pv-scroll" : "pv-scroll" }),
      x,
      y,
      width,
      height,
    );
    scroll.set_policy(St.PolicyType.NEVER, St.PolicyType.AUTOMATIC);
    scroll.set_clip_to_allocation(true);
    const list = box("pv-listbox", true);
    scroll.add_actor(list);
    const bar = scroll.get_vscroll_bar();
    bar.connect("scroll-start", () => {
      this.menu.passEvents = true;
    });
    bar.connect("scroll-stop", () => {
      this.menu.passEvents = false;
    });
    return { scroll, list, adj: bar.get_adjustment() };
  }
  choose(id) {
    this.category = id;
    this.resetting = true;
    this.entry.set_text("");
    this.resetting = false;
    this.searching = false;
    this.updateResults();
    this.focusSearch();
  }
  updateResults() {
    const query = fold(this.entry.get_text().trim());
    const restore = this.searching && !query;
    if (!this.searching && query) this.savedOffset = this.column.adj.get_value();
    this.searching = Boolean(query);
    this.entry.set_secondary_icon(query ? glyph("edit-clear-symbolic", 17) : null);
    for (const [id, b] of this.groupButtons) {
      if (!query && id === this.category) b.add_style_pseudo_class("checked");
      else b.remove_style_pseudo_class("checked");
    }
    const match = (r) => fold(r.label + " " + r.words).includes(query);
    const rows = query
      ? [...this.data.apps, ...places].filter(match)
      : this.data.apps.filter((r) => !this.category || r.groups.has(this.category));
    if (query) {
      const rank = (r) => {
        const name = fold(r.label);
        return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : 3;
      };
      rows.sort((a, b) => rank(a) - rank(b));
    }
    this.results = rows;
    this.selected = -1;
    this.resultsHeading.set_text(query ? "搜索结果" : "应用");
    this.count.set_text(String(rows.length));
    const { adj, list } = this.column;
    list.destroy_all_children();
    this.items = rows.map((r) => add(list, this.item(r, "pv-result", W - MAIN - 14, 29)));
    if (!rows.length) {
      const empty = add(list, box("pv-none", true));
      add(empty, label(query ? "无匹配结果" : "此分类暂无应用"));
      if (query) add(empty, label("试试更短的名称", "pv-sub"));
    }
    adj.set_value(0);
    if (restore) {
      const target = this.savedOffset;
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, 55, () => {
        if (!this._removed && this.results === rows) adj.set_value(target);
        return GLib.SOURCE_REMOVE;
      });
    }
  }
  handleKey(k) {
    if (k === Clutter.KEY_Escape) {
      if (this.current >= 0) {
        this.dismiss();
        return true;
      }
      if (this.entry.get_text()) {
        this.entry.set_text("");
        return true;
      }
      return false;
    }
    const delta = {
      [Clutter.KEY_Down]: 1,
      [Clutter.KEY_Up]: -1,
      [Clutter.KEY_Page_Down]: 8,
      [Clutter.KEY_Page_Up]: -8,
    }[k];
    if (!delta || !this.results.length) return false;
    if (this.selected >= 0) this.items[this.selected].remove_style_pseudo_class("checked");
    this.selected = Math.min(this.items.length - 1, Math.max(0, this.selected + delta));
    const item = this.items[this.selected];
    item.add_style_pseudo_class("checked");
    const { adj, scroll } = this.column;
    const pos = item.get_allocation_box();
    const top = adj.get_value(),
      bottom = top + scroll.height;
    if (pos.y1 < top) adj.set_value(pos.y1);
    else if (pos.y2 > bottom) adj.set_value(pos.y2 - scroll.height);
    return true;
  }
  activateSelected() {
    if (this.results.length && (this.selected >= 0 || this.searching))
      this.launch(this.results[Math.max(0, this.selected)]);
  }
  toggle(index) {
    if (this.current === index) {
      this.dismiss();
      return;
    }
    this.dismiss(false);

    this.current = index;
    const rows = actions[index].choices;
    const step = rows.length > 1 ? 40 : 46;
    const height = rows.length * step + 16;
    const y = this.rowsHeight + 47 - height - 6;
    const layer = place(this.surface, fixed("pv-layer"), 0, y, RAIL, height + 7);
    this.drawer = layer;
    this.triggers[index].add_style_pseudo_class("checked");
    const panel = place(layer, box("pv-drawer", true), 1, 0, RAIL - 2, height);
    this.options = rows.map(([title, icon]) => {
      const style = title === "关机" || index === 1 ? "pv-choice pv-danger" : "pv-choice";
      const b = inlineButton(title, icon, style, RAIL - 18, () => this.runAction(title));
      b.set_height(step);
      return add(panel, b);
    });
    const notch = place(layer, new St.Widget({ style_class: "pv-tip" }), 29 + 60 * index, height - 8, 12, 12);
    notch.set_pivot_point(0.5, 0.5);
    notch.rotation_angle_z = 45;
    layer.translation_y = 7;
    layer.opacity = 0;
    layer.ease({ translation_y: 0, opacity: 255, duration: 125, mode: Clutter.AnimationMode.EASE_OUT_QUAD });
    this.highlight = -1;
    this.focusSearch();
  }
  handleDrawer(event) {
    if (this.current === -1) return false;
    const t = event.type();
    if (t === Clutter.EventType.BUTTON_PRESS || t === Clutter.EventType.TOUCH_BEGIN) {
      const a = event.get_source();
      if (!this.drawer.contains(a) && !this.controls.contains(a)) {
        this.dismiss();
        return true;
      }
    }
    if (t === Clutter.EventType.KEY_PRESS) {
      const key = event.get_key_symbol();
      if (key === Clutter.KEY_Escape) {
        this.dismiss();
        return true;
      }
      if (key === Clutter.KEY_Down || key === Clutter.KEY_Up) {
        const dir = key === Clutter.KEY_Down ? 1 : -1;
        if (this.highlight >= 0) this.options[this.highlight].remove_style_pseudo_class("checked");
        this.highlight =
          this.highlight < 0
            ? dir > 0
              ? 0
              : this.options.length - 1
            : (this.highlight + dir + this.options.length) % this.options.length;
        this.options[this.highlight].add_style_pseudo_class("checked");
        return true;
      }
      if (key === Clutter.KEY_Return || key === Clutter.KEY_KP_Enter) {
        if (this.highlight >= 0) this.runAction(actions[this.current].choices[this.highlight][0]);
        return true;
      }
      this.dismiss();
    }
    return false;
  }
  dismiss(focus = true) {
    if (this.current < 0) return;
    this.triggers[this.current].remove_style_pseudo_class("checked");
    this.current = -1;
    this.drawer.destroy();
    this.drawer = null;
    this.options = [];
    if (focus && this.menu.isOpen) this.focusSearch();
  }
  runAction(title) {
    // Cinnamon retains its confirmation dialogs and application inhibitors.
    const commands = {
      锁定屏幕: ["cinnamon-screensaver-command", "--lock"],
      注销当前会话: ["cinnamon-session-quit", "--logout"],
      挂起: ["systemctl", "suspend"],
      重新启动: ["cinnamon-session-quit", "--reboot"],
      关机: ["cinnamon-session-quit", "--power-off"],
    };
    this.menu.close(false);
    if (title === "挂起") {
      const dialogs = imports.ui.extensionSystem.extensionObj["dialogs@pineveil"];
      if (dialogs?.confirmSuspend) return dialogs.confirmSuspend();
    }
    Util.spawn(commands[title]);
  }
}
function main(meta, orientation, height, id) {
  return new PineveilMenu(meta, orientation, height, id);
}
