// opponent-ai.js — The Cartographer: commits an intent you can read,
// then plays it. It counters lanes, chains suits and hunts open lanes.
import { advantageOf, suitsChain } from './suits.js';
import { playCard } from './combat.js';

function laneScore(state, card, lane) {
  const opp = state.opp;
  if (opp.board[lane]) return -Infinity;
  let score = card.power * 2 + card.guard;
  const foe = state.you.board[lane];
  if (foe) {
    score += advantageOf(card.suit, foe.suit) * 3;      // winning suit
    if (card.power + advantageOf(card.suit, foe.suit) >= foe.guard) score += 6;
    if (foe.power >= card.guard) score -= 3;            // would just die
  } else {
    score += 5;                                          // open lane = face damage
  }
  for (const n of [lane - 1, lane + 1]) {
    const mate = opp.board[n];
    if (mate && suitsChain(mate.suit, card.suit)) score += 4;  // chain
  }
  if (card.keyword === 'spark' && foe && foe.guard <= card.amount) score += 5;
  if (card.keyword === 'bloom' && opp.life <= 10) score += 4;
  return score;
}

export function bestPlay(state, mana) {
  let best = null;
  state.opp.hand.forEach((card, handIndex) => {
    if (card.cost > mana) return;
    for (let lane = 0; lane < 3; lane++) {
      const score = laneScore(state, card, lane) + state.rng() * 1.5;
      if (!best || score > best.score) best = { handIndex, lane, score, card };
    }
  });
  return best && best.score > -Infinity ? best : null;
}

// At the start of your turn the Cartographer pins its next play face-up.
// That exact card is coming, in that lane, unless you kill the lane first.
export function planIntent(state) {
  const nextMana = Math.min(6, state.round);
  const plan = bestPlay(state, nextMana);
  state.intent = plan ? { uid: plan.card.uid, lane: plan.lane } : null;
}

export function intentCard(state) {
  if (!state.intent) return null;
  return state.opp.hand.find((c) => c.uid === state.intent.uid) || null;
}

// The AI turn: play the committed intent first, then anything else the
// mana allows. Returns true while it still has a play to make.
export function aiPlayOne(state) {
  const opp = state.opp;
  const card = intentCard(state);
  if (card && card.cost <= opp.mana) {
    let lane = state.intent.lane;
    if (opp.board[lane]) lane = opp.board.findIndex((c) => !c);
    state.intent = null;
    if (lane >= 0) return playCard(state, 'opp', opp.hand.indexOf(card), lane);
    return false;
  }
  state.intent = null;
  const plan = bestPlay(state, opp.mana);
  if (!plan) return false;
  return playCard(state, 'opp', plan.handIndex, plan.lane);
}
