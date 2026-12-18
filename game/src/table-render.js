// table-render.js — the felt, lanes, hands, heroes, intent and HUD.
import {
  W, H, LANES, OPP_ROW_Y, YOU_ROW_Y, BOARD_W, BOARD_H, HAND_W, HAND_H, HAND_Y,
  INK, INK_DIM, BRASS, PANEL, PANEL_EDGE, FONT, TITLE_FONT, clamp,
} from './config.js';
import { SUITS, SUIT_ORDER, advantageOf, suitsChain } from './suits.js';
import { drawCard, drawCardBack, drawSuitIcon, roundRect } from './card-art.js';
import { intentCard } from './opponent-ai.js';
import { effectivePower } from './combat.js';

export const END_TURN = { x: 38, y: 622, w: 184, h: 56 };
export const LANE_KEYS = ['Q', 'W', 'E'];

export function handCardPos(state, i) {
  const n = state.you.hand.length;
  const spacing = Math.min(122, 600 / Math.max(1, n));
  const x = 645 + (i - (n - 1) / 2) * spacing;
  let y = HAND_Y;
  if (i === state.selected) y -= 34;
  else if (i === state.hover) y -= 20;
  const tilt = (i - (n - 1) / 2) * 0.045;
  return { x, y, tilt };
}

function panel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = PANEL; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = PANEL_EDGE; ctx.stroke();
}

