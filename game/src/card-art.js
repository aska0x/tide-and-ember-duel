// card-art.js — drawing one card: frame, suit shape, creature, numbers.
// Big numerals first: a card must read at thumbnail size.
import { FONT, INK } from './config.js';
import { SUITS } from './suits.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The suit shapes: flame, leaf, droplet, diamond.
export function drawSuitIcon(ctx, suit, x, y, size, colour) {
  const s = SUITS[suit];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour || s.main;
  ctx.strokeStyle = colour || s.main;
  if (s.shape === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.75, -size * 0.25, size * 0.7, size * 0.45, 0, size * 0.9);
    ctx.bezierCurveTo(-size * 0.7, size * 0.45, -size * 0.75, -size * 0.25, 0, -size);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.25);
    ctx.bezierCurveTo(size * 0.35, size * 0.15, size * 0.3, size * 0.5, 0, size * 0.72);
    ctx.bezierCurveTo(-size * 0.3, size * 0.5, -size * 0.35, size * 0.15, 0, -size * 0.25);
    ctx.fill();
  } else if (s.shape === 'leaf') {
    ctx.rotate(-0.6);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.85, -size * 0.4, size * 0.7, size * 0.6, 0, size);
    ctx.bezierCurveTo(-size * 0.7, size * 0.6, -size * 0.85, -size * 0.4, 0, -size);
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,20,0.55)';
    ctx.lineWidth = Math.max(1.5, size * 0.12);
    ctx.beginPath(); ctx.moveTo(0, -size * 0.85); ctx.lineTo(0, size * 0.9); ctx.stroke();
  } else if (s.shape === 'droplet') {
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.bezierCurveTo(size * 0.55, -size * 0.1, size * 0.8, size * 0.25, size * 0.8, size * 0.45);
    ctx.bezierCurveTo(size * 0.8, size * 0.95, -size * 0.8, size * 0.95, -size * 0.8, size * 0.45);
    ctx.bezierCurveTo(-size * 0.8, size * 0.25, -size * 0.55, -size * 0.1, 0, -size);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.3, size * 0.35, size * 0.16, size * 0.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -size); ctx.lineTo(size * 0.62, 0); ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.62, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.55); ctx.lineTo(size * 0.3, 0); ctx.lineTo(0, size * 0.55);
    ctx.lineTo(-size * 0.3, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Simple creature silhouettes, one motif per card, all drawn in code.
function drawCreature(ctx, card, x, y, w, h) {
  const s = SUITS[card.suit];
  const cx = x + w / 2;
  const cy = y + h / 2;
  const u = w / 100;
  ctx.save();
  // backdrop glow + ground
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.62);
  grad.addColorStop(0, s.light);
  grad.addColorStop(1, s.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(cx, y + h - 7 * u, w * 0.34, 6 * u, 0, 0, Math.PI * 2); ctx.fill();
  drawSuitIcon(ctx, card.suit, cx, cy - 4 * u, 30 * u, 'rgba(255,255,255,0.30)');
  ctx.fillStyle = 'rgba(16,20,26,0.88)';
  ctx.strokeStyle = 'rgba(16,20,26,0.88)';
  const body = (rx, ry, dy = 8) => {
    ctx.beginPath(); ctx.ellipse(cx, cy + dy * u, rx * u, ry * u, 0, 0, Math.PI * 2); ctx.fill();
  };
  const head = (r, dx = 0, dy = -14) => {
    ctx.beginPath(); ctx.arc(cx + dx * u, cy + dy * u, r * u, 0, Math.PI * 2); ctx.fill();
  };
  const tri = (x1, y1, x2, y2, x3, y3) => {
    ctx.beginPath();
    ctx.moveTo(cx + x1 * u, cy + y1 * u); ctx.lineTo(cx + x2 * u, cy + y2 * u);
    ctx.lineTo(cx + x3 * u, cy + y3 * u); ctx.closePath(); ctx.fill();
  };
  const eyes = (dx = 7, dy = -15, gap = 7) => {
    ctx.fillStyle = '#ffe9a8';
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + (dx * 0 + sgn * gap) * u, cy + dy * u, 2.4 * u, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(16,20,26,0.88)';
  };
  switch (card.art) {
    case 'imp': body(17, 20); head(13); tri(-13, -20, -24, -34, -4, -26);
      tri(13, -20, 24, -34, 4, -26); tri(14, 18, 30, 6, 20, 26); eyes(); break;
    case 'hound': body(26, 15, 12); head(12, 24, -2); tri(16, -12, 12, -26, 26, -14);
      tri(-24, 4, -38, -10, -28, 16); eyes(0, -3, 5); break;
    case 'knight': body(19, 24); head(12, 0, -20);
      ctx.fillRect(cx - 3 * u, cy - 42 * u, 6 * u, 16 * u);
      tri(20, -6, 34, 26, 14, 26); eyes(0, -20, 5); break;
    case 'phoenix': body(15, 22, 10); head(10, 0, -18);
      tri(-12, -8, -42, -30, -30, 8); tri(12, -8, 42, -30, 30, 8);
      tri(-8, 28, 0, 44, 8, 28); eyes(0, -18, 4); break;
    case 'sprite': body(13, 18); head(11);
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#dff3ff';
      ctx.beginPath(); ctx.ellipse(cx - 20 * u, cy - 8 * u, 16 * u, 7 * u, -0.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 20 * u, cy - 8 * u, 16 * u, 7 * u, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; eyes(); break;
    case 'serpent': case 'leviathan': {
      ctx.lineWidth = 13 * u; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 34 * u, cy + 26 * u);
      ctx.bezierCurveTo(cx - 10 * u, cy - 6 * u, cx + 8 * u, cy + 30 * u, cx + 22 * u, cy - 8 * u);
      ctx.stroke(); head(11, 26, -14); tri(18, -22, 30, -36, 34, -18); eyes(0, -14, 4); break;
    }
    case 'warden': body(20, 26); head(12, 0, -22);
      tri(-16, -30, 0, -46, 16, -30); tri(-24, 0, -36, 30, -14, 30); eyes(0, -22, 5); break;
    case 'cub': body(20, 16, 14); head(14, 0, -8);
      tri(-12, -18, -16, -32, -2, -22); tri(12, -18, 16, -32, 2, -22); eyes(0, -9, 6); break;
    case 'oracle': body(16, 24); head(12, 0, -20);
      ctx.beginPath(); ctx.ellipse(cx, cy - 30 * u, 24 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
      eyes(0, -20, 5); break;
    case 'stag': body(25, 15, 12); head(11, 24, -8);
      ctx.lineWidth = 4 * u; ctx.lineCap = 'round';
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + (24 + sgn * 4) * u, cy - 16 * u);
        ctx.lineTo(cx + (24 + sgn * 14) * u, cy - 38 * u);
        ctx.moveTo(cx + (24 + sgn * 9) * u, cy - 27 * u);
        ctx.lineTo(cx + (24 + sgn * 20) * u, cy - 30 * u);
        ctx.stroke();
      }
      eyes(0, -8, 4); break;
    case 'treant': ctx.fillRect(cx - 10 * u, cy - 6 * u, 20 * u, 38 * u);
      head(17, 0, -18); tri(-14, -24, -34, -42, -6, -34); tri(14, -24, 34, -42, 6, -34);
      eyes(0, -18, 7); break;
    case 'fox': body(24, 14, 12); head(12, 24, -4);
      tri(14, -12, 16, -28, 26, -14); tri(28, -12, 34, -26, 36, -8);
      tri(-22, 6, -42, -6, -30, 22); eyes(0, -4, 5); break;
    case 'archer': body(15, 24); head(11, -4, -22);
      tri(-18, -18, -4, -42, 10, -18);
      ctx.lineWidth = 4.5 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx + 16 * u, cy - 4 * u, 26 * u, -1.25, 1.25); ctx.stroke();
      ctx.lineWidth = 2 * u;
      ctx.beginPath(); ctx.moveTo(cx + 24 * u, cy - 28 * u); ctx.lineTo(cx + 24 * u, cy + 20 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 6 * u, cy - 4 * u); ctx.lineTo(cx + 34 * u, cy - 4 * u); ctx.stroke();
      tri(34, -8, 44, -4, 34, 0);
      eyes(0, -22, 5); break;
    case 'golem': body(24, 26, 8); head(12, 0, -24);
      ctx.fillRect(cx - 38 * u, cy - 12 * u, 13 * u, 34 * u);
      ctx.fillRect(cx + 25 * u, cy - 12 * u, 13 * u, 34 * u); eyes(0, -24, 5); break;
    case 'dragon': body(24, 15, 14); head(11, 26, -6);
      tri(32, -12, 48, -4, 32, 2);
      tri(18, -14, 14, -28, 26, -16);
      tri(-8, 2, -30, -34, 2, -12);
      tri(-22, 18, -44, 34, -16, 32);
      ctx.lineWidth = 5 * u; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + 14 * u, cy + 24 * u); ctx.lineTo(cx + 14 * u, cy + 38 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 14 * u, cy + 24 * u); ctx.lineTo(cx - 14 * u, cy + 38 * u); ctx.stroke();
      eyes(0, -7, 4); break;
    default: body(18, 20); head(12); eyes();
  }
  ctx.restore();
}

