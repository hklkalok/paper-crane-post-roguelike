// Rendering: builds the whole stage as HTML from run state.
// Input is handled by delegation in input.js via data-action attributes.
import { G, runTimeText } from './state.js';
import { CARD_BY_ID, KEYWORDS, cardDef, cardName, cardText, makeCardInstance } from './cards.js';
import { ENEMY_BY_ID, intentIcon } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { NODE_INFO, reachableNodes } from './map.js';
import { canPlay, incomingDamage } from './combat.js';

const ENEMY_ICONS = {
  imp: '🌧', crab: '🦀', squid: '🦑', golem: '📮', gull: '🐦', wraith: '🪁',
  barrel: '🛢', droplet: '💧', serpent: '🐍', moth: '🦋', tiger: '🐯',
  knight: '♞', boss: '⛈',
};

export function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

function keywordTitle(text) {
  return Object.keys(KEYWORDS)
    .filter((k) => text.includes(k))
    .map((k) => KEYWORDS[k])
    .join('\n');
}

export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const text = cardText(instance);
  const rarityClass = 'rarity-' + def.rarity;
  const fan = opts.fan != null
    ? `transform: rotate(${opts.fan}deg) translateY(${Math.abs(opts.fan) * 0.9}px);`
    : '';
  const playable = opts.playable !== false;
  return `<button type="button" class="card ${rarityClass} ${opts.selected ? 'selected' : ''} ${playable ? '' : 'unplayable'}"
    style="${fan}" data-action="${opts.action || 'card'}" data-uid="${instance.uid}"
    data-id="${def.id}" data-index="${opts.index ?? ''}" title="${esc(keywordTitle(text))}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(cardName(instance))}</span>
    <span class="card-art" style="background: linear-gradient(150deg, hsl(${def.hue} 85% 78%), hsl(${(def.hue + 50) % 360} 80% 58%))">
      <span class="card-icon">${def.icon}</span>
    </span>
    <span class="card-type">${def.type}${def.target === 'all' ? ' · all foes' : ''}</span>
    <span class="card-text">${esc(text)}</span>
    ${opts.price != null ? `<span class="card-price">🎟 ${opts.price} stamps</span>` : ''}
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ''}
  </button>`;
}

function relicRowHtml() {
  if (!G.relics.length) return '<span class="relic-none">no relics yet</span>';
  return G.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}<small>${esc(r.name)}</small></span>`;
  }).join('');
}

function topBarHtml() {
  const floor = G.currentNode ? 'Island ' + (G.currentNode.column + 1) + ' / 7' : 'The Chart';
  return `<header class="topbar">
    <div class="brand">🦢 Paper Crane Post</div>
    <div class="stat hp-stat">❤ ${G.hp}<small>/${G.maxHp} HP</small></div>
    <div class="stat">🎟 ${G.stamps}<small> stamps</small></div>
    <div class="stat">${floor}</div>
    <div class="relic-row ${G.relics.length > 3 ? 'compact' : ''}">${relicRowHtml()}</div>
    <button type="button" class="top-btn" data-action="deck" title="View your deck (D)">🃏 Deck ${G.deck.length}</button>
    ${G.screen === 'combat' ? '<button type="button" class="top-btn" data-action="map-overlay" title="View the chart (M)">🗺 Map</button>' : ''}
    <button type="button" class="top-btn" data-action="mute" title="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function craneArtHtml(size = 190) {
  return `<svg class="crane-art" width="${size}" height="${size * 0.78}" viewBox="0 0 200 156" aria-label="You, the courier crane">
    <polygon points="20,110 95,70 70,128" fill="#ffffff"/>
    <polygon points="95,70 180,26 118,96" fill="#f4fbfa"/>
    <polygon points="70,128 118,96 150,132" fill="#dceeea"/>
    <polygon points="118,96 150,60 138,44 122,72" fill="#ffffff"/>
    <polygon points="138,44 172,52 140,62" fill="#f2a541"/>
    <circle cx="136" cy="52" r="4" fill="#173f3a"/>
    <polygon points="20,110 2,138 58,124" fill="#bfe3dd"/>
    <rect x="78" y="104" width="34" height="24" rx="3" fill="#ff7a59" transform="rotate(-8 95 116)"/>
    <polygon points="78,104 95,118 112,104" fill="#e4572e" transform="rotate(-8 95 116)"/>
  </svg>`;
}

