// main.js — Skybound Isles Tactics: phases, commands, combat, and the shot setups.
import { MAPS, mapByIndex } from './campaign-maps.js';
import { makeUnit, resetUnitIds } from './unit-classes.js';
import { terrainAt, tileCharAt, isVoidTile } from './board-terrain.js';
import { reachableTiles, attackTilesFrom, canAttackFrom, unitAt, manhattan } from './movement-range.js';
import { forecastAttack, rollAttack, missReason, healAmountFor, seededRng } from './combat-forecast.js';
import { planEnemyAction, enemyTurnOrder } from './enemy-ai.js';
import { battleOutcome, allPlayersSpent, victoryRank } from './turn-order.js';
import { LAYOUT, tileCenter, drawTerrainTile, drawRangeOverlays, drawBoardUnits, drawFloatingTexts } from './render-board.js';
import { drawTopRibbon, drawSidePanel, drawButtons, drawBottomStrip, drawPhaseBanner, drawTitleOverlay, drawEndOverlay } from './hud-panels.js';
import { attachInput } from './input-controls.js';
import { sfx, wakeSound } from './sound-effects.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const rng = seededRng(20261213);

const state = {
  mapIndex: 0, map: MAPS[0], units: [], phase: 'title', round: 1,
  selectedId: null, inspectId: null, moveTiles: [], attackTiles: [], splashTiles: [],
  forecast: null, log: [], floats: [], buttons: [], banner: null,
  cursor: { x: 1, y: 7 }, rank: 'S', token: 0, origin: null,
};

function logLine(text) {
  state.log.push(text);
  if (state.log.length > 30) state.log.shift();
}

function floatText(unit, text, color, big = false) {
  const { cx, cy } = tileCenter(unit.x, unit.y);
  state.floats.push({ x: cx, y: cy - 44, text, color, big, born: performance.now() });
}

function showBanner(text, sub, ms = 1400) {
  state.banner = { text, sub, born: performance.now(), until: performance.now() + ms };
}

function newBattle(mapIndex, startPhase = 'player') {
  state.token++;
  state.mapIndex = mapIndex;
  state.map = mapByIndex(mapIndex);
  resetUnitIds();
  state.units = [
    ...state.map.players.map(([c, n, x, y]) => makeUnit(c, n, 'player', x, y)),
    ...state.map.enemies.map(([c, n, x, y]) => makeUnit(c, n, 'enemy', x, y)),
  ];
  state.phase = startPhase;
  state.round = 1;
  state.selectedId = null; state.inspectId = null; state.forecast = null;
  state.moveTiles = []; state.attackTiles = []; state.splashTiles = [];
  state.floats = []; state.origin = null;
  state.log = ['Round 1 — ' + state.map.objective + '.'];
  refreshButtons();
}

function selectedUnit() {
  return state.units.find((u) => u.id === state.selectedId && u.alive) || null;
}

function refreshOverlays() {
  const unit = selectedUnit();
  if (!unit || state.phase !== 'player') {
    state.moveTiles = []; state.attackTiles = []; state.splashTiles = [];
    return;
  }
  state.moveTiles = unit.moved ? [] : reachableTiles(unit, state.map, state.units);
  state.attackTiles = attackTilesFrom(unit, state.map, unit.x, unit.y)
    .filter((t) => t.x >= 0 && t.y >= 0 && t.x < 12 && t.y < 9);
  if (state.forecast && state.forecast.fc.splash) {
    const d = state.forecast.defender;
    state.splashTiles = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dx, dy]) => ({ x: d.x + dx, y: d.y + dy }));
  } else state.splashTiles = [];
}

function selectUnit(unit) {
  state.selectedId = unit.id;
  state.inspectId = unit.id;
  state.forecast = null;
  state.cursor = { x: unit.x, y: unit.y };
  if (!unit.moved) state.origin = { x: unit.x, y: unit.y };
  refreshOverlays();
  sfx.select();
  refreshButtons();
}

function clearSelection() {
  state.selectedId = null; state.forecast = null; state.origin = null;
  refreshOverlays(); refreshButtons();
}