function statBadge(ctx, x, y, r, fill, label, value, hurt) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(10,16,20,0.85)'; ctx.stroke();
  ctx.fillStyle = hurt ? '#ff8a75' : '#fff7e0';
  ctx.font = `bold ${Math.round(r * 1.25)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y + 1);
  ctx.font = `bold ${Math.round(r * 0.52)}px ${FONT}`;
  ctx.fillStyle = 'rgba(74,52,24,0.95)';
  ctx.fillText(label, x, y + r + 8);
  ctx.restore();
}

// opts: {lift, dim, glow, bonus} — bonus shows effective power when chained.
export function drawCard(ctx, card, cx, cy, w, h, opts = {}) {
  const s = SUITS[card.suit];
  const flip = Math.max(0.08, Math.min(1, card.flip));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip * (opts.scale || 1), opts.scale || 1);
  ctx.rotate(opts.tilt || 0);
  const x = -w / 2, y = -h / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.lift ? 22 : 10;
  ctx.shadowOffsetY = opts.lift ? 12 : 5;
  roundRect(ctx, x, y, w, h, 12);
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fdf6e0');
  face.addColorStop(1, '#e9dcbc');
  ctx.fillStyle = face; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.glow ? 4 : 2.5;
  ctx.strokeStyle = opts.glow ? '#ffd968' : s.dark;
  ctx.stroke();
  // suit header band
  ctx.save();
  roundRect(ctx, x, y, w, h, 12); ctx.clip();
  ctx.fillStyle = s.main; ctx.fillRect(x, y, w, h * 0.17);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x, y + h * 0.17 - 3, w, 3);
  ctx.restore();
  drawSuitIcon(ctx, card.suit, x + w - 17, y + h * 0.085, 11);
  // name
  ctx.fillStyle = '#fff7e0';
  ctx.font = `bold ${Math.max(12, Math.round(w * 0.108))}px ${FONT}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(card.name, x + 30, y + h * 0.088, w - 58);
  // cost orb
  ctx.beginPath(); ctx.arc(x + 16, y + h * 0.085, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#173a5e'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#b3dcff'; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 16px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(String(card.cost), x + 16, y + h * 0.088);
  // art window
  const ax = x + 8, ay = y + h * 0.20, aw = w - 16, ah = h * 0.46;
  ctx.save();
  roundRect(ctx, ax, ay, aw, ah, 8); ctx.clip();
  drawCreature(ctx, card, ax, ay, aw, ah);
  ctx.restore();
  roundRect(ctx, ax, ay, aw, ah, 8);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(60,44,20,0.5)'; ctx.stroke();
  // keyword pill
  const kw = card.text.toUpperCase();
  ctx.font = `bold ${Math.max(10, Math.round(w * 0.085))}px ${FONT}`;
  const kwW = Math.min(w - 16, ctx.measureText(kw).width + 18);
  roundRect(ctx, -kwW / 2, y + h * 0.672, kwW, h * 0.095, 8);
  ctx.fillStyle = s.dark; ctx.fill();
  ctx.fillStyle = s.light; ctx.textAlign = 'center';
  ctx.fillText(kw, 0, y + h * 0.722);
  // power / guard
  const shownPower = opts.bonus ? card.power + opts.bonus : card.power;
  statBadge(ctx, x + 24, y + h - 38, 17, '#a8321f', 'POWER', shownPower, opts.bonus > 0);
  statBadge(ctx, x + w - 24, y + h - 38, 17, '#1d5c8a', 'GUARD',
    card.guard, card.guard < card.maxGuard);
  if (card.shieldUp) {
    ctx.beginPath(); ctx.arc(x + w - 24, y + h - 38, 22, 0, Math.PI * 2);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#57b6ff'; ctx.stroke();
  }
  if (opts.dim) {
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = 'rgba(8,14,18,0.45)'; ctx.fill();
  }
  if (card.hurt > 0) {
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = `rgba(226,72,61,${0.35 * card.hurt})`; ctx.fill();
  }
  ctx.restore();
}

// Face-down card back with the four-suit compass.
export function drawCardBack(ctx, cx, cy, w, h, tilt = 0) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(tilt);
  const x = -w / 2, y = -h / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#14424d'); g.addColorStop(1, '#0a242e');
  ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#d9a84e'; ctx.stroke();
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 8);
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(217,168,78,0.6)'; ctx.stroke();
  drawSuitIcon(ctx, 'ember', 0, -h * 0.22, w * 0.16);
  drawSuitIcon(ctx, 'tide', 0, h * 0.22, w * 0.16);
  drawSuitIcon(ctx, 'grove', -w * 0.24, 0, w * 0.16);
  drawSuitIcon(ctx, 'star', w * 0.24, 0, w * 0.16);
  ctx.fillStyle = INK;
  ctx.font = `bold ${Math.round(w * 0.13)}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('T&E', 0, 0);
  ctx.restore();
}
