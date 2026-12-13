// Combat engine: turns, energy, drawing, playing cards, enemy intents.
import { G, hasRelic, shuffle } from './state.js';
import { cardDef, cardFx, cardName } from './cards.js';
import { ENEMY_BY_ID, makeEnemy, rollEncounter } from './enemies.js';
import { sfx } from './audio.js';

// main.js wires these up so combat never imports the renderer.
export const hooks = { render: () => {}, onCombatWon: () => {}, onDefeat: () => {} };

let floaterSeq = 1;
export function addFloater(target, text, cls = 'dmg') {
  const c = G.combat;
  if (!c) return;
  c.floaters.push({ id: floaterSeq++, target, text, cls, xoff: (c.floaters.length % 3 - 1) * 34 });
  setTimeout(() => {
    if (G.combat) {
      G.combat.floaters = G.combat.floaters.filter((f) => Date.now() - f.at < 1000);
      hooks.render();
    }
  }, 1050);
  c.floaters[c.floaters.length - 1].at = Date.now();
}

function logLine(text) {
  G.combat.log.push(text);
  if (G.combat.log.length > 4) G.combat.log.shift();
}

export function startCombat(kind, depth) {
  const ids = rollEncounter(G.rng, depth, kind);
  G.combat = {
    kind,
    depth,
    turn: 0,
    energy: 0,
    maxEnergy: 3,
    drawPile: shuffle(G.deck, G.rng),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: ids.map((id) => makeEnemy(id, depth)),
    playerBlock: 0,
    playerWeak: 0,
    playerSoaked: 0,
    powers: { block: 0, strength: 0, energy: 0, heal: 0, echo: false },
    selectedUid: null,
    lastPlayedFx: null,
    discardedThisTurn: 0,
    cardsThisTurn: 0,
    firstAttackDone: false,
    gustFeatherUsed: false,
    pendingBlock: 0,
    pendingDraw: 0,
    floaters: [],
    log: [],
    over: false,
  };
  const c = G.combat;
  if (hasRelic('waxseal')) c.pendingBlock += 8;
  if (hasRelic('inkwell')) c.enemies.forEach((e) => { e.marked += 2; });
  if (hasRelic('monsoonbell')) c.enemies.forEach((e) => { e.weak += 1; });
  c.enemies.forEach(rollIntent);
  logLine(kind === 'boss' ? 'The Storm Postmaster blocks the last island!'
    : kind === 'elite' ? 'An elite foe guards this island!'
    : 'Wild weather spirits appear!');
  beginPlayerTurn();
}

function rollIntent(enemy) {
  const def = ENEMY_BY_ID[enemy.id];
  enemy.intent = def.pattern(G.combat ? G.combat.turn : 0, enemy);
}

export function beginPlayerTurn() {
  const c = G.combat;
  c.turn += 1;
  G.stats.turns += 1;
  c.playerBlock = c.pendingBlock + c.powers.block;
  c.pendingBlock = 0;
  c.discardedThisTurn = 0;
  c.cardsThisTurn = 0;
  c.gustFeatherUsed = false;
  c.selectedUid = null;
  if (c.playerSoaked > 0) {
    hurtPlayer(c.playerSoaked, true);
    addFloater('player', '💧 -' + c.playerSoaked, 'hurt');
    c.playerSoaked -= 1;
    if (checkDefeat()) return;
  }
  if (c.powers.heal > 0) {
    G.hp = Math.min(G.maxHp, G.hp + c.powers.heal);
    addFloater('player', '+' + c.powers.heal + ' HP', 'heal');
  }
  c.maxEnergy = 3 + c.powers.energy
    + (c.turn === 1 && hasRelic('compass') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic('goldencrane') ? 1 : 0);
  c.energy = c.maxEnergy;
  const drawCount = 5 + (c.turn === 1 && hasRelic('paperboat') ? 1 : 0) + c.pendingDraw;
  c.pendingDraw = 0;
  drawCards(drawCount);
  hooks.render();
}

export function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(c.discardPile, G.rng);
      c.discardPile = [];
      logLine('Discard pile shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
    sfx.draw();
  }
}

function discardRandomCard() {
  const c = G.combat;
  if (!c.hand.length) return;
  const idx = Math.floor(G.rng() * c.hand.length);
  const [gone] = c.hand.splice(idx, 1);
  c.discardPile.push(gone);
  c.discardedThisTurn += 1;
  logLine('Gust discards ' + cardName(gone) + '.');
  if (hasRelic('gustfeather') && !c.gustFeatherUsed) {
    c.gustFeatherUsed = true;
    drawCards(1);
    logLine('Gust Feather draws a card.');
  }
}

export function canPlay(instance) {
  const c = G.combat;
  return c && !c.over && cardDef(instance).cost <= c.energy;
}

