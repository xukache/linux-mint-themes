// Presentation only. Cinnamon owns the shield, authentication, focus, keyboard and timers.
const { Atk, Clutter, Gio, GLib, St } = imports.gi;
const Main = imports.ui.main;
const Settings = imports.ui.settings;
const { ClockWidget } = imports.ui.screensaver.clockWidget;
const { AlbumArtWidget } = imports.ui.screensaver.albumArtWidget;
const Faces = imports.ui.extension.getCurrentExtension().imports.faces;
const STYLES = { A: '极简', B: '沉浸', C: '信息', D: '松霭' };
let instance;

function visual(parent, x, y, w, h, cls = '') {
  const actor = new St.Widget({
    layout_manager: new Clutter.FixedLayout(), style_class: cls, reactive: false,
    x: Math.round(x), y: Math.round(y), width: Math.ceil(w), height: Math.ceil(h),
  });
  parent.add_child(actor);
  return actor;
}

class LockStyle {
  constructor(shield) {
    this.shield = shield;
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.prefs = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.screensaver' });
    this.controls = new Map();
    this.signals = [];
    this.faces = [];
    this.settings = new Settings.ExtensionSettings(this, 'lock@pineveil');
    for (const key of ['clock', 'wake'])
      this.settings.bind(key, key, () => this.changed());

    const listen = (source, signal, callback) => {
      const id = source.connect(signal, callback);
      this.signals.push(() => source.disconnect(id));
    };
    listen(this.theme, 'changed::name', () => this.changed());
    listen(this.ui, 'changed::high-contrast', () => this.changed());
    listen(this.ui, 'changed::clock-use-24h', () => this.changed());
    for (const key of ['show-clock', 'show-info-panel', 'show-notifications', 'use-custom-format'])
      listen(this.prefs, 'changed::' + key, () => this.changed());
    listen(Main.layoutManager, 'monitors-changed', () => this.changed());
    listen(shield, 'notify::visible', () => {
      if (shield.visible) this.schedule();
      else this.clear();
    });
    listen(shield, 'actor-added', (_, actor) => {
      if (actor instanceof ClockWidget || actor instanceof AlbumArtWidget) this.schedule();
    });
    listen(shield._dialog, 'notify::visible', () => this.schedule());
    listen(shield._dialogBin, 'notify::allocation', () => this.schedule());
    listen(shield._dialog, 'notify::allocation', () => this.place());
    this.schedule();
  }

  changed() {
    for (const render of this.controls.values()) render();
    this.key = null;
    this.schedule();
  }

