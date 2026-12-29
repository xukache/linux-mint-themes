// Cinnamon 6.8. Keep the existing bindings, workspace manager and Alt+Tab.
const { Cinnamon, Clutter, Gio, GLib, Meta, Pango, St } = imports.gi;
const Main = imports.ui.main;
const { createWindowClone } = imports.misc.windowUtils;
const manager = global.workspace_manager;
const current = () => manager.get_active_workspace_index();
const space = (i) => manager.get_workspace_by_index(i);
const name = (i) => Main.getWorkspaceName(i);
const alive = (win) => win && win.get_compositor_private() && win.get_workspace();
const windows = (i) =>
  global.display
    .sort_windows_by_stacking(
      space(i)
        .list_windows()
        .filter((win) => alive(win) && Main.isInteresting(win) && !win.is_skip_taskbar()),
    )
    .reverse();
const timestamp = () => global.get_current_time() || global.display.get_current_time_roundtrip();
const round = Math.round;
const tile = (color, r = 14, border = null) =>
  'background-color:' + color + ';border-radius:' + r + 'px;' + (border ? 'border:2px solid ' + border + ';' : '');
function palette(dark) {
  return dark
    ? {
        bg: '#22282d',
        ink: '#f5f7f8',
        muted: '#bac4ca',
        accent: '#a0ddbe',
        selected: '#324941',
        field: '#191f23',
        stroke: '#78bb99',
        shade: 'rgba(20,29,37,0.74)',
      }
    : {
        bg: '#fcfdfd',
        ink: '#20292d',
        muted: '#55636b',
        accent: '#285f47',
        selected: '#daeee3',
        field: '#edf0f2',
        stroke: '#417f60',
        shade: 'rgba(235,243,245,0.72)',
      };
}
function box(parent, x, y, w, h, style = 'background-color:transparent;', reactive = false) {
  const item = new St.Widget({ layout_manager: new Clutter.FixedLayout(), reactive, style });
  parent.add_child(item);
  item.set_position(round(x), round(y));
  item.set_size(round(w), round(h));
  return item;
}
function text(parent, label, x, y, width, size, color, weight = 500, align = 'LEFT') {
  const item = new St.Label({
    text: label,
    style: 'color:' + color + '; font-size:' + size + 'px; font-weight:' + weight + ';',
  });
  item.clutter_text.set_ellipsize(Pango.EllipsizeMode.END);
  item.clutter_text.set_line_alignment(Pango.Alignment[align]);
  item.clutter_text.set_single_line_mode(true);
  parent.add_child(item);
  const widthUsed = Math.min(width, Math.ceil(item.get_preferred_width(-1)[1]) + 1);
  if (align === 'CENTER') x += (width - widthUsed) / 2;
  if (align === 'RIGHT') x += width - widthUsed;
  item.width = widthUsed;
  item.set_position(round(x), round(y - item.get_preferred_height(width)[1] / 2));
  return item;
}
function icon(parent, app, x, y, size) {
  const item = app
    ? app.create_icon_texture(size)
    : new St.Icon({ icon_name: 'application-x-executable', icon_size: size });
  parent.add_child(item);
  item.set_size(size, size);
  item.set_position(round(x - size / 2), round(y - size / 2));
}
function thumbnail(parent, win, x, y, width, height) {
  if (!alive(win) || width < 12 || height < 12) return;
  const clones = createWindowClone(win, width, height, false, false);
  if (!clones.length) return;
  const dx = (width - Math.max(...clones.map((c) => c.x + c.actor.width))) / 2;
  const dy = (height - Math.max(...clones.map((c) => c.y + c.actor.height))) / 2;
  for (const c of clones) {
    parent.add_child(c.actor);
    c.actor.set_position(round(x + c.x + dx), round(y + c.y + dy));
  }
}
// Clip each monitor separately, including windows that straddle two screens.
function wallpaper(parent, monitor, x, y, w, h) {
  const holder = box(parent, x, y, w, h);
  holder.clip_to_allocation = true;
  const image = Meta.create_background_for_monitor(global.display, monitor.index);
  if (image) {
    image.set_size(monitor.width, monitor.height);
    holder.add_child(image);
    const k = Math.max(w / monitor.width, h / monitor.height);
    image.set_position(round((w - monitor.width * k) / 2), round((h - monitor.height * k) / 2));
    image.set_scale(k, k);
  }
  return holder;
}
function desktop(parent, index, x, y, w, h, monitor, combined) {
  const list = windows(index)
    .reverse()
    .filter((win) => !win.minimized);
  const monitors = Main.layoutManager.monitors;
  // Use the entire desktop geometry only when several displays have windows.
  const used = new Set(list.map((win) => win.get_monitor()));
  const multi = combined && used.size > 1;
  const m = combined && used.size === 1 ? monitors[list[0].get_monitor()] || monitor : monitor;
  const full = multi ? { width: global.screen_width, height: global.screen_height } : m;
  const k = Math.min(w / full.width, h / full.height);
  const dx = (w - full.width * k) / 2,
    dy = (h - full.height * k) / 2;
  const pane = box(parent, x, y, w, h);
  pane.clip_to_allocation = true;
  for (const screen of multi ? monitors : [m]) {
    const left = multi ? dx + screen.x * k : 0,
      top = multi ? dy + screen.y * k : 0;
    const holder = wallpaper(pane, screen, left, top, multi ? screen.width * k : w, multi ? screen.height * k : h);
    for (const win of list) {
      if (win.get_monitor() !== screen.index) continue;
      const r = win.get_buffer_rect();
      if (!r.width || !r.height) continue;
      const [clone] = createWindowClone(
        win,
        Math.max(1, round(r.width * k)),
        Math.max(1, round(r.height * k)),
        false,
        false,
      );
      if (!clone) continue;
      holder.add_child(clone.actor);
      clone.actor.set_position(
        round((multi ? 0 : dx) + (r.x - screen.x) * k),
        round((multi ? 0 : dy) + (r.y - screen.y) * k),
      );
    }
  }
}
function ribbon(parent, monitor, colors, width, y, compact, register) {
  const n = manager.n_workspaces;
  const gap = compact ? 10 : 16;
  const tw = Math.min(compact ? 116 : 177, (width - gap * (n - 1)) / n);
  const h = compact ? 80 : 146;
  const left = (width - (tw + gap) * n + gap) / 2;
  for (let i = 0; i < n; i++) {
    const on = i === current();
    const tab = box(
      parent,
      left + i * (tw + gap),
      y,
      tw,
      h,
      tile(on ? colors.selected : colors.bg, 14, on ? colors.stroke : 'transparent'),
    );
    desktop(tab, i, 7, 7, tw - 14, compact ? h - 14 : h - 44, monitor, !compact);
    if (on) box(tab, tw / 2 - 16, h + 7, 32, 4, tile(colors.stroke, 2));
    if (!compact) {
      text(tab, name(i), 12, h - 20, tw - 50, 16, on ? colors.accent : colors.ink, on ? 700 : 500);
      text(tab, String(windows(i).length), tw - 40, h - 20, 27, 16, colors.muted, 500, 'RIGHT');
      register(tab, i);
    }
  }
}

