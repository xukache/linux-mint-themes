// The original applets own sampling, alerts and input events.
const { St, Gio, GLib, Clutter, Pango } = imports.gi;
const Manager = imports.ui.appletManager;
const monitors = [
  ['mem-monitor-text@datanom.net', 'MEM'],
  ['cpu-monitor-text@gnemonix', 'CPU'],
];

function decorate(applet, name, mode) {
  const { actor, _applet_label: source, _layoutBin: bin } = applet;
  if (!bin || !source || bin.get_parent() !== actor || !bin.visible) return null;

  const face = new St.BoxLayout({ style_class: 'pvm-face pvm-' + mode });
  const title = new St.Label({ text: name, style_class: 'pvm-title', y_align: Clutter.ActorAlign.CENTER });
  const value = new St.Label({ style_class: 'pvm-number', y_align: Clutter.ActorAlign.CENTER });
  value.clutter_text.ellipsize = Pango.EllipsizeMode.NONE;
  face.add_child(title);
  face.add_child(value);
  actor.add(face, { y_align: St.Align.MIDDLE, y_fill: false });

  // Keep the original label intact. Fall back to it if the applet changes format.
  const refresh = () => {
    const match = source.text.match(/(-?\d+%)\s*$/);
    if (match) value.text = match[1];
    face.visible = !!match;
    bin.visible = !match;
  };
  const alert = () => {
    const warning = applet.warningStyle && source.get_style() === applet.warningStyle;
    face.change_style_pseudo_class('warning', !!warning);
  };
  const textId = source.clutter_text.connect('notify::text', refresh);
  const styleId = source.connect('notify::style', alert);
  // Both applets look up only the old GNOME desktop IDs. Mint's System Monitor
  // exposes CPU and memory together through its Resources desktop action.
  const original = applet._runSysMon;
  const launch = function () {
    const monitor = Gio.DesktopAppInfo.new('org.x.superlight.desktop');
    if (!monitor) return original.call(this);
    const context = global.create_app_launch_context();
    if (monitor.list_actions().includes('resources')) monitor.launch_action('resources', context);
    else monitor.launch([], context);
  };
  if (typeof original === 'function') applet._runSysMon = launch;
  let destroyed = false;
  const destroyId = actor.connect('destroy', () => { destroyed = true; });
  refresh();
  alert();
  return () => {
    if (applet._runSysMon === launch) applet._runSysMon = original;
    if (destroyed) return;
    actor.disconnect(destroyId);
    source.clutter_text.disconnect(textId);
    source.disconnect(styleId);
    face.destroy();
    bin.show();
  };
}

class Meters {
  constructor() {
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.listeners = [];
    this.views = [];
    this.pending = 0;
  }
  start() {
    for (const [object, signal] of [
      [this.theme, 'changed::name'],
      [this.ui, 'changed::high-contrast'],
      [global.settings, 'changed::enabled-applets'],
    ]) {
      const id = object.connect(signal, () => this.schedule());
      this.listeners.push(() => object.disconnect(id));
    }
    this.refresh();
  }
  schedule(attempt = 0) {
    if (this.pending) GLib.source_remove(this.pending);
    this.pending = GLib.timeout_add(GLib.PRIORITY_DEFAULT, attempt ? 500 : 200, () => {
      this.pending = 0;
      this.refresh(attempt);
      return GLib.SOURCE_REMOVE;
    });
  }
  refresh(attempt = 0) {
    for (const restore of this.views.splice(0)) restore();
    const theme = this.theme.get_string('name');
    if (!/^Pineveil-(Fudao-|Qingfeng-)?(Light|Dark)$/.test(theme) || this.ui.get_boolean('high-contrast'))
      return;
    const mode = theme.endsWith('-Dark') ? 'dark' : 'light';
    const enabled = global.settings.get_strv('enabled-applets');
    for (const [uuid, name] of monitors) {
      const apps = Manager.getRunningInstancesForUuid(uuid);
      if (!apps.length && attempt < 20 && enabled.some(row => row.includes(':' + uuid + ':')))
        this.schedule(attempt + 1);
      for (const app of apps) {
        if (!['panelRight', 'panelLeft', 'panelCenter'].includes(app.actor.get_parent()?.name)) continue;
        const restore = decorate(app, name, mode);
        if (restore) this.views.push(restore);
      }
    }
  }
  stop() {
    if (this.pending) GLib.source_remove(this.pending);
    for (const disconnect of this.listeners.splice(0)) disconnect();
    for (const restore of this.views.splice(0)) restore();
  }
}

let meters;
function init() {}
function enable() {
  meters = new Meters();
  meters.start();
  return meters;
}
function disable() {
  meters?.stop();
  meters = null;
}
