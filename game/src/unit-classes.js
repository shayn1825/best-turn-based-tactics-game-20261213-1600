// unit-classes.js — the twelve silhouettes of the sky-isles and what each one does.
export const CLASSES = {
  knight: { label: 'Knight', hp: 34, atk: 11, def: 6, move: 4, minRange: 1, maxRange: 1, spd: 5,
    color: '#3e7cb1', accent: '#ffd166', ability: 'Aegis Guard: adjacent allies take -3 damage' },
  archer: { label: 'Archer', hp: 24, atk: 10, def: 3, move: 5, minRange: 2, maxRange: 3, spd: 8,
    color: '#4c956c', accent: '#f4e285', ability: 'Longbow: range 2-3, +1 range on a hill' },
  mage: { label: 'Storm Mage', hp: 22, atk: 13, def: 2, move: 4, minRange: 1, maxRange: 2, spd: 6,
    color: '#7b5ea7', accent: '#7be0d3', ability: 'Tempest Orb: splash hits neighbours for half' },
  cleric: { label: 'Cleric', hp: 25, atk: 7, def: 3, move: 5, minRange: 1, maxRange: 2, spd: 7,
    color: '#f2f0e6', accent: '#e9b44c', ability: 'Mend: heal an ally 12 HP at range 1-2' },
  flyer: { label: 'Sky Rider', hp: 26, atk: 10, def: 3, move: 7, minRange: 1, maxRange: 1, spd: 10, flying: true,
    color: '#ef8354', accent: '#ffffff', ability: 'Wings: flies over void, pond and forest' },
  lancer: { label: 'Lancer', hp: 29, atk: 10, def: 4, move: 5, minRange: 1, maxRange: 1, spd: 7,
    color: '#c1666b', accent: '#ffe8d6', ability: 'Sky Shove: a hit pushes the foe 1 tile — void kills' },
  brute: { label: 'Brute', hp: 36, atk: 12, def: 4, move: 4, minRange: 1, maxRange: 1, spd: 3,
    color: '#8a5a44', accent: '#d9c5b0', ability: 'Heavy club, slow feet' },
  raider: { label: 'Raider', hp: 25, atk: 10, def: 3, move: 6, minRange: 1, maxRange: 1, spd: 9,
    color: '#5d6b7a', accent: '#e4572e', ability: 'Fast daggers, hunts the weak' },
  hexer: { label: 'Hexer', hp: 21, atk: 12, def: 2, move: 4, minRange: 1, maxRange: 2, spd: 6,
    color: '#4a3b63', accent: '#b8f26d', ability: 'Curse bolts splash like a mage' },
  sniper: { label: 'Sniper', hp: 22, atk: 11, def: 2, move: 5, minRange: 2, maxRange: 3, spd: 8,
    color: '#386641', accent: '#f2cc8f', ability: 'Longbow: range 2-3, loves hills' },
  imp: { label: 'Gale Imp', hp: 20, atk: 9, def: 2, move: 7, minRange: 1, maxRange: 1, spd: 11, flying: true,
    color: '#9d4edd', accent: '#ffd6ff', ability: 'Wings: crosses the open sky' },
  boss: { label: 'Sky Captain', hp: 44, atk: 14, def: 6, move: 4, minRange: 1, maxRange: 1, spd: 6,
    color: '#9b2226', accent: '#ffd166', ability: 'Holds the Sky-Gate. Big sword, bigger ego.' },
};

let nextUnitId = 1;

export function makeUnit(classKey, name, side, x, y) {
  const c = CLASSES[classKey];
  return {
    id: nextUnitId++, classKey, name, side, x, y,
    label: c.label, maxHp: c.hp, hp: c.hp, atk: c.atk, def: c.def,
    move: c.move, minRange: c.minRange, maxRange: c.maxRange, spd: c.spd,
    flying: !!c.flying, color: c.color, accent: c.accent, ability: c.ability,
    spent: false, moved: false, alive: true, blessed: 0,
  };
}

export function resetUnitIds() { nextUnitId = 1; }

export function isRangedClass(unit) { return unit.maxRange >= 2; }

export function classAbilityLine(unit) { return CLASSES[unit.classKey].ability; }
