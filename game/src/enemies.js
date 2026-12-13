// Enemy definitions: paper-craft foes of the monsoon archipelago.
// Each foe has a readable intent pattern so the player can plan around it.
// Intent kinds: attack, defend, buff, debuff, summon, charge.

function foe(id, name, hp, shape, body, accent, blurb, pattern) {
  return { id, name, hp, shape, body, accent, blurb, pattern };
}

export const ENEMIES = [
  foe('imp', 'Soggy Imp', 28, 'imp', '#7fd1c0', '#ff7a59',
    'A damp little nuisance that puffs itself up.',
    (turn) => turn % 3 === 2
      ? { kind: 'buff', strength: 2, label: 'Puff Up +2' }
      : { kind: 'attack', dmg: 6, hits: 1, label: 'Splash 6' }),
  foe('crab', 'Umbrella Crab', 40, 'crab', '#ffb199', '#e4572e',
    'Alternates between its umbrella shell and a snip.',
    (turn) => turn % 2 === 0
      ? { kind: 'defend', block: 9, label: 'Shell Up 9' }
      : { kind: 'attack', dmg: 9, hits: 1, label: 'Snip 9' }),
  foe('squid', 'Ink Squidlet', 30, 'squid', '#b8a7e8', '#5b4b8a',
    'Marks you with ink, then stings the mark.',
    (turn) => turn % 3 === 0
      ? { kind: 'debuff', weak: 2, label: 'Ink You: Weak' }
      : { kind: 'attack', dmg: 7, hits: 1, label: 'Sting 7' }),
  foe('golem', 'Postbox Golem', 54, 'golem', '#e4572e', '#8c2f12',
    'Winds up for one enormous slam. Block that turn!',
    (turn) => turn % 3 === 2
      ? { kind: 'attack', dmg: 17, hits: 1, label: 'SLAM 17' }
      : turn % 3 === 1
        ? { kind: 'charge', label: 'Winding Up…' }
        : { kind: 'attack', dmg: 6, hits: 1, label: 'Nudge 6' }),
  foe('gull', 'Gull Snatcher', 34, 'gull', '#fdf6e3', '#f2a541',
    'Dives three times. Block is worth triple here.',
    (turn) => turn % 2 === 0
      ? { kind: 'attack', dmg: 3, hits: 3, label: 'Dive 3×3' }
      : { kind: 'attack', dmg: 8, hits: 1, label: 'Beak 8' }),
  foe('wraith', 'Kite Wraith', 36, 'wraith', '#a8dadc', '#1d6f77',
    'A lost kite that tangles your wings.',
    (turn) => turn % 3 === 1
      ? { kind: 'debuff', weak: 2, soaked: 1, label: 'Tangle: Weak+Soak' }
      : { kind: 'attack', dmg: 8, hits: 1, label: 'Slash 8' }),
  foe('barrel', 'Rain Barrel', 46, 'barrel', '#8ecae6', '#16697a',
    'Collects rain and spills little Droplets.',
    (turn) => turn % 3 === 0
      ? { kind: 'summon', summon: 'droplet', label: 'Spill a Droplet' }
      : turn % 3 === 1
        ? { kind: 'defend', block: 10, label: 'Brace 10' }
        : { kind: 'attack', dmg: 9, hits: 1, label: 'Deluge 9' }),
  foe('droplet', 'Droplet', 16, 'droplet', '#90e0ef', '#0077b6',
    'Small, wet, determined.',
    () => ({ kind: 'attack', dmg: 5, hits: 1, label: 'Plip 5' })),
  foe('serpent', 'Stamp Serpent', 44, 'serpent', '#95d5b2', '#2d6a4f',
    'Its lick leaves you Soaked, losing HP each turn.',
    (turn) => turn % 3 === 0
      ? { kind: 'debuff', soaked: 3, label: 'Soak You 3' }
      : { kind: 'attack', dmg: 10, hits: 1, label: 'Bite 10' }),
  foe('moth', 'Lantern Moth', 32, 'moth', '#ffe5a8', '#e07a2f',
    'Its glow makes every foe hit harder.',
    (turn) => turn % 2 === 0
      ? { kind: 'buff', strength: 2, all: true, label: 'Glow: All +2' }
      : { kind: 'attack', dmg: 6, hits: 2, label: 'Flutter 6×2' }),
  foe('tiger', 'Origami Tiger', 68, 'tiger', '#ffb703', '#9a3412',
    'ELITE. Folds itself into a pounce.',
    (turn) => turn % 3 === 2
      ? { kind: 'attack', dmg: 17, hits: 1, label: 'POUNCE 17' }
      : turn % 3 === 1
        ? { kind: 'charge', label: 'Crouching…' }
        : { kind: 'attack', dmg: 9, hits: 2, label: 'Claws 9×2' }),
  foe('knight', 'Parcel Knight', 76, 'knight', '#cdb4db', '#5e548e',
    'ELITE. Armoured in taped cardboard.',
    (turn) => turn % 3 === 0
      ? { kind: 'defend', block: 14, strength: 2, label: 'Fortify 14' }
      : { kind: 'attack', dmg: 11, hits: 1, label: 'Lance 11' }),
  foe('boss', 'The Storm Postmaster', 100, 'boss', '#355070', '#ffd166',
    'BOSS. He stamps the sky itself. Below half HP, the storm breaks.',
    (turn, self) => {
      if (self.phase2) {
        const cycle = [
          { kind: 'attack', dmg: 8, hits: 3, label: 'Tempest 8×3' },
          { kind: 'summon', summon: 'droplet', label: 'Call the Rain' },
          { kind: 'attack', dmg: 20, hits: 1, label: 'FINAL STAMP 20' },
          { kind: 'debuff', weak: 2, soaked: 2, label: 'Monsoon Curse' },
        ];
        return cycle[turn % cycle.length];
      }
      const cycle = [
        { kind: 'attack', dmg: 11, hits: 1, label: 'Stamp Down 11' },
        { kind: 'defend', block: 16, label: 'Storm Wall 16' },
        { kind: 'attack', dmg: 7, hits: 2, label: 'Gale 7×2' },
        { kind: 'buff', strength: 2, label: 'Gather Storm +2' },
      ];
      return cycle[turn % cycle.length];
    }),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

let enemySeq = 1;
export function makeEnemy(id, depth = 0) {
  const def = ENEMY_BY_ID[id];
  const bonus = Math.floor(depth * 1.0);
  return {
    uid: enemySeq++,
    id,
    name: def.name,
    maxHp: def.hp + bonus,
    hp: def.hp + bonus,
    block: 0,
    marked: 0,
    weak: 0,
    strength: 0,
    phase2: false,
    intent: null,
    flash: 0,
  };
}

// Encounter tables by how deep into the chart the player is.
export function rollEncounter(rng, depth, kind) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') return [pick(['tiger', 'knight'])];
  if (depth <= 1) return [pick(['imp', 'squid', 'gull'])];
  if (depth <= 3) {
    return rng() < 0.65
      ? [pick(['crab', 'golem', 'serpent'])]
      : [pick(['imp', 'squid', 'moth']), pick(['gull', 'droplet', 'imp'])];
  }
  return rng() < 0.45
    ? [pick(['barrel', 'wraith', 'serpent', 'golem'])]
    : [pick(['moth', 'wraith', 'squid']), pick(['crab', 'gull', 'serpent'])];
}

export function intentIcon(intent) {
  if (!intent) return '?';
  switch (intent.kind) {
    case 'attack': return '⚔';
    case 'defend': return '🛡';
    case 'buff': return '⬆';
    case 'debuff': return '☂';
    case 'summon': return '✚';
    case 'charge': return '‼';
    default: return '?';
  }
}

export function intentDamage(intent, enemy) {
  if (!intent || intent.kind !== 'attack') return 0;
  let dmg = intent.dmg + (enemy ? enemy.strength : 0);
  if (enemy && enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg) * (intent.hits || 1);
}
