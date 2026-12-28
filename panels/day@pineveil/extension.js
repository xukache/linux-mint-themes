// Cinnamon 6.8. Keep the stock applets as the sole owners of events and notifications.
const { Gio, St, Clutter, GLib, Pango, Atk } = imports.gi;
const Applet = imports.ui.applet,
  Popup = imports.ui.popupMenu,
  Main = imports.ui.main,
  Tips = imports.ui.tooltips;
const Manager = imports.ui.appletManager,
  Tray = imports.ui.messageTray,
  Settings = imports.ui.settings;
const center = Clutter.ActorAlign.CENTER;
const week = ['日', '一', '二', '三', '四', '五', '六'];
const day = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (d, b) => d.toDateString() === b.toDateString();
const clock = (d) => [d.getHours(), d.getMinutes()].map((v) => ('0' + v).slice(-2)).join(':');
const dateLabel = (d) => d.getMonth() + 1 + '月' + d.getDate() + '日';
function row(css, ...items) {
  const a = new St.BoxLayout({ style_class: css });
  for (const i of items) a.add_child(i);
  return a;
}
function col(css, ...items) {
  const a = row(css, ...items);
  a.vertical = true;
  return a;
}
function space() {
  return new St.Widget({ x_expand: true });
}
function text(title, css = 'pc-text') {
  return new St.Label({ text: title, style_class: css, y_align: center });
}
let folder;
function icon(name, size = 20) {
  const a = new St.Icon({
    icon_name: name + '-symbolic',
    style: 'icon-size:' + size + 'px;',
    icon_type: St.IconType.SYMBOLIC,
    icon_size: size,
    y_align: center,
    x_align: center,
  });
  if (['bell', 'date', 'download', 'folder', 'moon', 'lake'].includes(name))
    a.set_gicon(
      new Gio.FileIcon({ file: Gio.File.new_for_path(folder + '/' + name + '-symbolic.svg') }),
    );
  return a;
}
function btn(name, css, child, callback, tip = false) {
  const b = new St.Button({
    child,
    style_class: css,
    accessible_name: name,
    can_focus: true,
    reactive: true,
    track_hover: true,
  });
  b.connect('clicked', callback);
  if (tip) new Tips.Tooltip(b, name);
  return b;
}
function tool(name, glyph, fn) {
  return btn(name, 'pc-btn pc-tool', icon(glyph, 17), fn, true);
}
function link(name, fn) {
  return btn(name, 'pc-btn pc-link', text(name, 'pc-link-label'), fn);
}

function clipped(value, css, width, full = value) {
  const t = text(String(value).replace(/\s+/g, ' ').trim(), css);
  t.clutter_text.ellipsize = Pango.EllipsizeMode.END;
  t.style = 'max-width:' + width + 'px;';
  if (full) {
    t.reactive = true;
    new Tips.Tooltip(t, String(full).slice(0, 600));
  }
  return t;
}

function scroll(child, css) {
  const view = new St.ScrollView({ style_class: css, x_fill: true });
  view.set_policy(St.PolicyType.NEVER, St.PolicyType.AUTOMATIC);
  view.set_clip_to_allocation(true);
  view.add_actor(child);
  return view;
}

function message(n) {
  const source = n.source?.app?.get_name() || n.source?.title || '通知';
  const body = n._bodyUrlHighlighter?.actor?.clutter_text?.text || '';
  const title = n._titleLabel?.clutter_text?.text || body || source;
  const type = /下载|download/i.test(title + ' ' + source)
    ? 'download'
    : /日历|calendar/i.test(source)
      ? 'date'
      : 'bell';
  return { title, body, source, type };
}

function dismiss(n) {
  if (!n._destroyed) n.destroy(Tray.NotificationDestroyedReason.DISMISSED);
}