class Overview {
  constructor() {
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.cleanup = [];
    this.osds = new Map();
    this.actor = null;
    this.refreshId = 0;
    this.grab = false;
    this.stopped = false;
  }
  active() {
    return (
      !this.stopped &&
      /^Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)$/.test(this.theme.get_string('name')) &&
      !this.ui.get_boolean('high-contrast') &&
      global.ui_scale === 1
    );
  }
  colors() {
    return palette(this.theme.get_string('name').endsWith('-Dark'));
  }
  watch(obj, event, fn) {
    const id = obj.connect(event, fn);
    this.cleanup.push(() => obj.disconnect(id));
  }
  // Preserve handlers installed by other extensions before or after ours.
  wrap(obj, key, tryHandle) {
    const original = obj[key];
    const own = Object.prototype.hasOwnProperty.call(obj, key);
    const wrapper = (...args) => {
      if (this.active()) {
        try {
          if (tryHandle(...args)) return;
        } catch (e) {
          this.reset();
          global.logError(e);
        }
      }
      return original.apply(obj, args);
    };
    obj[key] = wrapper;
    this.cleanup.push(() => {
      if (obj[key] !== wrapper) return;
      if (own) obj[key] = original;
      else delete obj[key];
    });
  }
  start() {
    this.wrap(Main.overview, 'toggle', () => this.toggle('scale'));
    this.wrap(Main.expo, 'toggle', () => this.toggle('expo'));
    this.wrap(Main.wm, '_showWorkspaceOSDForMonitor', (index) => this.showOSD(index));
    this.watch(Main.layoutManager, 'monitors-changed', () => this.reset());
    this.watch(this.theme, 'changed::name', () => this.recolor());
    this.watch(this.ui, 'changed::high-contrast', () => this.recolor());
    this.watch(manager, 'active-workspace-changed', () => this.schedule());
    this.watch(manager, 'notify::n-workspaces', () => this.schedule());
    for (const signal of ['map', 'destroy', 'minimize', 'unminimize'])
      this.watch(global.window_manager, signal, () => this.schedule());
  }
  stop() {
    this.stopped = true;
    this.reset();
    for (const undo of this.cleanup.reverse()) undo();
    this.cleanup = [];
  }
  reset() {
    this.close();
    for (const index of this.osds.keys()) this.removeOSD(index);
  }
  recolor() {
    if (!this.active()) {
      this.reset();
      return;
    }
    try {
      if (this.actor) this.redraw();
      for (const index of Array.from(this.osds.keys())) this.showOSD(index);
    } catch (e) {
      this.reset();
      global.logError(e);
    }
  }
  removeOSD(index) {
    const view = this.osds.get(index);
    if (!view) return;
    this.osds.delete(index);
    if (view.timer) GLib.source_remove(view.timer);
    view.actor.destroy();
  }
  showOSD(index) {
    this.removeOSD(index);
    if (this.actor) return true;
    const m = Main.layoutManager.monitors[index];
    if (!m || manager.n_workspaces > 6 || Main.modalCount) return false;
    const area = Main.layoutManager.getWorkAreaForMonitor(index);
    const k = Math.min(1.45, Math.max(1, m.height / 1150), (area.width - 24) / 568);
    const c = this.colors();
    const actor = box(
      Main.uiGroup,
      area.x + (area.width - 568 * k) / 2,
      area.y + area.height - 202 * k,
      568,
      163,
      tile(c.bg, 21) + 'box-shadow:0 8px 25px rgba(5,12,18,0.25);',
    );
    const view = { actor, timer: 0 };
    this.osds.set(index, view);
    actor.set_scale(k, k);
    text(actor, name(current()), 12, 27, 544, 19, c.ink, 700, 'CENTER');
    ribbon(actor, m, c, 568, 52, true);
    view.timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1000, () => {
      view.timer = 0;
      this.removeOSD(index);
      return GLib.SOURCE_REMOVE;
    });
    return true;
  }
  toggle(mode) {
    if (this.actor) {
      this.close();
      return true;
    }
    if (Main.modalCount || Main.expo.visible || Main.overview.visible || manager.n_workspaces > 6) return false;
    const m = Main.layoutManager.primaryMonitor;
    if (!m || m.width < 800 || m.height < 540) return false;
    this.reset();
    this.mode = mode;
    this.monitor = m;
    this.actor = box(Main.uiGroup, m.x, m.y, m.width, m.height, 'background-color:transparent;', true);
    this.actor.clip_to_allocation = true;
    this.actor.name = 'pineveil-overview';
    this.grab = Main.tryPushModal(this.actor, undefined, undefined, Cinnamon.ActionMode.SYSTEM_MODAL, () =>
      this.close(),
    );
    if (!this.grab) {
      this.close();
      return false;
    }
    const safe = (fn) => (_, event) => {
      try {
        fn.call(this, event);
      } catch (e) {
        this.close();
        global.logError(e);
      }
      return Clutter.EVENT_STOP;
    };
    for (const signal of ['button-press-event', 'motion-event', 'button-release-event'])
      this.actor.connect(signal, safe(this.pointer));
    this.actor.connect('key-press-event', safe(this.key));
    this.actor.connect('scroll-event', safe(this.scroll));
    wallpaper(this.actor, m, 0, 0, m.width, m.height);
    this.shade = box(this.actor, 0, 0, m.width, m.height);
    this.pageIndex = 0;
    this.redraw();
    return true;
  }
  close() {
    if (this.refreshId) {
      GLib.source_remove(this.refreshId);
      this.refreshId = 0;
    }
    if (this.grab) {
      this.grab = false;
      Main.popModal(this.actor);
    }
    if (this.actor) this.actor.destroy();
    this.actor = this.shade = this.page = this.hover = this.drag = null;
    this.targets = [];
  }
  schedule() {
    if (!this.actor || this.refreshId) return;
    this.refreshId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 80, () => {
      this.refreshId = 0;
      try {
        this.redraw();
      } catch (e) {
        this.close();
        global.logError(e);
      }
      return GLib.SOURCE_REMOVE;
    });
  }
  redraw() {
    if (!this.actor) return;
    if (manager.n_workspaces > 6) {
      this.close();
      return;
    }
    if (this.refreshId) {
      GLib.source_remove(this.refreshId);
      this.refreshId = 0;
    }
    if (this.page) this.page.destroy();
    if (this.drag?.ghost) this.drag.ghost.destroy();
    this.targets = [];
    this.drag = this.hover = null;
    this.c = this.colors();
    this.shade.style = tile(this.c.shade, 0);
    const { width, height } = this.monitor;
    const k = Math.min(width / 1100, height / 880);
    this.page = box(this.actor, (width - 1100 * k) / 2, (height - 880 * k) / 2, 1100, 880);
    this.page.set_scale(k, k);
    ribbon(this.page, this.monitor, this.c, 1100, 24, false, (tab, i) => {
      this.hit(tab, () => this.selectSpace(i), { drop: i });
    });
    const list = windows(current());
    if (this.mode === 'scale') this.grid(list);
    else this.largePreview(list.length);
  }
  selectSpace(i) {
    if (i < 0 || i >= manager.n_workspaces) return;
    if (i !== current()) space(i).activate(timestamp());
    this.pageIndex = 0;
    this.redraw();
  }
  launch(win) {
    this.close();
    if (alive(win)) Main.activateWindow(win, timestamp(), win.get_workspace().index());
  }
  manage() {
    this.close();
    Main.expo.show();
  }
  largePreview(count) {
    const c = this.c;
    const frame = box(
      this.page,
      126,
      211,
      848,
      624,
      tile(c.bg, 22, 'transparent') + 'box-shadow:0 9px 25px rgba(5,12,18,0.24);',
    );
    desktop(frame, current(), 14, 14, 820, 546, this.monitor, true);
    text(frame, name(current()), 25, 591, 620, 21, c.ink, 700);
    text(frame, count + ' 个窗口', 665, 591, 158, 17, c.muted, 500, 'RIGHT');
    this.hit(frame, () => this.close(), { context: () => this.manage() });
  }
  grid(list) {
    const c = this.c;
    this.pages = Math.max(1, Math.ceil(list.length / 12));
    this.pageIndex = Math.min(this.pageIndex, this.pages - 1);
    const start = this.pageIndex * 12;
    const visible = list.slice(start, start + 12);
    if (!visible.length) {
      const panel = box(this.page, 418, 480, 264, 63, tile(c.bg, 20));
      text(panel, '这个工作区没有窗口', 0, 31, 264, 18, c.muted, 500, 'CENTER');
      return;
    }
    const n = visible.length;
    const cols = n === 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4;
    const rows = Math.ceil(n / cols);
    const height = this.pages > 1 ? 602 : 663;
    const dx = 1010 / cols,
      dy = Math.min(height / rows, n === 2 ? 435 : 680);
    const y = 193 + (height - dy * rows) / 2;
    visible.forEach((win, j) => {
      const w = dx - 19,
        h = dy - 18;
      const cell = box(
        this.page,
        55 + (j % cols) * dx,
        y + Math.floor(j / cols) * dy + 9,
        w,
        h,
        tile(c.bg, 17, 'transparent'),
      );
      const app = Cinnamon.WindowTracker.get_default().get_window_app(win);
      icon(cell, app, 30, 26, 28);
      text(cell, win.get_title() || app?.get_name() || '', 54, 26, w - 80, 18, c.ink, 600);
      const bed = box(cell, 11, 49, w - 22, h - 60, tile(c.field, 11));
      thumbnail(bed, win, 6, 5, w - 34, h - 70);
      this.hit(cell, () => this.launch(win), { win });
    });
    if (this.pages > 1) {
      const footer = box(this.page, 420, 810, 260, 50, tile(c.bg, 18));
      text(footer, this.pageIndex + 1 + ' / ' + this.pages, 65, 25, 130, 17, c.ink, 700, 'CENTER');
      for (const dir of [-1, 1]) {
        const btn = box(footer, dir < 0 ? 6 : 194, 4, 60, 42, tile(c.field, 14, 'transparent'));
        text(btn, dir < 0 ? '‹' : '›', 0, 21, 60, 24, c.ink, 700, 'CENTER');
        this.hit(btn, () => this.turn(dir));
      }
    }
  }
  turn(step) {
    if (this.mode !== 'scale' || this.pages < 2) return;
    this.pageIndex = (this.pageIndex + this.pages + step) % this.pages;
    this.redraw();
  }
  hit(item, fn, options = {}) {
    this.targets.push({ item, fn, base: item.style, ...options });
  }
  find(x, y) {
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      const [ok, px, py] = t.item.transform_stage_point(x, y);
      if (ok && px >= 0 && py >= 0 && px < t.item.width && py < t.item.height) return t;
    }
    return null;
  }
  highlight(t) {
    if (this.hover === t) return;
    if (this.hover) this.hover.item.style = this.hover.base;
    this.hover = t;
    if (t) t.item.style = t.base + 'border:2px solid ' + this.c.stroke + ';';
  }
  pointer(e) {
    const [x, y] = e.get_coords();
    const rec = this.find(x, y);
    switch (e.type()) {
      case Clutter.EventType.BUTTON_PRESS:
        if (e.get_button() !== 1) return;
        if (!rec) {
          this.close();
          return;
        }
        this.drag = { rec, x, y };
        break;
      case Clutter.EventType.MOTION: {
        const d = this.drag;
        if (d?.rec.win && (d.ghost || Math.hypot(x - d.x, y - d.y) > 9)) {
          if (!d.ghost) {
            d.ghost = box(this.actor, 0, 0, 154, 111, tile(this.c.bg, 10));
            thumbnail(d.ghost, d.rec.win, 5, 5, 144, 101);
            d.ghost.opacity = 222;
          }
          d.ghost.set_position(x - this.monitor.x - 77, y - this.monitor.y - 55);
          this.highlight(rec?.drop !== undefined ? rec : null);
        } else this.highlight(rec);
        break;
      }
      case Clutter.EventType.BUTTON_RELEASE: {
        if (e.get_button() === 3 && !this.drag) {
          rec?.context?.();
          return;
        }
        const d = this.drag;
        if (!d || e.get_button() !== 1) return;
        this.drag = null;
        if (d.ghost) {
          d.ghost.destroy();
          const win = d.rec.win;
          if (rec?.drop !== undefined && alive(win) && space(rec.drop) && !win.is_on_all_workspaces()) {
            win.change_workspace(space(rec.drop));
            this.redraw();
          }
        } else if (d.rec === rec) rec.fn();
        break;
      }
    }
  }
  scroll(e) {
    if (this.drag) return;
    const dir = e.get_scroll_direction();
    if (dir === Clutter.ScrollDirection.UP) this.selectSpace(current() - 1);
    if (dir === Clutter.ScrollDirection.DOWN) this.selectSpace(current() + 1);
  }
  key(e) {
    const sym = e.get_key_symbol();
    if (sym === Clutter.KEY_Escape) {
      this.close();
      return;
    }
    if (this.drag) return;
    if (this.mode === 'expo' && sym === Clutter.KEY_Menu) {
      this.manage();
      return;
    }
    const action = global.display.get_keybinding_action(e.get_key_code(), Cinnamon.get_event_state(e));
    if (
      action === Meta.KeyBindingAction.TOGGLE_WINDOW_SELECTION ||
      action === Meta.KeyBindingAction.TOGGLE_WORKSPACE_SELECTION
    ) {
      const mode = action === Meta.KeyBindingAction.TOGGLE_WINDOW_SELECTION ? 'scale' : 'expo';
      if (mode === this.mode) this.close();
      else {
        this.mode = mode;
        this.redraw();
      }
      return;
    }
    if (sym === Clutter.KEY_Left || sym === Clutter.KEY_Right) {
      this.selectSpace(current() + (sym === Clutter.KEY_Left ? -1 : 1));
    } else if (sym === Clutter.KEY_Page_Up || sym === Clutter.KEY_Page_Down) {
      this.turn(sym === Clutter.KEY_Page_Up ? -1 : 1);
    } else if (sym === Clutter.KEY_Tab || sym === Clutter.KEY_ISO_Left_Tab) {
      const list = this.targets.filter((t) => t.drop === undefined);
      if (list.length) {
        const step = sym === Clutter.KEY_Tab ? 1 : -1;
        const pos = list.indexOf(this.hover);
        this.highlight(
          list[pos < 0 ? (step > 0 ? 0 : list.length - 1) : (pos + step + list.length) % list.length],
        );
      }
    } else if (sym === Clutter.KEY_Return || sym === Clutter.KEY_KP_Enter) {
      if (this.hover) this.hover.fn();
      else this.close();
    } else if (sym >= Clutter.KEY_1 && sym <= Clutter.KEY_9) {
      this.selectSpace(sym - Clutter.KEY_1);
    }
  }
}

let instance;
function init() {}
function enable() {
  instance = new Overview();
  try {
    instance.start();
    return instance;
  } catch (e) {
    disable();
    throw e;
  }
}
function disable() {
  instance?.stop();
  instance = null;
}
