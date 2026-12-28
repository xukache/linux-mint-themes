// Cinnamon 6.8. Never replace devices, mixer streams, applets or their menus.
const { St, Clutter, GLib, Gio, Atk, NM, Pango } = imports.gi;
const Applet = imports.ui.applet,
  Popup = imports.ui.popupMenu,
  Main = imports.ui.main;
const Manager = imports.ui.appletManager,
  Settings = imports.ui.settings,
  Slider = imports.ui.slider.Slider;
const center = Clutter.ActorAlign.CENTER;
const layouts = [
  ['A', '分立', 'view-more'],
  ['B', '轻简', 'view-list'],
  ['C', '方格', 'view-grid'],
];
const names = ['network', 'sound', 'power'];
const titles = ['网络', '声音', '电源'];
function row(css, ...items) {
  const r = new St.BoxLayout({ style_class: css });
  for (const i of items) r.add_child(i);
  return r;
}
function col(css, ...items) {
  const c = row(css, ...items);
  c.vertical = true;
  return c;
}
function gap() {
  return new St.Widget({ x_expand: true });
}
function label(text, css = 'pvcc-label') {
  return new St.Label({ text, style_class: css, y_align: center });
}
let directory;
function fileIcon(name) {
  return new Gio.FileIcon({ file: directory.get_child(name + '-symbolic.svg') });
}
function panelGlyph(source) {
  const id = source.gicon?.get_names?.()[0] || source.icon_name || '';
  const name = id.replace(/^xsi-/, '').replace(/-symbolic$/, '');
  if (/^audio-volume-(muted|low|medium|high)$/.test(name)) return name;
  if (['network-wired', 'network-offline', 'display-brightness'].includes(name)) return name;
  if (name === 'network-wired-no-route') return 'network-offline';
  if (/^network-wireless-signal-(weak|ok|good|excellent)$/.test(name)) return name;
  const battery = name.match(/^battery-level-(\d+)(-charged|-charging)?$/);
  if (battery) {
    if (battery[2] === '-charging') return 'battery-charging';
    return 'battery-' + Math.min(100, Math.round(Number(battery[1]) / 10) * 10);
  }
  // Keep Cinnamon's own warnings, VPN, media art and unknown device states.
  return null;
}
function icon(name, size = 19) {
  const glyph = new St.Icon({
    icon_name: name + '-symbolic',
    icon_type: St.IconType.SYMBOLIC,
    icon_size: size,
    style: 'icon-size:' + size + 'px;',
    y_align: center,
    x_align: center,
  });
  if (
    ['battery-good', 'network-wired', 'network-wireless-signal-excellent', 'display-brightness',
     'audio-volume-high', 'audio-volume-muted', 'go-next'].includes(name)
  )
    glyph.set_gicon(fileIcon(name));
  return glyph;
}
function button(name, css, child, fn, expand = false) {
  const b = new St.Button({
    child,
    style_class: 'pvcc-button ' + css,
    accessible_name: name,
    can_focus: true,
    track_hover: true,
    reactive: true,
    x_expand: expand,
    x_fill: true,
  });
  b.connect('clicked', fn);
  return b;
}
function networkStatus(item, wifi) {
  const device = item._device;
  if (!item.state) return item._statusLabel.text || '已关闭';
  if (!device?.connected) return item._statusLabel.text || '已开启';
  if (wifi) {
    const ssid = device.device.get_active_access_point()?.get_ssid();
    if (ssid) return NM.utils_ssid_to_utf8(ssid.get_data()) || '已连接';
  }
  return '已连接';
}

