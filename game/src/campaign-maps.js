// campaign-maps.js — two hand-drawn floating islands, their squads and their skies.
export const MAPS = [
  {
    id: 'gate',
    title: 'Map 1 · The Sky-Gate',
    objective: 'Defeat every raider and seize the Sky-Gate',
    sky: ['#bfe8ff', '#eaf9ff'],
    rows: [
      '~~...FF...G~',
      '~..F....HH.~',
      '~.F..~~...F~',
      '.H...BB..F..',
      '~...F~~....~',
      '..F....HH.W.',
      '.H..F.....W.',
      '~...F..F...~',
      '~~....HH..~~',
    ],
    players: [
      ['knight', 'Bram', 1, 7], ['archer', 'Wren', 2, 8], ['mage', 'Sola', 0, 6],
      ['cleric', 'Mira', 3, 8], ['flyer', 'Pip', 3, 7], ['lancer', 'Theo', 2, 6],
    ],
    enemies: [
      ['boss', 'Capt. Vex', 10, 0], ['brute', 'Grumb', 9, 1], ['sniper', 'Yara', 8, 1],
      ['hexer', 'Morv', 7, 2], ['raider', 'Slink', 7, 4], ['brute', 'Hod', 8, 4],
      ['imp', 'Zeph', 5, 2], ['raider', 'Nix', 9, 5],
    ],
  },
  {
    id: 'atoll',
    title: 'Map 2 · Ember Atoll',
    objective: 'Break the ember ring and take the far gate',
    sky: ['#ffd9b8', '#fff3e0'],
    rows: [
      '~~..F....G~~',
      '~....HH..F..',
      '..F..~~.....',
      '.H...BB..F..',
      '....F~~..H..',
      '..F......W..',
      '.H..F..F....',
      '....F....F..',
      '~~...HH...~~',
    ],
    players: [
      ['knight', 'Bram', 1, 7], ['archer', 'Wren', 2, 8], ['mage', 'Sola', 0, 6],
      ['cleric', 'Mira', 3, 8], ['flyer', 'Pip', 3, 7], ['lancer', 'Theo', 2, 6],
    ],
    enemies: [
      ['boss', 'Capt. Pyra', 9, 0], ['brute', 'Ash', 8, 1], ['sniper', 'Fenn', 7, 1],
      ['hexer', 'Cinder', 8, 3], ['raider', 'Vex2', 7, 4], ['brute', 'Boulder', 9, 4],
      ['imp', 'Ember', 5, 2], ['raider', 'Soot', 10, 5], ['hexer', 'Haze', 10, 2],
    ],
  },
];

export function mapByIndex(index) {
  return MAPS[Math.max(0, Math.min(MAPS.length - 1, index))];
}

export function boardSize(map) {
  return { cols: map.rows[0].length, rows: map.rows.length };
}
