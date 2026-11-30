// Drawing: everything is canvas shapes and text, no images. The scene is
// a night sky, a centre moon, and eight soft segments turning around it.
// As segments lock home the whole scene darkens, a little at a time.

import { BREATH, CENTRE, DIM, FIELD, FONT, PALETTE, SEGMENTS, WHEEL } from './config.js';
import { breathPhase, lockedCount, progress, segmentAngle } from './world.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function dimmed(hex, factor) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * factor);
  const g = Math.round(((n >> 8) & 255) * factor);
  const b = Math.round((n & 255) * factor);
  return `rgb(${r},${g},${b})`;
}

function wedge(ctx, cx, cy, r0, r1, a0, a1) {
  ctx.beginPath();
  ctx.arc(cx, cy, r1, a0, a1);
  ctx.arc(cx, cy, r0, a1, a0, true);
  ctx.closePath();
}

function drawStars(ctx, world, light) {
  for (const s of world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(world.time * 0.4 + s.tw);
    ctx.globalAlpha = 0.75 * tw * light;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, light) {
  const { x, y } = CENTRE;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 150);
  glow.addColorStop(0, `rgba(246,234,208,${0.20 * light})`);
  glow.addColorStop(1, 'rgba(246,234,208,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 150, 0, TAU);
  ctx.fill();
  ctx.fillStyle = dimmed(PALETTE.moon, 0.35 + 0.65 * light);
  ctx.beginPath();
  ctx.arc(x, y, 62, 0, TAU);
  ctx.fill();
  // Two quiet craters.
  ctx.fillStyle = `rgba(180,160,120,${0.5 * light})`;
  ctx.beginPath();
  ctx.arc(x - 18, y - 12, 11, 0, TAU);
  ctx.arc(x + 20, y + 16, 8, 0, TAU);
  ctx.fill();
}

function drawSegment(ctx, world, seg, light) {
  const { x, y } = CENTRE;
  const a = segmentAngle(seg) * DEG - Math.PI / 2;
  const half = (360 / SEGMENTS / 2 - 2.5) * DEG;
  const colour = PALETTE.segments[seg.index];
  const locked = seg.locked;
  const selected = world.selected === seg.index && world.phase === 'play' && !locked;
  const bright = locked ? 0.45 + 0.55 * light : light;
  ctx.fillStyle = dimmed(colour, bright * (locked ? 0.85 : 1));
  ctx.globalAlpha = locked ? 0.85 : 0.95;
  wedge(ctx, x, y, WHEEL.inner, WHEEL.outer, a - half, a + half);
  ctx.fill();
  ctx.globalAlpha = 1;
  // The segment's own face: dots and a small arc or crescent.
  const midR = (WHEEL.inner + WHEEL.outer) / 2;
  const mx = x + Math.cos(a) * midR;
  const my = y + Math.sin(a) * midR;
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(a + Math.PI / 2);
  ctx.fillStyle = `rgba(20,26,48,${0.55 * light + 0.2})`;
  for (let i = 0; i < seg.dots; i += 1) {
    ctx.beginPath();
    ctx.arc(-18 + i * 12, -14, 4, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = `rgba(20,26,48,${0.6 * light + 0.2})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (seg.arc) ctx.arc(0, 8, 22, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(6, 8, 16, Math.PI * 0.4, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
  if (selected) {
    ctx.strokeStyle = `rgba(233,228,214,${0.9 * light})`;
    ctx.lineWidth = 3;
    wedge(ctx, x, y, WHEEL.inner - 8, WHEEL.outer + 8, a - half, a + half);
    ctx.stroke();
  }
  if (locked) {
    // A small pale moon-mark: this one is home.
    ctx.fillStyle = `rgba(246,234,208,${0.9 * light})`;
    ctx.beginPath();
    ctx.arc(mx, my + 26, 5, 0, TAU);
    ctx.fill();
  }
}

function drawGuides(ctx, light) {
  const { x, y } = CENTRE;
  ctx.strokeStyle = `rgba(143,155,189,${0.35 * light + 0.1})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < SEGMENTS; i += 1) {
    const a = (i * 360) / SEGMENTS * DEG - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (WHEEL.guide - 8), y + Math.sin(a) * (WHEEL.guide - 8));
    ctx.lineTo(x + Math.cos(a) * (WHEEL.guide + 8), y + Math.sin(a) * (WHEEL.guide + 8));
    ctx.stroke();
  }
  ctx.strokeStyle = `rgba(143,155,189,${0.18 * light + 0.05})`;
  ctx.beginPath();
  ctx.arc(x, y, WHEEL.guide, 0, TAU);
  ctx.stroke();
}

function drawMoons(ctx, world, light) {
  const n = lockedCount(world);
  for (let i = 0; i < SEGMENTS; i += 1) {
    const cx = 640 - 84 + i * 24;
    ctx.fillStyle = i < n ? `rgba(246,234,208,${0.95 * light})` : `rgba(154,163,192,${0.4 * light})`;
    ctx.beginPath();
    ctx.arc(cx, 668, 7, 0, TAU);
    ctx.fill();
  }
}

function text(ctx, str, x, y, size, colour, align = 'center', weight = 400) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawTitle(ctx, world, light) {
  ctx.fillStyle = 'rgba(11,14,30,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'L U L L O C K', 640, 150, 54, dimmed(PALETTE.text, light), 'center', 300);
  text(ctx, 'puzzle pengantar tidur — satu roda, delapan potong bulan', 640, 205, 20, dimmed(PALETTE.muted, light));
  text(ctx, 'Putar tiap potong perlahan sampai pulang ke tempatnya.', 640, 320, 20, dimmed(PALETTE.text, light));
  text(ctx, 'Klik sepotong, lalu seret memutar — atau pakai ← →.', 640, 352, 18, dimmed(PALETTE.muted, light));
  text(ctx, 'Tak ada skor, tak ada waktu, tak ada yang bisa gagal.', 640, 384, 18, dimmed(PALETTE.muted, light));
  text(ctx, 'klik di mana saja untuk mulai', 640, 470, 20, dimmed(PALETTE.text, light));
  text(ctx, 'M = suara  ·  R = acak ulang', 640, 510, 15, dimmed(PALETTE.muted, light));
}

function drawBreath(ctx, world, light) {
  const { x, y } = CENTRE;
  const b = breathPhase(world);
  const grow = b.part === 'in' ? 0.55 + 0.45 * b.t : 1 - 0.45 * b.t;
  const r = 46 + 58 * grow;
  ctx.fillStyle = 'rgba(11,14,30,0.5)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const glow = ctx.createRadialGradient(x, y, 10, x, y, r + 60);
  glow.addColorStop(0, `rgba(246,234,208,${0.25 * light})`);
  glow.addColorStop(1, 'rgba(246,234,208,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r + 60, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = dimmed(PALETTE.moon, light);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = dimmed(PALETTE.moon, light);
  ctx.beginPath();
  ctx.arc(x, y, 18, 0, TAU);
  ctx.fill();
  const word = b.part === 'in' ? 'tarik napas…' : 'hembus perlahan…';
  text(ctx, word, 640, 560, 30, dimmed(PALETTE.text, light), 'center', 300);
  text(ctx, `napas ${b.index + 1} dari ${BREATH.count}`, 640, 600, 17, dimmed(PALETTE.muted, light));
  for (let i = 0; i < BREATH.count; i += 1) {
    ctx.fillStyle = i <= b.index ? dimmed(PALETTE.moon, light) : dimmed(PALETTE.muted, light);
    ctx.beginPath();
    ctx.arc(604 + i * 36, 632, 6, 0, TAU);
    ctx.fill();
  }
  text(ctx, 'klik untuk selesai lebih cepat', 640, 668, 14, dimmed(PALETTE.muted, light));
}

function drawEnd(ctx, light) {
  ctx.fillStyle = 'rgba(11,14,30,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'Selamat tidur.', 640, 300, 44, dimmed(PALETTE.text, light), 'center', 300);
  text(ctx, 'Roda sudah pulang. Matikan layar, pejamkan mata.', 640, 360, 20, dimmed(PALETTE.muted, light));
  text(ctx, 'klik untuk main lagi', 640, 430, 18, dimmed(PALETTE.text, light));
}

/** Draw one frame of `world` on `ctx` (already scaled to FIELD). */
export function render(ctx, world) {
  const p = progress(world);
  const light = 1 - DIM.light * p;
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, dimmed(PALETTE.skyTop, 0.4 + 0.6 * light));
  sky.addColorStop(1, dimmed(PALETTE.skyBottom, 0.4 + 0.6 * light));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  drawStars(ctx, world, light);
  drawGuides(ctx, light);
  for (const seg of world.segments) drawSegment(ctx, world, seg, light);
  drawMoon(ctx, light);
  // Header: always legible, even when dim.
  text(ctx, 'LULLOCK', 640, 36, 22, dimmed(PALETTE.text, 0.5 + 0.5 * light), 'center', 300);
  if (world.phase === 'play') {
    const seg = world.segments[world.selected];
    const hint = seg.locked
      ? 'potong ini sudah pulang — pilih yang lain'
      : 'seret memutar, atau ← →  ·  makin redup makin dekat tidur';
    text(ctx, hint, 640, 700, 16, dimmed(PALETTE.muted, 0.5 + 0.5 * light));
    drawMoons(ctx, world, light);
  }
  if (world.phase === 'title') drawTitle(ctx, world, light);
  if (world.phase === 'breath') drawBreath(ctx, world, light);
  if (world.phase === 'end') drawEnd(ctx, light);
  // The dimming veil: the last of the wind-down, laid over everything.
  if (p > 0 && world.phase !== 'breath' && world.phase !== 'end') {
    ctx.fillStyle = `rgba(5,7,16,${0.28 * p})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}
