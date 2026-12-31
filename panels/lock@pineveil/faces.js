// Non-interactive clock drawings in logical coordinates. No session or input APIs.
const { Pango, PangoCairo } = imports.gi;
const TAU = Math.PI * 2;
const WHITE = '#ffffff';
// Upper edge of the middle ridge on the 900 × 506.25 Pineveil artwork.
const RIDGE = [
  148, 149, 148, 150, 151, 154, 157, 160, 161, 162, 164, 162, 164, 166,
  168, 169, 170, 171, 173, 176, 176, 176, 179, 180, 181, 182, 186, 189,
  191, 194, 192, 193, 194, 194, 192, 194, 196, 196, 195, 194, 190, 187,
  186, 185, 184, 180, 177, 176, 177, 176, 177, 180, 182, 184, 187, 188,
  190, 194, 196, 195, 196, 198, 197, 197, 196, 197, 194, 194, 195, 197,
  200, 202, 206, 208, 209, 208, 208, 208, 208, 206, 207, 209, 212, 216,
  218, 222, 219, 220, 220, 224, 226, 224, 222, 224, 220, 216, 215, 214,
  214, 211, 212, 211, 210, 209, 208, 205, 203, 202, 202, 199, 196, 193,
  188, 186, 184, 182, 180, 182, 180, 178, 178, 178, 179, 179, 180, 179,
  177, 178, 180, 178, 177, 178, 182, 184, 186, 189, 189, 188, 183, 180,
  179, 174, 172, 173, 172, 169
];

function fill(ctx, hex, alpha = 1) {
  ctx.setSourceRGBA(...[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), alpha);
}