function spendUnit(unit) {
  unit.spent = true;
  clearSelection();
  if (!checkBattleEnd() && state.phase === 'player' && allPlayersSpent(state.units)) {
    logLine('Every hero has acted — enemy phase!');
    setTimeout(() => { if (state.phase === 'player') startEnemyPhase(); }, 700);
  }
}

function checkBattleEnd() {
  const outcome = battleOutcome(state.units);
  if (!outcome) return false;
  state.phase = outcome;
  state.selectedId = null; state.forecast = null;
  state.moveTiles = []; state.attackTiles = []; state.splashTiles = [];
  const standing = state.units.filter((u) => u.alive && u.side === 'player').length;
  state.rank = victoryRank(state.round, standing, 6);
  if (outcome === 'won') { sfx.victory(); logLine('Victory in ' + state.round + ' rounds — rank ' + state.rank + '!'); }
  else { sfx.defeat(); logLine('Defeat on round ' + state.round + '.'); }
  refreshButtons();
  return true;
}

function applyDamage(target, amount, sourceLabel) {
  target.hp -= amount;
  if (target.hp <= 0 && target.alive) {
    target.hp = 0; target.alive = false;
    floatText(target, 'DOWN!', '#ffd166', true);
    logLine(target.name + ' is down' + (sourceLabel ? ' (' + sourceLabel + ')' : '') + '!');
  }
}

function resolveStrike(attacker, defender) {
  const fc = forecastAttack(attacker, defender, state.map, state.units);
  const roll = rollAttack(rng, fc);
  if (!roll.hit) {
    floatText(defender, 'MISSED — ' + missReason(defender, state.map), '#ffffff', true);
    logLine(attacker.name + ' missed ' + defender.name + ' — ' + missReason(defender, state.map));
    sfx.miss();
    return { fc, hit: false };
  }
  floatText(defender, (roll.crit ? 'CRIT ' : '') + '-' + roll.damage, roll.crit ? '#ffd166' : '#ff5d5d', roll.crit);
  logLine(attacker.name + ' hits ' + defender.name + ' for ' + roll.damage
    + (roll.crit ? ' (critical!)' : '') + '.');
  if (roll.crit) sfx.crit(); else sfx.hit();
  applyDamage(defender, roll.damage);

  if (fc.splash && defender.alive !== undefined) {
    for (const other of state.units) {
      if (!other.alive || other.side === attacker.side || other.id === defender.id) continue;
      if (manhattan(other.x, other.y, defender.x, defender.y) === 1) {
        floatText(other, 'SPLASH -' + fc.splash, '#ffb703');
        logLine('Tempest splash catches ' + other.name + ' for ' + fc.splash + '.');
        applyDamage(other, fc.splash, 'splash');
      }
    }
  }

  if (attacker.classKey === 'lancer' && defender.alive) {
    const dx = Math.sign(defender.x - attacker.x), dy = Math.sign(defender.y - attacker.y);
    const nx = defender.x + dx, ny = defender.y + dy;
    const occupant = unitAt(state.units, nx, ny);
    if (!occupant && nx >= 0 && ny >= 0 && nx < 12 && ny < 9) {
      if (isVoidTile(state.map, nx, ny) && !defender.flying) {
        defender.x = nx; defender.y = ny;
        floatText(defender, 'SHOVED OFF THE SKY!', '#7be0d3', true);
        logLine('Theo shoves ' + defender.name + ' clean off the island!');
        sfx.fall();
        applyDamage(defender, 999, 'the long fall');
      } else {
        defender.x = nx; defender.y = ny;
        floatText(defender, 'SHOVED!', '#7be0d3');
        logLine(defender.name + ' is shoved back a tile.');
      }
    } else if (occupant || nx < 0 || ny < 0 || nx >= 12 || ny >= 9) {
      floatText(defender, 'CRUSHED -3', '#ffb703');
      applyDamage(defender, 3, 'shove crush');
    }
  }
  return { fc, hit: true };
}

