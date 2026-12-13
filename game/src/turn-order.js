// turn-order.js — phases, the initiative ribbon, and when an island is won or lost.
export function initiativeOrder(units) {
  return units.filter((u) => u.alive)
    .slice()
    .sort((a, b) => (b.spd - a.spd) || (a.side === b.side ? a.id - b.id : a.side === 'player' ? -1 : 1));
}

export function livingSide(units, side) {
  return units.filter((u) => u.alive && u.side === side);
}

export function battleOutcome(units) {
  if (!livingSide(units, 'enemy').length) return 'won';
  if (!livingSide(units, 'player').length) return 'lost';
  return null;
}

export function allPlayersSpent(units) {
  const alive = livingSide(units, 'player');
  return alive.length > 0 && alive.every((u) => u.spent);
}

export function victoryRank(round, playersStanding, playersTotal) {
  const score = playersStanding * 2 - Math.max(0, round - 5);
  if (playersStanding === playersTotal && round <= 7) return 'S';
  if (score >= playersTotal) return 'A';
  if (score >= playersTotal - 3) return 'B';
  return 'C';
}

export function phaseLabel(phase) {
  if (phase === 'player') return 'PLAYER PHASE';
  if (phase === 'enemy') return 'ENEMY PHASE';
  if (phase === 'won') return 'VICTORY';
  if (phase === 'lost') return 'DEFEAT';
  return 'SKYBOUND ISLES';
}