class Controls {
  constructor() {
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.settings = new Settings.ExtensionSettings(this, 'control@pineveil');
    this.events = [];
    this.cleanup = [];
    this.choices = [];
    this.settings.bind('layout', 'layout', () => this.applyLayout());
  }
  listen(obj, signal, fn, group = this.cleanup) {
    const id = obj.connect(signal, fn);
    group.push(() => obj.disconnect(id));
  }
  clear(list) {
    for (const undo of list.splice(0).reverse())
      try {
        undo();
      } catch (e) {
        global.logError(e);
      }
  }
  start() {
    for (const [o, s] of [
      [this.theme, 'changed::name'],
      [this.ui, 'changed::high-contrast'],
      [Main.themeManager, 'theme-set'],
      [global.settings, 'changed::enabled-applets'],
    ])
      this.listen(o, s, () => this.schedule(), this.events);
    this.attach();
  }
  schedule(attempt = 0) {
    if (this.pending) GLib.source_remove(this.pending);
    this.pending = GLib.timeout_add(GLib.PRIORITY_DEFAULT, attempt ? 600 : 250, () => {
      this.pending = 0;
      this.attach(attempt);
      return GLib.SOURCE_REMOVE;
    });
  }
  attach(attempt = 0) {
    this.detach();
    const name = this.theme.get_string('name');
    if (!/^Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)$/.test(name) || this.ui.get_boolean('high-contrast'))
      return;
    this.mode = name.endsWith('-Dark') ? 'dark' : 'light';
    const apps = names.map((k) => Manager.getRunningInstancesForUuid(k + '@cinnamon.org')[0]);
    if (!apps.every((a) => a?.menu && a.actor?.get_parent() && a._applet_context_menu)) {
      if (attempt < 20) this.schedule(attempt + 1);
      return;
    }
    this.apps = apps;
    try {
      const host = apps[1];
      const popup = (this.popup = new Applet.AppletPopupMenu(host, St.Side.TOP));
      host.menuManager.addMenu(popup);
      this.cleanup.push(() => {
        host.menuManager.removeMenu(popup);
        popup.destroy();
      });
      popup.setCustomStyleClass('pvcc-' + this.mode);
      const section = new Popup.PopupMenuSection();
      popup.addMenuItem(section);
      this.body = col('');
      section.addActor(this.body, { expand: true, span: -1, align: St.Align.START });
      this.listen(popup, 'open-state-changed', (_, open) => {
        this.stopRefresh();
        if (open)
          this.timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 350, () => {
            try {
              for (const sync of this.updates) sync();
            } catch (e) {
              global.logError(e);
              this.timer = 0;
              return GLib.SOURCE_REMOVE;
            }
            return GLib.SOURCE_CONTINUE;
          });
        else this.reset();
        this.highlight();
      });
      apps.forEach((a, i) => this.bind(a, i));
      this.applyLayout();
    } catch (e) {
      global.logError(e);
      this.detach();
    }
  }
  bindIcon(a) {
    const bin = a._applet_icon_box;
    if (!bin || bin.get_parent() !== a.actor) return;
    // UPower may create the icon only after the first asynchronous device reply.
    if (!bin.get_child()) {
      let id = bin.connect('actor-added', () => {
        bin.disconnect(id);
        id = 0;
        this.bindIcon(a);
      });
      this.cleanup.push(() => {
        if (id && !bin.is_finalized()) bin.disconnect(id);
      });
      return;
    }
    const source = bin.get_child();
    if (!(source instanceof St.Icon)) return;
    // Leave the native icon intact so the applet can keep updating it.
    const face = new St.Icon({ icon_type: St.IconType.SYMBOLIC, y_align: center });
    a.actor.insert_child_above(face, bin);
    let previous;
    const sync = () => {
      const name = panelGlyph(source);
      face.icon_size = Math.min(24, source.icon_size);
      if (name && previous !== name) face.set_gicon(fileIcon(name));
      previous = name;
      face.visible = !!name;
      bin.visible = !name;
    };
    this.cleanup.push(() => {
      if (!face.is_finalized()) face.destroy();
      if (!bin.is_finalized()) bin.show();
    });
    for (const prop of ['icon-name', 'gicon', 'icon-size'])
      this.listen(source, 'notify::' + prop, sync);
    sync();
  }
  bind(a, index) {
    this.bindIcon(a);
    const ctx = a._applet_context_menu;
    const tab = 'pvcc-tab-' + this.mode;
    a.actor.add_style_class_name(tab);
    this.cleanup.push(() => {
      for (const c of [tab, 'pvcc-lit', 'pvcc-left', 'pvcc-mid', 'pvcc-right'])
        a.actor.remove_style_class_name(c);
    });
    this.listen(a.actor, 'destroy', () => this.schedule());
    this.listen(a.actor, 'notify::visible', () => this.applyLayout());
    this.listen(a.actor, 'notify::hover', () => this.highlight());
    for (const menu of [ctx, a.menu]) {
      const old = menu.customStyleClass;
      const style = ((old || '') + ' pvcc-' + this.mode).trim();
      menu.setCustomStyleClass(style);
      this.cleanup.push(() => {
        if (menu.customStyleClass === style) menu.setCustomStyleClass(old || '');
      });
      this.listen(menu, 'open-state-changed', () => this.highlight());
    }
    const section = new Popup.PopupMenuSection();
    ctx.addMenuItem(section, 0);
    this.cleanup.push(() => section.destroy());
    for (const [id, name, glyph] of layouts) {
      const item = new Popup.PopupBaseMenuItem({ style_class: 'pvcc-choice' });
      const check = icon('object-select');
      const title = id + '  ' + name;
      item.addActor(row('pvcc-choice-line', icon(glyph), label(title), gap(), check), {
        expand: true,
        span: -1,
        align: St.Align.START,
      });
      item.actor.accessible_name = title;
      item.actor.accessible_role = Atk.Role.RADIO_MENU_ITEM;
      section.addMenuItem(item);
      item.connect('activate', () => {
        this.layout = id;
        this.applyLayout();
      });
      this.choices.push({ id, actor: item.actor, check });
    }
    section.addMenuItem(new Popup.PopupSeparatorMenuItem());
    const back = new Popup.PopupMenuItem('‹   控制中心');
    a.menu.addMenuItem(back, 0);
    back.actor.hide();
    this.cleanup.push(() => back.destroy());
    this.listen(a.menu, 'open-state-changed', (_, open) => {
      if (!open) back.actor.hide();
    });
    back.connect('activate', () => {
      a.menu.close(false);
      this.open();
    });
    this.back[index] = back;
    const original = a.on_applet_clicked;
    const click = (event) => {
      if (
        this.layout === 'A' ||
        global.get_pointer()[2] & Clutter.ModifierType.SHIFT_MASK ||
        a.menu.isOpen
      )
        return original.call(a, event);
      if (this.popup.isOpen) this.popup.close(false);
      else this.open(a);
    };
    a.on_applet_clicked = click;
    this.cleanup.push(() => {
      if (a.on_applet_clicked === click) a.on_applet_clicked = original;
    });
  }
  applyLayout() {
    if (!this.apps) return;
    this.popup.close(false);
    for (const { id, actor, check } of this.choices) {
      const selected = id === this.layout;
      check.opacity = selected ? 255 : 0;
      actor.change_style_pseudo_class('checked', selected);
      if (selected) actor.add_accessible_state(Atk.StateType.CHECKED);
      else actor.remove_accessible_state(Atk.StateType.CHECKED);
    }
    const children = this.apps[0].actor.get_parent().get_children();
    const first = children.indexOf(this.apps[0].actor);
    this.group =
      this.layout !== 'A' &&
      this.apps.every((a, i) => children[first + i] === a.actor && a.actor.visible);
    this.apps.forEach((a, i) => {
      const cls = ['pvcc-left', 'pvcc-mid', 'pvcc-right'][i];
      if (this.group) a.actor.add_style_class_name(cls);
      else a.actor.remove_style_class_name(cls);
    });
    this.highlight();
  }
  highlight() {
    const lit =
      this.popup.isOpen ||
      this.apps.some((a) => a.actor.hover || a.menu.isOpen || a._applet_context_menu.isOpen);
    for (const a of this.apps) {
      if (this.group && lit) a.actor.add_style_class_name('pvcc-lit');
      else a.actor.remove_style_class_name('pvcc-lit');
    }
  }
  detail(index) {
    this.popup.close(false);
    this.back[index].actor.show();
    this.apps[index].menu.open(false);
  }
  network(kind, grid) {
    const wifi = kind === 'wireless';
    const section = this.apps[0]._devices[kind],
      item = section.item;
    const title = item.label.text;
    const glyph = icon(wifi ? 'network-wireless-signal-excellent' : 'network-wired');
    glyph.add_style_class_name('pvcc-disc');
    const toggle = button(title, 'pvcc-toggle', glyph, () => {
      if (item.sensitive && item._switch.actor.visible && (!wifi || item._hardwareEnabled))
        item.activate(Clutter.get_current_event());
      else this.detail(0);
    });
    const status = label('', 'pvcc-detail');
    status.clutter_text.ellipsize = Pango.EllipsizeMode.END;
    status.set_style('max-width:' + (grid ? '104' : '170') + 'px;');
    const copy = grid ? col('', label(title), status) : row('pvcc-line', label(title), gap(), status);
    copy.y_align = center;
    copy.x_expand = true;
    const entry = button(
      title,
      'pvcc-link',
      row('pvcc-line', copy, icon('go-next', 15)),
      () => this.detail(0),
      true,
    );
    const tile = row(grid ? 'pvcc-tile' : 'pvcc-network', toggle, entry);
    this.updates.push(() => {
      tile.visible = section.section.actor.visible && item.actor.visible;
      if (!tile.visible) return;
      const on = item.state;
      if (on) glyph.add_style_class_name('enabled');
      else glyph.remove_style_class_name('enabled');
      status.text = networkStatus(item, wifi);
      toggle.accessible_name = title + ' ' + status.text;
    });
    return tile;
  }
  level(audio) {
    const app = this.apps[audio ? 1 : 2];
    const source = audio ? app._outputVolumeSection : app.brightness;
    const title = audio ? '音量' : '亮度';
    const value = label('', 'pvcc-detail pvcc-value');
    const mark = icon(audio ? 'audio-volume-high' : 'display-brightness', 20);
    const left = audio
      ? button('输出静音', 'pvcc-mark', mark, () => app._toggle_out_mute())
      : new St.Bin({ child: mark, style_class: 'pvcc-mark' });
    const slider = new Slider(0, false);
    slider.actor.accessible_name = title;
    slider.actor.x_expand = true;
    slider.actor.y_align = center;
    slider.actor.can_focus = true;
    const level = row('pvcc-level', left, slider.actor, value);
    const display = (v) => {
      value.text = Math.round(100 * v * (audio ? app._volumeMax / app._volumeNorm : 1)) + '%';
    };
    slider.connect('drag-begin', () => source.emit('drag-begin'));
    slider.connect('drag-end', () => source.emit('drag-end'));
    slider.connect('value-changed', (_, v) => {
      if (!source.actor.visible) return;
      source.setValue(v);
      source.emit('value-changed', v);
      display(source._value);
    });
    this.updates.push(() => {
      level.visible = source.actor.visible;
      if (!level.visible || slider._dragging) return;
      if (audio) {
        const next = fileIcon(source._value > 0 ? 'audio-volume-high' : 'audio-volume-muted');
        if (!mark.gicon?.equal(next)) mark.set_gicon(next);
      }
      slider.setValue(source._value);
      display(source._value);
    });
    return level;
  }
  jump(i) {
    return button(
      titles[i],
      'pvcc-jump',
      row(
        'pvcc-line',
        icon(i === 0 ? 'network-wired' : i === 1 ? 'audio-volume-high' : 'battery-good'),
        label(titles[i]),
        gap(),
        icon('go-next', 15),
      ),
      () => this.detail(i),
      true,
    );
  }
  render() {
    this.reset();
    const [network, sound, power] = this.apps;
    const grid = this.layout === 'C';
    const battery = label('', 'pvcc-detail');
    const pill = button('电源', 'pvcc-pill', row('pvcc-line', icon('battery-good', 18), battery), () =>
      this.detail(2),
    );
    this.updates.push(() => {
      const d = power._primaryDevice;
      pill.visible = d?.[3] === 2 && Number.isFinite(d[5]) && d[5] >= 0;
      if (pill.visible) battery.text = Math.round(d[5]) + '%';
    });
    const head = row('pvcc-head', label('控制中心', 'pvcc-title'), gap(), pill);
    const box = col(grid ? 'pvcc-home pvcc-grid' : 'pvcc-home', head);
    const links = grid ? row('pvcc-line') : col('');
    for (const key of ['wired', 'wireless']) {
      if (network._devices?.[key]?.item) links.add_child(this.network(key, grid));
    }
    const other = this.jump(0);
    this.updates.push(() => {
      links.visible = links.get_children().some((a) => a.visible);
      other.visible = !links.visible;
    });
    box.add_child(links);
    box.add_child(other);
    if (grid) box.add_child(row('pvcc-line', this.jump(1), this.jump(2)));
    else {
      box.add_child(this.jump(1));
      box.add_child(this.jump(2));
    }
    const levels = col('pvcc-levels');
    if (power.brightness) levels.add_child(this.level(false));
    if (sound._outputVolumeSection) levels.add_child(this.level(true));
    this.updates.push(() => {
      levels.visible = levels.get_children().some((a) => a.visible);
    });
    box.add_child(levels);
    this.body.add_child(box);
    for (const sync of this.updates) sync();
  }
  open(source = this.apps[1]) {
    try {
      // Cinnamon checks sourceActor again on mouse release. A shared popup
      // anchored to sound would immediately dismiss network and power clicks.
      this.popup.sourceActor = source.actor;
      this.render();
      this.popup.open(false);
    } catch (e) {
      global.logError(e);
      this.apps[1].menu.open(false);
    }
  }
  reset() {
    this.updates = [];
    this.body.destroy_all_children();
  }
  stopRefresh() {
    if (this.timer) GLib.source_remove(this.timer);
    this.timer = 0;
  }
  detach() {
    this.stopRefresh();
    this.clear(this.cleanup);
    this.apps = null;
    this.choices = [];
    this.back = [];
    this.updates = [];
  }
  stop() {
    this.clear(this.events);
    if (this.pending) GLib.source_remove(this.pending);
    this.detach();
    this.settings.finalize();
  }
}
let instance;
function init(meta) {
  directory = Gio.File.new_for_path(meta.path);
}
function enable() {
  instance = new Controls();
  instance.start();
  return instance;
}
function disable() {
  instance?.stop();
  instance = null;
}
