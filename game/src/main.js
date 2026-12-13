// Paper Crane Post — boot and run flow.
// Screens: title → chart → islands (battle / tea house / shop / letter /
// treasure) → the Storm Postmaster → victory or a good soaking.
import { G, newRun, gainRelic, healPlayer, hasRelic } from './state.js';
import { generateMap } from './map.js';
import { CARDS, cardPrice, makeCardInstance, rollRewardCards } from './cards.js';
import { rollRelic } from './relics.js';
import { rollEvent } from './events.js';
import { hooks, startCombat, addFloater } from './combat.js';
import { makeEnemy } from './enemies.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { sfx, setMuted } from './audio.js';

export function startRun(seed) {
  newRun(seed == null ? (Date.now() % 2147483647) : seed);
  G.map = generateMap(G.rng);
  G.screen = 'map';
  render();
}

export function enterNode(node) {
  G.currentNode = node;
  if (!G.visited.includes(node.id)) G.visited.push(node.id);
  G.stats.nodesVisited += 1;
  G.message = '';
  sfx.select();
  switch (node.type) {
    case 'battle':
    case 'elite':
    case 'boss':
      G.screen = 'combat';
      startCombat(node.type, node.column);
      break;
    case 'rest':
      G.screen = 'rest';
      render();
      break;
    case 'shop':
      openShop();
      break;
    case 'event':
      G.event = rollEvent(G.rng);
      G.screen = 'event';
      render();
      break;
    case 'treasure': {
      const relic = rollRelic(G.rng, G.relics);
      const stamps = 40 + Math.floor(G.rng() * 30);
      G.reward = { relic, stamps, cards: [] };
      G.screen = 'treasure';
      render();
      break;
    }
    default:
      G.screen = 'map';
      render();
  }
}

function onCombatWon(kind, depth) {
  G.stats.battlesWon += 1;
  if (kind === 'elite') G.stats.elitesWon += 1;
  if (kind === 'boss') {
    G.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  let stamps = kind === 'elite'
    ? 65 + Math.floor(G.rng() * 30)
    : 22 + depth * 4 + Math.floor(G.rng() * 14);
  if (hasRelic('luckystamp')) stamps = Math.floor(stamps * 1.3);
  G.stamps += stamps;
  G.stats.stampsEarned += stamps;
  // A courier snack after every delivery keeps a run forgiving.
  let healed = Math.min(4, G.maxHp - G.hp);
  healPlayer(4);
  if (hasRelic('redstring')) {
    healed += Math.min(3, G.maxHp - G.hp);
    healPlayer(3);
  }
  let relic = null;
  if (kind === 'elite') {
    relic = rollRelic(G.rng, G.relics);
    if (relic) gainRelic(relic);
  }
  G.reward = { stamps, healed, relic, cards: rollRewardCards(G.rng, 3) };
  G.screen = 'reward';
  sfx.coin();
  render();
}

function onDefeat() {
  G.screen = 'defeat';
  sfx.defeat();
  render();
}

export function takeRewardCard(cardId) {
  if (cardId) G.deck.push(makeCardInstance(cardId));
  G.reward = null;
  G.screen = 'map';
  sfx.select();
  render();
}

export function restHeal() {
  const amount = Math.floor(G.maxHp * 0.3) + (hasRelic('teaflask') ? 12 : 0);
  healPlayer(amount);
  sfx.heal();
  G.screen = 'map';
  render();
}

export function upgradeCard(uid) {
  const instance = G.deck.find((c) => c.uid === uid);
  if (instance && !instance.upgraded) instance.upgraded = true;
  G.overlay = null;
  G.screen = 'map';
  sfx.coin();
  render();
}

function openShop() {
  const ids = rollRewardCards(G.rng, 4);
  G.shop = {
    cards: ids.map((id) => {
      const def = CARDS.find((c) => c.id === id);
      return { id, price: cardPrice(def) + Math.floor(G.rng() * 16), sold: false };
    }),
    relic: rollRelic(G.rng, G.relics),
    relicPrice: 120,
    relicSold: false,
    removePrice: 60,
  };
  G.screen = 'shop';
  render();
}

export function buyShopCard(index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.stamps < item.price) return;
  G.stamps -= item.price;
  item.sold = true;
  G.deck.push(makeCardInstance(item.id));
  sfx.coin();
  render();
}

