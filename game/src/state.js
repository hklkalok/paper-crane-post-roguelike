// Run state: one object holds the whole delivery run.
import { starterDeck } from './cards.js';

// Small seeded RNG so a run (and a screenshot) can be reproduced.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const G = {
  screen: 'title', // title | map | combat | reward | rest | shop | event | treasure | victory | defeat
  overlay: null, // null | 'deck' | 'map' | 'upgrade' | 'remove'
  seed: 1,
  rng: Math.random,
  hp: 75,
  maxHp: 75,
  stamps: 60,
  deck: [],
  relics: [],
  map: null,
  currentNode: null,
  visited: [],
  combat: null,
  reward: null,
  shop: null,
  event: null,
  message: '',
  muted: false,
  startedAt: 0,
  stats: null,
};

export function freshStats() {
  return {
    turns: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0,
    battlesWon: 0, elitesWon: 0, stampsEarned: 0, nodesVisited: 0,
  };
}

export function newRun(seed) {
  G.seed = seed;
  G.rng = mulberry32(seed);
  G.hp = 75;
  G.maxHp = 75;
  G.stamps = 60;
  G.deck = starterDeck();
  G.relics = [];
  G.currentNode = null;
  G.visited = [];
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.overlay = null;
  G.message = '';
  G.startedAt = Date.now();
  G.stats = freshStats();
}

export function hasRelic(id) {
  return G.relics.includes(id);
}

export function gainRelic(id) {
  if (!id || G.relics.includes(id)) return false;
  G.relics.push(id);
  if (id === 'coralbead') {
    G.maxHp += 12;
    healPlayer(12);
  }
  return true;
}

export function healPlayer(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
}

export function shuffle(list, rng) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function runTimeText() {
  const secs = Math.max(0, Math.floor((Date.now() - G.startedAt) / 1000));
  return Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
}