// Clicking a card: play it, or select it for targeting when several foes live.
export function clickHandCard(uid) {
  const c = G.combat;
  const instance = c.hand.find((h) => h.uid === uid);
  if (!instance || c.over) return;
  if (!canPlay(instance)) {
    G.message = 'Not enough energy for ' + cardName(instance) + '.';
    hooks.render();
    return;
  }
  const def = cardDef(instance);
  const needsTarget = def.target === 'enemy' && c.enemies.length > 1;
  if (needsTarget && c.selectedUid !== uid) {
    c.selectedUid = uid;
    G.message = 'Choose a target for ' + def.name + ' (click a foe).';
    sfx.select();
    hooks.render();
    return;
  }
  const target = def.target === 'enemy' ? c.enemies[0] : null;
  playCard(instance, target);
}

export function clickEnemy(enemyUid) {
  const c = G.combat;
  if (!c || c.selectedUid == null) return;
  const instance = c.hand.find((h) => h.uid === c.selectedUid);
  const target = c.enemies.find((e) => e.uid === enemyUid);
  if (instance && target) playCard(instance, target);
}

export function playCard(instance, target) {
  const c = G.combat;
  const def = cardDef(instance);
  const fx = cardFx(instance);
  c.energy -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== instance.uid);
  c.selectedUid = null;
  G.message = '';
  const isFirstCard = c.cardsThisTurn === 0;
  c.cardsThisTurn += 1;
  G.stats.cardsPlayed += 1;
  sfx.playCard();
  logLine('You play ' + cardName(instance) + '.');

  if (fx.echo) {
    if (c.lastPlayedFx) {
      logLine('Echo repeats your last card at half strength!');
      applyEffects(c.lastPlayedFx, target, 0.5);
    } else {
      logLine('Echo fizzles — no card played yet this battle.');
    }
    if (fx.draw) drawCards(fx.draw);
  } else {
    applyEffects(fx, target, 1);
    c.lastPlayedFx = fx;
    if (c.powers.echo && isFirstCard && def.type !== 'power') {
      logLine('Echo Chamber repeats it at half strength!');
      applyEffects(fx, target, 0.5);
    }
  }

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(instance);
  else c.discardPile.push(instance);

  if (!checkVictory()) hooks.render();
}

function scaled(value, scale) {
  return Math.max(1, Math.floor(value * scale));
}

function applyEffects(fx, target, scale) {
  const c = G.combat;
  if (fx.powerBlock) c.powers.block += fx.powerBlock;
  if (fx.powerStrength) c.powers.strength += fx.powerStrength;
  if (fx.powerEnergy) c.powers.energy += fx.powerEnergy;
  if (fx.powerHeal) c.powers.heal += fx.powerHeal;
  if (fx.powerEcho) c.powers.echo = true;
  if (fx.energy) c.energy += fx.energy;
  if (fx.block) {
    c.playerBlock += scaled(fx.block, scale);
    addFloater('player', '🛡 +' + scaled(fx.block, scale), 'block');
    sfx.block();
  }
  if (fx.heal) {
    G.hp = Math.min(G.maxHp, G.hp + fx.heal);
    addFloater('player', '+' + fx.heal + ' HP', 'heal');
    sfx.heal();
  }

  const targets = target ? [target] : c.enemies.slice();
  const hitsAll = !target;
  if (fx.marked) {
    targets.forEach((e) => { e.marked += fx.marked; addFloater(e.uid, '🖋 Marked ' + e.marked, 'ink'); });
  }
  if (fx.weak && target) {
    target.weak += fx.weak;
    addFloater(target.uid, 'Weak ' + target.weak, 'ink');
  }

  let damage = 0;
  if (fx.dmg) damage = scaled(fx.dmg, scale);
  if (fx.dmgFromBlock) damage = Math.max(fx.dmg ? 10 : 6, c.playerBlock + (fx.dmg || 0));
  if (fx.dmgPerMarked && target) damage = fx.dmgPerMarked * Math.max(1, target.marked);
  if (fx.gustBonus && c.discardedThisTurn > 0) damage += fx.gustBonus;
  if (damage > 0) {
    const hits = fx.hits || 1;
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        if (enemy.hp > 0) hitEnemy(enemy, damage, h === 0);
      }
    }
    if (hitsAll) logLine('It splashes across every foe!');
  }

  if (fx.draw) drawCards(scaled(fx.draw, scale));
  if (fx.gust) {
    drawCards(fx.gust);
    discardRandomCard();
  }
  c.enemies = c.enemies.filter((e) => e.hp > 0);
}

