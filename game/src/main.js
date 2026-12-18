// main.js — game loop and turn flow: your move, the clash, its reply.
import { LANES, OPP_ROW_Y, YOU_ROW_Y, MAX_MANA, lerp } from './config.js';
import { createDuel, setBanner, burst } from './duel-state.js';
import { drawCards } from './deck.js';
import { playCard, clashLane, checkWinner } from './combat.js';
import { planIntent, aiPlayOne } from './opponent-ai.js';
import { drawTable, handCardPos } from './table-render.js';
import { drawTitle, drawGameOver } from './screens.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('table');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
const shot = params.get('shot');

let state = createDuel(seed);
if (shot) applyShot(state, shot);

function queue(delay, fn) {
  state.queue.push({ delay, fn });
}

function finishIfWon() {
  const winner = checkWinner(state);
  if (!winner) return false;
  state.winner = winner;
  state.phase = 'over';
  state.queue = [];
  setBanner(state, winner === 'you' ? 'VICTORY' : 'DEFEAT');
  playSound(state, winner === 'you' ? 'win' : 'lose');
  if (winner === 'you') {
    for (let i = 0; i < 5; i++) {
      burst(state, 300 + i * 170, 180 + (i % 2) * 120,
        ['#ffd968', '#43b968', '#3d8fe2', '#e2483d'][i % 4], 26);
    }
  }
  return true;
}

function beginPlayerTurn(first = false) {
  state.phase = 'player';
  state.clashLane = -1;
  state.selected = -1;
  state.you.maxMana = Math.min(MAX_MANA, state.round);
  state.you.mana = state.you.maxMana;
  state.opp.maxMana = Math.min(MAX_MANA, state.round);
  state.opp.mana = state.opp.maxMana;
  if (!first) {
    drawCards(state, 'you', 1);
    drawCards(state, 'opp', 1);
    playSound(state, 'draw');
  }
  planIntent(state);
  state.message = state.intent
    ? 'Its intent is face-up. Click a card, then a lane.'
    : 'Click a card, then a lane. ENTER ends your turn.';
  if (finishIfWon()) return;
}

function aiTurn() {
  state.phase = 'ai';
  state.message = 'The Cartographer plays its intent…';
  const step = () => {
    if (finishIfWon()) return;
    if (aiPlayOne(state)) {
      queue(0.75, step);
    } else {
      queue(0.55, () => {
        state.round += 1;
        setBanner(state, `ROUND ${state.round}`);
        beginPlayerTurn();
      });
    }
  };
  queue(0.6, step);
}

const actions = {
  startDuel() {
    state.round = 1;
    setBanner(state, 'ROUND 1');
    beginPlayerTurn(true);
    playSound(state, 'play');
  },
  restart() {
    const muted = state.muted;
    const fresh = createDuel(seed + Math.floor(Math.random() * 100000));
    Object.assign(state, fresh);
    state.muted = muted;
    actions.startDuel();
  },
  playSelected(lane) {
    if (state.phase !== 'player' || state.selected < 0) return;
    const card = state.you.hand[state.selected];
    if (state.you.board[lane]) {
      state.message = `Lane ${lane + 1} is occupied — pick an open lane.`;
      return;
    }
    if (playCard(state, 'you', state.selected, lane)) {
      state.selected = -1;
      state.message = `${card.name} takes lane ${lane + 1}. Play more or END TURN.`;
      if (finishIfWon()) return;
    }
  },
  endTurn() {
    if (state.phase !== 'player') return;
    state.phase = 'clash';
    state.selected = -1;
    state.message = 'The lanes clash…';
    setBanner(state, 'CLASH!');
    for (let lane = 0; lane < 3; lane++) {
      queue(lane === 0 ? 0.55 : 0.7, () => {
        clashLane(state, lane);
        finishIfWon();
      });
    }
    queue(0.7, () => {
      state.clashLane = -1;
      if (!finishIfWon()) aiTurn();
    });
  },
};

attachInput(canvas, state, actions);

function layoutCards(dt) {
  const k = Math.min(1, dt * 10);
  const settle = (card, tx, ty) => {
    if (card.x === 0 && card.y === 0) { card.x = tx; card.y = ty; }
    card.x = lerp(card.x, tx, k);
    card.y = lerp(card.y, ty, k);
    card.flip = Math.min(1, card.flip + dt * 3.2);
    card.lunge = Math.max(0, card.lunge - dt * 2.4);
    card.hurt = Math.max(0, card.hurt - dt * 2.2);
  };
  state.you.hand.forEach((card, i) => {
    const p = handCardPos(state, i);
    settle(card, p.x, p.y);
  });
  for (const [side, cy] of [['you', YOU_ROW_Y], ['opp', OPP_ROW_Y]]) {
    state[side].board.forEach((card, lane) => {
      if (card) settle(card, LANES[lane], cy);
    });
  }
  state.opp.hand.forEach((card) => { card.flip = Math.min(1, card.flip + dt * 3); });
}

function update(dt) {
  state.time += dt;
  if (!shot) {
    if (state.queue.length) {
      const job = state.queue[0];
      job.delay -= dt;
      if (job.delay <= 0) {
        state.queue.shift();
        job.fn();
      }
    }
    state.bannerT = Math.max(0, state.bannerT - dt);
    for (const f of state.floaters) f.t += dt;
    state.floaters = state.floaters.filter((f) => f.t < 1.5);
    for (const p of state.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    state.particles = state.particles.filter((p) => p.t < p.life);
    for (const side of ['you', 'opp']) {
      const hero = state[side];
      hero.shownLife = lerp(hero.shownLife, Math.max(0, hero.life), Math.min(1, dt * 5));
    }
    layoutCards(dt);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawTable(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state);
  if (state.phase === 'over') drawGameOver(ctx, state);
  window.__tideEmber = {
    phase: state.phase, round: state.round,
    youLife: state.you.life, oppLife: state.opp.life,
    hand: state.you.hand.length, winner: state.winner,
  };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
