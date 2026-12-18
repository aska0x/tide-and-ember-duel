// input.js — mouse and keyboard: pick a card, pick a lane, end the turn.
import { W, H, LANES, YOU_ROW_Y, BOARD_W, BOARD_H, HAND_W, HAND_H } from './config.js';
import { END_TURN, handCardPos } from './table-render.js';
import { PLAY_BUTTON, AGAIN_BUTTON } from './screens.js';
import { playSound } from './audio.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, state, actions) {
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (W / r.width),
      y: (ev.clientY - r.top) * (H / r.height),
    };
  }

  function handAt(x, y) {
    for (let i = state.you.hand.length - 1; i >= 0; i--) {
      const p = handCardPos(state, i);
      if (Math.abs(x - p.x) <= HAND_W / 2 && Math.abs(y - p.y) <= HAND_H / 2) return i;
    }
    return -1;
  }

  function laneAt(x, y) {
    for (let lane = 0; lane < 3; lane++) {
      if (Math.abs(x - LANES[lane]) <= BOARD_W / 2 + 14 &&
          Math.abs(y - YOU_ROW_Y) <= BOARD_H / 2 + 14) return lane;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (ev) => {
    const { x, y } = toGame(ev);
    state.hover = state.phase === 'player' ? handAt(x, y) : -1;
    state.hoverLane = laneAt(x, y);
  });

  canvas.addEventListener('click', (ev) => {
    const { x, y } = toGame(ev);
    if (state.phase === 'title') {
      if (inRect(x, y, PLAY_BUTTON)) actions.startDuel();
      return;
    }
    if (state.phase === 'over') {
      if (inRect(x, y, AGAIN_BUTTON)) actions.restart();
      return;
    }
    if (state.phase !== 'player') return;
    if (inRect(x, y, END_TURN)) { actions.endTurn(); return; }
    const lane = laneAt(x, y);
    if (lane >= 0 && state.selected >= 0) { actions.playSelected(lane); return; }
    const hand = handAt(x, y);
    if (hand >= 0) {
      const card = state.you.hand[hand];
      if (card.cost > state.you.mana) {
        state.message = `${card.name} costs ${card.cost} — you have ${state.you.mana} mana.`;
        return;
      }
      state.selected = state.selected === hand ? -1 : hand;
      state.message = state.selected >= 0
        ? `${card.name} ready — click a glowing lane (Q/W/E).`
        : 'Click a card, then a lane.';
      playSound(state, 'pick');
    }
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'm') { state.muted = !state.muted; return; }
    if (state.phase === 'title' && (key === 'enter' || key === ' ')) {
      actions.startDuel(); return;
    }
    if (state.phase === 'over' && (key === 'enter' || key === 'r')) {
      actions.restart(); return;
    }
    if (state.phase !== 'player') return;
    if (key === 'enter' || key === ' ') { ev.preventDefault(); actions.endTurn(); return; }
    const num = Number.parseInt(key, 10);
    if (num >= 1 && num <= state.you.hand.length) {
      const card = state.you.hand[num - 1];
      if (card.cost <= state.you.mana) {
        state.selected = num - 1;
        state.message = `${card.name} ready — press Q, W or E for a lane.`;
        playSound(state, 'pick');
      } else {
        state.message = `${card.name} costs ${card.cost} — you have ${state.you.mana} mana.`;
      }
      return;
    }
    const lane = ['q', 'w', 'e'].indexOf(key);
    if (lane >= 0 && state.selected >= 0) actions.playSelected(lane);
    if (key === 'escape') state.selected = -1;
  });
}
