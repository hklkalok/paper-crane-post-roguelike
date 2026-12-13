// The archipelago chart: branching columns of islands ending at the boss.
// Column layout (15 stops): 2 - 3 - 3 - 2 - 3 - 1 - boss.

export const NODE_INFO = {
  battle: { icon: '⚔', name: 'Battle', colour: '#e4572e' },
  elite: { icon: '👑', name: 'Elite', colour: '#9b5de5' },
  rest: { icon: '🍵', name: 'Tea House', colour: '#2a9d8f' },
  shop: { icon: '🏮', name: 'Stamp Shop', colour: '#f2a541' },
  event: { icon: '💌', name: 'Lost Letter', colour: '#ef6f9c' },
  treasure: { icon: '🎁', name: 'Treasure', colour: '#e9c46a' },
  boss: { icon: '⛈', name: 'Storm Postmaster', colour: '#355070' },
};

const COLUMN_SIZES = [2, 3, 3, 2, 3, 1, 1];

function nodeTypeFor(column, row, rng) {
  if (column === 6) return 'boss';
  if (column === 5) return 'rest';
  if (column === 0) return 'battle';
  const roll = rng();
  if (column === 3 && row === 0) return 'elite';
  if (column === 3 && row === 1) return 'event';
  if (column === 2 && row === 1) return 'treasure';
  if (column === 4 && row === 2) return 'shop';
  if (roll < 0.52) return 'battle';
  if (roll < 0.66) return 'event';
  if (roll < 0.78) return 'shop';
  if (roll < 0.9) return 'rest';
  return column >= 3 ? 'elite' : 'battle';
}

export function generateMap(rng) {
  const columns = [];
  let seq = 0;
  COLUMN_SIZES.forEach((size, column) => {
    const nodes = [];
    for (let row = 0; row < size; row++) {
      nodes.push({
        id: 'n' + seq++,
        column,
        row,
        type: nodeTypeFor(column, row, rng),
        x: 86 + column * 176,
        y: size === 1 ? 330 : 150 + row * (360 / (size - 1)),
        next: [],
      });
    }
    columns.push(nodes);
  });
  // Connect each island to the nearest one or two in the next column,
  // then make sure every island can be reached from somewhere.
  for (let c = 0; c < columns.length - 1; c++) {
    const here = columns[c];
    const ahead = columns[c + 1];
    for (const node of here) {
      const sorted = ahead.slice().sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    for (const target of ahead) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const all = columns.flat();
  // Keep the chart varied: at most two shops and two extra tea houses.
  for (const type of ['shop', 'rest']) {
    const ofType = all.filter((n) => n.type === type && n.column !== 5);
    ofType.slice(2).forEach((n) => { n.type = 'battle'; });
  }
  return { columns, all, byId: Object.fromEntries(all.map((n) => [n.id, n])) };
}

export function reachableNodes(map, currentNode) {
  if (!currentNode) return map.columns[0];
  return currentNode.next.map((id) => map.byId[id]);
}
