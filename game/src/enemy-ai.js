// enemy-ai.js — raiders who hunt the wounded, hug forests, and hold the gate.
import { reachableTiles, canAttackFrom, manhattan } from './movement-range.js';
import { forecastAttack } from './combat-forecast.js';
import { terrainAt } from './board-terrain.js';

export function planEnemyAction(enemy, map, units) {
  const players = units.filter((u) => u.alive && u.side === 'player');
  if (!players.length) return { type: 'wait' };
  const spots = reachableTiles(enemy, map, units);
  let best = null;

  for (const spot of spots) {
    const cover = terrainAt(map, spot.x, spot.y);
    const coverScore = cover ? cover.evade / 4 + cover.defense * 2 : 0;
    for (const target of players) {
      if (!canAttackFrom(enemy, map, spot.x, spot.y, target)) continue;
      const fc = forecastAttack(enemy, target, map, units, spot.x, spot.y);
      const expected = (fc.damage * fc.hit) / 100;
      const killBonus = fc.damage >= target.hp ? 30 : 0;
      const weakBonus = (1 - target.hp / target.maxHp) * 8;
      const counterRisk = fc.counter ? (fc.counter.damage * fc.counter.hit) / 200 : 0;
      const score = expected * 2 + killBonus + weakBonus + coverScore - counterRisk;
      if (!best || score > best.score) {
        best = { type: 'attack', moveTo: spot, targetId: target.id, score };
      }
    }
  }
  if (best) return best;

  // Nobody in reach: advance toward the nearest player, preferring cover.
  const nearest = players.slice().sort((a, b) =>
    manhattan(enemy.x, enemy.y, a.x, a.y) - manhattan(enemy.x, enemy.y, b.x, b.y))[0];
  const holdsGate = enemy.classKey === 'boss'
    && manhattan(enemy.x, enemy.y, nearest.x, nearest.y) > 5;
  if (holdsGate) return { type: 'wait' };
  let bestSpot = { x: enemy.x, y: enemy.y };
  let bestScore = -Infinity;
  for (const spot of spots) {
    const d = manhattan(spot.x, spot.y, nearest.x, nearest.y);
    const cover = terrainAt(map, spot.x, spot.y);
    const score = -d * 3 + (cover ? cover.evade / 5 + cover.defense : 0);
    if (score > bestScore) { bestScore = score; bestSpot = spot; }
  }
  return { type: 'move', moveTo: bestSpot };
}

export function enemyTurnOrder(units) {
  return units.filter((u) => u.alive && u.side === 'enemy')
    .sort((a, b) => b.spd - a.spd);
}