function enemyArtHtml(enemy) {
  const def = ENEMY_BY_ID[enemy.id];
  const big = enemy.id === 'boss' ? 250 : enemy.id === 'tiger' || enemy.id === 'knight' ? 205 : 175;
  return `<svg class="enemy-art" width="${big}" height="${big * 0.82}" viewBox="0 0 200 164">
    <polygon points="100,6 188,74 152,156 48,156 12,74" fill="${def.body}"/>
    <polygon points="100,6 188,74 100,92" fill="${def.accent}" opacity="0.55"/>
    <polygon points="12,74 100,92 48,156" fill="#ffffff" opacity="0.35"/>
    <polygon points="100,92 152,156 48,156" fill="#000000" opacity="0.10"/>
  </svg><span class="enemy-icon" style="font-size:${big * 0.42}px">${ENEMY_ICONS[enemy.id] || '👾'}</span>`;
}

function intentHtml(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  let label = intent.label;
  if (intent.kind === 'attack') {
    let dmg = intent.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    label = 'Attack ' + Math.max(0, dmg) + ((intent.hits || 1) > 1 ? '×' + intent.hits : '');
  }
  const lethal = intent.kind === 'attack' && G.combat
    && incomingDamage() > G.hp + G.combat.playerBlock;
  return `<div class="intent intent-${intent.kind} ${lethal ? 'lethal' : ''}" title="${esc(ENEMY_BY_ID[enemy.id].blurb)}">
    <span class="intent-icon">${intentIcon(intent)}</span> ${esc(label)}</div>`;
}

function floatersHtml(target) {
  const c = G.combat;
  if (!c) return '';
  return c.floaters.filter((f) => f.target === target)
    .map((f) => `<span class="floater floater-${f.cls}" style="margin-left:${f.xoff}px">${esc(f.text)}</span>`)
    .join('');
}

function statusChipsHtml(enemy) {
  const chips = [];
  if (enemy.block > 0) chips.push(`<span class="chip chip-block">🛡 ${enemy.block}</span>`);
  if (enemy.marked > 0) chips.push(`<span class="chip chip-marked">🖋 Marked ${enemy.marked}</span>`);
  if (enemy.weak > 0) chips.push(`<span class="chip chip-weak">Weak ${enemy.weak}</span>`);
  if (enemy.strength > 0) chips.push(`<span class="chip chip-str">⬆ Str ${enemy.strength}</span>`);
  if (enemy.phase2) chips.push('<span class="chip chip-phase">⛈ Storm Broken</span>');
  return chips.join('');
}

