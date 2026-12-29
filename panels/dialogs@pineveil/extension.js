// Cinnamon owns the session proxy, available actions, delay and inhibitor list.
const { St, Gio, Atk, Clutter } = imports.gi;
const Main = imports.ui.main;
const Settings = imports.ui.settings;
const { EndSessionDialog } = imports.ui.endSessionDialog;
const { PopupDialog } = imports.ui.popupDialog;
const { MessageDialogContent } = imports.ui.dialog;
const CENTER = Clutter.ActorAlign.CENTER;
const prompts = [
  ['restart', '重新启动前，请先保存正在编辑的内容。'],
  ['power', '关闭电脑前，请先保存正在编辑的内容。'],
  ['logout', '注销将关闭所有应用，并返回登录界面。'],
  ['sleep', '电脑将进入低功耗状态，唤醒后可继续工作。'],
];
let directory;
let instance;

class Dialogs {
  constructor() {
    this.controls = new Map();
    this.views = new Map();
    this.theme = new Gio.Settings({ schema_id: 'org.cinnamon.theme' });
    this.ui = new Gio.Settings({ schema_id: 'org.cinnamon.desktop.interface' });
    this.contrast = this.ui.connect('changed::high-contrast', () => this.refresh());
    this.settings = new Settings.ExtensionSettings(this, 'dialogs@pineveil');
    this.settings.bind('appearance', 'appearance', () => this.refresh());
    this.themeSignal = this.theme.connect('changed::name', () => this.refresh());
    // At actor-added the native constructor has not created its content yet.
    this.added = Main.uiGroup.connect('actor-added', (_, actor) => {
      if (!(actor instanceof EndSessionDialog)) return;
      const id = actor.connect('show', () => {
        actor.disconnect(id);
        if (!this.stopped) this.watch(actor, actor._mode, actor._messageDialogContent);
      });
    });
  }

  watch(dialog, mode, message) {
    const view = { dialog, mode, message };
    this.views.set(dialog, view);
    dialog.connect('destroy', () => this.views.delete(dialog));
    this.paint(view);
  }

  paint(view) {
    const { dialog, mode, message } = view;
    const theme = this.theme.get_string('name');
    const root = dialog.dialogLayout._dialog;
    const title = message._title;
    if (view.header) {
      title.y_align = view.align;
      view.header.remove_child(title);
      message.insert_child_at_index(title, 0);
      view.header.destroy();
      view.header = null;
      root.remove_style_class_name(view.tone);
      root.remove_style_class_name('pvg');
      if (view.fallback && message.description === view.fallback) message.description = ' ';
    }
    if (this.stopped || this.ui.get_boolean('high-contrast')) return;
    if (!/^Pineveil-(?:(Fudao|Qingfeng)-)?(Dark|Light)$/.test(theme)) return;
    const [glyph, hint] = prompts[mode];
    const simple = this.appearance === 'A';
    view.tone = theme.endsWith('-Dark') ? 'pvg-night' : 'pvg-day';
    root.add_style_class_name('pvg');
    root.add_style_class_name(view.tone);
    const header = new St.BoxLayout({
      vertical: simple, style_class: simple ? 'pvg-center' : 'pvg-landscape',
      x_align: simple ? CENTER : Clutter.ActorAlign.FILL,
    });
    view.header = header;
    header.add_child(new St.Icon({
      gicon: new Gio.FileIcon({ file: directory.get_child(glyph + '-symbolic.svg') }),
      icon_type: St.IconType.SYMBOLIC, icon_size: simple ? 30 : 28,
      style_class: 'pvg-icon', x_align: CENTER, y_align: CENTER,
    }));
    // Keep the original translated title and its updates from Cinnamon.
    view.align = title.y_align;
    title.y_align = CENTER;
    message.remove_child(title);
    header.add_child(title);
    dialog.contentLayout.insert_child_at_index(header, 0);
    if (message.description === ' ' && !dialog._settings?.get_boolean('quit-delay-toggle')) {
      view.fallback = hint;
      message.description = hint;
    }
  }

  refresh() {
    for (const view of this.views.values()) this.paint(view);
    for (const update of this.controls.values()) update();
  }

  preview() {
    this.openPrompt(true);
  }

  confirmSuspend() {
    this.openPrompt(false);
  }

  openPrompt(sample) {
    if (this.prompt || this.stopped) return;
    const dialog = new PopupDialog();
    this.prompt = dialog;
    dialog.connect('destroy', () => { this.prompt = null; });
    const message = new MessageDialogContent({
      title: sample ? '关机 · 试显' : '要挂起电脑吗？',
      description: sample ? '这是样式预览。点击任一按钮都只会关闭预览。' : prompts[3][1],
    });
    dialog.contentLayout.add_child(message);
    this.watch(dialog, sample ? 1 : 3, message);
    dialog.addButton({ label: '取消', key: Clutter.KEY_Escape, default: true,
      action: () => dialog.close() });
    const ok = dialog.addButton({
      label: sample ? '完成' : '挂起',
      action: () => {
        dialog.close();
        if (!sample && !this.stopped) imports.misc.util.spawn(['systemctl', 'suspend']);
      },
    });
    ok.add_style_class_name('pvg-action');
    if (!dialog.open()) dialog.destroy();
  }

  preferences() {
    const row = new St.BoxLayout({ style_class: 'pvg-row' });
    row.add_child(new St.Label({ text: '系统弹窗', style_class: 'pvc-label', y_align: CENTER }));
    const choices = [];
    for (const [id, label] of [['A', '1 极简'], ['D', '4 松霭'], [null, '试显']]) {
      const b = new St.Button({ label, style_class: 'pvg-choice', can_focus: true, x_expand: true });
      if (id) {
        b.accessible_role = Atk.Role.RADIO_BUTTON;
        choices.push([id, b]);
      }
      b.connect('clicked', () => {
        if (!id) return this.preview();
        this.appearance = id;
        this.refresh();
      });
      row.add_child(b);
    }
    const update = () => {
      for (const [id, b] of choices) {
        const active = this.appearance === id;
        b.change_style_pseudo_class('checked', active);
        if (active) b.add_accessible_state(Atk.StateType.CHECKED);
        else b.remove_accessible_state(Atk.StateType.CHECKED);
      }
    };
    this.controls.set(row, update);
    row.connect('destroy', () => this.controls.delete(row));
    update();
    return row;
  }

  stop() {
    this.stopped = true;
    Main.uiGroup.disconnect(this.added);
    this.theme.disconnect(this.themeSignal);
    this.ui.disconnect(this.contrast);
    this.prompt?.destroy();
    for (const view of this.views.values()) this.paint(view);
    for (const row of this.controls.keys()) row.destroy();
    this.settings.finalize();
  }
}

function init(meta) {
  directory = Gio.File.new_for_path(meta.path);
}
function enable() {
  instance = new Dialogs();
  return instance;
}
function disable() {
  instance?.stop();
  instance = null;
}
