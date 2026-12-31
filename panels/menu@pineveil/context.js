// Controls belonging only to the Pineveil launcher. The desktop owns the panel palette.
const Applet = imports.ui.applet;
const Main = imports.ui.main;
const { Slider } = imports.ui.slider;
const Popup = imports.ui.popupMenu;
const Tooltips = imports.ui.tooltips;
const Util = imports.misc.util;
const { St, Gio, GLib, GdkPixbuf, Clutter, Atk } = imports.gi;
const center = Clutter.ActorAlign.CENTER;
const profiles = [
  ["qingfeng", "清风"],
  ["fudao", "浮岛"],
];

function row(style, ...children) {
  const group = new St.BoxLayout({ style_class: style });
  for (const child of children) group.add_child(child);
  return group;
}
function stack(style, ...children) {
  const group = row(style, ...children);
  group.vertical = true;
  return group;
}
function text(title, style = "pvc-label") {
  return new St.Label({ text: title, style_class: style, y_align: center });
}
function space() {
  return new St.Widget({ x_expand: true });
}
function icon(name, size = 20) {
  return new St.Icon({
    icon_name: name + "-symbolic",
    icon_type: St.IconType.SYMBOLIC,
    icon_size: size,
    style: "icon-size:" + size + "px;",
    y_align: center,
    x_align: center,
    style_class: "pvc-icon",
  });
}
function button(title, cls, child, activate) {
  const item = new St.Button({
    style_class: cls,
    child,
    reactive: true,
    track_hover: true,
    can_focus: true,
    accessible_name: title,
    x_fill: true,
  });
  item.connect("clicked", activate);
  return item;
}
function updateSwitch(slot, control, active) {
  slot.destroy_all_children();
  const dot = new St.Widget({ style_class: "pvc-dot" });
  const track = new St.Bin({
    style_class: "pvc-toggle",
    child: dot,
    x_align: active ? St.Align.END : St.Align.START,
    y_align: St.Align.MIDDLE,
    y_expand: false,
  });
  track.change_style_pseudo_class("checked", active);
  slot.add_child(track);
  state(control, active);
}
function state(actor, active) {
  const mark = Atk.StateType.CHECKED;
  if (active) actor.add_accessible_state(mark);
  else actor.remove_accessible_state(mark);
}