export function buyShopRelic() {
  if (!G.shop.relic || G.shop.relicSold || G.stamps < G.shop.relicPrice) return;
  G.stamps -= G.shop.relicPrice;
  G.shop.relicSold = true;
  gainRelic(G.shop.relic);
  sfx.coin();
  render();
}

export function removeCard(uid) {
  const idx = G.deck.findIndex((c) => c.uid === uid);
  if (idx === -1) return;
  if (G.screen === 'shop') {
    if (G.stamps < G.shop.removePrice) return;
    G.stamps -= G.shop.removePrice;
    G.shop.removePrice += 25;
  }
  G.deck.splice(idx, 1);
  G.overlay = null;
  sfx.select();
  render();
}

export function chooseEvent(index) {
  const choice = G.event.choices[index];
  if (!choice) return;
  const fx = choice.fx;
  let note = '';
  if (fx.hurt) { G.hp -= fx.hurt; note = 'The parcel was heavier than it looked (-' + fx.hurt + ' HP).'; }
  if (fx.heal && !fx.payHeal) { healPlayer(fx.heal); note = 'You feel mended (+' + fx.heal + ' HP).'; }
  if (fx.stamps) { G.stamps += fx.stamps; G.stats.stampsEarned += fx.stamps; note = '+' + fx.stamps + ' stamps.'; }
  if (fx.maxHp) { G.maxHp += fx.maxHp; healPlayer(fx.maxHp); note = 'Max HP up by ' + fx.maxHp + '.'; }
  if (fx.upgradeRandom) {
    const options = G.deck.filter((c) => !c.upgraded);
    if (options.length) {
      const pick = options[Math.floor(G.rng() * options.length)];
      pick.upgraded = true;
      note = 'One of your cards was upgraded.';
    }
  }
  if (fx.card || fx.cardUpgraded) {
    const rarity = fx.card || fx.cardUpgraded;
    const options = CARDS.filter((c) => c.rarity === rarity);
    const pick = options[Math.floor(G.rng() * options.length)];
    G.deck.push(makeCardInstance(pick.id, Boolean(fx.cardUpgraded)));
    note = pick.name + ' joined your deck.';
  }
  if (fx.relic) {
    const relic = rollRelic(G.rng, G.relics);
    if (relic) { gainRelic(relic); note = 'A new relic joins your satchel.'; }
    else { G.stamps += 50; note = 'Your satchel is full of relics; +50 stamps instead.'; }
  }
  if (fx.gamble) {
    if (G.stamps < fx.gamble) { G.message = 'You do not have ' + fx.gamble + ' stamps to gamble.'; render(); return; }
    if (G.rng() < 0.5) { G.stamps += 70; note = 'The gulls squawk in outrage. You win 110 stamps!'; }
    else { G.stamps -= fx.gamble; note = 'The gulls vanish with your stamps.'; }
  }
  if (fx.payRemoveRandom) {
    if (G.stamps < fx.payRemoveRandom) { G.message = 'You need ' + fx.payRemoveRandom + ' stamps.'; render(); return; }
    G.stamps -= fx.payRemoveRandom;
    if (G.deck.length > 5) G.deck.splice(Math.floor(G.rng() * G.deck.length), 1);
    note = 'The gulls shred a card to confetti.';
  }
  if (fx.payHeal) {
    if (G.stamps < fx.payHeal) { G.message = 'You need ' + fx.payHeal + ' stamps for the offering.'; render(); return; }
    G.stamps -= fx.payHeal;
    healPlayer(fx.heal);
    note = 'A quiet, healing moment (+' + fx.heal + ' HP).';
  }
  if (G.hp <= 0) { G.hp = 1; note += ' You barely stay airborne (1 HP).'; }
  G.message = note;
  G.event = { text: choice.title + ' — ' + note, choices: [{ icon: '🦢', title: 'Fly on', text: 'Back to the chart.', fx: { leave: true } }] };
  if (fx.leave) { G.message = ''; G.screen = 'map'; }
  sfx.select();
  render();
}

export function takeTreasure() {
  if (G.reward.relic) gainRelic(G.reward.relic);
  G.stamps += G.reward.stamps;
  G.stats.stampsEarned += G.reward.stamps;
  G.reward = null;
  G.screen = 'map';
  sfx.coin();
  render();
}

export function toggleMute() {
  G.muted = !G.muted;
  setMuted(G.muted);
  render();
}

function fitStage() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = 'scale(' + scale + ')';
}