function combatHtml() {
  const c = G.combat;
  const incoming = incomingDamage();
  const handCount = c.hand.length;
  const hand = c.hand.map((instance, i) => {
    const fan = handCount > 1 ? (i - (handCount - 1) / 2) * 5 : 0;
    return cardHtml(instance, {
      fan, index: i, keyHint: i + 1,
      selected: c.selectedUid === instance.uid,
      playable: canPlay(instance),
    });
  }).join('');
  const enemies = c.enemies.map((enemy) => `
    <div class="enemy ${c.selectedUid != null ? 'targetable' : ''} ${Date.now() - (enemy.flash || 0) < 350 ? 'hit-flash' : ''}"
      data-action="enemy" data-uid="${enemy.uid}">
      ${intentHtml(enemy)}
      <div class="enemy-body">${enemyArtHtml(enemy)}${floatersHtml(enemy.uid)}</div>
      <div class="enemy-name">${esc(enemy.name)}</div>
      <div class="hpbar"><div class="hpfill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
        <span>❤ ${Math.max(0, enemy.hp)} / ${enemy.maxHp}</span></div>
      <div class="chips">${statusChipsHtml(enemy)}</div>
    </div>`).join('');
  const playerChips = [
    c.playerBlock > 0 ? `<span class="chip chip-block">🛡 Block ${c.playerBlock}</span>` : '',
    c.playerWeak > 0 ? `<span class="chip chip-weak">Weak ${c.playerWeak}</span>` : '',
    c.playerSoaked > 0 ? `<span class="chip chip-soak">💧 Soaked ${c.playerSoaked}</span>` : '',
    c.powers.strength > 0 ? `<span class="chip chip-str">⬆ +${c.powers.strength} dmg</span>` : '',
    c.powers.block > 0 ? `<span class="chip chip-block">Paper Armour ${c.powers.block}</span>` : '',
  ].join('');
  return `<section class="scene combat-scene ${Date.now() - (c.shake || 0) < 400 ? 'shake' : ''}">
    <div class="cloud cloud-a"></div><div class="cloud cloud-b"></div><div class="cloud cloud-c"></div>
    <div class="island island-player"></div><div class="island island-foes"></div>
    <div class="battle-log">${c.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="turn-banner">Turn ${c.turn}${c.kind === 'boss' ? ' · BOSS' : c.kind === 'elite' ? ' · ELITE' : ''}</div>
    <div class="player-side">
      <div class="player-body">${craneArtHtml(238)}${floatersHtml('player')}</div>
      <div class="enemy-name">You · Courier Crane</div>
      <div class="hpbar player-hp"><div class="hpfill" style="width:${G.hp / G.maxHp * 100}%"></div>
        <span>❤ ${G.hp} / ${G.maxHp}</span></div>
      <div class="chips">${playerChips}</div>
    </div>
    <div class="enemy-side">${enemies}</div>
    ${G.message ? `<div class="message-banner">${esc(G.message)}</div>` : ''}
    <div class="energy-orb" title="Energy: spend it to play cards. Refills every turn.">
      <span class="energy-num">${c.energy}</span><small>/ ${c.maxEnergy} energy</small>
    </div>
    <button type="button" class="pile pile-deck" data-action="deck" title="Draw pile — click to view your deck">
      <span class="pile-icon">🃏</span><b>${c.drawPile.length}</b><small>Deck</small></button>
    <div class="pile pile-discard" title="Discard pile"><span class="pile-icon">✉</span><b>${c.discardPile.length}</b><small>Discard</small></div>
    ${c.exhaustPile.length ? `<div class="pile pile-exhaust" title="Exhausted (gone this battle)"><span class="pile-icon">🔥</span><b>${c.exhaustPile.length}</b><small>Sealed</small></div>` : ''}
    <div class="hand">${hand || '<div class="hand-empty">No cards in hand — end your turn.</div>'}</div>
    <div class="end-turn-wrap">
      ${incoming > 0 ? `<div class="incoming">Incoming ⚔ ${incoming}${c.playerBlock ? ` · your Block ${c.playerBlock}` : ''}</div>` : '<div class="incoming safe">No attack incoming</div>'}
      <button type="button" class="end-turn ${c.energy === 0 ? 'glow' : ''}" data-action="end-turn">End Turn ➜<small>Space</small></button>
    </div>
  </section>`;
}