function drawFelt(ctx, state) {
  const g = ctx.createRadialGradient(645, 340, 120, 645, 360, 820);
  g.addColorStop(0, '#17616b');
  g.addColorStop(0.55, '#0f454f');
  g.addColorStop(1, '#082a33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // woven flecks
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let i = 0; i < 260; i++) {
    const x = (i * 173) % W;
    const y = (i * 271) % H;
    ctx.fillRect(x, y, 14, 2);
  }
  // brass-rimmed centre medallion
  ctx.save();
  ctx.strokeStyle = 'rgba(217,168,78,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(645, 325, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(645, 325, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 0.16;
  drawSuitIcon(ctx, 'ember', 645, 252, 26);
  drawSuitIcon(ctx, 'tide', 645, 398, 26);
  drawSuitIcon(ctx, 'grove', 572, 325, 26);
  drawSuitIcon(ctx, 'star', 718, 325, 26);
  ctx.restore();
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.font = `bold 21px ${TITLE_FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('T I D E  &  E M B E R', 645, 30);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = INK_DIM;
  ctx.fillText(`ROUND ${state.round}  ·  first hero to 0 life loses`, 645, 52);
}

function drawHero(ctx, hero, x, y, isYou) {
  panel(ctx, x, y, 224, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = `bold ${isYou ? 24 : 19}px ${FONT}`;
  ctx.fillText(hero.name, x + 16, y + 24, 150);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = INK_DIM;
  ctx.fillText(hero.title, x + 16, y + 46, 196);
  // life heart + number
  ctx.fillStyle = '#e2483d';
  ctx.beginPath();
  const hx = x + 30, hy = y + 84;
  ctx.moveTo(hx, hy + 13);
  ctx.bezierCurveTo(hx - 20, hy - 4, hx - 9, hy - 18, hx, hy - 6);
  ctx.bezierCurveTo(hx + 9, hy - 18, hx + 20, hy - 4, hx, hy + 13);
  ctx.fill();
  ctx.fillStyle = hero.life <= 6 ? '#ff8a75' : INK;
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(String(Math.max(0, hero.life)), x + 56, y + 84);
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillStyle = INK_DIM;
  ctx.fillText('LIFE', x + 56 + (hero.life >= 10 ? 44 : 26), y + 92);
  // life bar
  roundRect(ctx, x + 134, y + 72, 74, 12, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
  const frac = clamp(hero.shownLife / 20, 0, 1);
  if (frac > 0) {
    roundRect(ctx, x + 134, y + 72, 74 * frac, 12, 6);
    ctx.fillStyle = hero.life <= 6 ? '#e2483d' : '#43b968'; ctx.fill();
  }
  // mana pips
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x + 140 + i * 13, y + 100, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = i < hero.mana ? '#57b6ff' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(179,220,255,0.7)'; ctx.stroke();
  }
}

function drawSuitWheel(ctx, x, y) {
  panel(ctx, x, y, 224, 238);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = BRASS;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('SUIT WHEEL  ·  +2 POWER', x + 112, y + 15);
  const cx = x + 112, cy = y + 122;
  const spots = { ember: [cx, cy - 58], grove: [cx + 62, cy + 34],
    tide: [cx - 62, cy + 34], star: [cx, cy + 6] };
  ctx.strokeStyle = 'rgba(244,234,210,0.55)';
  ctx.lineWidth = 2;
  for (const [a, b] of [['ember', 'grove'], ['grove', 'tide'], ['tide', 'ember']]) {
    const [x1, y1] = spots[a]; const [x2, y2] = spots[b];
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.fillStyle = 'rgba(244,234,210,0.8)';
    ctx.beginPath();
    ctx.moveTo(x2 - Math.cos(ang) * 20, y2 - Math.sin(ang) * 20);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * 32, y2 - Math.sin(ang - 0.45) * 32);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * 32, y2 - Math.sin(ang + 0.45) * 32);
    ctx.closePath(); ctx.fill();
  }
  for (const suit of SUIT_ORDER) {
    const [sx, sy] = spots[suit];
    ctx.beginPath(); ctx.arc(sx, sy, 21, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,24,30,0.9)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = SUITS[suit].main; ctx.stroke();
    drawSuitIcon(ctx, suit, sx, sy, 13);
    ctx.fillStyle = INK;
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText(SUITS[suit].name.toUpperCase(), sx, suit === 'ember' ? sy - 31 : sy + 32);
  }
  ctx.font = `11.5px ${FONT}`;
  ctx.fillStyle = INK_DIM;
  ctx.fillText('Ember burns Grove · Grove roots Tide', x + 112, y + 208);
  ctx.fillText('Tide douses Ember · Star chains with all', x + 112, y + 226);
}

function drawLaneSlots(ctx, state) {
  for (let lane = 0; lane < 3; lane++) {
    const cx = LANES[lane];
    for (const [side, cy] of [['opp', OPP_ROW_Y], ['you', YOU_ROW_Y]]) {
      const empty = !state[side].board[lane];
      const playable = side === 'you' && empty && state.phase === 'player' &&
        state.selected >= 0;
      roundRect(ctx, cx - BOARD_W / 2 - 6, cy - BOARD_H / 2 - 6, BOARD_W + 12, BOARD_H + 12, 16);
      ctx.fillStyle = playable ? 'rgba(255,217,104,0.16)' : 'rgba(0,0,0,0.20)';
      ctx.fill();
      ctx.lineWidth = playable ? 3 : 1.5;
      ctx.strokeStyle = playable ? '#ffd968' : 'rgba(217,168,78,0.4)';
      ctx.setLineDash(empty ? [7, 6] : []);
      ctx.stroke();
      ctx.setLineDash([]);
      if (empty && side === 'you') {
        ctx.fillStyle = playable ? '#ffd968' : 'rgba(244,234,210,0.45)';
        ctx.font = `bold ${playable ? 17 : 13}px ${FONT}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(playable ? `PLAY HERE  [${LANE_KEYS[lane]}]` : `LANE ${lane + 1}  [${LANE_KEYS[lane]}]`,
          cx, cy);
      }
      if (empty && side === 'opp') {
        ctx.fillStyle = 'rgba(244,234,210,0.4)';
        ctx.font = `bold 13px ${FONT}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`OPEN LANE ${lane + 1}`, cx, cy);
      }
    }
    // clash marker between the rows
    const both = state.you.board[lane] && state.opp.board[lane];
    ctx.beginPath(); ctx.arc(cx, 325, 15, 0, Math.PI * 2);
    ctx.fillStyle = state.clashLane === lane ? '#e2483d' : 'rgba(10,26,30,0.85)';
    ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = BRASS; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(both ? 'VS' : String(lane + 1), cx, 326);
  }
}

function drawChainLinks(ctx, state) {
  for (const [side, cy] of [['opp', OPP_ROW_Y], ['you', YOU_ROW_Y]]) {
    const board = state[side].board;
    for (let lane = 0; lane < 2; lane++) {
      const a = board[lane], b = board[lane + 1];
      if (!a || !b || !suitsChain(a.suit, b.suit)) continue;
      const x1 = LANES[lane] + BOARD_W / 2, x2 = LANES[lane + 1] - BOARD_W / 2;
      ctx.save();
      ctx.strokeStyle = '#ffd968'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255,217,104,0.8)'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(x1, cy); ctx.lineTo(x2, cy); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc((x1 + x2) / 2, cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#7e5c10'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffd968'; ctx.stroke();
      ctx.fillStyle = '#fff7e0';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('+1', (x1 + x2) / 2, cy + 1);
      ctx.restore();
    }
  }
}

function drawBoardCards(ctx, state) {
  for (const [side, cy] of [['opp', OPP_ROW_Y], ['you', YOU_ROW_Y]]) {
    for (let lane = 0; lane < 3; lane++) {
      const card = state[side].board[lane];
      if (!card) continue;
      const foe = state[side === 'you' ? 'opp' : 'you'].board[lane];
      const bonus = effectivePower(state, side, lane) - card.power;
      const lungeY = card.lunge * (side === 'you' ? -26 : 26);
      drawCard(ctx, card, card.x, card.y + lungeY, BOARD_W, BOARD_H,
        { bonus, glow: state.clashLane === lane });
      if (foe && advantageOf(card.suit, foe.suit) > 0) {
        const bx = LANES[lane] + BOARD_W / 2 - 4;
        const by = cy - BOARD_H / 2 + 8;
        ctx.beginPath(); ctx.arc(bx, by, 17, 0, Math.PI * 2);
        ctx.fillStyle = SUITS[card.suit].main; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff7e0'; ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = `bold 13px ${FONT}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+2', bx, by + 1);
      }
    }
  }
}

