// screens.js — title, victory and defeat overlays over the live table.
import { W, H, INK, INK_DIM, BRASS, FONT, TITLE_FONT } from './config.js';
import { SUITS, SUIT_ORDER } from './suits.js';
import { drawSuitIcon, roundRect } from './card-art.js';

export const PLAY_BUTTON = { x: 515, y: 556, w: 260, h: 62 };
export const AGAIN_BUTTON = { x: 515, y: 548, w: 260, h: 62 };

function dimTable(ctx, alpha) {
  ctx.fillStyle = `rgba(5,14,18,${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

function bigButton(ctx, rect, label) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  g.addColorStop(0, '#f0c44e'); g.addColorStop(1, '#b57f1c');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffe9a8'; ctx.stroke();
  ctx.fillStyle = '#2a1c05';
  ctx.font = `bold 26px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function drawTitle(ctx, state) {
  dimTable(ctx, 0.45);
  roundRect(ctx, 300, 54, 690, 612, 24);
  ctx.fillStyle = 'rgba(8,26,32,0.94)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = BRASS; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK_DIM;
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('A  D U E L  O F  F O U R  S U I T S', 645, 102);
  ctx.fillStyle = '#ffd968';
  ctx.font = `bold 74px ${TITLE_FONT}`;
  ctx.fillText('Tide & Ember', 645, 162);
  ctx.fillStyle = INK;
  ctx.font = `19px ${FONT}`;
  ctx.fillText('Out-read The Cartographer across three lanes.', 645, 214);
  ctx.fillText('Its next card is always face-up — counter it.', 645, 242);
  // the four suits, shape + colour + verb
  SUIT_ORDER.forEach((suit, i) => {
    const x = 408 + i * 158;
    ctx.beginPath(); ctx.arc(x, 312, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = SUITS[suit].main; ctx.stroke();
    drawSuitIcon(ctx, suit, x, 312, 22);
    ctx.fillStyle = SUITS[suit].light;
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(SUITS[suit].name.toUpperCase(), x, 364);
    ctx.fillStyle = INK_DIM;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(SUITS[suit].beats ? `${SUITS[suit].verb} ${SUITS[SUITS[suit].beats].name}` : 'wild chain', x, 386);
  });
  ctx.fillStyle = INK;
  ctx.font = `16.5px ${FONT}`;
  const rules = [
    'Play cards into lanes · matching neighbours CHAIN for +1 power',
    'Winning suit hits for +2 · an open lane hits the hero directly',
    'Spark pings · Bloom heals · Shield blocks · Swift strikes first',
    'Mana grows each round · first hero to 0 life loses the duel',
  ];
  rules.forEach((line, i) => ctx.fillText(line, 645, 430 + i * 27));
  bigButton(ctx, PLAY_BUTTON, '▶  START DUEL');
  ctx.fillStyle = INK_DIM;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('Mouse or keys 1-5 + Q W E · ENTER ends turn · M mute', 645, 644);
}

function statGrid(ctx, state) {
  const rows = [
    ['Rounds fought', String(state.round)],
    ['Damage dealt', String(state.you.damageDealt)],
    ['Cards played', String(state.you.played)],
    ['Your life left', String(Math.max(0, state.you.life))],
    ['Cartographer life', String(Math.max(0, state.opp.life))],
  ];
  rows.forEach(([label, value], i) => {
    const y = 348 + i * 36;
    ctx.fillStyle = INK_DIM;
    ctx.font = `16px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, 490, y);
    ctx.fillStyle = INK;
    ctx.font = `bold 19px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, 800, y);
  });
  ctx.textAlign = 'center';
}

export function drawGameOver(ctx, state) {
  const won = state.winner === 'you';
  dimTable(ctx, won ? 0.35 : 0.62);
  roundRect(ctx, 360, 84, 570, 556, 24);
  ctx.fillStyle = won ? 'rgba(24,34,14,0.94)' : 'rgba(34,14,14,0.94)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = won ? '#ffd968' : '#e2483d';
  ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  drawSuitIcon(ctx, won ? 'star' : 'ember', 645, 156, 34);
  ctx.fillStyle = won ? '#ffd968' : '#ff8a75';
  ctx.font = `bold 76px ${TITLE_FONT}`;
  ctx.fillText(won ? 'VICTORY' : 'DEFEAT', 645, 238);
  ctx.fillStyle = INK;
  ctx.font = `19px ${FONT}`;
  ctx.fillText(won
    ? 'The Cartographer folds its map. The lanes are yours.'
    : 'The Cartographer inks your last lane and closes the atlas.', 645, 292);
  statGrid(ctx, state);
  bigButton(ctx, AGAIN_BUTTON, '↻  DUEL AGAIN');
}