// Keep Cinnamon's original actions and restore the original rows on disable.
class DayContext {
  constructor(view) {
    this.view = view;
    const applet = view.applet;
    const popup = (this.popup = applet._applet_context_menu);
    this.originalClass = popup.customStyleClass;
    this.hidden = new Set();
    this.section = new Popup.PopupMenuSection();
    popup.addMenuItem(this.section, 0);
    this.choices = [];
    for (const [id, title, glyph] of [
      ['A', '素月', 'moon'],
      ['D', '山湖', 'lake'],
    ]) {
      const check = this.mark('object-select', 19);
      const item = this.action(
        title,
        glyph,
        () => {
          if (view.variant !== id) view.owner.flip();
        },
        check,
      );
      item.accessible_role = Atk.Role.RADIO_MENU_ITEM;
      this.choices.push({ id, item, check });
    }
    this.divider();
    this.action('配置', 'preferences-system', () => applet.configureApplet());
    this.action('关于', 'dialog-information', () => applet.openAbout());
    this.divider();
    this.action('从面板移除', 'user-trash', (event) =>
      applet.confirmRemoveApplet(event),
    ).add_style_class_name('pvd-remove');
    this.openId = popup.connect('open-state-changed', (_popup, open) => {
      if (open) this.prepare();
    });
    this.prepare();
  }
  mark(name, size = 20) {
    const symbol = icon(name, size);
    symbol.add_style_class_name('pvd-icon');
    return symbol;
  }
  action(title, glyph, fn, check) {
    const item = new Popup.PopupBaseMenuItem({ style_class: 'pvd-action' });
    const line = row('pvd-line', this.mark(glyph), text(title, 'pvd-label'), space());
    if (check) line.add_child(check);
    item.addActor(line, { expand: true, span: -1, align: St.Align.START });
    item.actor.accessible_name = title;
    this.section.addMenuItem(item);
    item.connect('activate', (_item, event) => fn(event));
    return item.actor;
  }
  divider() {
    const item = new Popup.PopupBaseMenuItem({ reactive: false, style_class: 'pvd-divider' });
    item.addActor(new St.Widget({ style_class: 'pvd-rule' }), { expand: true, span: -1 });
    this.section.addMenuItem(item);
  }
  prepare() {
    const a = this.view.applet;
    for (const item of [
      a.context_menu_item_configure,
      a.context_menu_item_about,
      a.context_menu_item_remove,
      a.context_menu_separator,
    ]) {
      if (item?.actor.visible) {
        this.hidden.add(item);
        item.actor.hide();
      }
    }
    this.popup.setCustomStyleClass(
      'pvd-pop pvd-context' + (this.view.owner.mode === 'dark' ? ' pvd-night' : ''),
    );
    this.sync();
  }
  sync() {
    for (const { id, item, check } of this.choices) {
      const active = this.view.variant === id;
      check.opacity = active ? 255 : 0;
      item.change_style_pseudo_class('checked', active);
      if (active) item.add_accessible_state(Atk.StateType.CHECKED);
      else item.remove_accessible_state(Atk.StateType.CHECKED);
    }
  }
  destroy() {
    this.popup.disconnect(this.openId);
    this.section.destroy();
    for (const item of this.hidden) item.actor.show();
    this.popup.setCustomStyleClass(this.originalClass || '');
  }
}

