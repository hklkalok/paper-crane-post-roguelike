// Relics: passive treasures pinned to the courier's satchel.

function relic(id, name, icon, text) {
  return { id, name, icon, text };
}

export const RELICS = [
  relic('compass', 'Brass Compass', '🧭', '+1 Energy on the first turn of each battle.'),
  relic('waxseal', 'Wax Seal Charm', '🔴', 'Start each battle with 8 Block.'),
  relic('inkwell', 'Travel Inkwell', '🫙', 'Start each battle: apply 2 Marked to all foes.'),
  relic('paperboat', 'Paper Boat', '⛵', 'Draw 1 extra card on the first turn.'),
  relic('gustfeather', 'Gust Feather', '🪶', 'The first time you discard each turn, draw 1.'),
  relic('kitestring', 'Kite String', '🪁', 'Your first attack each battle deals +5 damage.'),
  relic('redstring', 'Red String', '🧵', 'Heal 3 HP after every battle.'),
  relic('luckystamp', 'Lucky Stamp', '🍀', 'Gain 30% more stamps from battles.'),
  relic('teaflask', 'Tea Flask', '🍵', 'Resting at a tea house heals 12 extra HP.'),
  relic('coralbead', 'Coral Bead', '🪸', '+12 Max HP (and heal 12) when picked up.'),
  relic('monsoonbell', 'Monsoon Bell', '🔔', 'Foes start each battle with 1 Weak.'),
  relic('goldencrane', 'Golden Crane', '🦢', 'Every 3rd turn, gain 1 extra Energy.'),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function rollRelic(rng, ownedIds) {
  const options = RELICS.filter((r) => !ownedIds.includes(r.id));
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)].id;
}
