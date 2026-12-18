// deck.js — seeded randomness, deck building and drawing.
import { CARD_POOL } from './card-pool.js';
import { MAX_HAND } from './config.js';

// Small deterministic PRNG so ?seed= replays the same duel.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

let nextUid = 1;

// A live card instance: pool stats plus duel state and screen position.
export function instantiate(def, owner) {
  return {
    uid: nextUid++,
    id: def.id, name: def.name, suit: def.suit, cost: def.cost,
    power: def.power, guard: def.guard, maxGuard: def.guard,
    keyword: def.keyword, amount: def.amount, art: def.art, text: def.text,
    owner, shieldUp: def.keyword === 'shield',
    x: 0, y: 0, tx: 0, ty: 0, scale: 1, flip: 1, lunge: 0, hurt: 0, born: 0,
  };
}

// 22 cards: every pool card once, plus a second copy of the cheap six.
export function buildDeck(rng, owner) {
  const defs = [...CARD_POOL, ...CARD_POOL.filter((c) => c.cost <= 2)];
  const deck = defs.map((d) => instantiate(d, owner));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Draw into a hand; an empty deck bites (fatigue) instead of stalling.
export function drawCards(state, side, count) {
  const hero = state[side];
  for (let i = 0; i < count; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      hero.life -= hero.fatigue;
      state.floaters.push({ x: side === 'you' ? 150 : 150, y: side === 'you' ? 470 : 120,
        text: `-${hero.fatigue} fatigue`, colour: '#ff9d8a', t: 0, big: false });
      continue;
    }
    if (hero.hand.length >= MAX_HAND) { hero.deck.pop(); continue; }
    const card = hero.deck.pop();
    card.flip = 0;
    hero.hand.push(card);
  }
}