class DayView {
  constructor(owner, slot) {
    this.owner = owner;
    this.slot = slot;
    this.selected = new Date();
  }
  get variant() {
    return this.owner.layout;
  }
  get muted() {
    return this.owner.muted;
  }
  get eventsManager() {
    return this.owner.calendar?.events_manager;
  }
  events(d) {
    const backend = this.eventsManager;
    if (!backend?.is_active()) return [];
    const key = GLib.DateTime.new_local(
      d.getFullYear(),
      d.getMonth() + 1,
      d.getDate(),
      0,
      0,
      0,
    )?.to_unix();
    const items = backend.events_by_date?.[key]?.get_event_list() || [];
    return items.map((event) => [
      event.all_day ? '全天' : event.start_date.to_unix() < key ? '跨日' : event.start.format('%H:%M'),
      event.summary || '日程',
    ]);
  }
  pick(d) {
    this.selected = d;
    this.owner.calendar._calendar.setDate(d, true);
    this.render();
  }
  shift(n) {
    this.pick(new Date(this.selected.getFullYear(), this.selected.getMonth() + n, 1));
  }
  calendar(joined) {
    const today = new Date();
    const d = this.selected,
      y = d.getFullYear(),
      m = d.getMonth(),
      first = new Date(y, m, 1),
      offset = (first.getDay() + 6) % 7;
    const head = row(
      'pc-head',
      text(y + '年 ' + (m + 1) + '月', 'pc-title'),
      space(),
      link('今天', () => this.pick(today)),
      tool('上个月', 'go-previous', () => this.shift(-1)),
      tool('下个月', 'go-next', () => this.shift(1)),
    );
    const box = col('pc-cal', head);
    let days = row('pc-days');
    for (let n = 1; n <= 7; n++) {
      const t = text(week[n % 7], 'pc-week');
      t.x_align = center;
      days.add_child(new St.Bin({ child: t, style_class: 'pc-week-cell' }));
    }
    box.add_child(days);
    const length = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    for (let i = 0; i < length; i++) {
      let q = day(first, i - offset);
      if (i % 7 === 0) {
        days = row('pc-days');
        box.add_child(days);
      }
      const isToday = same(q, today),
        sel = same(q, d),
        events = this.events(q);
      let css =
        'pc-day' +
        (isToday ? ' pc-now' : '') +
        (sel ? ' pc-picked' : '') +
        (q.getMonth() !== m ? ' pc-faint' : '');
      const core = col('pc-day-core', text(String(q.getDate()), 'pc-number'));
      core.get_first_child().x_align = center;
      const pin = new St.Widget({
        style_class: 'pc-pin',
        x_align: center,
        opacity: events.length ? 255 : 0,
      });
      core.add_child(pin);
      days.add_child(btn(dateLabel(q), css, core, () => this.pick(q)));
    }
    const events = this.events(d);
    if (events.length || !joined) {
      const a = col('pc-events');
      if (!events.length) {
        const caption = same(d, today) ? '今天暂无日程' : dateLabel(d) + '暂无日程';
        a.add_child(
          row('pc-quiet-day', space(), icon('date', 22), text(caption, 'pc-quiet-label'), space()),
        );
      }
      const agenda = col('pc-events-inner');
      for (const [time, title] of events)
        agenda.add_child(
          row(
            'pc-event',
            text(time, 'pc-time'),
            new St.Widget({ style_class: 'pc-event-line', y_align: center }),
            clipped(title, 'pc-text', 250),
          ),
        );
      if (events.length) a.add_child(events.length > 3 ? scroll(agenda, 'pc-agenda') : agenda);
      box.add_child(a);
    }
    return box;
  }
  list() {
    const items = this.owner.bell.notifications.filter((n) => !n._destroyed).reverse();
    const count = items.length;
    const head = row(
      'pc-head',
      text('通知', 'pc-title'),
      space(),
      btn(
        '勿扰',
        'pc-btn pc-mute',
        row(
          'pc-inline',
          icon('weather-clear-night', 17),
          text(this.muted ? '勿扰中' : '勿扰', 'pc-link-label'),
        ),
        () => this.owner.toggleMute(),
      ),
    );
    if (count) {
      head.insert_child_at_index(text(String(count), 'pc-count'), 1);
      head.add_child(link('清空', () => this.owner.bell._clear_all()));
    }
    const box = col('pc-list', head);
    if (!count) {
      const disc = new St.Bin({ style_class: 'pc-quiet-disc', child: icon('bell', 32) });
      const group = col(
        'pc-empty',
        row('', space(), disc, space()),
        row('', space(), text('暂无通知', 'pc-quiet-label'), space()),
      );
      box.add(new St.Bin({ child: group }), { expand: true });
    } else {
      const feed = col('pc-feed-inner');
      for (const n of items) feed.add_child(this.card(n));
      box.add_child(
        items.length > 3 || items.some((n) => n._actionArea) ? scroll(feed, 'pc-feed') : feed,
      );
    }
    return box;
  }
  card(n) {
    const { title, body, source, type } = message(n);
    const stamp = n._timestamp || new Date();
    const time =
      Date.now() - stamp < 60000 ? '刚刚' : same(stamp, new Date()) ? clock(stamp) : dateLabel(stamp);
    const close = btn('移除「' + title + '」', 'pc-dismiss', icon('window-close', 16), () => dismiss(n));
    const compact = this.variant === 'A';
    const card = row(compact ? 'pc-card' : 'pc-card pc-rich');
    card.reactive = true;
    card.track_hover = true;
    const titleLabel = clipped(
      title,
      'pc-strong',
      compact ? 172 : 280,
      [title, body].filter(Boolean).join('\n'),
    );
    const stampLabel = text(time, 'pc-timestamp');
    const content = col('pc-content');
    if (compact) {
      const mark = row('pc-mark-box', icon(type, 21));
      card.add(mark, { y_fill: false, y_align: St.Align.MIDDLE });
      content.add_child(row('pc-inline', titleLabel, space(), stampLabel));
    } else {
      content.add_child(
        row(
          'pc-source',
          icon(type, 17),
          clipped(source, 'pc-sub', 170, ''),
          text('·', 'pc-sub'),
          stampLabel,
          space(),
        ),
      );
      content.add_child(row('', titleLabel, space()));
    }
    const read = btn([source, title, body].join(' '), 'pc-read', content, () => {
      this.menu.close();
      if (!n._destroyed) n._onClicked();
    });
    read.x_fill = true;
    const stack = col('pc-content', read);
    const originals = n._actionArea?.get_children() || [];
    if (originals.length) {
      const actions = col('pc-options');
      for (const action of originals) {
        const label = action.label || action.accessible_name || action.child?.icon_name || '操作';
        actions.add_child(
          btn(label, 'pc-action', clipped(label, 'pc-sub', 210, ''), () => {
            this.menu.close();
            if (!n._destroyed && action.get_parent()) action.emit('clicked', 1);
          }),
        );
      }
      stack.add_child(actions);
    }
    card.add(stack, { expand: true, x_fill: true, y_fill: false, y_align: St.Align.MIDDLE });
    card.add(close, { y_fill: false, y_align: St.Align.MIDDLE });
    const reveal = () => {
      close.opacity = card.hover || close.has_key_focus() ? 255 : 0;
    };
    card.connect('notify::hover', reveal);
    close.connect('key-focus-in', () => {
      close.opacity = 255;
    });
    close.connect('key-focus-out', reveal);
    reveal();
    return card;
  }
  combined() {
    const today = new Date();
    const d = this.selected,
      es = this.events(d);
    const art = row(
      'pc-art',
      text(String(d.getDate()), 'pc-large'),
      col(
        'pc-art-text',
        text('星期' + week[d.getDay()], 'pc-strong'),
        text(
          (same(d, today) ? '今天' : dateLabel(d)) +
            ' · ' +
            (es.length ? es.length + ' 项安排' : '无日程'),
          'pc-sub',
        ),
      ),
    );
    return col('pc-combo', art, row('pc-pair', this.calendar(true), this.list()));
  }
  render() {
    const joined =
      this.variant === 'D' &&
      this.owner.bell &&
      Main.layoutManager.currentMonitor.width >= 865 * global.ui_scale;
    const view = this.slot === 'bell' ? this.list() : joined ? this.combined() : this.calendar(false);
    this.menu.setCustomStyleClass('pc-menu pc-' + this.owner.mode);
    this.body.destroy_all_children();
    this.body.add_child(view);
  }
  attach() {
    const a = this.owner[this.slot];
    this.applet = a;
    this.menu = new Applet.AppletPopupMenu(a, St.Side.TOP);
    a.menuManager.addMenu(this.menu);
    const section = new Popup.PopupMenuSection();
    this.menu.addMenuItem(section);
    this.body = col('pc-body');
    section.addActor(this.body, { expand: true, span: -1, align: St.Align.START });
    this.menu.connect('open-state-changed', (_menu, open) => {
      if (!open) this.body.destroy_all_children();
    });
    // Both the stock hotkey and primary click go through this instance's toggle.
    this.original = a.menu.toggle;
    this.toggle = (...args) => {
      if (this.menu.isOpen) {
        this.menu.close();
        return;
      }
      // Keep access to the original calendar and notification history without a duplicate settings row.
      if (a.menu.isOpen || (global.get_pointer()[2] & Clutter.ModifierType.SHIFT_MASK))
        return this.original.apply(a.menu, args);
      try {
        this.selected = new Date();
        if (this.slot === 'calendar') a._resetCalendar();
        this.render();
        this.menu.open();
      } catch (e) {
        global.logError(e);
        this.original.apply(a.menu, args);
      }
    };
    a.menu.toggle = this.toggle;
    this.context = new DayContext(this);
  }
  sync() {
    this.context.sync();
    if (this.menu.isOpen) this.render();
  }
  destroy() {
    const a = this.applet;
    if (a.menu.toggle === this.toggle) a.menu.toggle = this.original;
    this.context?.destroy();
    if (this.menu) {
      a.menuManager.removeMenu(this.menu);
      this.menu.destroy();
    }
  }
}