function drawOpponentHand(ctx, state) {
  const n = state.opp.hand.length;
  const spacing = Math.min(54, 330 / Math.max(1, n));
  for (let i = 0; i < n; i++) {
    const x = 645 + (i - (n - 1) / 2) * spacing;
    drawCardBack(ctx, x, 104, 50, 70, (i - (n - 1) / 2) * 0.06);
  }
  ctx.fillStyle = INK_DIM;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`OPPONENT HAND · ${n}`, 392, 104);
}

function drawIntent(ctx, state) {
  const x = 1038, y = 16;
  panel(ctx, x, y, 224, 352);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff9d8a';
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText('⚠ OPPONENT INTENT', x + 112, y + 24);
  const card = intentCard(state);
  if (card && state.intent) {
    ctx.fillStyle = INK_DIM;
    ctx.font = `12.5px ${FONT}`;
    ctx.fillText('Committed face-up. Counter it!', x + 112, y + 46);
    drawCard(ctx, card, x + 112, y + 176, 148, 206, { glow: true });
    ctx.fillStyle = '#ffd968';
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(`→ PLAYS INTO LANE ${state.intent.lane + 1}`, x + 112, y + 308);
    ctx.fillStyle = INK_DIM;
    ctx.font = `12.5px ${FONT}`;
    ctx.fillText('after your clash', x + 112, y + 330);
    // dashed arrow from panel to the threatened lane slot
    const tx = LANES[state.intent.lane] + BOARD_W / 2 + 14;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,157,138,0.85)';
    ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(x, y + 220);
    ctx.quadraticCurveTo((x + tx) / 2, y + 150, tx, OPP_ROW_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ff9d8a';
    ctx.beginPath();
    ctx.moveTo(tx - 14, OPP_ROW_Y);
    ctx.lineTo(tx + 2, OPP_ROW_Y - 8);
    ctx.lineTo(tx + 2, OPP_ROW_Y + 8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = INK_DIM;
    ctx.font = `13px ${FONT}`;
    ctx.fillText('No committed play.', x + 112, y + 80);
    ctx.fillText('The Cartographer is', x + 112, y + 104);
    ctx.fillText('watching your lanes…', x + 112, y + 126);
    drawCardBack(ctx, x + 112, y + 216, 110, 154);
  }
}

function drawScorePanel(ctx, state) {
  const x = 1038, y = 382;
  panel(ctx, x, y, 224, 322);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = BRASS;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('DUEL LEDGER', x + 18, y + 24);
  const rows = [
    ['Round', String(state.round)],
    ['Damage dealt', String(state.you.damageDealt)],
    ['Cards played', String(state.you.played)],
    ['Your deck', String(state.you.deck.length)],
    ['Opponent deck', String(state.opp.deck.length)],
    ['Suit advantage', '+2 power'],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 54 + i * 27;
    ctx.fillStyle = INK_DIM;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(label, x + 18, ry);
    ctx.fillStyle = INK;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(value, x + 206, ry);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = INK_DIM;
  ctx.font = `12.5px ${FONT}`;
  const help = ['Click card → click lane', 'Keys 1-5 pick · Q W E lane',
    'ENTER ends turn · M mute', 'Empty lane = hero takes',
    'the full hit. Hold cards', 'to chain suits next round.'];
  help.forEach((line, i) => ctx.fillText(line, x + 18, y + 226 + i * 16));
}

function drawYourHand(ctx, state) {
  ctx.fillStyle = INK_DIM;
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`YOUR HAND · ${state.you.hand.length} CARDS`, 305, 528);
  const order = state.you.hand.map((_, i) => i)
    .sort((a, b) => (a === state.selected ? 1 : 0) - (b === state.selected ? 1 : 0));
  for (const i of order) {
    const card = state.you.hand[i];
    const pos = handCardPos(state, i);
    drawCard(ctx, card, card.x, card.y, HAND_W, HAND_H, {
      tilt: pos.tilt,
      lift: i === state.selected || i === state.hover,
      glow: i === state.selected,
      dim: card.cost > state.you.mana && state.phase === 'player',
    });
    ctx.beginPath();
    ctx.arc(pos.x - HAND_W / 2 + 14, pos.y + HAND_H / 2 - 14, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(10,26,30,0.9)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = BRASS; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillText(String(i + 1), pos.x - HAND_W / 2 + 14, pos.y + HAND_H / 2 - 13);
  }
}

function drawEndTurn(ctx, state) {
  const active = state.phase === 'player';
  const { x, y, w, h } = END_TURN;
  roundRect(ctx, x, y, w, h, 14);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (active) { g.addColorStop(0, '#e8b93d'); g.addColorStop(1, '#b57f1c'); }
  else { g.addColorStop(0, '#4a555c'); g.addColorStop(1, '#2c3439'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = active ? '#ffe9a8' : 'rgba(255,255,255,0.25)';
  ctx.stroke();
  ctx.fillStyle = active ? '#2a1c05' : INK_DIM;
  ctx.font = `bold 21px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(active ? 'END TURN  ⏎' : (state.phase === 'clash' || state.phase === 'ai' ? 'CLASHING…' : 'END TURN'), x + w / 2, y + h / 2 + 1);
  ctx.fillStyle = INK;
  ctx.font = `13.5px ${FONT}`;
  ctx.textAlign = 'left';
  const words = state.message.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > 200 && lines.length < 3) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  lines.forEach((line, i) => ctx.fillText(line, 38, 548 + i * 19));
}

export function drawTable(ctx, state) {
  drawFelt(ctx, state);
  drawLaneSlots(ctx, state);
  drawChainLinks(ctx, state);
  drawBoardCards(ctx, state);
  drawOpponentHand(ctx, state);
  drawHero(ctx, state.opp, 18, 16, false);
  drawSuitWheel(ctx, 18, 146);
  drawHero(ctx, state.you, 18, 396, true);
  drawIntent(ctx, state);
  drawScorePanel(ctx, state);
  drawYourHand(ctx, state);
  drawEndTurn(ctx, state);
  // particles + floaters
  for (const p of state.particles) {
    ctx.globalAlpha = clamp(1 - p.t / p.life, 0, 1);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = clamp(1.4 - f.t, 0, 1);
    ctx.font = `bold ${f.big ? 30 : 19}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,16,20,0.85)';
    ctx.strokeText(f.text, f.x, f.y - f.t * 46);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.text, f.x, f.y - f.t * 46);
  }
  ctx.globalAlpha = 1;
  if (state.bannerT > 0 && state.banner) {
    const a = clamp(state.bannerT, 0, 1);
    ctx.globalAlpha = a;
    roundRect(ctx, 415, 288, 460, 64, 16);
    ctx.fillStyle = 'rgba(8,20,26,0.88)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = BRASS; ctx.stroke();
    ctx.fillStyle = '#ffd968';
    ctx.font = `bold 30px ${TITLE_FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.banner, 645, 321);
    ctx.globalAlpha = 1;
  }
}