function confirmForecast() {
  const pending = state.forecast;
  if (!pending) return;
  const { attacker, defender, kind } = pending;
  state.forecast = null;
  if (kind === 'heal') {
    const amount = Math.min(healAmountFor(attacker), defender.maxHp - defender.hp);
    defender.hp += amount;
    defender.blessed = 2;
    floatText(defender, '+' + amount + ' HP ✚ BLESSED', '#57cc5e', true);
    logLine(attacker.name + ' mends ' + defender.name + ' +' + amount + ' HP and blesses +2 ATK.');
    sfx.heal();
    spendUnit(attacker);
    return;
  }
  const result = resolveStrike(attacker, defender);
  if (defender.alive && result.fc.counter
    && canAttackFrom(defender, state.map, defender.x, defender.y, attacker)
    && defender.classKey !== 'cleric') {
    setTimeout(() => {
      if (!attacker.alive || !defender.alive) return;
      const back = forecastAttack(defender, attacker, state.map, state.units);
      const roll = rollAttack(rng, back);
      if (roll.hit) {
        floatText(attacker, 'COUNTER -' + roll.damage, '#ff8fa3');
        logLine(defender.name + ' counters ' + attacker.name + ' for ' + roll.damage + '.');
        applyDamage(attacker, roll.damage, 'counter');
      } else {
        floatText(attacker, 'COUNTER MISSED!', '#ffffff');
        logLine(defender.name + ' counter missed — ' + missReason(attacker, state.map));
      }
      checkBattleEnd();
    }, 480);
  }
  attacker.blessed = 0;
  spendUnit(attacker);
}

function startEnemyPhase() {
  if (checkBattleEnd()) return;
  state.phase = 'enemy';
  clearSelection();
  showBanner('ENEMY PHASE', 'The raiders move — watch the wounded!');
  sfx.phase();
  refreshButtons();
  const token = state.token;
  const queue = enemyTurnOrder(state.units);
  let i = 0;
  const step = () => {
    if (token !== state.token || state.phase !== 'enemy') return;
    if (checkBattleEnd()) return;
    if (i >= queue.length) { startPlayerPhase(); return; }
    const enemy = queue[i++];
    if (!enemy.alive) { step(); return; }
    state.selectedId = enemy.id; state.inspectId = enemy.id;
    const plan = planEnemyAction(enemy, state.map, state.units);
    if (plan.moveTo && (plan.moveTo.x !== enemy.x || plan.moveTo.y !== enemy.y)) {
      enemy.x = plan.moveTo.x; enemy.y = plan.moveTo.y;
      sfx.move();
    }
    if (plan.type === 'attack') {
      const target = state.units.find((u) => u.id === plan.targetId && u.alive);
      if (target && canAttackFrom(enemy, state.map, enemy.x, enemy.y, target)) {
        const result = resolveStrike(enemy, target);
        if (target.alive && result.fc.counter
          && canAttackFrom(target, state.map, target.x, target.y, enemy)
          && target.classKey !== 'cleric') {
          const back = forecastAttack(target, enemy, state.map, state.units);
          const roll = rollAttack(rng, back);
          if (roll.hit) {
            floatText(enemy, 'COUNTER -' + roll.damage, '#7be0d3');
            logLine(target.name + ' counters ' + enemy.name + ' for ' + roll.damage + '.');
            applyDamage(enemy, roll.damage, 'counter');
          }
        }
      }
    } else if (plan.type === 'wait' && enemy.classKey === 'boss') {
      logLine(enemy.name + ' holds the Sky-Gate, waiting.');
    }
    enemy.spent = true;
    refreshButtons();
    setTimeout(step, 720);
  };
  setTimeout(step, 900);
}

function startPlayerPhase() {
  state.round++;
  state.phase = 'player';
  state.selectedId = null;
  for (const unit of state.units) {
    unit.spent = false; unit.moved = false;
    if (unit.alive && tileCharAt(state.map, unit.x, unit.y) === 'G' && unit.hp < unit.maxHp) {
      const healed = Math.min(6, unit.maxHp - unit.hp);
      unit.hp += healed;
      floatText(unit, 'GATE +' + healed, '#57cc5e');
      logLine(unit.name + ' rests on the Sky-Gate: +' + healed + ' HP.');
    }
  }
  showBanner('PLAYER PHASE', 'Round ' + state.round + ' — ' + state.map.objective);
  sfx.phase();
  logLine('— Round ' + state.round + ', player phase —');
  refreshButtons();
}