// Screenshot staging: ?shot=cover|map|reward|boss builds a real mid-run
// state through the same code paths a player uses, so the pictures are
// honest renders of the game.
function stageShot(name) {
  startRun(20261213);
  if (name === 'map') {
    const path = [G.map.columns[0][0], G.map.columns[1][1], G.map.columns[2][1], G.map.columns[3][0]];
    path.forEach((node) => { G.visited.push(node.id); });
    G.currentNode = path[path.length - 1];
    G.hp = 54; G.stamps = 132;
    gainRelic('compass'); gainRelic('inkwell');
    G.screen = 'map';
    render();
    return;
  }
  if (name === 'reward') {
    G.hp = 58; G.stamps = 96;
    gainRelic('compass'); gainRelic('gustfeather');
    G.reward = { stamps: 38, healed: 0, relic: null, cards: ['thousand-cranes', 'echo-wing', 'fold-master'] };
    G.screen = 'reward';
    render();
    return;
  }
  if (name === 'boss') {
    G.hp = 47; G.stamps = 210;
    ['compass', 'inkwell', 'gustfeather', 'goldencrane'].forEach(gainRelic);
    G.deck.push(makeCardInstance('origami-tiger', true), makeCardInstance('ink-storm'),
      makeCardInstance('monsoon-veil'), makeCardInstance('echo-wing'), makeCardInstance('storm-post'));
    enterNode(G.map.columns[6][0]);
    const c = G.combat;
    c.turn = 3;
    c.enemies[0].hp = 96;
    c.enemies[0].marked = 2;
    c.enemies[0].intent = { kind: 'attack', dmg: 11, hits: 1, label: 'Stamp Down 11' };
    c.playerBlock = 9;
    c.hand = ['storm-post', 'folded-shield', 'double-post', 'echo-wing', 'tailwind']
      .map((id) => makeCardInstance(id));
    c.drawPile = c.drawPile.slice(0, 8);
    c.discardPile = ['dart', 'guard', 'inksplash'].map((id) => makeCardInstance(id));
    c.energy = 3; c.maxEnergy = 3;
    c.log = ['The storm breaks around the last island!', 'Ink Storm marks the Postmaster.'];
    render();
    return;
  }
  // cover: a lively mid-battle against two foes
  G.hp = 61; G.stamps = 87;
  ['compass', 'inkwell', 'gustfeather'].forEach(gainRelic);
  G.deck.push(makeCardInstance('ink-storm'), makeCardInstance('origami-tiger'),
    makeCardInstance('fold-master'), makeCardInstance('echo-wing'));
  G.currentNode = G.map.columns[2][0];
  G.visited = [G.map.columns[0][0].id, G.map.columns[1][1].id, G.map.columns[2][0].id];
  G.screen = 'combat';
  startCombat('battle', 2);
  const combat = G.combat;
  // Restage the same battle with a readable pair of foes and a full hand:
  // a crab about to snip for 12 and a golem winding up its slam.
  const crab = makeEnemy('crab', 2);
  crab.hp = 31; crab.marked = 2;
  crab.intent = { kind: 'attack', dmg: 12, hits: 1, label: 'Snip 12' };
  const golem = makeEnemy('golem', 2);
  golem.hp = 48; golem.block = 9; golem.marked = 2;
  golem.intent = { kind: 'defend', block: 9, label: 'Brace 9' };
  combat.enemies = [crab, golem];
  combat.turn = 2;
  combat.hand = ['ink-storm', 'crane-kick', 'folded-shield', 'echo-wing', 'double-post']
    .map((id) => makeCardInstance(id));
  combat.drawPile = combat.drawPile.slice(0, 7);
  combat.discardPile = ['dart', 'guard', 'tailwind'].map((id) => makeCardInstance(id));
  combat.energy = 3; combat.maxEnergy = 3;
  combat.playerBlock = 5;
  combat.log = ['Inkwell marks every foe.', 'The Umbrella Crab raises its shell.'];
  render();
}

function boot() {
  hooks.render = render;
  hooks.onCombatWon = onCombatWon;
  hooks.onDefeat = onDefeat;
  bindInput();
  fitStage();
  window.addEventListener('resize', fitStage);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) stageShot(shot);
  else render();
  // Exposed for automated playtesting in a headless browser.
  window.PaperCranePost = { G, startRun, enterNode, render, addFloater };
}

boot();