export function mapHtml(interactive = true) {
  const map = G.map;
  const reachable = interactive ? reachableNodes(map, G.currentNode).map((n) => n.id) : [];
  const lines = [];
  for (const node of map.all) {
    for (const nextId of node.next) {
      const target = map.byId[nextId];
      const travelled = G.visited.includes(node.id) && (G.visited.includes(nextId) || (G.currentNode && G.currentNode.id === nextId));
      const open = G.currentNode && G.currentNode.id === node.id && reachable.includes(nextId);
      lines.push(`<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        class="map-line ${travelled ? 'travelled' : ''} ${open ? 'open' : ''}"/>`);
    }
  }
  const nodes = map.all.map((node) => {
    const info = NODE_INFO[node.type];
    const isCurrent = G.currentNode && G.currentNode.id === node.id;
    const isVisited = G.visited.includes(node.id) && !isCurrent;
    const isReachable = reachable.includes(node.id);
    return `<button type="button" class="map-node node-${node.type} ${isReachable ? 'reachable' : ''} ${isCurrent ? 'current' : ''} ${isVisited ? 'visited' : ''}"
      style="left:${node.x - 42}px; top:${node.y - 42}px; --node-colour:${info.colour}"
      data-action="node" data-id="${node.id}" ${isReachable ? '' : 'disabled'}
      title="${info.name}">
      <span class="map-node-icon">${isVisited ? '✓' : info.icon}</span>
      <span class="map-node-label">${node.type === 'boss' ? 'BOSS' : info.name}</span>
    </button>`;
  }).join('');
  const legend = Object.values(NODE_INFO)
    .map((i) => `<span><i style="background:${i.colour}">${i.icon}</i>${i.name}</span>`).join('');
  return `<div class="map-wrap">
    <svg class="map-lines" viewBox="0 0 1240 620" preserveAspectRatio="none">${lines.join('')}</svg>
    ${nodes}
    <div class="map-legend">${legend}</div>
  </div>`;
}

function mapScreenHtml() {
  return `<section class="scene map-scene">
    <h1 class="scene-title">🗺 Chart of the Monsoon Archipelago</h1>
    <p class="scene-sub">${G.currentNode
      ? 'The post must get through. Choose your next island — the Storm Postmaster waits at the end.'
      : 'Pick your first island. Every route ends at the Storm Postmaster ⛈ — build a deck that can beat him.'}</p>
    ${mapHtml(true)}
  </section>`;
}

function titleHtml() {
  return `<section class="scene title-scene">
    <div class="cloud cloud-a"></div><div class="cloud cloud-b"></div>
    <div class="title-crane">${craneArtHtml(330)}</div>
    <h1 class="game-title">Paper Crane Post</h1>
    <p class="title-sub">Fold letters into wings. Deliver the post across a monsoon archipelago.<br>
    Build a deck, read every foe's intent, and face the Storm Postmaster.</p>
    <button type="button" class="big-btn" data-action="start">🦢 Start the Delivery</button>
    <div class="howto">
      <div><b>⚔ Combat</b><span>3 energy, draw 5. Foes telegraph their intent — block the big hits.</span></div>
      <div><b>🖋 Ink</b><span>Marked foes take +2 from every hit. Multi-hit cards love ink.</span></div>
      <div><b>🪭 Fold · 🌬 Gust</b><span>Fold cards stay in hand and bank Block. Gust draws, then discards.</span></div>
      <div><b>💌 Seal · 🪶 Echo</b><span>Seal cards exhaust for big effects. Echo repeats your last card.</span></div>
      <div><b>⌨ Keys</b><span>1–9 play cards · Space ends turn · D deck · M map · Esc closes.</span></div>
    </div>
  </section>`;
}

function rewardHtml() {
  const r = G.reward;
  const cards = r.cards.map((id) => cardHtml(makeCardInstance(id), { action: 'reward-card' })).join('');
  return `<section class="scene panel-scene">
    <h1 class="scene-title">🎉 Island Delivered!</h1>
    <p class="scene-sub">You earned <b>🎟 ${r.stamps} stamps</b>${r.relic ? ` and found the <b>${RELIC_BY_ID[r.relic].icon} ${RELIC_BY_ID[r.relic].name}</b> — ${RELIC_BY_ID[r.relic].text}` : ''}.
    ${r.healed ? ` A courier snack healed ${r.healed} HP.` : ''} Choose a card for your deck:</p>
    <div class="choice-row">${cards}</div>
    <button type="button" class="big-btn secondary" data-action="reward-skip">Skip — keep the deck lean</button>
    <div class="reward-summary">
      <div>🃏 Deck <b>${G.deck.length}</b> cards</div>
      <div>❤ Health <b>${G.hp}/${G.maxHp}</b></div>
      <div>🎟 Stamps <b>${G.stamps}</b></div>
      <div>⛈ The Storm Postmaster waits at island 7</div>
    </div>
  </section>`;
}

