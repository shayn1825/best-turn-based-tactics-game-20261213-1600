// movement-range.js — Dijkstra reach, attack reach, and the tiles between two units.
import { canStandOn, moveCostFor, tileCharAt } from './board-terrain.js';

export function manhattan(ax, ay, bx, by) {
  return Math.abs(ax - bx) + Math.abs(ay - by);
}

export function unitAt(units, x, y) {
  return units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function reachableTiles(unit, map, units) {
  const best = new Map();
  const key = (x, y) => x + ',' + y;
  best.set(key(unit.x, unit.y), { x: unit.x, y: unit.y, cost: 0 });
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!canStandOn(unit, map, nx, ny)) continue;
      const blocker = unitAt(units, nx, ny);
      if (blocker && blocker.side !== unit.side) continue;
      const cost = cur.cost + moveCostFor(unit, map, nx, ny);
      if (cost > unit.move) continue;
      const k = key(nx, ny);
      if (!best.has(k) || cost < best.get(k).cost) {
        best.set(k, { x: nx, y: ny, cost });
        frontier.push({ x: nx, y: ny, cost });
      }
    }
  }
  return [...best.values()].filter((t) => {
    const occupant = unitAt(units, t.x, t.y);
    return !occupant || occupant.id === unit.id;
  });
}

export function effectiveMaxRange(unit, map, x = unit.x, y = unit.y) {
  const onHill = tileCharAt(map, x, y) === 'H';
  return unit.maxRange + (onHill && unit.maxRange >= 2 ? 1 : 0);
}

export function attackTilesFrom(unit, map, x, y) {
  const tiles = [];
  const maxR = effectiveMaxRange(unit, map, x, y);
  for (let ty = y - maxR; ty <= y + maxR; ty++) {
    for (let tx = x - maxR; tx <= x + maxR; tx++) {
      const d = manhattan(x, y, tx, ty);
      if (d >= unit.minRange && d <= maxR) tiles.push({ x: tx, y: ty });
    }
  }
  return tiles;
}

export function canAttackFrom(unit, map, fromX, fromY, target) {
  const d = manhattan(fromX, fromY, target.x, target.y);
  return d >= unit.minRange && d <= effectiveMaxRange(unit, map, fromX, fromY);
}

export function threatTiles(unit, map, units) {
  const seen = new Set();
  const out = [];
  for (const spot of reachableTiles(unit, map, units)) {
    for (const t of attackTilesFrom(unit, map, spot.x, spot.y)) {
      const k = t.x + ',' + t.y;
      if (!seen.has(k)) { seen.add(k); out.push(t); }
    }
  }
  return out;
}