// A small drawing of the actual bar geometry on the lake wallpaper.
function landscape(profile, night) {
  const area = new St.DrawingArea({ height: profile ? 78 : 92, x_expand: true });
  area.connect("repaint", () => {
    const cr = area.get_context();
    const [w, h] = area.get_surface_size();
    const color = (hex) => cr.setSourceRGB(...[0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
    function rect(x, y, width, height, r, hex) {
      cr.newPath();
      cr.arc(x + width - r, y + r, r, -Math.PI / 2, 0);
      cr.arc(x + width - r, y + height - r, r, 0, Math.PI / 2);
      cr.arc(x + r, y + height - r, r, Math.PI / 2, Math.PI);
      cr.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
      cr.closePath();
      color(hex);
      cr.fill();
    }
    try {
      rect(0, 0, w, h, 8, night ? "233445" : "cbdedc");

      const surface = night ? "22292f" : "f9fbfb";
      const accent = night ? "a1d8ba" : "41745d";
      const sun = profile ? 8 : 13;
      rect(0.75 * w - sun, 0.38 * h - sun, sun * 2, sun * 2, sun, night ? "f2f1dd" : "fff6d6");
      if (night)
        for (const [x, y] of [
          [0.12, 0.29],
          [0.56, 0.33],
          [0.92, 0.37],
          [0.35, 0.21],
          [0.66, 0.18],
        ])
          rect(x * w, y * h, 1.5, 1.5, 0.75, "cadfe5");
      const ridge = (points, fill) => {
        cr.newPath();
        cr.moveTo(0, h - 8);
        for (const [x, y] of points) cr.lineTo(w * x, h * y);
        cr.lineTo(w, h - 8);
        cr.arc(w - 8, h - 8, 8, 0, Math.PI / 2);
        cr.lineTo(8, h);
        cr.arc(8, h - 8, 8, Math.PI / 2, Math.PI);
        cr.closePath();
        color(fill);
        cr.fill();
      };
      ridge(
        [
          [0, 0.56],
          [0.08, 0.46],
          [0.17, 0.5],
          [0.26, 0.36],
          [0.45, 0.62],
          [0.53, 0.56],
          [0.65, 0.65],
          [0.79, 0.5],
          [0.86, 0.54],
          [1, 0.31],
        ],
        night ? "455a6c" : "a3bfbc",
      );
      ridge(
        [
          [0, 0.42],
          [0.11, 0.57],
          [0.22, 0.53],
          [0.41, 0.74],
          [0.57, 0.8],
          [0.69, 0.7],
          [0.79, 0.7],
          [1, 0.43],
        ],
        night ? "304959" : "719b98",
      );
      ridge(
        [
          [0, 0.67],
          [0.17, 0.79],
          [0.28, 0.78],
          [0.47, 0.9],
          [0.72, 0.93],
          [0.83, 0.83],
          [1, 0.75],
        ],
        night ? "1b3544" : "476f70",
      );
      if (!profile) return;
      const islands = profile === "fudao";
      if (islands) {
        rect(4, 4, 29, 12, 6, surface);
        rect(w / 2 - 23, 4, 46, 12, 6, surface);
        rect(w - 34, 4, 30, 12, 6, surface);
      } else rect(0, 0, w, 16, 3, surface);
      rect(9, 7, 6, 6, 1.5, accent);
      const start = islands ? w / 2 - 17 : 22;
      for (let i = 0; i < 4; i++)
        rect(start + 10 * i, 7, 5.5, 5.5, 1.6, [accent, "7fa8b1", "c89569", "9499ba"][i]);
      rect(islands ? 18 : w / 2 - 6, 9, islands ? 9 : 12, 2, 1, night ? "c5d0d8" : "55656c");
      for (let i = 0; i < 3; i++) rect(w - 26 + i * 6, 8, 4, 4, 2, night ? "c5d0d8" : "55656c");
    } finally {
      cr.$dispose();
    }
  });
  return area;
}

// Cinnamon's launcher, clock and status applets share the same glyph and icon
// caches. Coalesce display resets and defer work until the session is unlocked.
class PanelRecovery {
  constructor(menu) {
    this.menu = menu;
    this.context = St.ThemeContext.get_for_stage(global.stage);
    this.pending = 0;
    this.refreshCaches = false;
    this.lastTheme = this.context.get_theme();
    this.themeId = this.context.connect("changed", () => {
      const theme = this.context.get_theme();
      if (theme === this.lastTheme) return;
      this.lastTheme = theme;
      this.schedule(false);
    });
    this.displayId = global.display.connect("gl-video-memory-purged", () => this.schedule(true));
    this.lockId = Main.screensaverController.connect("locked-changed", (_controller, locked) => {
      if (!locked) this.schedule(true);
    });
  }
  schedule(refreshCaches) {
    if (this.reloading || !this.menu.active) return;
    if (refreshCaches) this.refreshCaches = true;
    if (this.pending || Main.screensaverController.locked) return;
    // Allow a normal theme-set to finish attaching applet and extension CSS.
    this.pending = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 250, () => {
      this.pending = 0;
      if (this.menu.active && !Main.screensaverController.locked) this.restore();
      return GLib.SOURCE_REMOVE;
    });
  }
  restore() {
    const sheet = this.menu.path + "/stylesheet.css";
    const theme = this.context.get_theme();
    // Cinnamon 6.8 also replaces St.Theme on a video memory purge. A partial
    // reload skips theme-set, leaving the applet and extension sheets behind.
    const missing = !theme.get_custom_stylesheets().includes(sheet) && GLib.file_test(sheet, GLib.FileTest.IS_REGULAR);
    if (missing) {
      this.reloading = true;
      try {
        Main.themeManager._changeTheme();
      } finally {
        this.reloading = false;
      }
    }
    if (!this.refreshCaches) return;
    this.refreshCaches = false;
    const fonts = Clutter.get_font_map();
    imports.gi.CoglPango.font_map_clear_glyph_cache(fonts);
    fonts.changed();
    // The full theme change already refreshes the GTK icon search path.
    if (!missing) St.TextureCache.get_default().get_icon_theme().emit("changed");
    global.stage.queue_redraw();
  }
  destroy() {
    if (this.pending) GLib.source_remove(this.pending);
    this.context.disconnect(this.themeId);
    global.display.disconnect(this.displayId);
    Main.screensaverController.disconnect(this.lockId);
  }
}

var MenuControls = class MenuControls {
  constructor(owner, orientation, path) {
    this.owner = owner;
    this.path = path;
    this.popup = owner._applet_context_menu;
    this.theme = Gio.Settings.new("org.cinnamon.theme");
    this.details = new Applet.AppletPopupMenu(owner, orientation);
    owner.manager.addMenu(this.details);
    const section = new Popup.PopupMenuSection();
    this.details.addMenuItem(section);
    this.body = stack("pvc-body");
    section.addActor(this.body, { expand: true, span: -1, align: St.Align.START });
    this.items = [];
    for (const [id, title] of profiles) {
      const check = icon("object-select", 19);
      const item = this.action(title, this.localIcon(id), () => this.choose(id), check);
      item.accessible_role = Atk.Role.RADIO_MENU_ITEM;
      this.items.push({ id, item, check });
    }
    this.divider();
    this.toggleSlot = row("pvc-switchbox");
    this.dark = this.action(
      "开始菜单固定深色",
      icon("weather-clear-night"),
      () => this.toggle(),
      this.toggleSlot,
    );
    this.dark.accessible_role = Atk.Role.CHECK_MENU_ITEM;
    this.action("配置", icon("preferences-system"), () => this.show("prefs"));
    this.action("关于", icon("dialog-information"), () => this.show("about"));
    this.divider();
    this.action("从面板移除", icon("user-trash"), (e) => owner.confirmRemoveApplet(e)).add_style_class_name(
      "pvc-remove",
    );
    this.popup.connect("open-state-changed", (_m, open) => {
      if (open) this.refresh();
    });
    this.backgrounds = new Map();
    for (const [key] of profiles) {
      owner.settings.bind(key + "-transparency", key + "Transparency", () => this.updateTransparency());
    }
    this.themeId = this.theme.connect("changed::name", () => this.refresh());
    this.refresh();
    this.recovery = new PanelRecovery(this);
  }
  localIcon(name, size = 20) {
    const mark = icon("view-grid", size);
    const file = Gio.File.new_for_path(this.path + "/" + name + "-symbolic.svg");
    mark.set_gicon(new Gio.FileIcon({ file }));
    return mark;
  }
  action(title, symbol, fn, end) {
    const item = new Popup.PopupBaseMenuItem({ style_class: "pvc-action" });
    const line = row("pvc-line", symbol, text(title), space());
    if (end) line.add_child(end);
    item.addActor(line, { expand: true, span: -1, align: St.Align.START });
    item.actor.accessible_name = title;
    this.popup.addMenuItem(item);
    item.connect("activate", (_item, event) => fn(event));
    return item.actor;
  }
  divider() {
    const line = new Popup.PopupBaseMenuItem({ reactive: false, style_class: "pvc-divider" });
    line.addActor(new St.Widget({ style_class: "pvc-rule" }), { expand: true, span: -1 });
    this.popup.addMenuItem(line);
  }
  refresh() {
    const name = this.theme.get_string("name");
    const themeChanged = this.themeName !== name;
    if (themeChanged) this.clearBackgrounds();
    this.themeName = name;
    this.night = name.endsWith("-Dark");
    const cls = "pvc-pop" + (this.night ? " pvc-night" : "");
    this.popup.setCustomStyleClass(cls + " pvc-context");
    this.details.setCustomStyleClass(cls + " pvc-detail");
    this.active = name.match(/^Pineveil-(Fudao|Qingfeng)-(Light|Dark)$/)?.[1].toLowerCase();
    this.updateTransparency();
    for (const { id, item, check } of this.items) {
      check.opacity = id === this.active ? 255 : 0;
      item.change_style_pseudo_class("checked", id === this.active);
      state(item, id === this.active);
    }
    updateSwitch(this.toggleSlot, this.dark, this.owner.forceDark);
    if (!this.details.isOpen) return;
    // Keep the focused button alive while the user toggles it with the keyboard.
    if (themeChanged) this.render();
    else if (this.page === "prefs") updateSwitch(this.prefSlot, this.prefToggle, this.owner.forceDark);
  }
  // Only style the background actors. An opacity on the panel itself also
  // fades the clock, status icons and running applications.
  clearBackgrounds() {
    for (const [actor, original] of this.backgrounds) {
      if (actor.get_parent()) actor.set_style(original);
    }
    this.backgrounds.clear();
  }
  // Keep the center island's nine-slice geometry so its icons never move.
  islandStyle(amount) {
    const source = GLib.build_filenamev([
      GLib.get_home_dir(),
      ".themes",
      this.themeName,
      "cinnamon",
      "pv-island.png",
    ]);
    const dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "pineveil", "islands"]);
    const file = GLib.build_filenamev([dir, this.themeName + "-" + amount + ".png"]);
    if (!GLib.file_test(file, GLib.FileTest.IS_REGULAR)) {
      GLib.mkdir_with_parents(dir, 0o700);
      const original = GdkPixbuf.Pixbuf.new_from_file(source);
      const copy = original.copy();
      copy.fill(0);
      original.composite(
        copy,
        0,
        0,
        copy.width,
        copy.height,
        0,
        0,
        1,
        1,
        GdkPixbuf.InterpType.NEAREST,
        Math.round(255 * (1 - amount / 100)),
      );
      copy.savev(file, "png", [], []);
    }
    return "border-image:url('" + file.replace(/'/g, "\\'") + "') 26 26 26 26;";
  }
  paintBackgrounds(amount) {
    const panel = this.owner.panel;
    if (!this.active || !panel || !amount) {
      this.clearBackgrounds();
      return;
    }
    const alpha = (100 - amount) / 100;
    const paint = (actor, css) => {
      if (!this.backgrounds.has(actor)) this.backgrounds.set(actor, actor.get_style());
      const original = this.backgrounds.get(actor);
      actor.set_style((original ? original + ";" : "") + css);
    };
    const rgba = (light, dark) => "rgba(" + (this.night ? dark : light) + "," + alpha + ")";
    const edge = rgba("207,213,217", "57,63,70");
    if (this.active === "qingfeng") {
      const bar = rgba("252,252,253", "26,30,35");
      paint(panel.actor, "background-color:" + bar + ";box-shadow:0 1px " + edge + ";");
    } else {
      const face = rgba("250,251,252", "32,38,44");
      const css =
        "background-color:" +
        face +
        ";border-color:" +
        edge +
        ";box-shadow:0 3px 8px rgba(0,0,0," +
        (alpha * 0.16).toFixed(3) +
        ");";
      paint(panel._leftBox, css);
      paint(panel._rightBox, css);
      try {
        paint(panel._centerBox, this.islandStyle(amount));
      } catch (error) {
        global.logError(error);
      }
    }
  }
  transparencyKey() {
    return this.active + "-transparency";
  }
  updateTransparency() {
    if (!this.active) return;
    const value = this.owner.settings.getValue(this.transparencyKey());
    this.paintBackgrounds(value);
    if (this.slider && this.details.isOpen && this.page === "prefs") {
      this.slider.setValue(value / 100);
      this.percent.text = value + "%";
    }
  }
  transparencyControl() {
    const key = this.transparencyKey();
    const value = this.owner.settings.getValue(key);
    const group = stack("pvc-transparency");
    this.percent = text(value + "%", "pvc-percent");
    const reset = button("恢复不透明", "pvc-header-button", icon("edit-undo", 17), () => {
      this.owner.settings.setValue(key, 0);
      this.updateTransparency();
    });
    new Tooltips.Tooltip(reset, "恢复不透明");
    group.add_child(
      row("pvc-opacity-line", icon("display-brightness"), text("顶栏透明度"), space(), this.percent, reset),
    );
    const slider = (this.slider = new Slider(value / 100));
    slider.actor.add_style_class_name("pvc-opacity-track");
    slider.actor.accessible_name = "顶栏透明度";
    slider.actor.can_focus = true;
    let dragging = false;
    const save = () => {
      dragging = false;
      const percent = Math.round(slider.value * 100);
      if (percent !== this.owner.settings.getValue(key)) this.owner.settings.setValue(key, percent);
    };
    slider.connect("drag-begin", () => {
      dragging = true;
    });
    slider.connect("value-changed", (_slider, level) => {
      const percent = Math.round(level * 100);
      this.percent.text = percent + "%";
      this.paintBackgrounds(percent);
      if (!dragging) save();
    });
    slider.connect("drag-end", save);
    group.add_child(slider.actor);
    return group;
  }
  toggle() {
    this.owner.forceDark = !this.owner.forceDark;
    this.owner.updateAppearance();
  }
  choose(id) {
    if (this.active === id) return;
    Util.spawn(["/usr/bin/python3", "-I", GLib.get_home_dir() + "/.local/libexec/pineveil_panel.py", id]);
  }
  show(page) {
    this.page = page;
    this.render();
    this.details.open(false);
  }
  render() {
    const settings = this.page === "prefs";
    const body = this.body;
    this.slider = null;
    body.destroy_all_children();
    const close = button("关闭", "pvc-header-button", icon("window-close", 17), () =>
      this.details.close(false),
    );
    const heading = row("pvc-heading");
    if (!settings) {
      const brand = this.localIcon("start", 23);
      brand.add_style_class_name("pvc-brand");
      heading.add_child(brand);
    }
    heading.add_child(text(settings ? "顶栏与开始菜单" : "松霭 · 一屏菜单", "pvc-title"));
    heading.add_child(space());
    if (settings) {
      const title = "打开 Cinnamon 原生设置";
      const native = button(title, "pvc-header-button", icon("preferences-system", 17), () => {
        this.details.close(false);
        this.owner.configureApplet();
      });
      heading.add_child(native);
      new Tooltips.Tooltip(native, title);
    }
    heading.add_child(close);
    body.add_child(heading);
    if (settings) {
      const choices = row("pvc-choices");
      for (const [id, name] of profiles) {
        const mark = icon("object-select", 17);
        const selected = id === this.active;
        mark.opacity = selected ? 255 : 0;
        const content = stack(
          "pvc-card",
          landscape(id, this.night),
          row("pvc-caption", text(name), space(), mark),
        );
        const choice = button(name, "pvc-option", content, () => this.choose(id));
        choice.x_expand = true;
        choice.accessible_role = Atk.Role.RADIO_BUTTON;
        choice.change_style_pseudo_class("checked", selected);
        state(choice, selected);
        choices.add_child(choice);
      }
      body.add_child(choices);
      if (this.active) body.add_child(this.transparencyControl());
      this.prefSlot = row("pvc-switchbox");
      this.prefToggle = button(
        "开始菜单固定深色",
        "pvc-pref",
        row("pvc-line", icon("weather-clear-night"), text("开始菜单固定深色"), space(), this.prefSlot),
        () => this.toggle(),
      );
      this.prefToggle.accessible_role = Atk.Role.CHECK_BOX;
      updateSwitch(this.prefSlot, this.prefToggle, this.owner.forceDark);
      body.add_child(this.prefToggle);
      const osd = imports.ui.extensionSystem.extensionObj["osd@pineveil"]?.preferences?.();
      if (osd) body.add_child(osd);
      const dialogs = imports.ui.extensionSystem.extensionObj["dialogs@pineveil"]?.preferences?.();
      if (dialogs) body.add_child(dialogs);
      const lock = imports.ui.extensionSystem.extensionObj["lock@pineveil"]?.preferences?.();
      if (lock) body.add_child(lock);
    } else {
      body.add_child(landscape(null, this.night));
      const summary = text("打开常用位置，浏览分类或搜索应用。", "pvc-muted");
      summary.clutter_text.line_wrap = true;
      body.add_child(summary);
      for (const [name, keys] of [
        ["打开菜单", ["Super"]],
        ["选择应用", ["↑", "↓"]],
        ["启动应用", ["Enter"]],
        ["收起菜单", ["Esc"]],
      ]) {
        body.add_child(row("pvc-keyrow", text(name), space(), ...keys.map((key) => text(key, "pvc-key"))));
      }
    }
  }
  destroy() {
    this.recovery.destroy();
    this.clearBackgrounds();
    this.theme.disconnect(this.themeId);
    this.details.destroy();
  }
};