function refreshButtons() {
  const x = LAYOUT.panelX, w = LAYOUT.panelW;
  const half = (w - 12) / 2;
  state.buttons = [];
  if (state.phase === 'title') {
    state.buttons.push(
      { id: 'start0', x: 440, y: 548, w: 400, h: 56, label: '▶  START — MAP 1 · SKY-GATE', kind: 'primary', font: 19 },
      { id: 'start1', x: 440, y: 616, w: 400, h: 48, label: 'MAP 2 · EMBER ATOLL', kind: 'gold', font: 17 },
    );
    return;
  }
  if (state.phase === 'won' || state.phase === 'lost') {
    if (state.phase === 'won' && state.mapIndex === 0) {
      state.buttons.push({ id: 'next', x: 440, y: 492, w: 400, h: 54, label: '▶  NEXT MAP — EMBER ATOLL', kind: 'primary', font: 18 });
    }
    state.buttons.push({ id: 'again', x: 440, y: 556, w: 400, h: 50,
      label: state.phase === 'won' ? 'PLAY THIS MAP AGAIN' : '↻  TRY AGAIN', kind: 'gold', font: 17 });
    return;
  }
  if (state.forecast) {
    state.buttons.push(
      { id: 'confirm', x, y: 566, w: half + 60, h: 56,
        label: state.forecast.kind === 'heal' ? '✚ CONFIRM MEND' : '⚔ CONFIRM ATTACK',
        kind: state.forecast.kind === 'heal' ? 'gold' : 'danger', font: 18 },
      { id: 'cancel', x: x + half + 72, y: 566, w: half - 60, h: 56, label: 'CANCEL', kind: 'plain', font: 17 },
    );
  } else if (state.phase === 'player') {
    const unit = selectedUnit();
    state.buttons.push({ id: 'end', x, y: 566, w: half, h: 56, label: 'END TURN ⏭', kind: 'primary', font: 18 });
    state.buttons.push({ id: 'wait', x: x + half + 12, y: 566, w: half, h: 56,
      label: unit ? 'WAIT · ' + unit.name.toUpperCase() : 'WAIT', kind: 'plain',
      disabled: !unit, font: 16 });
  } else {
    state.buttons.push({ id: 'enemy-note', x, y: 566, w, h: 56, label: 'ENEMY PHASE…', kind: 'danger', disabled: true, font: 18 });
  }
  state.buttons.push(
    { id: 'undo', x, y: 634, w: half, h: 44, label: '↩ UNDO MOVE', kind: 'plain',
      disabled: !(selectedUnit() && selectedUnit().moved && state.origin), font: 15 },
    { id: 'restart', x: x + half + 12, y: 634, w: half, h: 44, label: '↻ RESTART MAP', kind: 'plain', font: 15 },
  );
}

function pressButton(id) {
  wakeSound();
  if (id === 'start0') { newBattle(0); showBanner('PLAYER PHASE', state.map.objective); }
  else if (id === 'start1') { newBattle(1); showBanner('PLAYER PHASE', state.map.objective); }
  else if (id === 'next') { newBattle(1); showBanner('PLAYER PHASE', state.map.objective); }
  else if (id === 'again' || id === 'restart') { newBattle(state.mapIndex); showBanner('PLAYER PHASE', state.map.objective); }
  else if (id === 'end' && state.phase === 'player' && !state.forecast) startEnemyPhase();
  else if (id === 'wait') { const u = selectedUnit(); if (u) { logLine(u.name + ' waits.'); spendUnit(u); } }
  else if (id === 'confirm') confirmForecast();
  else if (id === 'cancel') { state.forecast = null; refreshOverlays(); refreshButtons(); }
  else if (id === 'undo') {
    const u = selectedUnit();
    if (u && state.origin && !unitAt(state.units, state.origin.x, state.origin.y)) {
      u.x = state.origin.x; u.y = state.origin.y; u.moved = false;
      refreshOverlays(); refreshButtons();
    }
  }
}

