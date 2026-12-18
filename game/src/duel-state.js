// duel-state.js — the shape of a duel and how a fresh one begins.
import { START_LIFE, START_HAND } from './config.js';
import { buildDeck, drawCards, makeRng } from './deck.js';

function makeHero(name, title, rng, owner) {
  return {
    name, title, life: START_LIFE, shownLife: START_LIFE,
    mana: 0, maxMana: 0, deck: buildDeck(rng, owner), hand: [],
    board: [null, null, null], fatigue: 0, played: 0, damageDealt: 0,
  };
}

export function createDuel(seed) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, phase: 'title', round: 1, time: 0,
    you: makeHero('You', 'Keeper of the Four Suits', rng, 'you'),
    opp: makeHero('The Cartographer', 'Maps every lane you take', rng, 'opp'),
    selected: -1, hover: -1, hoverLane: -1,
    intent: null,            // opponent's committed next play, face-up
    banner: '', bannerT: 0, message: 'Click a card, then a lane.',
    floaters: [], particles: [], queue: [], wait: 0,
    muted: false, winner: null, clashLane: -1, startedAt: 0,
  };
  drawCards(state, 'you', START_HAND);
  drawCards(state, 'opp', START_HAND);
  return state;
}

export function otherSide(side) { return side === 'you' ? 'opp' : 'you'; }

export function addFloater(state, x, y, text, colour, big = false) {
  state.floaters.push({ x, y, text, colour, t: 0, big });
}

export function burst(state, x, y, colour, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI * 2;
    const sp = 40 + state.rng() * 170;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.55 + state.rng() * 0.5, t: 0, colour,
      size: 2 + state.rng() * 4,
    });
  }
}

export function setBanner(state, text) {
  state.banner = text;
  state.bannerT = 1.6;
}
