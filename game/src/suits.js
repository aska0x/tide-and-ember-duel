// suits.js — the four suits: colour, shape, and who beats whom.
// Suits are told apart by colour AND shape, never by text alone.
export const SUITS = {
  ember: { name: 'Ember', shape: 'flame',   main: '#e2483d', dark: '#7e1d16',
           light: '#ffb199', beats: 'grove', verb: 'burns' },
  grove: { name: 'Grove', shape: 'leaf',    main: '#43b968', dark: '#1d5c33',
           light: '#b7ecc4', beats: 'tide', verb: 'roots' },
  tide:  { name: 'Tide',  shape: 'droplet', main: '#3d8fe2', dark: '#1a4a7e',
           light: '#b3dcff', beats: 'ember', verb: 'douses' },
  star:  { name: 'Star',  shape: 'diamond', main: '#e8b93d', dark: '#7e5c10',
           light: '#ffe9a8', beats: null, verb: 'joins any chain' },
};

export const SUIT_ORDER = ['ember', 'grove', 'tide', 'star'];

// +2 power in a clash when your suit beats the opposing card's suit.
export function advantageOf(mine, theirs) {
  if (!mine || !theirs) return 0;
  return SUITS[mine].beats === theirs ? 2 : 0;
}

// Adjacent friendly cards of the same suit chain for +1 power each.
// Star is wild: it chains with every neighbour.
export function chainBonus(board, lane) {
  const card = board[lane];
  if (!card) return 0;
  let bonus = 0;
  for (const other of [lane - 1, lane + 1]) {
    const n = board[other];
    if (!n) continue;
    if (n.suit === card.suit || n.suit === 'star' || card.suit === 'star') bonus += 1;
  }
  return bonus;
}

export function suitsChain(a, b) {
  return a === b || a === 'star' || b === 'star';
}
