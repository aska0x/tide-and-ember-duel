// shots.js — deterministic screenshot scenes (?shot=cover|title|win|loss).
// Each scene is a real duel state the game itself renders.
import { LANES, OPP_ROW_Y, YOU_ROW_Y } from './config.js';
import { cardById } from './card-pool.js';
import { instantiate } from './deck.js';
import { handCardPos } from './table-render.js';

function give(state, side, ids) {
  state[side].hand = ids.map((id) => {
    const card = instantiate(cardById(id), side);
    card.flip = 1;
    return card;
  });
}

function place(state, side, lane, id, guard) {
  const card = instantiate(cardById(id), side);
  card.flip = 1;
  if (guard !== undefined) card.guard = guard;
  card.x = LANES[lane];
  card.y = side === 'you' ? YOU_ROW_Y : OPP_ROW_Y;
  state[side].board[lane] = card;
  return card;
}

function snapHand(state) {
  state.you.hand.forEach((card, i) => {
    const p = handCardPos(state, i);
    card.x = p.x; card.y = p.y; card.flip = 1;
  });
}

// Mid-duel: chains lit, suit advantage showing, intent committed.
function coverScene(state) {
  state.phase = 'player';
  state.round = 6;
  state.you.life = 14; state.you.shownLife = 14;
  state.opp.life = 11; state.opp.shownLife = 11;
  state.you.mana = 3; state.you.maxMana = 6;
  state.opp.mana = 6; state.opp.maxMana = 6;
  state.you.damageDealt = 9; state.you.played = 7;
  state.you.deck = state.you.deck.slice(0, 9);
  state.opp.deck = state.opp.deck.slice(0, 8);
  place(state, 'you', 0, 'ash-hound');
  place(state, 'you', 1, 'comet-fox', 1);
  place(state, 'you', 2, 'thorn-stag');
  place(state, 'opp', 0, 'frost-warden', 3);
  place(state, 'opp', 1, 'river-serpent', 2);
  state.opp.board[2] = null;
  give(state, 'you', ['phoenix-herald', 'sprout-cub', 'moon-archer', 'mist-sprite']);
  give(state, 'opp', ['nova-dragon', 'cinder-imp', 'spore-oracle', 'magma-knight']);
  state.intent = { uid: state.opp.hand[0].uid, lane: 2 };
  state.selected = 2;
  state.message = 'Nova Dragon lands in lane 3 next — spark it, chain, or race.';
  state.floaters = [
    { x: LANES[1], y: OPP_ROW_Y - 34, text: '-4', colour: '#ffd9a8', t: 0.25, big: false },
    { x: LANES[2], y: 310, text: 'OPEN LANE!', colour: '#ffd968', t: 0.1, big: false },
  ];
  for (let i = 0; i < 26; i++) {
    state.particles.push({
      x: LANES[1] + ((i * 37) % 90) - 45, y: OPP_ROW_Y + ((i * 53) % 90) - 45,
      vx: 0, vy: 0, life: 2, t: 0.4, colour: i % 2 ? '#ffd968' : '#ffb199',
      size: 2 + (i % 3),
    });
  }
  snapHand(state);
}

export function applyShot(state, shot) {
  if (shot === 'cover') {
    coverScene(state);
  } else if (shot === 'title') {
    coverScene(state);
    state.phase = 'title';
    state.selected = -1;
    state.message = 'Your duel awaits.';
    state.floaters = [];
    state.particles = [];
    snapHand(state);
  } else if (shot === 'win') {
    coverScene(state);
    state.phase = 'over';
    state.winner = 'you';
    state.round = 7;
    state.opp.life = 0; state.opp.shownLife = 0;
    state.you.life = 12; state.you.shownLife = 12;
    state.you.damageDealt = 21; state.you.played = 11;
    state.intent = null;
    state.floaters = [];
    state.particles = [];
    for (let i = 0; i < 90; i++) {
      state.particles.push({
        x: 240 + ((i * 97) % 820), y: 40 + ((i * 61) % 560),
        vx: 0, vy: 0, life: 3, t: 0.3,
        colour: ['#ffd968', '#43b968', '#3d8fe2', '#e2483d'][i % 4],
        size: 2.5 + (i % 4),
      });
    }
  } else if (shot === 'loss') {
    coverScene(state);
    state.phase = 'over';
    state.winner = 'opp';
    state.round = 8;
    state.you.life = 0; state.you.shownLife = 0;
    state.opp.life = 9; state.opp.shownLife = 9;
    state.you.damageDealt = 11; state.you.played = 12;
    state.intent = null;
    state.floaters = [];
    state.particles = [];
  }
  return state;
}
