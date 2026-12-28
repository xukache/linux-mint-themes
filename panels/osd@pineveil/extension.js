// Cinnamon 6.8 owns the media keys, monitor selection, level animation and fade.
// Only the presentation of volume and screen brightness is replaced.
const { St, Gio, Clutter, Atk } = imports.gi;
const Main = imports.ui.main;
const Settings = imports.ui.settings;
const anchors = { A: 'top', B: 'bottom', C: 'side', D: 'corner' };
let directory;
let instance;

function describe(icon, level) {
  const names = icon?.get_names?.() || [];
  const name = names[0]?.replace(/^xsi-/, '').replace(/-symbolic$/, '');
  const light = name === 'display-brightness';
  if (!light && !/^audio-volume-(low|medium|high|muted|overamplified)$/.test(name)) return null;
  const muted = name === 'audio-volume-muted';
  if (!muted && !(Number.isFinite(level) && level >= 0 && level <= 150)) return null;
  const value = muted ? 0 : Math.round(level);
  const state = light ? '亮度' : muted ? '已静音' : '音量';
  const asset = light
    ? 'display-brightness'
    : 'audio-volume-' + (muted ? 'muted' : value < 33 ? 'low' : value < 66 ? 'medium' : 'high');
  return { value, muted, state, asset };
}
function color(ctx, hex) {
  ctx.setSourceRGB(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
}
function rect(ctx, x, y, w, h, r) {
  r = Math.min(w / 2, h / 2, r);
  const u = Math.PI / 2;
  ctx.newSubPath();
  ctx.arc(x + w - r, y + r, r, -u, 0);
  ctx.arc(x + w - r, y + h - r, r, 0, u);
  ctx.arc(x + r, y + h - r, r, u, 2 * u);
  ctx.arc(x + r, y + r, r, 2 * u, 3 * u);
  ctx.closePath();
}

function makeFace(id, position, dark, monitor, native, info) {
  const { value, muted, state, asset } = info;
  const m = Main.layoutManager.monitors[monitor];
  const work = Main.layoutManager.getWorkAreaForMonitor(monitor);
  const scale = global.ui_scale;
  const [base, ink, edge, tint, accent, rail] = dark
    ? ['#22292e', '#f3f6f7', '#495258', '#345448', '#a3dfbd', '#4c595f']
    : ['#fcfdfd', '#1a252b', '#cbd6d9', '#c1e5d2', '#2c6b50', '#dce5e6'];
  // Only the side anchor is vertical. Keep all text and glyphs upright.
  const vertical = position === 'side';
  const [w, h, r, ix, iy, size] = (
    vertical
      ? {
          A: [64, 246, 16, 21, 210, 22],
          B: [78, 266, 39, 25, 216, 28],
          C: [74, 256, 32, 24, 213, 26],
          D: [94, 302, 20, 35, 226, 24],
        }
      : {
          A: [284, 46, 14, 15, 12, 22],
          B: [266, 62, 31, 22, 17, 28],
          C: [294, 70, 32, 20, 22, 26],
          D: [298, 94, 20, 27, 24, 24],
        }
  )[id];

  const top = work.y + 24 * scale;
  const right = work.x + work.width - (w + 24) * scale;
  const mid = work.x + (work.width - w * scale) / 2;
  const [x, y] = {
    top: [mid, top],
    bottom: [mid, work.y + work.height - (h + 60) * scale],
    corner: [right, top],
    side: [right, m.y + (m.height - h * scale) / 2],
  }[position];
  const a = new St.Widget({
    width: w * scale,
    height: h * scale,
    reactive: false,
    layout_manager: new Clutter.FixedLayout(),
    style: 'background-color:' + base + ';border-radius:' + r + 'px;box-shadow:0 6px 18px rgba(0,0,0,0.24);',
  });
  Main.uiGroup.add_child(a);
  try {
    a.set_position(Math.round(x), Math.round(y));
    const draw = new St.DrawingArea({ width: w * scale, height: h * scale });
    a.add_child(draw);
    draw.connect('repaint', (area) => {
      const ctx = area.get_context();
      try {
        ctx.scale(scale, scale);
        const f = muted ? 0 : native._level.value;
        function box(x, y, w, h, r, paint) {
          if (w <= 0 || h <= 0) return;
          rect(ctx, x, y, w, h, r);
          color(ctx, paint);
          ctx.fill();
        }
        function bar(x, y, width, height, paint = accent, r = Math.min(width, height) / 2) {
          if (r) box(x, y, width, height, r, rail);
          if (vertical) box(x, y + height * (1 - f), width, height * f, r, paint);
          else box(x, y, width * f, height, r, paint);
        }
        if (id === 'A') vertical ? bar(29, 47, 6, 147) : bar(51, 20, 154, 6);
        if (id === 'B') {
          ctx.save();
          rect(ctx, 4, 4, w - 8, h - 8, r - 4);
          ctx.clip();
          bar(4, 4, w - 8, h - 8, tint, 0);
          ctx.restore();
        }
        if (id === 'C') vertical ? bar(25, 53, 24, 147) : bar(62, 23, 150, 24);
        if (id === 'D') {
          box(ix - 9, iy - 9, 42, 42, 21, tint);
          vertical ? bar(43, 56, 8, 144) : bar(21, 69, 256, 8);
        }
        rect(ctx, 0.5, 0.5, w - 1, h - 1, r);
        color(ctx, edge);
        ctx.setLineWidth(1);
        ctx.stroke();
      } finally {
        ctx.$dispose();
      }
    });
    const glyph = new St.Icon({
      icon_size: size,
      icon_type: St.IconType.SYMBOLIC,
      gicon: new Gio.FileIcon({ file: directory.get_child(asset + '-symbolic.svg') }),
      style: 'color:' + (id === 'D' ? accent : ink) + ';icon-size:' + size + 'px;',
    });
    a.add_child(glyph);
    glyph.set_position(ix * scale, iy * scale);
    function text(t, x, y, sz, align = 0) {
      const item = new St.Label({
        text: t,
        style: 'color:' + ink + ';font-size:' + sz + 'px;font-weight:bold;',
      });
      a.add_child(item);
      item.set_position(
        Math.round(x * scale - align * item.get_preferred_width(-1)[1]),
        Math.round(y * scale - item.get_preferred_height(-1)[1] / 2),
      );
    }
    const number = value + '%';
    if (vertical) {
      const y = { A: 25, B: 37, C: 29, D: 29 }[id];
      const size = { A: 17, B: 20, C: 18, D: 22 }[id];
      text(id === 'B' && muted ? '静音' : number, w / 2, y, size, 0.5);
      if (id === 'D') text(state, w / 2, 278, 18, 0.5);
    } else {
      if (id === 'A') text(number, w - 14, 23, 18, 1);
      if (id === 'B') text(muted ? '静音' : number, w - 23, 31, 23, 1);
      if (id === 'C') text(number, w - 19, 35, 18, 1);
      if (id === 'D') {
        text(state, 73, 36, 20);
        text(number, w - 21, 36, 22, 1);
      }
    }

    return { actor: a, draw };
  } catch (error) {
    a.destroy();
    throw error;
  }
}

class PineveilOSD {
  constructor() {
    this.settings = new Settings.ExtensionSettings(this, 'osd@pineveil');
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.views = new Map();
    this.controls = new Map();
    this.signals = [];
    this.settings.bind('appearance', 'appearance', () => this.changed());
    this.settings.bind('position', 'position', () => this.changed());
  }
  start() {
    for (const [obj, event] of [
      [this.theme, 'changed::name'],
      [this.ui, 'changed::high-contrast'],
    ]) {
      const id = obj.connect(event, () => this.changed());
      this.signals.push(() => obj.disconnect(id));
    }
    const manager = Main.osdWindowManager;
    const show = manager._showOsdWindow;
    const wrapped = (index, icon, label, level, timeout) => {
      const result = show.call(manager, index, icon, label, level, timeout);
      const native = manager._osdWindows[index];
      if (this.stopped || !native) return result;
      try {
        this.remove(native);
        const info = describe(icon, level);
        if (info && native.visible && this.active()) this.attach(index, native, info);
      } catch (error) {
        this.remove(native);
        global.logError(error);
      }
      return result;
    };
    manager._showOsdWindow = wrapped;
    this.signals.push(() => {
      if (manager._showOsdWindow === wrapped) manager._showOsdWindow = show;
    });
  }
  active() {
    return (
      /^Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)$/.test(this.theme.get_string('name')) &&
      !this.ui.get_boolean('high-contrast')
    );
  }
  attach(index, native, info) {
    const id = Object.hasOwnProperty.call(anchors, this.appearance) ? this.appearance : 'B';
    const pos = Object.values(anchors).includes(this.position) ? this.position : anchors[id];
    const dark = this.theme.get_string('name').endsWith('-Dark');
    const { actor, draw } = makeFace(id, pos, dark, index, native, info);
    const view = { index, info, actor, original: native._hbox.opacity, signals: [] };
    this.views.set(native, view);
    const listen = (obj, name, fn) => view.signals.push([obj, obj.connect(name, fn)]);
    listen(native, 'notify::visible', () => {
      if (!native.visible) this.remove(native);
    });
    listen(native, 'destroy', () => this.remove(native, true));
    listen(native, 'notify::opacity', () => {
      actor.opacity = native.opacity;
    });
    listen(native._level, 'notify::value', () => draw.queue_repaint());
    actor.opacity = native.opacity;
    native._hbox.opacity = 0;
  }
  remove(native, destroying = false) {
    const view = this.views.get(native);
    if (!view) return;
    this.views.delete(native);
    if (!destroying) native._hbox.opacity = view.original;
    for (const [obj, id] of view.signals) {
      if (!obj.is_finalized()) obj.disconnect(id);
    }
    view.actor.destroy();
  }
  changed() {
    for (const [native, { index, info }] of Array.from(this.views)) {
      this.remove(native);
      if (this.active() && native.visible) this.attach(index, native, info);
    }
    for (const update of this.controls.values()) update();
  }
  preview() {
    if (!this.stopped)
      Main.osdWindowManager.show(
        Main.layoutManager.primaryIndex,
        new Gio.ThemedIcon({ name: 'xsi-audio-volume-medium-symbolic' }),
        null,
        65,
      );
  }
  preferences() {
    if (!this.active()) return null;
    const group = new St.BoxLayout({ vertical: true, style_class: 'pvo-settings' });
    const buttons = [];
    function button(title, cls, fn) {
      const b = new St.Button({
        label: title,
        style_class: 'pvo-button ' + cls,
        can_focus: true,
        track_hover: true,
        accessible_name: title,
        x_expand: true,
        x_fill: true,
      });
      b.connect('clicked', fn);
      return b;
    }
    const head = new St.BoxLayout({ style_class: 'pvo-header' });
    head.add_child(
      new St.Label({
        text: '按键提示',
        style_class: 'pvc-label',
        x_expand: true,
        y_align: Clutter.ActorAlign.CENTER,
      }),
    );
    const sample = button('试显', 'pvo-sample', () => this.preview());
    sample.x_expand = false;
    head.add_child(sample);
    group.add_child(head);
    const choices = (key, items) => {
      const line = new St.BoxLayout({ style_class: 'pvo-row' });
      for (const [id, title] of items) {
        const b = button(title, '', () => {
          if (this.stopped) return;
          this[key] = id;
          this.changed();
          this.preview();
        });
        b.accessible_role = Atk.Role.RADIO_BUTTON;
        buttons.push({ b, key, id });
        line.add_child(b);
      }
      group.add_child(line);
    };
    choices('appearance', [
      ['A', '细线条'],
      ['B', '浮动胶囊'],
      ['C', '圆角标尺'],
      ['D', '松霭卡片'],
    ]);
    choices('position', [
      ['top', '顶部'],
      ['bottom', '底部'],
      ['corner', '右上'],
      ['side', '右侧'],
      ['auto', '随样式'],
    ]);
    const update = () => {
      for (const { b, key, id } of buttons) {
        const chosen = this[key] === id;
        b.change_style_pseudo_class('checked', chosen);
        if (chosen) b.add_accessible_state(Atk.StateType.CHECKED);
        else b.remove_accessible_state(Atk.StateType.CHECKED);
      }
    };
    this.controls.set(group, update);
    group.connect('destroy', () => this.controls.delete(group));
    update();
    return group;
  }
  stop() {
    this.stopped = true;
    for (const disconnect of this.signals) disconnect();
    for (const native of this.views.keys()) this.remove(native);
    for (const group of this.controls.keys()) group.destroy();
    this.settings.finalize();
  }
}
function init(meta) {
  directory = Gio.File.new_for_path(meta.path);
}
function enable() {
  instance = new PineveilOSD();
  instance.start();
  return instance;
}
function disable() {
  instance?.stop();
  instance = null;
}
