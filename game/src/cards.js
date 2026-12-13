// Card definitions for Paper Crane Post.
// Every card is plain data; combat.js interprets the effect fields.
// Keywords: Fold (retain + block), Ink (Marked), Gust (draw/discard),
// Seal (exhaust for a strong effect), Echo (repeat the last card, halved).

export const KEYWORDS = {
  Fold: 'Fold: kept in hand at end of turn; gain Block when kept.',
  Ink: 'Ink: apply Marked. Marked foes take +2 damage from every hit.',
  Gust: 'Gust: draw, then discard. Discarding can trigger other effects.',
  Seal: 'Seal: exhausts after use (gone for this battle).',
  Echo: 'Echo: repeats your last played card at half strength.',
  Marked: 'Marked: takes +2 damage from every hit. Fades by 1 each turn.',
  Weak: 'Weak: attacks deal 25% less damage.',
  Soaked: 'Soaked: lose HP at the start of your turn.',
};

function card(id, name, cost, type, rarity, target, icon, hue, text, fx, upText, upFx) {
  return { id, name, cost, type, rarity, target, icon, hue, text, fx, upText, upFx };
}

export const CARDS = [
  // ---- starter deck ----
  card('dart', 'Paper Dart', 1, 'attack', 'starter', 'enemy', '➤', 8,
    'Deal 7 damage.', { dmg: 7 },
    'Deal 10 damage.', { dmg: 10 }),
  card('guard', 'Washi Guard', 1, 'skill', 'starter', 'self', '🛡', 174,
    'Gain 6 Block.', { block: 6 },
    'Gain 9 Block.', { block: 9 }),
  card('inksplash', 'Ink Splash', 1, 'skill', 'starter', 'enemy', '🖋', 262,
    'Ink: apply 2 Marked.', { marked: 2 },
    'Ink: apply 3 Marked.', { marked: 3 }),
  card('tailwind', 'Tailwind', 0, 'skill', 'starter', 'self', '🍃', 140,
    'Draw 1 card.', { draw: 1 },
    'Draw 2 cards.', { draw: 2 }),

  // ---- common attacks ----
  card('crane-kick', 'Crane Kick', 1, 'attack', 'common', 'enemy', '🦩', 16,
    'Deal 9 damage.', { dmg: 9 },
    'Deal 12 damage.', { dmg: 12 }),
  card('double-post', 'Double Post', 1, 'attack', 'common', 'enemy', '✉', 36,
    'Deal 5 damage twice.', { dmg: 5, hits: 2 },
    'Deal 6 damage twice.', { dmg: 6, hits: 2 }),
  card('letter-opener', 'Letter Opener', 0, 'attack', 'common', 'enemy', '🗡', 200,
    'Deal 3 damage. Draw 1.', { dmg: 3, draw: 1 },
    'Deal 5 damage. Draw 1.', { dmg: 5, draw: 1 }),
  card('stampede', 'Stampede', 2, 'attack', 'common', 'all', '🐘', 28,
    'Deal 8 damage to ALL foes.', { dmg: 8 },
    'Deal 11 damage to ALL foes.', { dmg: 11 }),
  card('ink-dart', 'Ink Dart', 1, 'attack', 'common', 'enemy', '🎯', 268,
    'Deal 5 damage. Ink: 1 Marked.', { dmg: 5, marked: 1 },
    'Deal 7 damage. Ink: 2 Marked.', { dmg: 7, marked: 2 }),
  card('gust-slash', 'Gust Slash', 1, 'attack', 'common', 'enemy', '🌬', 186,
    'Deal 6 damage. Gust: draw 1, discard 1.', { dmg: 6, gust: 1 },
    'Deal 9 damage. Gust: draw 1, discard 1.', { dmg: 9, gust: 1 }),

  // ---- common skills ----
  card('folded-shield', 'Folded Shield', 1, 'skill', 'common', 'self', '🪭', 168,
    'Fold: gain 4 Block now, 4 more if kept.', { block: 4, foldBlock: 4 },
    'Fold: gain 6 Block now, 6 more if kept.', { block: 6, foldBlock: 6 }),
  card('paper-umbrella', 'Paper Umbrella', 1, 'skill', 'common', 'self', '☂', 44,
    'Gain 8 Block.', { block: 8 },
    'Gain 11 Block.', { block: 11 }),
  card('quick-sort', 'Quick Sort', 0, 'skill', 'common', 'self', '🗂', 96,
    'Gust: draw 2, discard 1.', { gust: 2 },
    'Gust: draw 3, discard 1.', { gust: 3 }),
  card('fresh-ink', 'Fresh Inkwell', 1, 'skill', 'common', 'all', '🫙', 252,
    'Ink: apply 1 Marked to ALL foes.', { marked: 1 },
    'Ink: apply 2 Marked to ALL foes.', { marked: 2 }),
  card('second-wind', 'Second Wind', 1, 'skill', 'common', 'self', '💨', 152,
    'Gain 4 Block. Draw 1.', { block: 4, draw: 1 },
    'Gain 6 Block. Draw 1.', { block: 6, draw: 1 }),
  card('soak', 'Soak the Post', 1, 'skill', 'common', 'enemy', '💧', 210,
    'Apply 2 Weak.', { weak: 2 },
    'Apply 3 Weak.', { weak: 3 }),

  // ---- uncommon ----
  card('origami-tiger', 'Origami Tiger', 2, 'attack', 'uncommon', 'enemy', '🐯', 24,
    'Deal 16 damage.', { dmg: 16 },
    'Deal 21 damage.', { dmg: 21 }),
  card('fan-of-knives', 'Fan of Letters', 2, 'attack', 'uncommon', 'all', '🪭', 350,
    'Deal 5 damage to ALL foes twice.', { dmg: 5, hits: 2 },
    'Deal 7 damage to ALL foes twice.', { dmg: 7, hits: 2 }),
  card('echo-wing', 'Echo Wing', 1, 'skill', 'uncommon', 'enemy', '🪶', 190,
    'Echo: repeat your last card at half strength.', { echo: true },
    'Echo: repeat your last card at half strength. Draw 1.', { echo: true, draw: 1 }),
  card('sealed-letter', 'Sealed Letter', 1, 'attack', 'uncommon', 'enemy', '💌', 336,
    'Seal: deal 16 damage. Exhaust.', { dmg: 16, exhaust: true },
    'Seal: deal 22 damage. Exhaust.', { dmg: 22, exhaust: true }),
  card('monsoon-veil', 'Monsoon Veil', 2, 'skill', 'uncommon', 'self', '🌧', 204,
    'Gain 14 Block.', { block: 14 },
    'Gain 19 Block.', { block: 19 }),
  card('fold-master', 'Fold Master', 1, 'skill', 'uncommon', 'self', '🦢', 160,
    'Fold: gain 3 Block. Draw 1. Kept: +5 Block.', { block: 3, draw: 1, foldBlock: 5 },
    'Fold: gain 5 Block. Draw 1. Kept: +7 Block.', { block: 5, draw: 1, foldBlock: 7 }),
  card('ink-storm', 'Ink Storm', 2, 'attack', 'uncommon', 'all', '🌪', 276,
    'Deal 6 damage to ALL. Ink: 2 Marked to ALL.', { dmg: 6, marked: 2 },
    'Deal 8 damage to ALL. Ink: 3 Marked to ALL.', { dmg: 8, marked: 3 }),
  card('tailwind-rush', 'Tailwind Rush', 1, 'skill', 'uncommon', 'self', '🏃', 128,
    'Gain 1 Energy. Draw 1.', { energy: 1, draw: 1 },
    'Gain 1 Energy. Draw 2.', { energy: 1, draw: 2 }),
  card('paper-armor', 'Paper Armour', 1, 'power', 'uncommon', 'self', '🥋', 58,
    'Power: gain 3 Block at the start of each turn.', { powerBlock: 3 },
    'Power: gain 5 Block at the start of each turn.', { powerBlock: 5 }),
  card('sharp-beak', 'Sharp Beak', 1, 'power', 'uncommon', 'self', '🐦', 12,
    'Power: your attacks deal +2 damage.', { powerStrength: 2 },
    'Power: your attacks deal +3 damage.', { powerStrength: 3 }),
  card('gust-rider', 'Gust Rider', 1, 'attack', 'uncommon', 'enemy', '🪁', 182,
    'Deal 5 damage. If you discarded this turn, deal 5 more.', { dmg: 5, gustBonus: 5 },
    'Deal 7 damage. If you discarded this turn, deal 7 more.', { dmg: 7, gustBonus: 7 }),
  card('wax-seal', 'Wax Seal', 0, 'skill', 'uncommon', 'self', '🔴', 356,
    'Seal: gain 2 Energy. Exhaust.', { energy: 2, exhaust: true },
    'Seal: gain 2 Energy. Draw 1. Exhaust.', { energy: 2, draw: 1, exhaust: true }),
  card('return-to-sender', 'Return to Sender', 2, 'attack', 'uncommon', 'enemy', '↩', 220,
    'Deal damage equal to your Block (min 6).', { dmgFromBlock: true },
    'Deal damage equal to your Block + 4 (min 10).', { dmgFromBlock: true, dmg: 4 }),

  // ---- rare ----
  card('thousand-cranes', 'Thousand Cranes', 3, 'attack', 'rare', 'all', '🕊', 46,
    'Deal 9 damage to ALL foes 3 times.', { dmg: 9, hits: 3 },
    'Deal 12 damage to ALL foes 3 times.', { dmg: 12, hits: 3 }),
  card('storm-post', 'Storm Post', 2, 'attack', 'rare', 'enemy', '⛈', 232,
    'Deal 10 damage. Ink: 3 Marked. Draw 1.', { dmg: 10, marked: 3, draw: 1 },
    'Deal 14 damage. Ink: 4 Marked. Draw 1.', { dmg: 14, marked: 4, draw: 1 }),
  card('golden-fold', 'Golden Fold', 1, 'skill', 'rare', 'self', '✨', 48,
    'Fold: gain 8 Block. Kept: +8 Block and draw 1.', { block: 8, foldBlock: 8, foldDraw: 1 },
    'Fold: gain 11 Block. Kept: +11 Block and draw 1.', { block: 11, foldBlock: 11, foldDraw: 1 }),
  card('echo-chamber', 'Echo Chamber', 2, 'power', 'rare', 'self', '🔔', 284,
    'Power: the first card each turn Echoes at half strength.', { powerEcho: true },
    'Power: the first card each turn Echoes at half strength. Draw 1.', { powerEcho: true, draw: 1 }),
  card('monsoon-heart', 'Monsoon Heart', 2, 'power', 'rare', 'self', '💙', 196,
    'Power: gain 1 Energy each turn. Heal 2 each turn.', { powerEnergy: 1, powerHeal: 2 },
    'Power: gain 1 Energy each turn. Heal 3 each turn.', { powerEnergy: 1, powerHeal: 3 }),
  card('final-delivery', 'Final Delivery', 3, 'attack', 'rare', 'enemy', '📦', 20,
    'Seal: deal 30 damage. Exhaust.', { dmg: 30, exhaust: true },
    'Seal: deal 40 damage. Exhaust.', { dmg: 40, exhaust: true }),
  card('sky-letter', 'Sky Letter', 1, 'skill', 'rare', 'self', '🌈', 300,
    'Draw 3 cards. Gain 1 Energy.', { draw: 3, energy: 1 },
    'Draw 4 cards. Gain 1 Energy.', { draw: 4, energy: 1 }),
  card('ink-dragon', 'Ink Dragon', 2, 'attack', 'rare', 'enemy', '🐉', 244,
    'Deal 7 damage for each Marked on the foe (min 7).', { dmgPerMarked: 7 },
    'Deal 10 damage for each Marked on the foe (min 10).', { dmgPerMarked: 10 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    'dart', 'dart', 'dart', 'dart',
    'guard', 'guard', 'guard', 'guard',
    'inksplash', 'tailwind',
  ].map((id) => makeCardInstance(id));
}

let instanceSeq = 1;
export function makeCardInstance(id, upgraded = false) {
  return { uid: instanceSeq++, id, upgraded };
}

export function cardDef(instance) {
  return CARD_BY_ID[instance.id];
}

export function cardFx(instance) {
  const def = cardDef(instance);
  return instance.upgraded ? def.upFx : def.fx;
}

export function cardText(instance) {
  const def = cardDef(instance);
  return instance.upgraded ? def.upText : def.text;
}

export function cardName(instance) {
  const def = cardDef(instance);
  return instance.upgraded ? def.name + '+' : def.name;
}

// Weighted reward pool: commons most often, rares are a treat.
export function rollRewardCards(rng, count = 3) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.5 ? 'common' : roll < 0.84 ? 'uncommon' : 'rare';
    const options = pool.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (!options.length) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked;
}

export function cardPrice(def) {
  return def.rarity === 'rare' ? 130 : def.rarity === 'uncommon' ? 80 : 45;
}