function restHtml() {
  const healAmount = Math.min(G.maxHp - G.hp, Math.floor(G.maxHp * 0.3) + (G.relics.includes('teaflask') ? 12 : 0));
  return `<section class="scene panel-scene">
    <h1 class="scene-title">🍵 Tea House</h1>
    <p class="scene-sub">Steam, ginger tea, and a quiet roof. Rest, or fold one card into something finer?</p>
    <div class="choice-row">
      <button type="button" class="option-card" data-action="rest-heal">
        <span class="option-icon">🍵</span><b>Rest &amp; Sip</b>
        <span>Heal ${healAmount} HP<br>(❤ ${G.hp} → ${G.hp + healAmount})</span></button>
      <button type="button" class="option-card" data-action="rest-upgrade">
        <span class="option-icon">🪭</span><b>Fold &amp; Upgrade</b>
        <span>Upgrade one card in your deck<br>(stronger forever)</span></button>
    </div>
  </section>`;
}

function shopHtml() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">SOLD</div>'
    : cardHtml(makeCardInstance(item.id), { action: 'shop-card', index: i, price: item.price, playable: G.stamps >= item.price })).join('');
  const relic = s.relic && !s.relicSold ? RELIC_BY_ID[s.relic] : null;
  return `<section class="scene panel-scene">
    <h1 class="scene-title">🏮 Stamp Shop</h1>
    <p class="scene-sub">“Fine stamps, finer letters, courier.” You have <b>🎟 ${G.stamps} stamps</b>.</p>
    <div class="choice-row shop-row">${cards}</div>
    <div class="shop-services">
      ${relic ? `<button type="button" class="option-card wide" data-action="shop-relic" ${G.stamps < s.relicPrice ? 'disabled' : ''}>
        <span class="option-icon">${relic.icon}</span><b>${esc(relic.name)}</b>
        <span>${esc(relic.text)}</span><span class="card-price">🎟 ${s.relicPrice} stamps</span></button>`
      : '<div class="sold-slot wide">Relic sold</div>'}
      <button type="button" class="option-card wide" data-action="shop-remove" ${G.stamps < s.removePrice ? 'disabled' : ''}>
        <span class="option-icon">✂</span><b>Shred a Card</b>
        <span>Remove one card from your deck for good.</span>
        <span class="card-price">🎟 ${s.removePrice} stamps</span></button>
    </div>
    <button type="button" class="big-btn secondary" data-action="leave">Leave the shop ➜</button>
  </section>`;
}

function eventHtml() {
  const e = G.event;
  return `<section class="scene panel-scene">
    <h1 class="scene-title">💌 A Lost Letter</h1>
    <div class="letter-card"><p>${esc(e.text)}</p></div>
    <div class="choice-row">
      ${e.choices.map((choice, i) => {
        const cost = choice.fx.gamble || choice.fx.payRemoveRandom || choice.fx.payHeal || 0;
        const afford = G.stamps >= cost;
        return `<button type="button" class="option-card" data-action="event-choice" data-index="${i}" ${afford ? '' : 'disabled'}>
        <span class="option-icon">${choice.icon}</span><b>${esc(choice.title)}</b><span>${esc(choice.text)}${afford ? '' : ' (not enough stamps)'}</span></button>`;
      }).join('')}
    </div>
    ${G.message ? `<p class="scene-sub">${esc(G.message)}</p>` : ''}
  </section>`;
}