function pressTile(tile) {
  if (!tile || state.phase !== 'player' || state.forecast) return;
  state.cursor = tile;
  const clicked = unitAt(state.units, tile.x, tile.y);
  const unit = selectedUnit();

  if (unit && clicked && clicked.side === 'player' && unit.classKey === 'cleric'
    && clicked.id !== unit.id && clicked.hp < clicked.maxHp
    && manhattan(unit.x, unit.y, clicked.x, clicked.y) <= 2) {
    state.forecast = { attacker: unit, defender: clicked, kind: 'heal',
      fc: { heal: Math.min(healAmountFor(unit), clicked.maxHp - clicked.hp), splash: 0 } };
    refreshOverlays(); refreshButtons();
    return;
  }
  if (clicked && clicked.side === 'player' && !clicked.spent) { selectUnit(clicked); return; }
  if (unit && clicked && clicked.side === 'enemy'
    && canAttackFrom(unit, state.map, unit.x, unit.y, clicked)) {
    state.forecast = { attacker: unit, defender: clicked, kind: 'attack',
      fc: forecastAttack(unit, clicked, state.map, state.units) };
    state.inspectId = clicked.id;
    refreshOverlays(); refreshButtons(); sfx.select();
    return;
  }
  if (unit && !unit.moved && state.moveTiles.some((t) => t.x === tile.x && t.y === tile.y)) {
    unit.x = tile.x; unit.y = tile.y; unit.moved = true;
    const t = terrainAt(state.map, tile.x, tile.y);
    logLine(unit.name + ' moves to ' + (t ? t.name : 'Meadow') + '.');
    sfx.move();
    refreshOverlays(); refreshButtons();
    return;
  }
  if (clicked) { state.inspectId = clicked.id; refreshButtons(); return; }
  clearSelection();
}

attachInput(canvas, {
  onHover(point, tile) { if (tile && state.phase === 'player') state.cursor = tile; },
  onPress(point, tile) {
    wakeSound();
    const button = state.buttons.find((b) => !b.disabled
      && point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h);
    if (button) { pressButton(button.id); return; }
    pressTile(tile);
  },
  onCursorMove(dx, dy) {
    state.cursor = {
      x: Math.max(0, Math.min(11, state.cursor.x + dx)),
      y: Math.max(0, Math.min(8, state.cursor.y + dy)),
    };
  },
  onConfirmKey() {
    if (state.phase === 'title') { pressButton('start0'); return; }
    if (state.forecast) { confirmForecast(); return; }
    if (state.phase === 'won' || state.phase === 'lost') { pressButton(state.mapIndex === 0 && state.phase === 'won' ? 'next' : 'again'); return; }
    pressTile(state.cursor);
  },
  onCancelKey() {
    if (state.forecast) { state.forecast = null; refreshOverlays(); refreshButtons(); }
    else clearSelection();
  },
  onEndTurnKey() { if (state.phase === 'player' && !state.forecast) startEnemyPhase(); },
  onNextUnitKey() {
    if (state.phase !== 'player') return;
    const ready = state.units.filter((u) => u.alive && u.side === 'player' && !u.spent);
    if (!ready.length) return;
    const idx = ready.findIndex((u) => u.id === state.selectedId);
    selectUnit(ready[(idx + 1) % ready.length]);
  },
  onMapKey(index) { if (state.phase === 'title') pressButton('start' + index); },
  onRestartKey() { if (state.phase !== 'title') pressButton('restart'); },
});

function place(name, x, y, hp) {
  const unit = state.units.find((u) => u.name === name);
  if (!unit) return null;
  unit.x = x; unit.y = y;
  if (hp !== undefined) unit.hp = hp;
  return unit;
}

