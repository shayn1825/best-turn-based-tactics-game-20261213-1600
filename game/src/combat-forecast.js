// combat-forecast.js — the numbers you see before you commit, and how a blow lands.
import { terrainAt, tileCharAt } from './board-terrain.js';
import { manhattan } from './movement-range.js';

export function guardBonusFor(defender, units) {
  const knightNear = units.some((u) => u.alive && u.side === defender.side
    && u.classKey === 'knight' && u.id !== defender.id
    && manhattan(u.x, u.y, defender.x, defender.y) === 1);
  return knightNear ? 3 : 0;
}

export function forecastAttack(attacker, defender, map, units, fromX = attacker.x, fromY = attacker.y) {
  const atkTile = terrainAt(map, fromX, fromY);
  const defTile = terrainAt(map, defender.x, defender.y);
  const hillBonus = tileCharAt(map, fromX, fromY) === 'H' && attacker.maxRange >= 2 ? 10 : 0;
  const hit = Math.max(15, Math.min(100, 88 + hillBonus - (defTile ? defTile.evade : 0)));
  const guard = guardBonusFor(defender, units);
  const damage = Math.max(1, attacker.atk + (attacker.blessed || 0) - defender.def
    - (defTile ? defTile.defense : 0) - guard);
  const crit = 10;
  const dist = manhattan(fromX, fromY, defender.x, defender.y);
  const counterRange = dist >= defender.minRange && dist <= defender.maxRange;
  let counter = null;
  if (counterRange && defender.classKey !== 'cleric') {
    const cHit = Math.max(15, Math.min(100, 88 - (atkTile ? atkTile.evade : 0)));
    const cDmg = Math.max(1, defender.atk - attacker.def - (atkTile ? atkTile.defense : 0));
    counter = { hit: cHit, damage: cDmg };
  }
  const splash = (attacker.classKey === 'mage' || attacker.classKey === 'hexer')
    ? Math.ceil(damage / 2) : 0;
  return { hit, damage, crit, counter, splash, guard,
    defTerrain: defTile ? defTile.name : 'Meadow',
    lethal: damage >= defender.hp };
}

export function missReason(defender, map) {
  const c = tileCharAt(map, defender.x, defender.y);
  if (c === 'F') return 'forest cover!';
  if (c === 'G') return 'the Sky-Gate wards it!';
  if (c === 'H') return 'high ground!';
  return 'a gust of sky-wind!';
}

export function rollAttack(rng, forecast) {
  const hitRoll = Math.floor(rng() * 100);
  if (hitRoll >= forecast.hit) return { hit: false, crit: false, damage: 0, roll: hitRoll };
  const crit = Math.floor(rng() * 100) < forecast.crit;
  const damage = crit ? Math.ceil(forecast.damage * 1.5) : forecast.damage;
  return { hit: true, crit, damage, roll: hitRoll };
}

export function healAmountFor(cleric) {
  return 12 + (cleric.blessed || 0);
}

export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