// Native tray keeps placement, timeouts, urgency, click handling and ownership.
// Leave rich, actionable and critical banners entirely to Cinnamon.
class Banner {
  constructor(owner, n) {
    this.n = n;
    this.table = n._table;
    this.original = [this.table.name, this.table.style_class];
    this.visible = this.table.get_children().filter((a) => a.visible);
    const rich = owner.layout === 'D';
    const { title, body, type } = message(n);
    const line = row('pc-toast-line');
    if (rich) {
      const tile = new St.Bin({
        style_class: 'pc-tile',
        child: new St.Bin({ style_class: 'pc-medal', child: icon(type, 20) }),
      });
      line.add_child(tile);
      const copy = col('pc-toast-copy', clipped(title, 'pc-toast-title', 255, ''));
      if (body && body !== title) {
        const path = body.match(/^(.+?)\s+·\s+已保存到「([^」]+)」$/);
        const details = path
          ? row(
              'pc-details',
              clipped(path[1], 'pc-filename', 148, ''),
              new St.Widget({ style_class: 'pc-detail-rule', y_align: center }),
              row('pc-location', icon('folder', 17), clipped(path[2], 'pc-directory', 76, '')),
            )
          : clipped(body, 'pc-filename', 255, '');
        copy.add_child(details);
      }
      line.add_child(new St.Bin({ child: copy }));
    } else {
      line.add_child(new St.Bin({ style_class: 'pc-mark', child: icon(type, 22) }));
      line.add_child(
        clipped(
          body && body !== title ? title + ' · ' + body.split('  ·  已保存到')[0] : title,
          'pc-strong',
          265,
          '',
        ),
      );
    }
    line.add_child(space());
    line.add(
      tool('关闭横幅', 'window-close', () => dismiss(n)),
      { y_fill: false, y_align: St.Align.MIDDLE },
    );
    this.line = line;
    this.css = 'pc-toast pc-' + owner.mode + (rich ? ' pc-toast-wide' : '');
  }
  show() {
    const table = this.table;
    this.destroyId = table.connect('destroy', () => {
      this.table = null;
    });
    // Replacement notifications can bring new buttons or images.
    this.changed = this.n._timeLabel.clutter_text.connect('notify::text', () => this.restore());
    table.name = 'pineveil-notification';
    table.style_class = this.css;
    for (const c of this.visible) c.hide();
    table.add(this.line, {
      row: 0,
      col: 0,
      col_span: 4,
      row_span: 3,
      x_fill: true,
      x_expand: true,
      y_fill: false,
      y_align: St.Align.START,
    });
  }
  restore() {
    if (!this.table) return;
    const t = this.table;
    this.table = null;
    t.disconnect(this.destroyId);
    if (this.changed) this.n._timeLabel.clutter_text.disconnect(this.changed);
    this.line.destroy();
    t.name = this.original[0];
    t.style_class = this.original[1];
    for (const c of this.visible) if (c.get_parent() === t) c.show();
  }
}