function setupShot(kind) {
  newBattle(0);
  state.round = 3;
  place('Bram', 5, 6, 27); place('Wren', 7, 5, 24); place('Sola', 4, 5, 22);
  place('Mira', 5, 7, 25); place('Pip', 6, 3, 21); place('Theo', 6, 6, 29);
  place('Capt. Vex', 10, 0, 44); place('Grumb', 9, 1, 36); place('Yara', 8, 1, 22);
  place('Morv', 7, 2, 21); place('Slink', 7, 4, 18); place('Hod', 9, 5, 20);
  place('Zeph', 6, 2, 20); place('Nix', 9, 6, 25);
  state.log = ['Round 3 — Wren takes the sunny hill: range 4!',
    'Forecast first: every shot shows hit %, damage and counter.'];

  if (kind === 'cover') {
    const wren = place('Wren', 7, 5, 24);
    selectUnit(wren);
    const hod = state.units.find((u) => u.name === 'Hod');
    state.forecast = { attacker: wren, defender: hod, kind: 'attack',
      fc: forecastAttack(wren, hod, state.map, state.units) };
    refreshOverlays(); refreshButtons();
  } else if (kind === 'forecast') {
    place('Sola', 6, 5, 22); place('Slink', 7, 4, 18);
    place('Hod', 8, 4, 20); place('Morv', 7, 3, 15);
    place('Wren', 4, 7, 19);
    const sola = state.units.find((u) => u.name === 'Sola');
    const slink = state.units.find((u) => u.name === 'Slink');
    selectUnit(sola);
    state.forecast = { attacker: sola, defender: slink, kind: 'attack',
      fc: forecastAttack(sola, slink, state.map, state.units) };
    state.log = ['Sola aims her Tempest Orb — orange tiles splash!',
      'Theo shoved Slink into the cluster last turn. Combos win.'];
    refreshOverlays(); refreshButtons();
  } else if (kind === 'enemy') {
    state.phase = 'enemy';
    state.round = 4;
    place('Wren', 7, 7, 24); place('Bram', 6, 5, 18);
    const slink = place('Slink', 7, 4, 18);
    state.selectedId = slink.id; state.inspectId = slink.id;
    state.moveTiles = []; state.attackTiles = []; state.splashTiles = [];
    showBanner('ENEMY PHASE', 'The raiders move — watch the wounded!', 60000);
    const wren = state.units.find((u) => u.name === 'Wren');
    const bram = state.units.find((u) => u.name === 'Bram');
    floatText(wren, 'MISSED — forest cover!', '#ffffff', true);
    floatText(bram, '-9', '#ff5d5d', true);
    state.log = ['Yara shoots Wren in the pines: MISSED — forest cover!',
      'Grumb clubs Bram for 9. Mira, mend him next phase!'];
    refreshButtons();
  } else if (kind === 'victory') {
    state.round = 6;
    for (const unit of state.units) if (unit.side === 'enemy') { unit.alive = false; unit.hp = 0; }
    place('Bram', 9, 1, 21); place('Wren', 8, 2, 17); place('Sola', 7, 3, 14);
    place('Mira', 8, 4, 25); place('Pip', 10, 2, 19); place('Theo', 9, 3, 23);
    state.phase = 'won';
    state.rank = victoryRank(6, 6, 6);
    state.log = ['Capt. Vex falls — the Sky-Gate is yours!',
      'Victory in 6 rounds, all six heroes standing.'];
    refreshButtons();
  }
}

function draw(now) {
  const sky = ctx.createLinearGradient(0, 0, 0, LAYOUT.height);
  sky.addColorStop(0, state.map.sky[0]);
  sky.addColorStop(1, state.map.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);

  ctx.save();
  ctx.fillStyle = 'rgba(90,60,30,0.25)';
  ctx.beginPath();
  ctx.roundRect(LAYOUT.boardX - 6, LAYOUT.boardY + 10, 12 * LAYOUT.tile + 12, 9 * LAYOUT.tile + 12, 18);
  ctx.fill();
  ctx.restore();

  for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++) drawTerrainTile(ctx, state.map, x, y);
  drawRangeOverlays(ctx, state);
  drawBoardUnits(ctx, state, now);
  drawFloatingTexts(ctx, state.floats, now);
  state.floats = state.floats.filter((f) => now - f.born < 1500);

  drawTopRibbon(ctx, state);
  drawSidePanel(ctx, state);
  drawButtons(ctx, state);
  drawBottomStrip(ctx, state);
  drawPhaseBanner(ctx, state, now);
  if (state.phase === 'title') { drawTitleOverlay(ctx, state); drawButtons(ctx, state); }
  if (state.phase === 'won' || state.phase === 'lost') { drawEndOverlay(ctx, state); drawButtons(ctx, state); }
  requestAnimationFrame(draw);
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) setupShot(shot);
else { newBattle(0); state.phase = 'title'; refreshButtons(); }
window.__skybound = { state, selectUnit, pressTile, pressButton, newBattle, setupShot };
requestAnimationFrame(draw);
