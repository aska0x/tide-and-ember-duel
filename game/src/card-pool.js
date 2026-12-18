// card-pool.js — every card in Tide & Ember: cost, power, guard, keyword.
// Keywords: spark N (ping the opposing lane), bloom N (heal your hero),
// draw (draw a card), shield (blocks the first hit), swift (strikes first).
export const CARD_POOL = [
  // Ember — fast and rude.
  { id: 'cinder-imp',    name: 'Cinder Imp',    suit: 'ember', cost: 1, power: 2, guard: 1,
    keyword: 'spark', amount: 1, art: 'imp',    text: 'Spark 1' },
  { id: 'ash-hound',     name: 'Ash Hound',     suit: 'ember', cost: 2, power: 3, guard: 2,
    keyword: 'swift', amount: 0, art: 'hound',  text: 'Swift' },
  { id: 'magma-knight',  name: 'Magma Knight',  suit: 'ember', cost: 4, power: 5, guard: 4,
    keyword: 'shield', amount: 0, art: 'knight', text: 'Shield' },
  { id: 'phoenix-herald', name: 'Phoenix Herald', suit: 'ember', cost: 6, power: 7, guard: 5,
    keyword: 'spark', amount: 2, art: 'phoenix', text: 'Spark 2' },
  // Tide — patient, card-rich.
  { id: 'mist-sprite',   name: 'Mist Sprite',   suit: 'tide', cost: 1, power: 1, guard: 2,
    keyword: 'draw', amount: 1, art: 'sprite', text: 'Draw a card' },
  { id: 'river-serpent', name: 'River Serpent', suit: 'tide', cost: 3, power: 3, guard: 4,
    keyword: 'none', amount: 0, art: 'serpent', text: 'Steady coils' },
  { id: 'frost-warden',  name: 'Frost Warden',  suit: 'tide', cost: 4, power: 4, guard: 5,
    keyword: 'shield', amount: 0, art: 'warden', text: 'Shield' },
  { id: 'abyss-leviathan', name: 'Abyss Leviathan', suit: 'tide', cost: 6, power: 8, guard: 6,
    keyword: 'none', amount: 0, art: 'leviathan', text: 'The deep answers' },
  // Grove — heals and outlasts.
  { id: 'sprout-cub',    name: 'Sprout Cub',    suit: 'grove', cost: 1, power: 2, guard: 2,
    keyword: 'bloom', amount: 2, art: 'cub',   text: 'Bloom 2' },
  { id: 'spore-oracle',  name: 'Spore Oracle',  suit: 'grove', cost: 2, power: 2, guard: 3,
    keyword: 'draw', amount: 1, art: 'oracle', text: 'Draw a card' },
  { id: 'thorn-stag',    name: 'Thorn Stag',    suit: 'grove', cost: 3, power: 4, guard: 3,
    keyword: 'swift', amount: 0, art: 'stag',  text: 'Swift' },
  { id: 'elder-treant',  name: 'Elder Treant',  suit: 'grove', cost: 5, power: 5, guard: 7,
    keyword: 'bloom', amount: 3, art: 'treant', text: 'Bloom 3' },
  // Star — wild chains, clean stats.
  { id: 'comet-fox',     name: 'Comet Fox',     suit: 'star', cost: 2, power: 3, guard: 2,
    keyword: 'swift', amount: 0, art: 'fox',   text: 'Swift' },
  { id: 'moon-archer',   name: 'Moon Archer',   suit: 'star', cost: 3, power: 4, guard: 2,
    keyword: 'spark', amount: 1, art: 'archer', text: 'Spark 1' },
  { id: 'astral-golem',  name: 'Astral Golem',  suit: 'star', cost: 5, power: 6, guard: 6,
    keyword: 'shield', amount: 0, art: 'golem', text: 'Shield' },
  { id: 'nova-dragon',   name: 'Nova Dragon',   suit: 'star', cost: 6, power: 7, guard: 7,
    keyword: 'none', amount: 0, art: 'dragon', text: 'A falling sky' },
];

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}
