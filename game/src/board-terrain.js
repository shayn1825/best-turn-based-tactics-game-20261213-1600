// board-terrain.js — what every tile on a sky-island does to a unit standing on it.
export const TERRAIN = {
  '.': { name: 'Meadow', moveCost: 1, defense: 0, evade: 0, passable: true, blurb: 'open grass' },
  F: { name: 'Pine Forest', moveCost: 2, defense: 1, evade: 20, passable: true, blurb: '+20 evade, +1 def' },
  H: { name: 'Sunny Hill', moveCost: 2, defense: 1, evade: 5, passable: true, blurb: 'ranged +1 range, +10 hit' },
  G: { name: 'Sky-Gate', moveCost: 1, defense: 2, evade: 10, passable: true, heals: 6, blurb: 'heals 6/turn, +2 def' },
  B: { name: 'Rope Bridge', moveCost: 1, defense: 0, evade: 0, passable: true, blurb: 'crosses the void' },
  W: { name: 'Cloud Pond', moveCost: 99, defense: 0, evade: 0, passable: false, blurb: 'flyers only' },
  '~': { name: 'Open Sky', moveCost: 99, defense: 0, evade: 0, passable: false, blurb: 'fall = gone! flyers only' },
};

export function terrainAt(map, x, y) {
  if (y < 0 || y >= map.rows.length || x < 0 || x >= map.rows[0].length) return null;
  return TERRAIN[map.rows[y][x]] || TERRAIN['.'];
}

export function tileCharAt(map, x, y) {
  if (y < 0 || y >= map.rows.length || x < 0 || x >= map.rows[0].length) return '~';
  return map.rows[y][x];
}

export function canStandOn(unit, map, x, y) {
  const t = terrainAt(map, x, y);
  if (!t) return false;
  if (unit.flying) return true;
  return t.passable;
}

export function moveCostFor(unit, map, x, y) {
  if (unit.flying) return 1;
  const t = terrainAt(map, x, y);
  return t ? t.moveCost : 99;
}

export function isVoidTile(map, x, y) {
  const c = tileCharAt(map, x, y);
  return c === '~' || c === 'W';
}

export function terrainLegend() {
  return [
    ['.', 'Meadow'],
    ['F', 'Forest +evade'],
    ['H', 'Hill +range'],
    ['G', 'Sky-Gate heals'],
    ['B', 'Bridge'],
    ['~', 'Void: fall!'],
  ];
}