function treasureHtml() {
  const r = RELIC_BY_ID[G.reward.relic];
  return `<section class="scene panel-scene">
    <h1 class="scene-title">🎁 A Waterproof Parcel!</h1>
    <p class="scene-sub">Inside, wrapped in oilcloth: the <b>${r.icon} ${esc(r.name)}</b>.</p>
    <div class="relic-reveal"><span>${r.icon}</span><b>${esc(r.name)}</b><p>${esc(r.text)}</p>
    <p>Plus 🎟 ${G.reward.stamps} stamps tucked in the lid.</p></div>
    <button type="button" class="big-btn" data-action="treasure-take">Take it and fly on ➜</button>
  </section>`;
}

function endHtml(won) {
  const s = G.stats;
  const rows = [
    ['Islands visited', s.nodesVisited],
    ['Battles won', s.battlesWon],
    ['Elites beaten', s.elitesWon],
    ['Turns taken', s.turns],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Damage taken', s.damageTaken],
    ['Stamps earned', s.stampsEarned],
    ['Deck size', G.deck.length],
    ['Relics carried', G.relics.length],
    ['Delivery time', runTimeText()],
  ];
  return `<section class="scene panel-scene end-scene">
    <div class="title-crane">${craneArtHtml(230)}</div>
    <h1 class="scene-title">${won ? '🌈 The Post Gets Through!' : '🌧 Washed Out…'}</h1>
    <p class="scene-sub">${won
      ? 'The Storm Postmaster bows, stamps your final letter, and the monsoon clears. Every island gets its post.'
      : 'Your wings are soaked and the letters scatter on the tide. Dry off, refold, and fly again.'}</p>
    <div class="stats-grid">${rows.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <button type="button" class="big-btn" data-action="start">🦢 ${won ? 'Deliver Again' : 'Try Another Run'}</button>
  </section>`;
}

function overlayHtml() {
  if (!G.overlay) return '';
  if (G.overlay === 'map') {
    return `<div class="overlay"><div class="overlay-panel wide">
      <h2>🗺 The Chart</h2>${mapHtml(false)}
      <button type="button" class="big-btn secondary" data-action="close-overlay">Back to battle</button></div></div>`;
  }
  const picking = G.overlay === 'upgrade' || G.overlay === 'remove';
  const title = G.overlay === 'deck' ? `🃏 Your Deck (${G.deck.length} cards)`
    : G.overlay === 'upgrade' ? '🪭 Choose a card to upgrade'
    : '✂ Choose a card to shred';
  const cards = G.deck.map((instance) => {
    const disabled = G.overlay === 'upgrade' && instance.upgraded;
    return `<div class="deck-slot ${disabled ? 'disabled' : ''}">${cardHtml(instance, {
      action: picking ? 'pick-card' : 'noop', playable: !disabled,
    })}</div>`;
  }).join('');
  return `<div class="overlay"><div class="overlay-panel wide">
    <h2>${title}</h2>
    <div class="deck-grid">${cards}</div>
    <button type="button" class="big-btn secondary" data-action="close-overlay">${picking ? 'Cancel' : 'Close (Esc)'}</button>
  </div></div>`;
}

export function render() {
  const stage = document.getElementById('stage');
  let body = '';
  switch (G.screen) {
    case 'title': body = titleHtml(); break;
    case 'map': body = topBarHtml() + mapScreenHtml(); break;
    case 'combat': body = topBarHtml() + combatHtml(); break;
    case 'reward': body = topBarHtml() + rewardHtml(); break;
    case 'rest': body = topBarHtml() + restHtml(); break;
    case 'shop': body = topBarHtml() + shopHtml(); break;
    case 'event': body = topBarHtml() + eventHtml(); break;
    case 'treasure': body = topBarHtml() + treasureHtml(); break;
    case 'victory': body = topBarHtml() + endHtml(true); break;
    case 'defeat': body = topBarHtml() + endHtml(false); break;
    default: body = titleHtml();
  }
  stage.innerHTML = body + overlayHtml();
}

export { CARD_BY_ID };