class Pineveil {
  constructor() {
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.interface = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.settings = new Settings.ExtensionSettings(this, 'day@pineveil');
    this.settings.bind('layout', 'layout', () => this.refresh());
    this.views = [];
    this.connections = [];
    this.bound = [];
    this.muted = false;
  }
  listen(obj, name, callback, group = this.connections) {
    const id = obj.connect(name, callback);
    group.push(() => obj.disconnect(id));
  }
  clear(group) {
    for (const drop of group.splice(0))
      try {
        drop();
      } catch (e) {
        global.logError(e);
      }
  }
  start() {
    this.listen(Main.themeManager, 'theme-set', () => this.schedule());
    this.listen(this.theme, 'changed::name', () => this.schedule());
    this.listen(this.interface, 'changed::high-contrast', () => this.schedule());
    this.listen(global.settings, 'changed::enabled-applets', () => this.schedule());
    this.attach();
  }
  schedule(retry = 0) {
    if (this.pending) GLib.source_remove(this.pending);
    this.pending = GLib.timeout_add(GLib.PRIORITY_DEFAULT, retry ? 500 : 250, () => {
      this.pending = 0;
      this.attach(retry);
      return GLib.SOURCE_REMOVE;
    });
  }
  attach(retry = 0) {
    const muted = this.muted;
    this.detach();
    const name = this.theme.get_string('name');
    if (
      !/^Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)$/.test(name) ||
      this.interface.get_boolean('high-contrast')
    )
      return;
    this.mode = name.endsWith('-Dark') ? 'dark' : 'light';
    const find = (uuid) => Manager.get_object_for_uuid(uuid, uuid);
    this.calendar = find('calendar@cinnamon.org');
    this.bell = find('notifications@cinnamon.org');
    if (!this.bell || !this.calendar) {
      if (retry < 20) this.schedule(retry + 1);
      return;
    }
    try {
      for (const slot of ['calendar', 'bell']) {
        const view = new DayView(this, slot);
        this.views.push(view);
        view.attach();
        this.listen(this[slot].actor, 'destroy', () => this.schedule(), this.bound);
      }
      const actor = this.calendar.actor;
      const left = actor.get_parent();
      if (
        name.startsWith('Pineveil-Fudao-') &&
        left?.name === 'panelLeft' &&
        left.get_last_child() === actor
      ) {
        const original = actor.translation_x;
        left.add_style_class_name('pc-island');
        actor.add_style_class_name('pc-clock');
        actor.translation_x = 4 * global.ui_scale;
        this.bound.push(() => {
          left.remove_style_class_name('pc-island');
          actor.remove_style_class_name('pc-clock');
          actor.translation_x = original;
        });
      }
      const bell = this.bell;
      const glyph = bell._applet_icon;
      if (glyph) {
        this.listen(glyph, 'notify::icon-size', () => {
          if (!bell._blinking && glyph.icon_size > 24) glyph.icon_size = 24;
        }, this.bound);
        this.listen(glyph, 'notify::icon-name', () => {
          if (!bell._blinking && glyph.icon_name) this.queueRefresh();
        }, this.bound);
      }
      this.listen(bell.menu_label.label, 'notify::text', () => this.queueRefresh(), this.bound);
      this.listen(
        bell.actor,
        'notify::visible',
        () => {
          if (!bell.actor.visible) this.queueRefresh();
        },
        this.bound,
      );
      this.listen(Main.messageTray, 'notify-applet-update', () => this.queueRefresh(), this.bound);
      this.listen(this.calendar.events_manager, 'events-updated', () => this.queueRefresh(), this.bound);
      this.listen(
        this.calendar.events_manager,
        'has-calendars-changed',
        () => this.queueRefresh(),
        this.bound,
      );
      let minute = clock(new Date());
      this.listen(
        this.calendar.clock,
        'notify::clock',
        () => {
          const now = clock(new Date());
          if (minute !== now && this.views.some((v) => v.menu.isOpen)) this.queueRefresh();
          minute = now;
        },
        this.bound,
      );
      const bin = Main.messageTray._notificationBin;
      this.listen(
        bin,
        'notify::child',
        () => {
          this.banner?.restore();
          this.banner = null;
          const n = Main.messageTray._notification;
          if (
            !n ||
            bin.child !== n.actor ||
            n._actionArea ||
            n._imageBin ||
            n.urgency === Tray.Urgency.CRITICAL ||
            n._bodyUrlHighlighter?._urls?.length
          )
            return;
          try {
            this.banner = new Banner(this, n);
            this.banner.show();
          } catch (e) {
            this.banner?.restore();
            global.logError(e);
          }
        },
        this.bound,
      );
      if (muted) this.toggleMute();
      else this.refresh();
    } catch (e) {
      global.logError(e);
      this.detach();
    }
  }
  flip() {
    this.layout = this.layout === 'D' ? 'A' : 'D';
    this.refresh();
  }
  queueRefresh() {
    if (!this.updateId)
      this.updateId = GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
        this.updateId = 0;
        this.refresh();
        return GLib.SOURCE_REMOVE;
      });
  }
  refresh() {
    if (!this.views?.length) return;
    this.bell.actor.show();
    if (!this.bell._blinking) {
      const name = this.muted ? 'moon' : 'bell';
      this.bell.set_applet_icon_symbolic_path(folder + '/' + name + '-symbolic.svg');
      const icon = this.bell._applet_icon;
      icon.icon_size = Math.min(24, icon.icon_size);
    }
    for (const view of this.views) view.sync();
  }
  toggleMute() {
    const tray = Main.messageTray;
    if (!this.muted) {
      const original = tray._showNotification;
      const quiet = () => {
        // Hand ordinary arrivals directly to the stock history. Urgent notices pass through.
        while (tray._notificationQueue.length) {
          const n = tray._notificationQueue[0];
          if (n.urgency === Tray.Urgency.CRITICAL) return original.call(tray);
          tray._notificationQueue.shift();
          if (!n._destroyed) tray.emit('notify-applet-update', n);
        }
      };
      tray._showNotification = quiet;
      this.unmute = () => {
        if (tray._showNotification === quiet) tray._showNotification = original;
      };
    } else this.unmute();
    this.muted = !this.muted;
    this.refresh();
  }
  detach() {
    if (this.muted) {
      this.unmute();
      this.muted = false;
    }
    this.banner?.restore();
    this.banner = null;
    this.clear(this.bound);
    if (this.updateId) {
      GLib.source_remove(this.updateId);
      this.updateId = 0;
    }
    for (const view of this.views.splice(0)) {
      try {
        view.destroy();
      } catch (e) {
        global.logError(e);
      }
    }
    if (this.bell?.actor?.get_parent()) {
      this.bell.update_list();
    }
    this.bell = null;
    this.calendar = null;
  }
  stop() {
    this.clear(this.connections);
    if (this.pending) GLib.source_remove(this.pending);
    this.detach();
    this.settings.finalize();
  }
}
let instance;
function init(meta) {
  folder = meta.path;
}
function enable() {
  instance = new Pineveil();
  instance.start();
  return instance;
}
function disable() {
  instance?.stop();
  instance = null;
}
