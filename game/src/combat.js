// combat.js — playing a card, keyword triggers, and the lane clash.
import { LANES, OPP_ROW_Y, YOU_ROW_Y } from './config.js';
import { advantageOf, chainBonus } from './suits.js';
import { drawCards } from './deck.js';
import { addFloater, burst, otherSide } from './duel-state.js';
import { playSound } from './audio.js';

// Power a board card actually hits with: base + chain + suit advantage.
export function effectivePower(state, side, lane) {
  const hero = state[side];
  const card = hero.board[lane];
  if (!card) return 0;
  const foe = state[otherSide(side)].board[lane];
  return card.power + chainBonus(hero.board, lane) +
    (foe ? advantageOf(card.suit, foe.suit) : 0);
}

export function lanePoint(side, lane) {
  return { x: LANES[lane], y: side === 'you' ? YOU_ROW_Y : OPP_ROW_Y };
}

export function damageCard(state, side, lane, amount, colour) {
  const card = state[side].board[lane];
  if (!card || amount <= 0) return;
  const p = lanePoint(side, lane);
  if (card.shieldUp) {
    card.shieldUp = false;
    addFloater(state, p.x, p.y - 70, 'SHIELD BLOCKS', '#b3dcff');
    burst(state, p.x, p.y, '#b3dcff', 10);
    return;
  }
  card.guard -= amount;
  card.hurt = 1;
  addFloater(state, p.x, p.y - 70, `-${amount}`, colour || '#ffd9a8', amount >= 5);
  burst(state, p.x, p.y, '#ffb199', 12);
  if (card.guard <= 0) {
    state[side].board[lane] = null;
    addFloater(state, p.x, p.y - 20, `${card.name} falls`, '#f4ead2');
    burst(state, p.x, p.y, '#f4ead2', 22);
  }
}

export function damageHero(state, side, amount, fromSide) {
  const hero = state[side];
  hero.life -= amount;
  if (fromSide) state[fromSide].damageDealt += amount;
  const y = side === 'you' ? 500 : 96;
  addFloater(state, 645, y, `-${amount} LIFE`, '#ff8a75', true);
  burst(state, 645, y, '#ff8a75', 18);
  playSound(state, 'hurt');
}

// Put a hand card onto a lane and fire its keyword.
export function playCard(state, side, handIndex, lane) {
  const hero = state[side];
  const foeSide = otherSide(side);
  const card = hero.hand[handIndex];
  if (!card || hero.board[lane] || card.cost > hero.mana) return false;
  hero.mana -= card.cost;
  hero.hand.splice(handIndex, 1);
  hero.board[lane] = card;
  hero.played += 1;
  card.flip = 0;
  const p = lanePoint(side, lane);
  card.x = side === 'you' ? 645 : 645;
  card.y = side === 'you' ? 640 : 60;
  burst(state, p.x, p.y, '#d9a84e', 10);
  playSound(state, 'play');
  if (card.keyword === 'spark') {
    if (state[foeSide].board[lane]) damageCard(state, foeSide, lane, card.amount, '#ffb199');
    else damageHero(state, foeSide, card.amount, side);
  } else if (card.keyword === 'bloom') {
    hero.life = Math.min(24, hero.life + card.amount);
    addFloater(state, p.x, p.y - 80, `+${card.amount} LIFE`, '#b7ecc4');
    playSound(state, 'heal');
  } else if (card.keyword === 'draw') {
    drawCards(state, side, card.amount);
    playSound(state, 'draw');
  }
  return true;
}

// One lane of the clash. Swift strikes first; otherwise both hit at once.
// An unopposed card hits the hero behind the empty lane.
export function clashLane(state, lane) {
  const yours = state.you.board[lane];
  const theirs = state.opp.board[lane];
  state.clashLane = lane;
  if (!yours && !theirs) return;
  playSound(state, 'clash');
  if (yours) yours.lunge = 1;
  if (theirs) theirs.lunge = 1;
  if (yours && !theirs) {
    damageHero(state, 'opp', effectivePower(state, 'you', lane), 'you');
    return;
  }
  if (theirs && !yours) {
    damageHero(state, 'you', effectivePower(state, 'opp', lane), 'opp');
    return;
  }
  const yourHit = effectivePower(state, 'you', lane);
  const theirHit = effectivePower(state, 'opp', lane);
  if (yours.keyword === 'swift' && theirs.keyword !== 'swift') {
    damageCard(state, 'opp', lane, yourHit);
    if (state.opp.board[lane]) damageCard(state, 'you', lane, theirHit);
  } else if (theirs.keyword === 'swift' && yours.keyword !== 'swift') {
    damageCard(state, 'you', lane, theirHit);
    if (state.you.board[lane]) damageCard(state, 'opp', lane, yourHit);
  } else {
    damageCard(state, 'opp', lane, yourHit);
    damageCard(state, 'you', lane, theirHit);
  }
}

export function checkWinner(state) {
  if (state.opp.life <= 0 && state.you.life > 0) return 'you';
  if (state.you.life <= 0 && state.opp.life > 0) return 'opp';
  if (state.opp.life <= 0 && state.you.life <= 0) {
    return state.you.life >= state.opp.life ? 'you' : 'opp';
  }
  return null;
}