function hitEnemy(enemy, baseDamage, firstHit) {
  const c = G.combat;
  let dmg = baseDamage + c.powers.strength;
  if (firstHit && !c.firstAttackDone && hasRelic('kitestring')) dmg += 5;
  if (c.playerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.marked > 0) dmg += 2;
  c.firstAttackDone = true;
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  G.stats.damageDealt += dealt;
  enemy.flash = Date.now();
  addFloater(enemy.uid, dealt > 0 ? '-' + dealt : 'Blocked', dealt >= 14 ? 'bigdmg' : 'dmg');
  if (dealt >= 14) { sfx.bigHit(); c.shake = Date.now(); } else sfx.hit();
  if (enemy.id === 'boss' && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.strength += 2;
    logLine('The storm breaks! The Postmaster is furious (+2 Strength).');
    addFloater(enemy.uid, '⛈ STORM BREAKS!', 'bigdmg');
    rollIntent(enemy);
  }
  if (enemy.hp <= 0) logLine(enemy.name + ' is folded flat!');
}

function hurtPlayer(amount, ignoresBlock = false) {
  const c = G.combat;
  let remaining = amount;
  if (!ignoresBlock) {
    const blocked = Math.min(c.playerBlock, remaining);
    c.playerBlock -= blocked;
    remaining -= blocked;
    if (blocked > 0 && remaining === 0) addFloater('player', '🛡 Blocked!', 'block');
  }
  if (remaining > 0) {
    G.hp -= remaining;
    G.stats.damageTaken += remaining;
    addFloater('player', '-' + remaining, 'hurt');
    sfx.hurt();
    if (remaining >= 12) c.shake = Date.now();
  }
}

export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  sfx.endTurn();
  c.selectedUid = null;
  // Fold cards stay in hand and bank their Block for next turn.
  const kept = [];
  for (const instance of c.hand) {
    const fx = cardFx(instance);
    if (fx.foldBlock) {
      kept.push(instance);
      c.pendingBlock += fx.foldBlock;
      if (fx.foldDraw) c.pendingDraw += fx.foldDraw;
      logLine(cardName(instance) + ' is folded away (+' + fx.foldBlock + ' Block next turn).');
    } else {
      c.discardPile.push(instance);
    }
  }
  c.hand = kept;
  if (c.playerWeak > 0) c.playerWeak -= 1;
  enemyPhase();
}

function enemyPhase() {
  const c = G.combat;
  for (const enemy of c.enemies.slice()) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    const intent = enemy.intent;
    if (!intent) continue;
    if (intent.kind === 'attack') {
      let dmg = intent.dmg + enemy.strength;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      for (let h = 0; h < (intent.hits || 1); h++) hurtPlayer(Math.max(0, dmg));
      logLine(enemy.name + ' hits for ' + Math.max(0, dmg) + ((intent.hits || 1) > 1 ? '×' + intent.hits : '') + '.');
    } else if (intent.kind === 'defend') {
      enemy.block += intent.block;
      if (intent.strength) enemy.strength += intent.strength;
      addFloater(enemy.uid, '🛡 +' + intent.block, 'block');
      logLine(enemy.name + ' braces behind ' + intent.block + ' Block.');
    } else if (intent.kind === 'buff') {
      if (intent.all) c.enemies.forEach((e) => { e.strength += intent.strength; });
      else enemy.strength += intent.strength;
      addFloater(enemy.uid, '⬆ +' + intent.strength + ' Str', 'ink');
      logLine(enemy.name + ' grows stronger.');
    } else if (intent.kind === 'debuff') {
      if (intent.weak) c.playerWeak += intent.weak;
      if (intent.soaked) c.playerSoaked += intent.soaked;
      addFloater('player', intent.label, 'ink');
      logLine(enemy.name + ' curses you: ' + intent.label + '.');
    } else if (intent.kind === 'summon') {
      if (c.enemies.length < 3) {
        const baby = makeEnemy(intent.summon, c.depth);
        rollIntent(baby);
        c.enemies.push(baby);
        logLine(enemy.name + ' summons a ' + baby.name + '!');
      } else {
        logLine(enemy.name + ' tries to summon, but the sky is full.');
      }
    } else if (intent.kind === 'charge') {
      logLine(enemy.name + ' is winding up something big…');
    }
    if (checkDefeat()) return;
  }
  c.enemies.forEach((e) => {
    if (e.marked > 0) e.marked -= 1;
    if (e.weak > 0) e.weak -= 1;
    rollIntent(e);
  });
  beginPlayerTurn();
}

function checkVictory() {
  const c = G.combat;
  if (c && !c.over && c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    hooks.onCombatWon(c.kind, c.depth);
    return true;
  }
  return false;
}

function checkDefeat() {
  if (G.hp <= 0 && G.combat && !G.combat.over) {
    G.hp = 0;
    G.combat.over = true;
    hooks.onDefeat();
    return true;
  }
  return false;
}

// Incoming damage preview, shown next to the End Turn button.
export function incomingDamage() {
  const c = G.combat;
  if (!c) return 0;
  return c.enemies.reduce((sum, e) => {
    if (!e.intent || e.intent.kind !== 'attack') return sum;
    let dmg = e.intent.dmg + e.strength;
    if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
    return sum + Math.max(0, dmg) * (e.intent.hits || 1);
  }, 0);
}