function circle(ctx, x, y, r, color, alpha = 1) {
  fill(ctx, color, alpha);
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function line(ctx, points, color, width, alpha = 1) {
  fill(ctx, color, alpha);
  ctx.setLineWidth(width);
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
}

function text(ctx, value, x, y, width, height, weight, color, left = false) {
  const layout = PangoCairo.create_layout(ctx);
  const font = new Pango.FontDescription();
  font.set_family('Ubuntu Sans, Noto Sans CJK SC');
  font.set_absolute_size(Math.round(height * 1.45 * Pango.SCALE));
  font.set_weight(weight);
  layout.set_font_description(font);
  layout.set_text(value, -1);
  const [ink] = layout.get_pixel_extents();
  if (!ink.width || !ink.height) return;
  const scale = Math.min(width / ink.width, height / ink.height);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.moveTo(-ink.x - (left ? 0 : ink.width / 2), -ink.y - ink.height / 2);
  fill(ctx, color);
  PangoCairo.show_layout(ctx, layout);
  ctx.newPath();
  ctx.restore();
}

function drawMinimal(ctx, time, date) {
  ctx.setLineWidth(2);
  fill(ctx, WHITE);
  ctx.arc(220, 14, 5.3, Math.PI, TAU);
  ctx.stroke();
  ctx.rectangle(211.5, 14, 17, 13);
  ctx.stroke();
  line(ctx, [220, 19, 220, 22], WHITE, 1.9);
  text(ctx, time, 220, 103, 405, 101, 300, WHITE);
  text(ctx, date, 220, 192, 360, 17, 500, WHITE);
}

function drawDepth(ctx, time, date, dark, compact) {
  const ink = dark ? '#fff2d2' : '#163f41';
  text(ctx, date, 388, 51, 350, 14, 600, ink);
  ctx.save();
  if (!compact) {
    ctx.moveTo(110, 0);
    RIDGE.forEach((y, i) => ctx.lineTo(119 + i * 4, y));
    ctx.lineTo(710, 0);
    ctx.closePath();
    ctx.clip();
  }
  text(ctx, time, 388, compact ? 127 : 137, 395, compact ? 98 : 114, 700, ink);
  ctx.restore();
}

function card(ctx, x, w) {
  fill(ctx, '#0a2531', .74);
  ctx.arc(x + w - 14, 166, 14, -TAU / 4, 0);
  ctx.arc(x + w - 14, 191, 14, 0, TAU / 4);
  ctx.arc(x + 14, 191, 14, TAU / 4, TAU / 2);
  ctx.arc(x + 14, 166, 14, TAU / 2, 3 * TAU / 4);
  ctx.closePath();
  ctx.fillPreserve();
  fill(ctx, WHITE, .24);
  ctx.setLineWidth(1);
  ctx.stroke();
}

function drawStatus(ctx, time, date, details) {
  text(ctx, date, 4, 13, 320, 16, 500, WHITE, true);
  text(ctx, time, 3, 86, 320, 80, 500, WHITE, true);
  if (!details) return;
  const { count, online, battery } = details;
  const accent = '#bcf1d4';
  card(ctx, 2, 153);
  ctx.setLineWidth(1.7);
  fill(ctx, accent);
  ctx.arc(29, 177, 7.5, Math.PI, TAU);
  ctx.lineTo(39, 185);
  ctx.lineTo(19, 185);
  ctx.closePath();
  ctx.stroke();
  line(ctx, [27, 189, 31, 189], accent, 2);
  text(ctx, count === null ? '通知已隐藏' : count ? count + ' 条新通知' : '暂无新通知',
    51, 178, 91, 13, 500, WHITE, true);
  card(ctx, 164, battery ? 203 : 109);
  for (const r of [5, 10, 15]) {
    fill(ctx, accent);
    ctx.arc(188, 186, r, -2.34, -.8);
    ctx.stroke();
  }
  circle(ctx, 188, 186, 1.5, accent);
  if (!online) line(ctx, [177, 170, 199, 188], WHITE, 1.7);
  text(ctx, online ? '已连接' : '未连接', 210, 178, 52, 13, 500, WHITE, true);
  if (!battery) return;
  line(ctx, [268, 169, 268, 187], WHITE, 1, .45);
  fill(ctx, accent);
  ctx.rectangle(282, 172, 20, 12);
  ctx.stroke();
  ctx.rectangle(284, 174, battery.value * .16, 8);
  ctx.fill();
  line(ctx, [305, 176, 305, 180], accent, 2);
  text(ctx, battery.value + '%', 313, 178, 46, 12, 500, WHITE, true);
}

function drawDial(ctx, now, time, date, dark) {
  const ink = dark ? '#f9f4de' : '#183e3e';
  const accent = dark ? '#ffc579' : '#c46226';
  ctx.save();
  ctx.translate(169, 137);
  circle(ctx, 0, 3, 128, '#112b39', .15);
  circle(ctx, 0, 0, 126, dark ? '#142f3b' : '#f6f9ed', .95);
  fill(ctx, ink, .25);
  ctx.arc(0, 0, 122, 0, TAU);
  ctx.setLineWidth(.65);
  ctx.stroke();
  for (let i = 0; i < 60; i++) {
    ctx.save();
    ctx.rotate(i * TAU / 60);
    const major = i % 5 === 0;
    line(ctx, [0, -113, 0, major ? -103 : -109], ink, major ? 2.3 : 1, major ? 1 : .5);
    ctx.restore();
  }
  for (const [s, x, y] of [['12', 0, -88], ['3', 88, 0], ['6', 0, 88], ['9', -88, 0]])
    text(ctx, s, x, y, 32, 13, 600, ink);
  circle(ctx, 16, -56, 5, accent);
  for (const [opacity, points] of [
    [.38, [-47, -37, -31, -42, -23, -46, -19, -44, -7, -60, 9, -48, 13, -50, 37, -37]],
    [.84, [-39, -36, -17, -46, 2, -38, 23, -45, 47, -37, 18, -34]],
  ]) {
    fill(ctx, ink, opacity);
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.fill();
  }
  line(ctx, [-20, -30, 10, -30], ink, 1, .7);
  line(ctx, [-5, -26, 14, -26], ink, 1, .7);
  const s = now.get_second();
  const m = now.get_minute() + s / 60;
  const h = now.get_hour() % 12 + m / 60;
  for (const [angle, length, thickness, color] of [
    [h / 12, 58, 6, ink], [m / 60, 91, 4, ink], [s / 60, 103, 1.4, accent],
  ]) {
    ctx.save();
    ctx.rotate(angle * TAU);
    line(ctx, [0, length === 103 ? 22 : 10, 0, -length], color, thickness);
    if (length === 103) circle(ctx, 0, -103, 2.4, accent);
    ctx.restore();
  }
  circle(ctx, 0, 0, 5.5, accent);
  circle(ctx, 0, 0, 2.2, ink);
  ctx.restore();
  text(ctx, time, 78, 294, 85, 17, 600, '#23464b');
  text(ctx, date, 147, 294, 180, 14.5, 500, '#23464b', true);
  text(ctx, time, 78, 293, 85, 17, 600, WHITE);
  line(ctx, [131, 286, 131, 300], WHITE, 1, .74);
  text(ctx, date, 147, 293, 180, 14.5, 500, WHITE, true);
}

function paint(ctx, id, scale, dark, format, details, compact) {
  const now = imports.gi.GLib.DateTime.new_now_local();
  const time = now.format(format);
  const date = now.format('%-m月%-d日　星期') + '日一二三四五六'[now.get_day_of_week() % 7];
  ctx.scale(scale, scale);
  ctx.setLineCap(1);
  if (id === 'A') drawMinimal(ctx, time, date);
  if (id === 'B') drawDepth(ctx, time, date, dark, compact);
  if (id === 'C') drawStatus(ctx, time, date, details);
  if (id === 'D') drawDial(ctx, now, time, date, dark);
}