  schedule() {
    if (!this.shield.visible || this.pending || this.stopped) return;
    this.pending = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
      this.pending = 0;
      try {
        this.refresh();
      } catch (e) {
        this.clear();
        global.logError(e);
      }
      return GLib.SOURCE_REMOVE;
    });
  }

  // Keep Cinnamon's original clock for custom formats, away messages and accessibility.
  refresh() {
    const s = this.shield;
    const theme = this.theme.get_string('name');
    const clock = s._widgets.find(w => w instanceof ClockWidget);
    if (this.failed || !s.visible || !/^Pineveil-(?:(?:Qingfeng|Fudao)-)?(Dark|Light)$/.test(theme) ||
        this.ui.get_boolean('high-contrast') || this.prefs.get_boolean('use-custom-format') ||
        clock?._messageLabel.visible) {
      this.clear();
      return;
    }
    const monitors = Main.layoutManager.monitors;
    const bin = s._dialogBin;
    const awake = s._dialog.visible;
    const active = awake ? monitors.findIndex(m => m.x === bin.x && m.y <= bin.y && bin.y < m.y + m.height) : -1;
    const media = s._widgets.find(w => w instanceof AlbumArtWidget && w.visible);
    const pos = media?.getCurrentPosition();
    const key = [theme, awake, active, !!clock, bin.height, !!s._oskVisible,
      pos?.monitor, pos?.halign, pos?.valign].join('/');
    if (this.key === key) return;
    this.clear();
    this.key = key;
    this.dark = theme.endsWith('-Dark');
    this.format = this.ui.get_boolean('clock-use-24h') ? '%H:%M' : '%-I:%M %p';
    this.layer = new St.Widget({ reactive: false, layout_manager: new Clutter.FixedLayout(),
      width: global.stage.width, height: global.stage.height });
    s.insert_child_below(this.layer, bin);
    this.promptStyle = STYLES[this.wake] ? this.wake : 'D';
    this.media = !!media;
    if (awake) this.decorate();
    monitors.forEach((m, i) => this.screen(m, active === i, pos?.monitor === i ? pos : null));
    if (clock) {
      this.hidden = { actor: clock.box, opacity: clock.box.opacity };
      this.hidden.signal = clock.box.connect('destroy', () => {
        this.hidden = null;
        this.key = null;
        this.schedule();
      });
      clock.box.opacity = 0;
    }
    this.lastMinute = -1;
    this.timer = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
      const minute = Math.floor(GLib.get_real_time() / 60000000);
      for (const face of this.faces) {
        if (this.lastMinute !== minute || face.id === 'D' || face.id === 'C')
          face.actor.queue_repaint();
      }
      this.lastMinute = minute;
      // Media controllers can appear or move after the clock was created.
      this.schedule();
      return GLib.SOURCE_CONTINUE;
    });
  }

  screen(m, active, album) {
    const w = m.width, h = m.height;
    const surface = visual(this.layer, m.x, m.y, w, h);
    surface.clip_to_allocation = true;
    // Match the exact artwork crop used for the foreground ridge.
    const cover = Math.max(w / 900, h / 506.25);
    const dx = (w - 900 * cover) / 2, dy = (h - 506.25 * cover) / 2;
    visual(surface, dx, dy, 900 * cover, 506.25 * cover, this.dark ? 'pvl-night' : 'pvl-day');
    const id = active ? this.promptStyle : this.clock;
    const shade = active ? { A: .53, B: .32, C: .38, D: .16 } : { A: .39, B: 0, C: .26, D: .15 };
    if (shade[id]) visual(surface, 0, 0, w, h).set_style('background-color:rgba(4,22,32,' + shade[id] + ');');
    if (!this.prefs.get_boolean('show-clock') || (active && (id === 'A' || id === 'D' || this.shield._oskVisible)))
      return;

    let scale = Math.min(w / 900, h / 506.25);
    let x, y, width, height;
    let compact = false;
    if (id === 'B') {
      compact = active || w / h > 2 || w / h < 1.35;
      if (!compact) scale = cover;
      [width, height] = [700, 218];
      x = compact ? w / 2 - 388 * scale : dx;
      y = compact ? 0 : dy;
    } else if (id === 'C') {
      [width, height] = [385, 213];
      if (active && (this.media || w < 1050 * global.ui_scale)) scale *= .72;
      x = w * (active ? .055 : .084);
      y = active ? h * .5 - 70 * scale : h * .8 - height * scale;
    } else if (id === 'D') {
      [width, height] = [338, 316];
      x = Math.max(0, w * .265 - width * scale / 2);
      y = h * .46 - height * scale / 2;
    } else {
      [width, height] = [440, 215];
      x = (w - width * scale) / 2;
      y = h * .43 - height * scale / 2;
    }
    if (!active && album) {
      // Keep the native floating media controls unobstructed.
      if (album.halign === St.Align.START && id !== 'B') x = w - width * scale - x;
      if (album.valign === St.Align.MIDDLE && id === 'A') y = .04 * h;
      if (album.valign === St.Align.START && id === 'B') {
        compact = true;
        y = h * .34;
      }
    }
    const face = new St.DrawingArea({ x: Math.round(x), y: Math.round(y),
      width: Math.ceil(width * scale), height: Math.ceil(height * scale), reactive: false });
    surface.add_child(face);
    const item = { actor: face, id, active };
    this.faces.push(item);
    face.connect('repaint', area => {
      const ctx = area.get_context();
      try {
        const details = id === 'C' && !active ? this.status() : null;
        Faces.paint(ctx, id, scale, this.dark, this.format, details, compact);
      } catch (e) {
        global.logError(e);
        this.failed = true;
        this.schedule();
      } finally {
        ctx.$dispose();
      }
    });
    this.place();
  }

  status() {
    if (!this.prefs.get_boolean('show-info-panel')) return null;
    const info = this.shield._infoPanel;
    const count = this.prefs.get_boolean('show-notifications') ? info?._notificationWidget?._count ?? 0 : null;
    const online = Gio.NetworkMonitor.get_default().network_available;
    const device = info?._powerWidget?._devices?.find(d => d.is_present && d.power_supply);
    const battery = device && Number.isFinite(device.percentage) ? { value: Math.round(device.percentage) } : null;
    return { count, online, battery };
  }

  decorate() {
    const dialog = this.shield._dialog;
    const box = dialog._dialogBox;
    this.original = [dialog.translation_x, dialog.translation_y];
    this.classes = ['pvl-' + this.promptStyle, this.dark ? 'pvl-dark' : 'pvl-light'];
    for (const name of this.classes) box.add_style_class_name(name);
    if (this.promptStyle === 'D') {
      this.banner = new St.Widget({ style_class: 'pvl-banner', reactive: false });
      box.insert_child_at_index(this.banner, 0);
    }
    this.place();
  }

  // Move the original dialog as one unit. Never move it outside its monitor.
  place() {
    if (!this.original) return;
    const s = this.shield;
    const dialog = s._dialog;
    const { width: w, height: h } = s._dialogBin;
    const margin = 22 * global.ui_scale;
    const maxX = Math.max(0, (w - dialog.width) / 2 - margin);
    const maxY = Math.max(0, (h - dialog.height) / 2 - margin);
    const id = this.promptStyle;
    let x = 0, y = 0;
    if (!s._oskVisible) {
      if (id === 'B') y = Math.min(maxY, h * .15);
      if (id === 'C' && !this.media) x = Math.min(maxX, w * .22);
      if (id === 'D') x = -Math.min(maxX, w * .235);
    }
    dialog.set_translation(Math.round(x), Math.round(y), 0);
    const item = this.faces.find(face => face.active);
    if (item) {
      const a = item.actor;
      item.actor.visible = id === 'B'
        ? (h - dialog.height) / 2 + y > a.y + a.height * .84
        : (w - dialog.width) / 2 + x > a.x + a.width * .86;
    }
  }

  clear() {
    this.key = null;
    if (this.timer) GLib.source_remove(this.timer);
    this.timer = 0;
    if (this.hidden) {
      this.hidden.actor.disconnect(this.hidden.signal);
      this.hidden.actor.opacity = this.hidden.opacity;
      this.hidden = null;
    }
    if (this.original) {
      const d = this.shield._dialog;
      d.set_translation(...this.original, 0);
      for (const name of this.classes) d._dialogBox.remove_style_class_name(name);
      this.original = null;
    }
    this.banner?.destroy();
    this.banner = null;
    this.layer?.destroy();
    this.layer = null;
    this.faces = [];
  }

  preferences() {
    const group = new St.BoxLayout({ vertical: true, style_class: 'pvl-settings' });
    const choices = [];
    for (const [key, title] of [['clock', '锁屏'], ['wake', '唤醒']]) {
      const row = new St.BoxLayout({ style_class: 'pvl-row' });
      row.add_child(new St.Label({ text: title, style_class: 'pvc-label', y_align: Clutter.ActorAlign.CENTER }));
      for (const [id, name] of Object.entries(STYLES)) {
        const button = new St.Button({ label: name, style_class: 'pvl-choice',
          can_focus: true, x_expand: true, accessible_role: Atk.Role.RADIO_BUTTON });
        button.connect('clicked', () => { this[key] = id; this.changed(); });
        choices.push({ button, key, id });
        row.add_child(button);
      }
      group.add_child(row);
    }
    const update = () => {
      for (const { button, key, id } of choices) {
        const chosen = this[key] === id;
        button.change_style_pseudo_class('checked', chosen);
        if (chosen) button.add_accessible_state(Atk.StateType.CHECKED);
        else button.remove_accessible_state(Atk.StateType.CHECKED);
      }
    };
    this.controls.set(group, update);
    group.connect('destroy', () => this.controls.delete(group));
    update();
    return group;
  }

  stop() {
    this.stopped = true;
    if (this.pending) GLib.source_remove(this.pending);
    this.signals.forEach(fn => fn());
    this.clear();
    for (const group of this.controls.keys()) group.destroy();
    this.settings.finalize();
  }
}

function init() {}
function enable() {
  const group = global.stage.get_children().find(w => w.name === 'screenShieldGroup');
  const shield = group?.get_children().find(w => w.name === 'screenShield');
  if (!shield?._dialog?._dialogBox || !shield._dialogBin)
    throw new Error('松霭锁屏需要 Cinnamon 6.8 内置锁屏');
  instance = new LockStyle(shield);
  return instance;
}
function disable() {
  instance?.stop();
  instance = null;
}
